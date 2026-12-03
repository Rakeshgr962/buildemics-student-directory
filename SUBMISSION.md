# Buildemics Submission Notes

## What I'd build next

1. **Resume-parsing eval set:** Curate anonymized benchmark PDFs across Grades 9–12 resumes to score Gemini extraction precision, hallucination rate, and schema coverage on every prompt change.
2. **Admin UI for the Researcher flag:** Build a role-gated `/admin` review queue so verified reviewers can toggle `is_researcher` with audit timestamps instead of editing Supabase rows directly.
3. **Moderation of AI output:** Add automated safety/PII checks (blocking phone numbers, home addresses, and unsafe URLs) plus a pre-publish moderation flag before profiles go public.
4. **Semantic search with `pgvector`:** Populate the existing `embedding` column on publish/update and combine keyword filters with cosine-similarity mentor matching in `get_public_directory`.
5. **AI-crawler analytics:** Log privacy-preserving aggregate hit counts for `GPTBot`, `ClaudeBot`, `PerplexityBot`, `/llms.txt`, and `/sitemap.xml` to measure LLM discovery traffic.

---

## 60-Second Demo Video Script

- **0:00–0:07 — Login:** Open `/login`, sign in with email/password or GitHub OAuth, and land on the private `/dashboard` workspace showing `Private (unpublished)` and `Consent Off (Default)`.
- **0:07–0:13 — Consent:** Toggle **Public Directory Consent** on `/dashboard`; note that consent is recorded while the profile remains private until explicitly published.
- **0:13–0:20 — Upload PDF:** Open `/dashboard/profile` and upload a student PDF resume into private `resumes` storage.
- **0:20–0:28 — AI Preview Card:** Click **Generate draft with AI**; show Gemini 2.5 Flash extracting name, school, grade, headline, summary, skills, research, and projects into a non-destructive **AI preview** panel, then click **Apply suggestions**.
- **0:28–0:35 — Edit & Publish:** Tweak a field, check a hidden-field toggle (e.g., `Hide school`), and click **Publish profile** to generate the `/students/<slug>` URL.
- **0:35–0:45 — Directory Search:** Open `/students`, show **Buildemics Researcher** profiles prioritized first with the Deep-to-Lilac badge, filter by skill or keyword, and open the published `/students/[slug]` profile.
- **0:45–0:53 — View-Source JSON-LD:** Open page source / DevTools on `/students/[slug]` to highlight the server-rendered `<script type="application/ld+json">` (`ProfilePage` + `Person`, `knowsAbout`, `alumniOf` respecting `hidden_fields`), canonical link, and `og:image`.
- **0:53–1:00 — `/llms.txt`:** Navigate to `/llms.txt` and `/sitemap.xml` to show the live, consent-gated index of published student profiles.

