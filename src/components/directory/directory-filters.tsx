"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type {
  DirectorySort,
  PublicDirectoryFilters,
  PublicDirectoryQuery,
} from "@/lib/directory/types";
import {
  buildDirectoryHref,
  hasActiveDirectoryFilters,
} from "@/lib/directory/urls";

interface DirectoryFiltersProps {
  currentQuery: PublicDirectoryQuery;
  currentHref: string;
  availableFilters: PublicDirectoryFilters;
}

const INPUT_CLASS =
  "h-10 w-full min-w-0 rounded-input border border-border bg-white px-3 text-sm text-ink placeholder:text-muted/75 focus:border-spark focus:outline-none";

export function DirectoryFilters({
  currentQuery,
  currentHref,
  availableFilters,
}: DirectoryFiltersProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const [keyword, setKeyword] = useState(currentQuery.query ?? "");
  const [research, setResearch] = useState(currentQuery.research ?? "");
  const [school, setSchool] = useState(currentQuery.school ?? "");
  const [grade, setGrade] = useState(currentQuery.grade ?? "");
  const [skill, setSkill] = useState(currentQuery.skill ?? "");
  const [sort, setSort] = useState<DirectorySort>(currentQuery.sort);

  useEffect(() => {
    setKeyword(currentQuery.query ?? "");
    setResearch(currentQuery.research ?? "");
    setSchool(currentQuery.school ?? "");
    setGrade(currentQuery.grade ?? "");
    setSkill(currentQuery.skill ?? "");
    setSort(currentQuery.sort);
    setIsPending(false);
  }, [
    currentHref,
    currentQuery.query,
    currentQuery.research,
    currentQuery.school,
    currentQuery.grade,
    currentQuery.skill,
    currentQuery.sort,
  ]);

  function navigateWith(overrides: {
    query?: string | null;
    research?: string | null;
    school?: string | null;
    grade?: string | null;
    skill?: string | null;
    sort?: DirectorySort;
  }) {
    const href = buildDirectoryHref({
      query: overrides.query !== undefined ? overrides.query : keyword,
      research:
        overrides.research !== undefined ? overrides.research : research,
      school: overrides.school !== undefined ? overrides.school : school,
      grade: overrides.grade !== undefined ? overrides.grade : grade,
      skill: overrides.skill !== undefined ? overrides.skill : skill,
      sort: overrides.sort !== undefined ? overrides.sort : sort,
      page: 1,
    });

    if (href === currentHref) {
      setIsPending(false);
      return;
    }

    setIsPending(true);
    router.push(href);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigateWith({});
  }

  function handleReset() {
    setKeyword("");
    setResearch("");
    setSchool("");
    setGrade("");
    setSkill("");
    setSort("recent");
    if (currentHref === "/students") {
      setIsPending(false);
      return;
    }
    setIsPending(true);
    router.push("/students");
  }

  const anyActive = hasActiveDirectoryFilters(currentQuery);

  const activeChips: Array<{
    key: string;
    label: string;
    clear: () => void;
  }> = [];

  if (currentQuery.query) {
    activeChips.push({
      key: "q",
      label: `Search: "${currentQuery.query}"`,
      clear: () => {
        setKeyword("");
        navigateWith({ query: null });
      },
    });
  }
  if (currentQuery.research) {
    activeChips.push({
      key: "research",
      label: `Research: "${currentQuery.research}"`,
      clear: () => {
        setResearch("");
        navigateWith({ research: null });
      },
    });
  }
  if (currentQuery.school) {
    activeChips.push({
      key: "school",
      label: `School: ${currentQuery.school}`,
      clear: () => {
        setSchool("");
        navigateWith({ school: null });
      },
    });
  }
  if (currentQuery.grade) {
    activeChips.push({
      key: "grade",
      label: `Grade: ${currentQuery.grade}`,
      clear: () => {
        setGrade("");
        navigateWith({ grade: null });
      },
    });
  }
  if (currentQuery.skill) {
    activeChips.push({
      key: "skill",
      label: `Skill: ${currentQuery.skill}`,
      clear: () => {
        setSkill("");
        navigateWith({ skill: null });
      },
    });
  }

  return (
    <Card className="p-5 sm:p-6">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Filter published student profiles"
        className="space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-5">
            <label
              htmlFor="directory-search"
              className="block text-xs font-medium text-ink"
            >
              Keyword search
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="directory-search"
                name="q"
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Name, headline, skill, or project..."
                maxLength={120}
                className={`${INPUT_CLASS} pl-9`}
              />
            </div>
          </div>

          <div className="space-y-1.5 md:col-span-4">
            <label
              htmlFor="directory-research"
              className="block text-xs font-medium text-ink"
            >
              Research area
            </label>
            <input
              id="directory-research"
              name="research"
              type="search"
              value={research}
              onChange={(e) => setResearch(e.target.value)}
              placeholder="e.g. genomics, climate, NLP..."
              maxLength={120}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5 md:col-span-3">
            <label
              htmlFor="directory-sort"
              className="block text-xs font-medium text-ink"
            >
              Sort by
            </label>
            <select
              id="directory-sort"
              name="sort"
              value={sort}
              onChange={(e) => {
                const nextSort = e.target.value as DirectorySort;
                setSort(nextSort);
                navigateWith({ sort: nextSort });
              }}
              className={INPUT_CLASS}
            >
              <option value="recent">Recently published</option>
              <option value="name_asc">Name (A–Z)</option>
              <option value="name_desc">Name (Z–A)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-4">
            <label
              htmlFor="directory-school"
              className="block text-xs font-medium text-ink"
            >
              School
            </label>
            <select
              id="directory-school"
              name="school"
              value={school}
              onChange={(e) => {
                const nextSchool = e.target.value;
                setSchool(nextSchool);
                navigateWith({ school: nextSchool || null });
              }}
              className={INPUT_CLASS}
            >
              <option value="">All schools</option>
              {availableFilters.schools.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-3">
            <label
              htmlFor="directory-grade"
              className="block text-xs font-medium text-ink"
            >
              Grade
            </label>
            <select
              id="directory-grade"
              name="grade"
              value={grade}
              onChange={(e) => {
                const nextGrade = e.target.value;
                setGrade(nextGrade);
                navigateWith({ grade: nextGrade || null });
              }}
              className={INPUT_CLASS}
            >
              <option value="">All grades</option>
              {availableFilters.grades.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-3">
            <label
              htmlFor="directory-skill"
              className="block text-xs font-medium text-ink"
            >
              Skill
            </label>
            <select
              id="directory-skill"
              name="skill"
              value={skill}
              onChange={(e) => {
                const nextSkill = e.target.value;
                setSkill(nextSkill);
                navigateWith({ skill: nextSkill || null });
              }}
              className={INPUT_CLASS}
            >
              <option value="">All skills</option>
              {availableFilters.skills.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isPending}
              className="w-full"
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              )}
              Apply
            </Button>
          </div>
        </div>

        {activeChips.length > 0 || anyActive || isPending ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 rounded-full border border-lilac/45 bg-lavender px-3 py-1 text-xs font-medium text-deep transition-colors hover:border-spark"
                >
                  <span>{chip.label}</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ))}
              {isPending ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Updating results...
                </span>
              ) : null}
            </div>

            {anyActive ? (
              <button
                type="button"
                onClick={handleReset}
                disabled={isPending}
                className="rounded-input px-2 py-1 text-xs font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                Reset all
              </button>
            ) : null}
          </div>
        ) : null}
      </form>
    </Card>
  );
}

