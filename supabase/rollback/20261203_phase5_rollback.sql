-- Rollback for 20261203120000_phase5_researcher_badge_and_ordering.sql
-- Exact definitions captured from production pg_get_functiondef on 2026-12-03.

BEGIN;

DROP INDEX IF EXISTS public.profiles_public_researcher_published_at_idx;

CREATE OR REPLACE FUNCTION public.get_public_directory(p_query text DEFAULT NULL::text, p_school text DEFAULT NULL::text, p_grade text DEFAULT NULL::text, p_skill text DEFAULT NULL::text, p_research text DEFAULT NULL::text, p_sort text DEFAULT 'recent'::text, p_page integer DEFAULT 1, p_page_size integer DEFAULT 12)
 RETURNS TABLE(items jsonb, total_count bigint, page integer, page_size integer, total_pages integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
$function$;

ALTER FUNCTION public.get_public_directory(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.get_public_directory(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_public_directory(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) TO anon, authenticated;

DROP FUNCTION IF EXISTS public.get_public_profile_by_slug(TEXT);

CREATE OR REPLACE FUNCTION public.get_public_profile_by_slug(p_slug text)
 RETURNS TABLE(slug text, name text, school text, grade text, headline text, summary text, skills text[], research jsonb, projects jsonb, links jsonb, published_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
$function$;

ALTER FUNCTION public.get_public_profile_by_slug(TEXT) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.get_public_profile_by_slug(TEXT) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_public_profile_by_slug(TEXT) TO anon, authenticated;

COMMIT;
