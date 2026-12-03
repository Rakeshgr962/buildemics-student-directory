-- Phase 4: Harden public.profiles table access, add partial public directory index,
-- and expose strictly allowlisted, SQL-masked read-only public RPCs.

-- 1. Remove anonymous/public direct table SELECT on public.profiles so private columns
--    (id, resume_path, embedding, hidden_fields, public_consent, is_researcher, etc.)
--    and fields marked hidden in hidden_fields cannot be read directly via PostgREST.
DROP POLICY IF EXISTS "Public can select public profiles" ON public.profiles;

REVOKE SELECT ON TABLE public.profiles FROM anon;

-- Note: Authenticated owners retain SELECT, INSERT, and UPDATE solely on their own row
-- (auth.uid() = id) via existing owner RLS policies and guard_profiles_invariants().

-- 2. Partial index supporting default public directory sorting (published_at DESC, slug ASC)
--    and ordered sitemap retrieval across eligible public profiles only.
--    Note: Existing profiles_slug_key (UNIQUE INDEX on slug) already covers single-slug lookups.
--    A separate name-sort index is omitted because CASE-based multi-sort ORDER BY and total-count
--    pagination prevent index-only ordering across all sort variants.
CREATE INDEX IF NOT EXISTS profiles_public_published_at_idx
  ON public.profiles (published_at DESC NULLS LAST, slug ASC)
  WHERE is_public = TRUE
    AND public_consent = TRUE
    AND status = 'published'
    AND slug IS NOT NULL
    AND pg_catalog.length(pg_catalog.btrim(slug)) > 0;

