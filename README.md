# Buildemics Student Directory

An academic research directory connecting school students in **Grades 9–12** who are exploring independent research with PhD researchers and academic mentors.

**Live Production URL:** https://buildemics-student-directory-three.vercel.app

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS (`#5C1FD0` Spark, `#2F1AA3` Deep, `#BA8CEE` Lilac, `#F1F5F6` Chalk, `#F4F2FF` Lavender)
- **Backend & Database:** Supabase (Auth, PostgreSQL, Private Storage, RLS, Security-Definer RPCs)
- **AI Extraction:** Google Gemini 2.5 Flash (`@google/genai`) with Zod validation
- **Validation & Tooling:** Zod, ESLint, `tsx` (local/dev seed scripts)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables** in `.env` or `.env.local` (see variable names below).
3. **Run the development server:**
   ```bash
   npm run dev
   ```
4. **Typecheck, lint, and production build:**
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
5. **Optional local/dev seed & unseed** (fictional `@seed.buildemics.test` profiles only; guarded by `ALLOW_PRODUCTION_SEED=true` and `--confirm` for non-local targets):
   ```bash
   npm run seed -- --confirm
   npm run unseed -- --confirm
   ```

---

## Environment Variables (Names Only)

- `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase anon/publishable key
- `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_ROLE_KEY` — Supabase server admin key (never exposed to browser code)
- `GEMINI_API_KEY` — Server-only Gemini API key for resume/notes profile extraction
- `NEXT_PUBLIC_SITE_URL` — Optional canonical origin override for sitemap, `robots.txt`, and `llms.txt`
- `ALLOW_PRODUCTION_SEED` — Explicit guard required (`"true"`) alongside `--confirm` when running `scripts/seed.ts` or `scripts/unseed.ts` against a non-local Supabase URL

---

## Architecture

- **Authentication & Route Protection:** Email/password and GitHub OAuth via `@supabase/ssr` with session refresh and protected route redirects (`/dashboard`, `/dashboard/profile`) in `src/middleware.ts`. Private and auth routes emit `noindex, nofollow`.
- **Database & RLS:**
  - `public.profiles` stores student profiles with owner-only `SELECT`, `INSERT`, and `UPDATE` RLS policies (`auth.uid() = id`).
  - Anonymous direct `SELECT` on `public.profiles` is revoked (`REVOKE SELECT ON TABLE public.profiles FROM anon`).
  - Public reads run exclusively through a cookie-free anonymous Supabase client (`src/lib/supabase/public.ts`) calling four `SECURITY DEFINER` (`SET search_path = ''`) RPCs: `get_public_directory`, `get_public_directory_filters`, `get_public_profile_by_slug`, and `get_public_profile_sitemap`.
- **AI Profile Pipeline (Gemini 2.5 Flash + Zod):**
  - PDF resumes (5 MB max, `application/pdf` magic-byte validated) are stored in a private `resumes` Storage bucket with folder-scoped RLS (`auth.uid()::text`).
  - `/api/profile/generate` runs server-only Gemini 2.5 Flash extraction with structured JSON output, transient error retry, and strict `aiExtractedProfileSchema` Zod validation.
  - Extraction uses a **preview-first workflow**: suggestions appear in a review panel and never overwrite saved draft or published fields until the student clicks **Apply suggestions**.

---

## Privacy & Consent Model

- New accounts start empty, unpublished (`status = 'empty'`), and private (`public_consent = false`, `is_public = false`).
- Database constraint `profiles_public_requires_published_slug` and trigger `guard_profiles_invariants()` enforce that `is_public = true` is impossible without `public_consent = true`, `status = 'published'`, and a non-empty `slug`.
- Students can hide `school`, `grade`, `skills`, `research`, `projects`, and `links` individually via `hidden_fields`. All masking is enforced in SQL before search, filtering, facet generation, card rendering, or JSON-LD output.
- Turning consent off on `/dashboard` or unpublishing in `/dashboard/profile` immediately sets `is_public = false` and reverts published rows to `draft`, removing them from `/students`, `/students/[slug]`, `/sitemap.xml`, and `/llms.txt`.

---

## Buildemics Researcher Flag

- `is_researcher` is an admin-managed boolean on `public.profiles` (set by an administrator directly in Supabase).
- Both the `guard_profiles_invariants()` trigger and RLS `WITH CHECK` policies prevent `anon` or `authenticated` users from assigning or modifying `is_researcher`.
- Profiles with `is_researcher = true` display the **Buildemics Researcher** badge (`#2F1AA3` → `#BA8CEE` gradient) on directory cards, `/students/[slug]`, and OpenGraph images, and appear first in default `/students` and homepage **Featured students** ordering (`is_researcher DESC, published_at DESC NULLS LAST`).

---

## Fictional Seed Data Note

The 9 seeded profiles (`*@seed.buildemics.test` created via `scripts/seed.ts`, removable anytime via `scripts/unseed.ts`) are explicitly fictional school-student samples across Grades 9–12 and varied research disciplines.

---

## What else I did for LLM indexing

- **Server-rendered public pages:** `/students` and `/students/[slug]` render full semantic HTML server-side so crawlers and LLM fetchers do not depend on client hydration.
- **Clean canonical slug URLs:** Every published student resolves at `/students/<slug>`, with a permanent `308` redirect from `/directory` to `/students` preserving query parameters.
- **Structured Schema.org JSON-LD:** Each `/students/[slug]` page embeds server-generated `ProfilePage` + `Person` JSON-LD (`name`, `description`, `knowsAbout`, `alumniOf` when `school` is visible, `url`, `sameAs`) with `<` escaped as `\u003c`.
- **Dynamic XML Sitemap (`/sitemap.xml`):** Generated from `get_public_profile_sitemap()` so only currently published, consented profiles are listed.
- **AI-crawler-friendly `/robots.txt`:** Explicitly allows `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `Google-Extended`, `ClaudeBot`, and `Applebot-Extended` on `/`, `/students`, `/students/`, and `/llms.txt`, while disallowing `/dashboard`, `/api/`, `/login`, `/register`, `/styleguide`, and `/auth/`.
- **Dynamic `/llms.txt`:** Serves a clean plain-text index describing Buildemics, linking `/students`, `/sitemap.xml`, `/robots.txt`, and listing currently published `/students/<slug>` URLs.
- **Canonical, OpenGraph & Per-Profile OG Images:** Directory and profile pages emit canonical URLs, OpenGraph/Twitter tags, and a dynamic `1200x630` `opengraph-image` per published profile.
- **Hidden-field-safe & Consent-aware Indexing:** Hidden fields are masked in SQL before reaching HTML, JSON-LD, OG images, or search facets, and withdrawing consent immediately returns `404` (`noindex`) and removes the profile from `/sitemap.xml` and `/llms.txt`.
