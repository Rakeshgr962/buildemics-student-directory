-- Phase 3: Add profile publication/AI timestamps, private resumes bucket,
-- folder-scoped Storage RLS policies, and strengthened publishing invariants.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS ai_generated_at TIMESTAMPTZ;

-- Strengthen publication invariant without dropping existing Phase 2 constraint.
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_public_requires_published_slug
  CHECK (
    NOT is_public
    OR (
      public_consent = TRUE
      AND status = 'published'
      AND slug IS NOT NULL
      AND LENGTH(BTRIM(slug)) > 0
    )
  );

-- Update invariant guard trigger: preserve researcher protection, never auto-publish on
-- consent enable, immediately disable public visibility and revert published status to
-- draft on consent withdrawal, and prevent non-published rows from being marked public.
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
    IF NEW.status = 'published' THEN
      NEW.status := 'draft';
    END IF;
  END IF;

  IF NEW.status <> 'published' THEN
    NEW.is_public := FALSE;
  END IF;

  IF TG_OP = 'INSERT' AND NEW.public_consent IS TRUE AND NEW.consent_updated_at IS NULL THEN
    NEW.consent_updated_at := NOW();
  ELSIF TG_OP = 'UPDATE' AND NEW.public_consent IS DISTINCT FROM OLD.public_consent THEN
    NEW.consent_updated_at := NOW();
  END IF;

  IF NEW.is_public IS TRUE AND NEW.published_at IS NULL THEN
    NEW.published_at := NOW();
  END IF;

  RETURN NEW;
END;
$$;

-- Create private resumes bucket (5 MB max, PDF only).
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('resumes', 'resumes', FALSE, 5242880, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Folder-scoped authenticated RLS policies for private resumes bucket.
CREATE POLICY "Users can read own resumes"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

CREATE POLICY "Users can upload own resumes"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

CREATE POLICY "Users can update own resumes"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  )
  WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

CREATE POLICY "Users can delete own resumes"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