-- 3. Sanitized public directory search, filtering, sorting, and bounded pagination RPC.
--    Returns exactly one metadata+items row so out-of-range or empty pages still report
--    accurate total_count, page, page_size, and total_pages.
--    Returns minimized directory-card fields only (never full research/projects/links JSONB).
CREATE OR REPLACE FUNCTION public.get_public_directory(
  p_query TEXT DEFAULT NULL,
  p_school TEXT DEFAULT NULL,
  p_grade TEXT DEFAULT NULL,
  p_skill TEXT DEFAULT NULL,
  p_research TEXT DEFAULT NULL,
  p_sort TEXT DEFAULT 'recent',
  p_page INTEGER DEFAULT 1,
  p_page_size INTEGER DEFAULT 12
)
RETURNS TABLE (
  items JSONB,
  total_count BIGINT,
  page INTEGER,
  page_size INTEGER,
  total_pages INTEGER
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
#variable_conflict use_column
DECLARE
  v_query TEXT;
  v_query_pattern TEXT;
  v_school TEXT;
  v_grade TEXT;
  v_skill TEXT;
  v_research TEXT;
  v_research_pattern TEXT;
  v_sort TEXT;
  v_page INTEGER;
  v_page_size INTEGER;
  v_offset INTEGER;
BEGIN
  v_query := NULLIF(pg_catalog.left(pg_catalog.btrim(COALESCE(p_query, '')), 120), '');
  IF v_query IS NOT NULL THEN
    v_query := pg_catalog.replace(v_query, '\', '\\');
    v_query := pg_catalog.replace(v_query, '%', '\%');
    v_query := pg_catalog.replace(v_query, '_', '\_');
    v_query_pattern := '%' || v_query || '%';
  END IF;

  v_school := NULLIF(pg_catalog.left(pg_catalog.btrim(COALESCE(p_school, '')), 160), '');
  v_grade := NULLIF(pg_catalog.left(pg_catalog.btrim(COALESCE(p_grade, '')), 60), '');
  v_skill := NULLIF(pg_catalog.left(pg_catalog.btrim(COALESCE(p_skill, '')), 60), '');

  v_research := NULLIF(pg_catalog.left(pg_catalog.btrim(COALESCE(p_research, '')), 120), '');
  IF v_research IS NOT NULL THEN
    v_research := pg_catalog.replace(v_research, '\', '\\');
    v_research := pg_catalog.replace(v_research, '%', '\%');
    v_research := pg_catalog.replace(v_research, '_', '\_');
    v_research_pattern := '%' || v_research || '%';
  END IF;

  v_sort := pg_catalog.lower(pg_catalog.btrim(COALESCE(p_sort, 'recent')));
  IF v_sort NOT IN ('recent', 'name_asc', 'name_desc') THEN
    v_sort := 'recent';
  END IF;

  v_page := GREATEST(1, LEAST(10000, COALESCE(p_page, 1)));
  v_page_size := LEAST(24, GREATEST(1, COALESCE(p_page_size, 12)));
  v_offset := (v_page - 1) * v_page_size;

  RETURN QUERY
  WITH sanitized AS (
    -- Mask all hideable fields before any search, filter, sort, count, or card summary runs.
    SELECT
      p.slug,
      p.name,
      CASE
        WHEN 'school' = ANY (p.hidden_fields) THEN NULL::TEXT
        ELSE p.school
      END AS school,
      CASE
        WHEN 'grade' = ANY (p.hidden_fields) THEN NULL::TEXT
        ELSE p.grade
      END AS grade,
      p.headline,
      p.summary,
      CASE
        WHEN 'skills' = ANY (p.hidden_fields) THEN '{}'::TEXT[]
        ELSE p.skills
      END AS skills,
      CASE
        WHEN 'research' = ANY (p.hidden_fields)
          OR pg_catalog.jsonb_typeof(p.research) <> 'array' THEN '[]'::JSONB
        ELSE p.research
      END AS visible_research,
      CASE
        WHEN 'projects' = ANY (p.hidden_fields)
          OR pg_catalog.jsonb_typeof(p.projects) <> 'array' THEN '[]'::JSONB
        ELSE p.projects
      END AS visible_projects,
      CASE
        WHEN 'research' = ANY (p.hidden_fields)
          OR pg_catalog.jsonb_typeof(p.research) <> 'array' THEN '{}'::TEXT[]
        ELSE COALESCE(
          (
            SELECT pg_catalog.array_agg(rt.topic ORDER BY rt.ord)
            FROM (
              SELECT
                NULLIF(pg_catalog.btrim(elem.val->>'title'), '') AS topic,
                elem.ord
              FROM pg_catalog.jsonb_array_elements(p.research) WITH ORDINALITY AS elem(val, ord)
              WHERE pg_catalog.jsonb_typeof(elem.val) = 'object'
                AND pg_catalog.jsonb_typeof(elem.val->'title') = 'string'
            ) AS rt
            WHERE rt.topic IS NOT NULL
          ),
          '{}'::TEXT[]
        )
      END AS research_topics,
      CASE
        WHEN 'research' = ANY (p.hidden_fields)
          OR pg_catalog.jsonb_typeof(p.research) <> 'array' THEN 0
        ELSE COALESCE(
          (
            SELECT pg_catalog.count(*)::INTEGER
            FROM pg_catalog.jsonb_array_elements(p.research) AS elem(val)
            WHERE pg_catalog.jsonb_typeof(elem.val) = 'object'
          ),
          0
        )
      END AS research_count,
      CASE
        WHEN 'projects' = ANY (p.hidden_fields)
          OR pg_catalog.jsonb_typeof(p.projects) <> 'array' THEN 0
        ELSE COALESCE(
          (
            SELECT pg_catalog.count(*)::INTEGER
            FROM pg_catalog.jsonb_array_elements(p.projects) AS elem(val)
            WHERE pg_catalog.jsonb_typeof(elem.val) = 'object'
          ),
          0
        )
      END AS projects_count,
      p.published_at
    FROM public.profiles AS p
    WHERE p.is_public = TRUE
      AND p.public_consent = TRUE
      AND p.status = 'published'
      AND p.slug IS NOT NULL
      AND pg_catalog.length(pg_catalog.btrim(p.slug)) > 0
  ),
  filtered AS (
    SELECT
      s.slug,
      s.name,
      s.school,
      s.grade,
      s.headline,
      s.summary,
      s.skills,
      s.research_topics,
      s.research_count,
      s.projects_count,
      s.published_at
    FROM sanitized AS s
    WHERE
      (
        v_school IS NULL
        OR (
          s.school IS NOT NULL
          AND pg_catalog.lower(pg_catalog.btrim(s.school)) = pg_catalog.lower(v_school)
        )
      )
      AND (
        v_grade IS NULL
        OR (
          s.grade IS NOT NULL
          AND pg_catalog.lower(pg_catalog.btrim(s.grade)) = pg_catalog.lower(v_grade)
        )
      )
      AND (
        v_skill IS NULL
        OR EXISTS (
          SELECT 1
          FROM pg_catalog.unnest(s.skills) AS sk(val)
          WHERE pg_catalog.lower(pg_catalog.btrim(sk.val)) = pg_catalog.lower(v_skill)
        )
      )
      AND (
        v_research_pattern IS NULL
        OR EXISTS (
          SELECT 1
          FROM pg_catalog.jsonb_array_elements(s.visible_research) AS res(item)
          WHERE pg_catalog.jsonb_typeof(res.item) = 'object'
            AND (
              (pg_catalog.jsonb_typeof(res.item->'title') = 'string'
                AND (res.item->>'title') ILIKE v_research_pattern ESCAPE '\')
              OR (pg_catalog.jsonb_typeof(res.item->'question') = 'string'
                AND (res.item->>'question') ILIKE v_research_pattern ESCAPE '\')
              OR (pg_catalog.jsonb_typeof(res.item->'description') = 'string'
                AND (res.item->>'description') ILIKE v_research_pattern ESCAPE '\')
              OR (
                pg_catalog.jsonb_typeof(res.item->'methods') = 'array'
                AND EXISTS (
                  SELECT 1
                  FROM pg_catalog.jsonb_array_elements(res.item->'methods') AS m(val)
                  WHERE pg_catalog.jsonb_typeof(m.val) = 'string'
                    AND (m.val #>> '{}') ILIKE v_research_pattern ESCAPE '\'
                )
              )
            )
        )
      )
      AND (
        v_query_pattern IS NULL
        OR COALESCE(s.name, '') ILIKE v_query_pattern ESCAPE '\'
        OR COALESCE(s.headline, '') ILIKE v_query_pattern ESCAPE '\'
        OR COALESCE(s.summary, '') ILIKE v_query_pattern ESCAPE '\'
        OR COALESCE(s.school, '') ILIKE v_query_pattern ESCAPE '\'
        OR COALESCE(s.grade, '') ILIKE v_query_pattern ESCAPE '\'
        OR EXISTS (
          SELECT 1
          FROM pg_catalog.unnest(s.skills) AS sk2(val)
          WHERE sk2.val ILIKE v_query_pattern ESCAPE '\'
        )
        OR EXISTS (
          SELECT 1
          FROM pg_catalog.jsonb_array_elements(s.visible_research) AS res2(item)
          WHERE pg_catalog.jsonb_typeof(res2.item) = 'object'
            AND (
              (pg_catalog.jsonb_typeof(res2.item->'title') = 'string'
                AND (res2.item->>'title') ILIKE v_query_pattern ESCAPE '\')
              OR (pg_catalog.jsonb_typeof(res2.item->'question') = 'string'
                AND (res2.item->>'question') ILIKE v_query_pattern ESCAPE '\')
              OR (pg_catalog.jsonb_typeof(res2.item->'description') = 'string'
                AND (res2.item->>'description') ILIKE v_query_pattern ESCAPE '\')
              OR (
                pg_catalog.jsonb_typeof(res2.item->'methods') = 'array'
                AND EXISTS (
                  SELECT 1
                  FROM pg_catalog.jsonb_array_elements(res2.item->'methods') AS m2(val)
                  WHERE pg_catalog.jsonb_typeof(m2.val) = 'string'
                    AND (m2.val #>> '{}') ILIKE v_query_pattern ESCAPE '\'
                )
              )
            )
        )
        OR EXISTS (
          SELECT 1
          FROM pg_catalog.jsonb_array_elements(s.visible_projects) AS prj(item)
          WHERE pg_catalog.jsonb_typeof(prj.item) = 'object'
            AND (
              (pg_catalog.jsonb_typeof(prj.item->'title') = 'string'
                AND (prj.item->>'title') ILIKE v_query_pattern ESCAPE '\')
              OR (pg_catalog.jsonb_typeof(prj.item->'description') = 'string'
                AND (prj.item->>'description') ILIKE v_query_pattern ESCAPE '\')
              OR (pg_catalog.jsonb_typeof(prj.item->'role') = 'string'
                AND (prj.item->>'role') ILIKE v_query_pattern ESCAPE '\')
            )
        )
      )
  ),
  counted AS (
    SELECT pg_catalog.count(*)::BIGINT AS total_count
    FROM filtered
  ),
  paged AS (
    SELECT f.*
    FROM filtered AS f
    ORDER BY
      CASE WHEN v_sort = 'name_asc'  THEN pg_catalog.lower(COALESCE(f.name, '')) END ASC NULLS LAST,
      CASE WHEN v_sort = 'name_desc' THEN pg_catalog.lower(COALESCE(f.name, '')) END DESC NULLS LAST,
      CASE WHEN v_sort = 'recent'    THEN f.published_at END DESC NULLS LAST,
      f.slug ASC
    LIMIT v_page_size
    OFFSET v_offset
  )
  SELECT
    COALESCE(
      (
        SELECT pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'slug', p_row.slug,
            'name', p_row.name,
            'school', p_row.school,
            'grade', p_row.grade,
            'headline', p_row.headline,
            'summary', p_row.summary,
            'skills', p_row.skills,
            'research_topics', p_row.research_topics,
            'research_count', p_row.research_count,
            'projects_count', p_row.projects_count,
            'published_at', p_row.published_at
          )
          ORDER BY
            CASE WHEN v_sort = 'name_asc'  THEN pg_catalog.lower(COALESCE(p_row.name, '')) END ASC NULLS LAST,
            CASE WHEN v_sort = 'name_desc' THEN pg_catalog.lower(COALESCE(p_row.name, '')) END DESC NULLS LAST,
            CASE WHEN v_sort = 'recent'    THEN p_row.published_at END DESC NULLS LAST,
            p_row.slug ASC
        )
        FROM paged AS p_row
      ),
      '[]'::JSONB
    ) AS items,
    c.total_count,
    v_page AS page,
    v_page_size AS page_size,
    CASE
      WHEN c.total_count = 0 THEN 0
      ELSE ((c.total_count + v_page_size - 1) / v_page_size)::INTEGER
    END AS total_pages
  FROM counted AS c;
END;
$$;

ALTER FUNCTION public.get_public_directory(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER)
  OWNER TO postgres;

REVOKE ALL ON FUNCTION public.get_public_directory(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER)
  FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.get_public_directory(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER)
  TO anon, authenticated;

-- 4. Available directory filter facets (strictly excluding hidden fields).
CREATE OR REPLACE FUNCTION public.get_public_directory_filters()
RETURNS TABLE (
  schools TEXT[],
  grades TEXT[],
  skills TEXT[]
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH visible AS (
    SELECT
      CASE
        WHEN 'school' = ANY (p.hidden_fields) THEN NULL::TEXT
        ELSE NULLIF(pg_catalog.btrim(p.school), '')
      END AS school,
      CASE
        WHEN 'grade' = ANY (p.hidden_fields) THEN NULL::TEXT
        ELSE NULLIF(pg_catalog.btrim(p.grade), '')
      END AS grade,
      CASE
        WHEN 'skills' = ANY (p.hidden_fields) THEN '{}'::TEXT[]
        ELSE p.skills
      END AS skills
    FROM public.profiles AS p
    WHERE p.is_public = TRUE
      AND p.public_consent = TRUE
      AND p.status = 'published'
      AND p.slug IS NOT NULL
      AND pg_catalog.length(pg_catalog.btrim(p.slug)) > 0
  ),
  dedup_schools AS (
    SELECT DISTINCT ON (pg_catalog.lower(v.school)) v.school
    FROM visible AS v
    WHERE v.school IS NOT NULL
    ORDER BY pg_catalog.lower(v.school), v.school
  ),
  dedup_grades AS (
    SELECT DISTINCT ON (pg_catalog.lower(v.grade)) v.grade
    FROM visible AS v
    WHERE v.grade IS NOT NULL
    ORDER BY pg_catalog.lower(v.grade), v.grade
  ),
  dedup_skills AS (
    SELECT DISTINCT ON (pg_catalog.lower(sk.clean_val)) sk.clean_val
    FROM visible AS v
    CROSS JOIN LATERAL (
      SELECT NULLIF(pg_catalog.btrim(raw_skill), '') AS clean_val
      FROM pg_catalog.unnest(v.skills) AS u(raw_skill)
    ) AS sk
    WHERE sk.clean_val IS NOT NULL
    ORDER BY pg_catalog.lower(sk.clean_val), sk.clean_val
  )
  SELECT
    COALESCE(
      (SELECT pg_catalog.array_agg(ds.school ORDER BY pg_catalog.lower(ds.school), ds.school) FROM dedup_schools AS ds),
      '{}'::TEXT[]
    ) AS schools,
    COALESCE(
      (SELECT pg_catalog.array_agg(dg.grade ORDER BY pg_catalog.lower(dg.grade), dg.grade) FROM dedup_grades AS dg),
      '{}'::TEXT[]
    ) AS grades,
    COALESCE(
      (SELECT pg_catalog.array_agg(dsk.clean_val ORDER BY pg_catalog.lower(dsk.clean_val), dsk.clean_val) FROM dedup_skills AS dsk),
      '{}'::TEXT[]
    ) AS skills;
$$;

ALTER FUNCTION public.get_public_directory_filters()
  OWNER TO postgres;

REVOKE ALL ON FUNCTION public.get_public_directory_filters()
  FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.get_public_directory_filters()
  TO anon, authenticated;

-- 5. Sanitized single public profile lookup by slug with explicit nested JSON key allowlisting.
CREATE OR REPLACE FUNCTION public.get_public_profile_by_slug(
  p_slug TEXT
)
RETURNS TABLE (
  slug TEXT,
  name TEXT,
  school TEXT,
  grade TEXT,
  headline TEXT,
  summary TEXT,
  skills TEXT[],
  research JSONB,
  projects JSONB,
  links JSONB,
  published_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    p.slug,
    p.name,
    CASE
      WHEN 'school' = ANY (p.hidden_fields) THEN NULL::TEXT
      ELSE p.school
    END AS school,
    CASE
      WHEN 'grade' = ANY (p.hidden_fields) THEN NULL::TEXT
      ELSE p.grade
    END AS grade,
    p.headline,
    p.summary,
    CASE
      WHEN 'skills' = ANY (p.hidden_fields) THEN '{}'::TEXT[]
      ELSE p.skills
    END AS skills,
    CASE
      WHEN 'research' = ANY (p.hidden_fields)
        OR pg_catalog.jsonb_typeof(p.research) <> 'array' THEN '[]'::JSONB
      ELSE COALESCE(
        (
          SELECT pg_catalog.jsonb_agg(
            pg_catalog.jsonb_build_object(
              'title',
              CASE
                WHEN pg_catalog.jsonb_typeof(elem.val->'title') = 'string' THEN elem.val->>'title'
                ELSE ''
              END,
              'question',
              CASE
                WHEN pg_catalog.jsonb_typeof(elem.val->'question') = 'string' THEN elem.val->>'question'
                ELSE ''
              END,
              'description',
              CASE
                WHEN pg_catalog.jsonb_typeof(elem.val->'description') = 'string' THEN elem.val->>'description'
                ELSE ''
              END,
              'methods',
              CASE
                WHEN pg_catalog.jsonb_typeof(elem.val->'methods') = 'array' THEN COALESCE(
                  (
                    SELECT pg_catalog.jsonb_agg(m.item ORDER BY m.ord)
                    FROM pg_catalog.jsonb_array_elements(elem.val->'methods') WITH ORDINALITY AS m(item, ord)
                    WHERE pg_catalog.jsonb_typeof(m.item) = 'string'
                  ),
                  '[]'::JSONB
                )
                ELSE '[]'::JSONB
              END
            )
            ORDER BY elem.ord
          )
          FROM pg_catalog.jsonb_array_elements(p.research) WITH ORDINALITY AS elem(val, ord)
          WHERE pg_catalog.jsonb_typeof(elem.val) = 'object'
        ),
        '[]'::JSONB
      )
    END AS research,
    CASE
      WHEN 'projects' = ANY (p.hidden_fields)
        OR pg_catalog.jsonb_typeof(p.projects) <> 'array' THEN '[]'::JSONB
      ELSE COALESCE(
        (
          SELECT pg_catalog.jsonb_agg(
            pg_catalog.jsonb_build_object(
              'title',
              CASE
                WHEN pg_catalog.jsonb_typeof(elem.val->'title') = 'string' THEN elem.val->>'title'
                ELSE ''
              END,
              'description',
              CASE
                WHEN pg_catalog.jsonb_typeof(elem.val->'description') = 'string' THEN elem.val->>'description'
                ELSE ''
              END,
              'url',
              CASE
                WHEN pg_catalog.jsonb_typeof(elem.val->'url') = 'string'
                  AND pg_catalog.btrim(elem.val->>'url') ~* '^https?://'
                THEN pg_catalog.btrim(elem.val->>'url')
                ELSE NULL::TEXT
              END,
              'role',
              CASE
                WHEN pg_catalog.jsonb_typeof(elem.val->'role') = 'string'
                  AND NULLIF(pg_catalog.btrim(elem.val->>'role'), '') IS NOT NULL
                THEN pg_catalog.btrim(elem.val->>'role')
                ELSE NULL::TEXT
              END
            )
            ORDER BY elem.ord
          )
          FROM pg_catalog.jsonb_array_elements(p.projects) WITH ORDINALITY AS elem(val, ord)
          WHERE pg_catalog.jsonb_typeof(elem.val) = 'object'
        ),
        '[]'::JSONB
      )
    END AS projects,
    CASE
      WHEN 'links' = ANY (p.hidden_fields)
        OR pg_catalog.jsonb_typeof(p.links) <> 'object' THEN '{}'::JSONB
      ELSE pg_catalog.jsonb_build_object(
        'github',
        CASE
          WHEN pg_catalog.jsonb_typeof(p.links->'github') = 'string'
            AND pg_catalog.btrim(p.links->>'github') ~* '^https?://'
          THEN pg_catalog.btrim(p.links->>'github')
          ELSE NULL::TEXT
        END,
        'linkedin',
        CASE
          WHEN pg_catalog.jsonb_typeof(p.links->'linkedin') = 'string'
            AND pg_catalog.btrim(p.links->>'linkedin') ~* '^https?://'
          THEN pg_catalog.btrim(p.links->>'linkedin')
          ELSE NULL::TEXT
        END,
        'portfolio',
        CASE
          WHEN pg_catalog.jsonb_typeof(p.links->'portfolio') = 'string'
            AND pg_catalog.btrim(p.links->>'portfolio') ~* '^https?://'
          THEN pg_catalog.btrim(p.links->>'portfolio')
          ELSE NULL::TEXT
        END,
        'scholar',
        CASE
          WHEN pg_catalog.jsonb_typeof(p.links->'scholar') = 'string'
            AND pg_catalog.btrim(p.links->>'scholar') ~* '^https?://'
          THEN pg_catalog.btrim(p.links->>'scholar')
          ELSE NULL::TEXT
        END
      )
    END AS links,
    p.published_at
  FROM public.profiles AS p
  WHERE p.slug = pg_catalog.btrim(COALESCE(p_slug, ''))
    AND pg_catalog.length(pg_catalog.btrim(COALESCE(p_slug, ''))) > 0
    AND p.is_public = TRUE
    AND p.public_consent = TRUE
    AND p.status = 'published'
  LIMIT 1;
$$;

ALTER FUNCTION public.get_public_profile_by_slug(TEXT)
  OWNER TO postgres;

REVOKE ALL ON FUNCTION public.get_public_profile_by_slug(TEXT)
  FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.get_public_profile_by_slug(TEXT)
  TO anon, authenticated;

-- 6. Public sitemap slug projection (only currently visible profiles).
CREATE OR REPLACE FUNCTION public.get_public_profile_sitemap()
RETURNS TABLE (
  slug TEXT,
  published_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    p.slug,
    p.published_at
  FROM public.profiles AS p
  WHERE p.is_public = TRUE
    AND p.public_consent = TRUE
    AND p.status = 'published'
    AND p.slug IS NOT NULL
    AND pg_catalog.length(pg_catalog.btrim(p.slug)) > 0
  ORDER BY p.published_at DESC NULLS LAST, p.slug ASC;
$$;

ALTER FUNCTION public.get_public_profile_sitemap()
  OWNER TO postgres;

REVOKE ALL ON FUNCTION public.get_public_profile_sitemap()
  FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.get_public_profile_sitemap()
  TO anon, authenticated;
