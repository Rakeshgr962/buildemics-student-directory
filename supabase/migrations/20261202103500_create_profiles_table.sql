-- Phase 2: Create public.profiles table, triggers, consent invariants, and RLS policies.

CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NULL,
  name TEXT,
  school TEXT,
  grade TEXT,
  headline TEXT,
  summary TEXT,
  skills TEXT[] NOT NULL DEFAULT '{}',
  research JSONB NOT NULL DEFAULT '[]'::jsonb,
  projects JSONB NOT NULL DEFAULT '[]'::jsonb,
  links JSONB NOT NULL DEFAULT '{}'::jsonb,
  resume_path TEXT,
  status TEXT NOT NULL DEFAULT 'empty' CHECK (status IN ('empty', 'draft', 'published')),
  public_consent BOOLEAN NOT NULL DEFAULT FALSE,
  consent_updated_at TIMESTAMPTZ,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  is_researcher BOOLEAN NOT NULL DEFAULT FALSE,
  hidden_fields TEXT[] NOT NULL DEFAULT '{}',
  embedding extensions.vector(768),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT profiles_public_requires_consent CHECK (NOT is_public OR public_consent)
);

CREATE INDEX profiles_is_public_idx
  ON public.profiles (is_public)
  WHERE is_public = TRUE;

-- Automatically update updated_at on profile modifications.
CREATE OR REPLACE FUNCTION public.set_profiles_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_profiles_updated_at();

-- Enforce privacy consent invariants and protect researcher privilege at the database level.
CREATE OR REPLACE FUNCTION public.guard_profiles_invariants()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' AND NEW.is_researcher IS TRUE THEN
      RAISE EXCEPTION 'Only administrators may assign researcher status.'
        USING ERRCODE = '42501';
    END IF;

    IF TG_OP = 'UPDATE' AND NEW.is_researcher IS DISTINCT FROM OLD.is_researcher THEN
      RAISE EXCEPTION 'Only administrators may modify researcher status.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  IF NEW.public_consent IS DISTINCT FROM TRUE THEN
    NEW.public_consent := FALSE;
    NEW.is_public := FALSE;
  END IF;

  IF TG_OP = 'INSERT' AND NEW.public_consent IS TRUE AND NEW.consent_updated_at IS NULL THEN
    NEW.consent_updated_at := NOW();
  ELSIF TG_OP = 'UPDATE' AND NEW.public_consent IS DISTINCT FROM OLD.public_consent THEN
    NEW.consent_updated_at := NOW();
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_guard_invariants
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profiles_invariants();

-- Automatically and idempotently create a private, unpublished profile on user signup.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  extracted_name TEXT;
BEGIN
  extracted_name := NULLIF(
    BTRIM(
      COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'name',
        NEW.raw_user_meta_data->>'preferred_username',
        NEW.raw_user_meta_data->>'user_name',
        ''
      )
    ),
    ''
  );

  INSERT INTO public.profiles (
    id,
    name,
    status,
    public_consent,
    is_public,
    is_researcher
  )
  VALUES (
    NEW.id,
    extracted_name,
    'empty',
    FALSE,
    FALSE,
    FALSE
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Enable Row Level Security and enforce strict table privileges.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.profiles FROM anon, authenticated;
GRANT SELECT ON TABLE public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;

CREATE POLICY "Owners can select own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Public can select public profiles"
  ON public.profiles
  FOR SELECT
  TO anon, authenticated
  USING (is_public = TRUE);

CREATE POLICY "Owners can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id
    AND is_researcher = FALSE
  );

CREATE POLICY "Owners can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND is_researcher = (
      SELECT p.is_researcher
      FROM public.profiles p
      WHERE p.id = auth.uid()
    )
  );

