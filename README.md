<div align="center">
 
# Buildemics Student Directory
 
**A consent-first public directory of school student researchers.**
Students upload a resume or projects, AI drafts a structured profile, and the student reviews, edits and publishes it as a searchable, AI-readable profile card.
 
[**Live demo**](https://buildemics-student-directory-three.vercel.app) · [Directory](https://buildemics-student-directory-three.vercel.app/students) · [llms.txt](https://buildemics-student-directory-three.vercel.app/llms.txt) · [Sitemap](https://buildemics-student-directory-three.vercel.app/sitemap.xml)
 
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ECF8E?logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4?logo=googlegemini&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)
 
</div>
 
---
 
## Table of contents
 
1. [Overview](#overview)
2. [Screenshots](#screenshots)
3. [Features](#features)
4. [How it works](#how-it-works)
5. [Architecture](#architecture)
6. [Privacy and consent model](#privacy-and-consent-model)
7. [LLM indexing: what else I did](#llm-indexing-what-else-i-did)
8. [Tech stack](#tech-stack)
9. [Getting started](#getting-started)
10. [Environment variables](#environment-variables)
11. [Database and migrations](#database-and-migrations)
12. [Seed data](#seed-data)
13. [Project structure](#project-structure)
14. [Testing and quality checks](#testing-and-quality-checks)
15. [Deployment](#deployment)
16. [Design system](#design-system)
17. [Roadmap](#roadmap)
18. [Author](#author)
 
---
 
## Overview
 
Buildemics pairs school students (Grades 9-12) with PhD mentors for real research projects. This app is the public face of that work: a clean, searchable directory where students show their research, projects and skills.
 
**The flow**
 
1. A student signs in (GitHub or email and password).
2. They opt in with an explicit consent toggle. Nothing is public without it, and it can be switched off at any time.
3. They upload a resume (PDF) and/or add projects.
4. Gemini reads the input and drafts a structured profile: name, school, grade, headline, summary, skills, research, projects and links.
5. The student reviews and edits every field, then publishes.
6. The profile appears in the public directory as a card that opens to its own server-rendered page.
7. Anyone can search and filter the directory without logging in.
 
Students who completed a Buildemics programme carry a **Buildemics Researcher** badge and are shown first. The badge is controlled by an admin-only flag that students cannot change.
 
> **Note on demo data:** the profiles used to populate the live directory are **fictional sample profiles** created for demonstration. The Researcher badge on them is set through the admin flag and does not imply real programme participation.
 
---
 
## Screenshots
 
<!-- Replace each path with a real screenshot committed to /docs/screenshots -->
 
| Directory | Profile page |
| --- | --- |
| ![Directory](docs/screenshots/directory.png) | ![Profile](docs/screenshots/profile.png) |
 
| Dashboard and consent | AI review and edit |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Review](docs/screenshots/review.png) |
 
---
 
## Features
 
### For students
- **Sign in** with GitHub OAuth or email and password.
- **Explicit consent toggle**, off by default, reversible instantly.
- **Resume (PDF) upload** to a private storage bucket, plus a projects form.
- **AI-drafted profile** from the resume and projects, validated against a strict schema.
- **Full review and edit** of every field with a live card preview before anything is public.
- **Per-field privacy**: hide school, grade, skills, research, projects or links individually.
- **Share button** (Web Share API with a copy-link fallback) and a generated Open Graph image per profile.
 
### For visitors
- **Public directory with no login**: search by keyword, filter by school, grade, skill and research area, sort and paginate.
- **Shareable filter URLs**: filters live in the query string.
- **Researcher-first ordering** with a Buildemics Researcher badge.
- **One URL per profile** (`/students/<slug>`), server-rendered.
 
### For AI search and assistants
- Server-rendered profile pages, clean slugs, canonical URLs.
- `schema.org` **ProfilePage** and **Person** JSON-LD on every profile.
- Dynamic `sitemap.xml`, `robots.txt` with explicit AI-crawler rules, and `/llms.txt`.
 
---
 
## How it works
 
```mermaid
flowchart LR
    A[Student signs in] --> B[Consent toggle<br/>off by default]
    B --> C[Upload resume PDF<br/>and add projects]
    C --> D[/api/generate<br/>server route/]
    D --> E[Gemini returns JSON<br/>validated with Zod]
    E --> F[Draft saved<br/>status = draft]
    F --> G[Student reviews<br/>and edits]
    G --> H[Publish<br/>status = published]
    H --> I[Public directory<br/>and profile page]
    I --> J[Sitemap, llms.txt,<br/>JSON-LD]
```
 
**AI quality rules**
 
- The model is instructed to use **only facts present in the input**, never invent, and return `null` for unknown fields.
- The response is constrained to a JSON schema and **validated with Zod**; on failure the request is retried once and the raw output is logged server-side.
- Messy, multi-column or near-empty resumes produce a partial draft rather than made-up content. The student always has the final say before publishing.
- The Gemini API key is used **only in a server route** and is never exposed to the browser.
 
---
 
## Architecture
 
```mermaid
flowchart TB
    subgraph Browser
      UI[Next.js App Router<br/>React 19 + Tailwind]
    end
    subgraph Vercel
      SSR[Server components<br/>profile and directory pages]
      API[/api/generate/]
      SEO[sitemap.ts, robots.ts,<br/>llms.txt route, JSON-LD,<br/>opengraph-image]
    end
    subgraph Supabase
      AUTH[Auth<br/>GitHub + email]
      DB[(Postgres + RLS)]
      RPC[Public RPCs<br/>get_public_directory<br/>get_public_profile_by_slug]
      STORE[Storage<br/>private resumes bucket]
    end
    GEM[Google Gemini API]
 
    UI --> AUTH
    UI --> API
    API --> GEM
    API --> DB
    API --> STORE
    SSR --> RPC
    SEO --> RPC
    RPC --> DB
```
 
**Key decisions**
 
- **Public data is served only through two `SECURITY DEFINER` RPCs.** Anonymous visitors cannot read the `profiles` table directly. The RPCs return only published, consented rows and apply field masking server-side, so hidden fields never leave the database.
- **Server-rendered pages** so crawlers and AI assistants receive full HTML with structured data, not an empty shell.
- **Row Level Security** restricts every authenticated user to their own row. The `is_researcher` flag is not user-writable.
 
---
 
## Privacy and consent model
 
| Rule | How it is enforced |
| --- | --- |
| Nothing is public by default | `is_public` and `public_consent` default to `false`; status starts as `empty` or `draft` |
| Consent is required to appear anywhere | Public RPCs require `is_public = true AND public_consent = true AND status = 'published'` |
| Consent can be withdrawn at any time | Turning the toggle off removes the profile from the directory, profile page, sitemap and `llms.txt` |
| Email is never exposed | The account email is not stored on public profile rows |
| Per-field hiding | `hidden_fields` is applied inside the RPCs before search, filtering, sorting, counting and display |
| Safe links | Only `http(s)` URLs are returned for projects and profile links |
| Anonymous direct access blocked | RLS denies table reads; only the RPCs are executable by `anon` |
| Researcher badge cannot be self-assigned | `is_researcher` is an admin-only column |
| Resumes stay private | Stored in a private bucket under the owner's user id; never linked publicly |
 
---
 
## LLM indexing: what else I did
 
The brief asks for profiles that ChatGPT, Perplexity and Google AI can read and cite. Beyond the minimum, this project does the following:
 
- **Server-rendered profile pages** with clean slug URLs (`/students/maya-lindqvist-climate-science`).
- **JSON-LD** on each profile: `ProfilePage` wrapping a `Person` with `name`, `description`, `knowsAbout` (skills), `alumniOf` (school, only when not hidden), `url` and `sameAs` (public links).
- **Canonical URLs, Open Graph and Twitter metadata** per page, plus a **generated 1200x630 Open Graph image** for each profile (with the Researcher pill when applicable).
- **`/sitemap.xml`** generated from the database, containing only published, consented profiles.
- **`/robots.txt`** with explicit rules for `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `Google-Extended`, `ClaudeBot` and `Applebot-Extended`; private areas (`/dashboard`, `/api`, `/login`, `/register`, `/auth`, `/styleguide`) are disallowed.
- **`/llms.txt`** generated dynamically: a short site summary, key pages, and every public profile URL with a one-line description.
- **Hidden-field-safe indexing**: hidden fields are removed from page content, JSON-LD, sitemap and `llms.txt` alike.
- **Immediate removal** of a profile from all of the above when consent is withdrawn.
- **Semantic HTML** and a logical heading structure so text extractors get a clean reading order.
 
---
 
## Tech stack
 
| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS, Inter |
| Auth | Supabase Auth (GitHub OAuth, email and password) |
| Database | Supabase Postgres with Row Level Security |
| File storage | Supabase Storage (private bucket) |
| AI | Google Gemini (structured JSON output) |
| Validation | Zod |
| SEO | JSON-LD, `sitemap.ts`, `robots.ts`, `llms.txt` route, `opengraph-image` |
| Quality | ESLint, TypeScript, Playwright |
| Hosting | Vercel |
 
---
 
## Getting started
 
### Prerequisites
 
- Node.js 20 or newer
- A [Supabase](https://supabase.com) project
- A [Gemini API key](https://aistudio.google.com)
- A GitHub OAuth App (optional, for GitHub sign-in)
 
### 1. Clone and install
 
```bash
git clone https://github.com/<your-username>/buildemics-student-directory.git
cd buildemics-student-directory
npm install
```
 
### 2. Configure environment variables
 
```bash
cp .env.example .env.local
```
 
Fill in the values described in [Environment variables](#environment-variables).
 
### 3. Set up Supabase
 
1. Create a **private** storage bucket named `resumes`.
2. Enable the `vector` extension if you use embeddings.
3. Apply the migrations in `supabase/migrations` in order (see [Database and migrations](#database-and-migrations)).
4. Under **Authentication, Providers**, enable **Email** (turn off "Confirm email" for easy testing) and **GitHub**.
5. Under **Authentication, URL Configuration**, set the Site URL and add redirect URLs:
   - `http://localhost:3000/**`
   - `https://<your-domain>/**`
 
For GitHub sign-in, create an OAuth App whose **Authorization callback URL** is your Supabase callback, `https://<project-ref>.supabase.co/auth/v1/callback`.
 
### 4. Run
 
```bash
npm run dev
```
 
Open <http://localhost:3000>.
 
---
 
## Environment variables
 
| Variable | Scope | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anon key (safe in the browser, protected by RLS and RPC grants) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | Service role key. Never expose to the client. Used by server code and seed scripts |
| `GEMINI_API_KEY` | **Server only** | Gemini API key, used only in `/api/generate` |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL, no trailing slash (used for metadata, sitemap and JSON-LD) |
 
`.env.local` is git-ignored. Never commit secrets.
 
---
 
## Database and migrations
 
Migrations live in `supabase/migrations` and are applied in timestamp order. A matching rollback for the most recent change is kept in `supabase/rollback`.
 
**Core table: `profiles`**
 
| Column | Purpose |
| --- | --- |
| `id` | Primary key, equal to `auth.users.id` |
| `slug` | Unique public URL slug |
| `name`, `school`, `grade`, `headline`, `summary` | Profile text fields |
| `skills` | `text[]` of normalised skills |
| `research`, `projects`, `links` | `jsonb` structured content |
| `resume_path` | Path of the uploaded PDF in private storage |
| `status` | `empty`, `draft` or `published` |
| `is_public`, `public_consent` | Consent state |
| `is_researcher` | Admin-only Buildemics Researcher flag |
| `hidden_fields` | `text[]` of fields the student has hidden |
| `published_at` | Used for ordering |
 
**Public RPCs**
 
| Function | Purpose |
| --- | --- |
| `get_public_directory(...)` | Search, filter, sort (researchers first by default) and paginate published profiles, with hidden-field masking |
| `get_public_profile_by_slug(slug)` | Return one published profile with masking and URL allow-listing |
 
Both are `SECURITY DEFINER` with `search_path = ''`, owned by `postgres`, with `EXECUTE` revoked from everyone and granted to `anon` and `authenticated` only.
 
**Granting the Researcher badge**
 
An admin sets the flag directly in the database:
 
```sql
update public.profiles set is_researcher = true where slug = '<student-slug>';
```
 
---
 
## Seed data
 
To avoid an empty directory, `scripts/seed.ts` creates **9 fictional students** (3 flagged as Researchers) across climate science, machine learning, genomics, robotics, neuroscience, economics, astronomy, materials science and public health.
 
```bash
# local or test project
npm run seed
 
# production requires an explicit opt-in
ALLOW_PRODUCTION_SEED=true npm run seed -- --confirm
```
 
Safety guards:
 
- Refuses to run against a non-local target without `ALLOW_PRODUCTION_SEED=true` and `--confirm`.
- Prints the target Supabase URL before writing.
- Only touches users whose email ends with `@seed.buildemics.test`.
- Idempotent: safe to re-run.
 
Remove all seed data with:
 
```bash
npm run unseed
```
 
---
 
## Project structure
 
> Simplified view; file names may differ slightly.
 
```text
.
├── app/
│   ├── page.tsx                      # Landing page
│   ├── login/ , register/            # Authentication
│   ├── auth/callback/                # OAuth and session exchange
│   ├── dashboard/                    # Consent, upload, review, publish
│   ├── api/generate/                 # Gemini profile generation (server only)
│   ├── students/
│   │   ├── page.tsx                  # Public directory
│   │   └── [slug]/
│   │       ├── page.tsx              # Server-rendered profile + JSON-LD
│   │       └── opengraph-image.tsx   # Per-profile social image
│   ├── llms.txt/route.ts             # Dynamic llms.txt
│   ├── sitemap.ts                    # Dynamic sitemap
│   └── robots.ts                     # AI-crawler-aware robots rules
├── components/                       # Design system and feature components
├── lib/                              # Supabase clients, Zod schemas, JSON-LD builder
├── scripts/
│   ├── seed.ts                       # Guarded sample data
│   └── unseed.ts                     # Removes seed users only
├── supabase/
│   ├── migrations/                   # Ordered SQL migrations
│   └── rollback/                     # Rollback scripts
└── DESIGN.md                         # Design rules
```
 
---
 
## Testing and quality checks
 
```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm run build       # Production build
npx playwright test # End-to-end tests
```
 
Manual checks used before release:
 
- Sign up with a new account, give consent, upload a resume, generate, edit and publish.
- Withdraw consent and confirm the profile disappears from the directory, profile URL (404), sitemap and `llms.txt`.
- Confirm an anonymous client cannot read a non-public profile row.
- Confirm hidden fields are absent from the page, JSON-LD and card.
- View a profile's source and verify the `application/ld+json` block.
- Check layout at 375px and 1440px with no horizontal scroll.
 
---
 
## Deployment
 
The app is deployed on **Vercel**, connected to this repository.
 
1. Import the repo into Vercel.
2. Add the environment variables listed above for **Production**.
3. Set `NEXT_PUBLIC_SITE_URL` to the production URL (no trailing slash).
4. Add the production URL to Supabase **Authentication, URL Configuration**.
5. Make sure Vercel Deployment Protection is **off** for production so reviewers and crawlers can reach the site.
6. Push to `main`; Vercel builds and deploys automatically.
 
---
 
## Design system
 
Follows the Buildemics brand: Inter, with purple as an accent rather than a background.
 
| Token | Hex | Use |
| --- | --- | --- |
| Spark | `#5C1FD0` | Primary buttons, links, focus, active filters |
| Deep | `#2F1AA3` | Dark sections, gradient end |
| Lilac | `#BA8CEE` | Highlights, gradient start |
| Ink | `#252829` | Text |
| Chalk | `#F1F5F6` | Page background |
| Lavender | `#F4F2FF` | Tinted cards and surfaces |
 
Principles: calm and academic, 1px borders instead of shadows, an 8px spacing grid, initials monogram avatars, real copy, visible focus states, AA contrast, mobile-first. The gradient is reserved for the Researcher badge. See [`DESIGN.md`](DESIGN.md).
 
---
 
## Roadmap
 
With one more week:
 
1. **Resume-parsing evaluation set** to measure extraction accuracy on messy and scanned resumes.
2. **Admin dashboard** to grant the Researcher badge and moderate profiles.
3. **Moderation of AI output** before publication.
4. **Semantic search** with embeddings (for example, "students who did climate research").
5. **Analytics on AI-crawler visits** to see which assistants read and cite profiles.
 
---
 
## Author
 
**Rakesh G R**
B.Tech Computer Science Engineering (Data Science), Alva's Institute of Engineering and Technology
 
[GitHub](https://github.com/Rakeshgr962) · [Portfolio](https://rakeshgr.netlify.app)
 
Built as the Buildemics Tech Intern assignment.
 
