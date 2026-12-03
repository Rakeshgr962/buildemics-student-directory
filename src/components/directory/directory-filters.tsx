"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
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

type PopoverKey = "grade" | "skill" | "research" | "school" | null;

export function DirectoryFilters({
  currentQuery,
  currentHref,
  availableFilters,
}: DirectoryFiltersProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);

  const [isPending, setIsPending] = useState(false);
  const [keyword, setKeyword] = useState(currentQuery.query ?? "");
  const [researchInput, setResearchInput] = useState(currentQuery.research ?? "");
  const [openPopover, setOpenPopover] = useState<PopoverKey>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  useEffect(() => {
    setKeyword(currentQuery.query ?? "");
    setResearchInput(currentQuery.research ?? "");
    setIsPending(false);
  }, [currentHref, currentQuery.query, currentQuery.research]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenPopover(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPopover(null);
        setMobileSheetOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function navigateWith(overrides: {
    query?: string | null;
    research?: string | null;
    school?: string | null;
    grade?: string | null;
    skill?: string | null;
    researchersOnly?: boolean;
  }) {
    const href = buildDirectoryHref({
      query: overrides.query !== undefined ? overrides.query : keyword,
      research:
        overrides.research !== undefined ? overrides.research : researchInput,
      school:
        overrides.school !== undefined ? overrides.school : currentQuery.school,
      grade:
        overrides.grade !== undefined ? overrides.grade : currentQuery.grade,
      skill:
        overrides.skill !== undefined ? overrides.skill : currentQuery.skill,
      researchersOnly:
        overrides.researchersOnly !== undefined
          ? overrides.researchersOnly
          : currentQuery.researchersOnly,
      sort: currentQuery.sort,
      page: 1,
    });

    if (href === currentHref) {
      setIsPending(false);
      return;
    }

    setIsPending(true);
    router.push(href);
  }

  function handleSearchChange(nextValue: string) {
    setKeyword(nextValue);
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      navigateWith({ query: nextValue || null });
    }, 300);
  }

  function handleClearAll() {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    setKeyword("");
    setResearchInput("");
    setOpenPopover(null);
    setMobileSheetOpen(false);
    if (currentHref === "/students") {
      setIsPending(false);
      return;
    }
    setIsPending(true);
    router.push("/students");
  }

  const activeChips: Array<{
    key: string;
    label: string;
    clear: () => void;
  }> = [];

  if (currentQuery.query) {
    activeChips.push({
      key: "q",
      label: `Search: ${currentQuery.query}`,
      clear: () => {
        setKeyword("");
        navigateWith({ query: null });
      },
    });
  }
  if (currentQuery.researchersOnly) {
    activeChips.push({
      key: "researchers",
      label: "Buildemics Researchers",
      clear: () => navigateWith({ researchersOnly: false }),
    });
  }
  if (currentQuery.grade) {
    activeChips.push({
      key: "grade",
      label: `Grade: ${currentQuery.grade}`,
      clear: () => navigateWith({ grade: null }),
    });
  }
  if (currentQuery.skill) {
    activeChips.push({
      key: "skill",
      label: `Skill: ${currentQuery.skill}`,
      clear: () => navigateWith({ skill: null }),
    });
  }
  if (currentQuery.research) {
    activeChips.push({
      key: "research",
      label: `Research: ${currentQuery.research}`,
      clear: () => {
        setResearchInput("");
        navigateWith({ research: null });
      },
    });
  }
  if (currentQuery.school) {
    activeChips.push({
      key: "school",
      label: `School: ${currentQuery.school}`,
      clear: () => navigateWith({ school: null }),
    });
  }

  const anyActive = hasActiveDirectoryFilters(currentQuery);
  const mobileFilterCount =
    (currentQuery.grade ? 1 : 0) +
    (currentQuery.skill ? 1 : 0) +
    (currentQuery.research ? 1 : 0) +
    (currentQuery.school ? 1 : 0);

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Sticky mobile search + desktop prominent search */}
      <div className="sticky top-0 z-20 -mx-4 border-b border-border bg-chalk/95 px-4 py-3 backdrop-blur-sm sm:static sm:mx-0 sm:border-b-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="directory-search" className="sr-only">
              Search students
            </label>
            <input
              id="directory-search"
              name="q"
              type="search"
              value={keyword}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by name, research topic, skill, or school..."
              maxLength={120}
              className="min-h-[44px] w-full rounded-input border border-border bg-white pl-10 pr-10 text-sm text-ink placeholder:text-muted/80 focus:border-spark focus:outline-none"
            />
            {isPending ? (
              <Loader2
                className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-spark"
                aria-hidden="true"
              />
            ) : keyword ? (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-input text-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-input border border-border bg-white px-3.5 text-sm font-medium text-ink transition-colors hover:border-spark sm:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filters</span>
            {mobileFilterCount > 0 ? (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-spark px-1.5 text-xs font-semibold text-white">
                {mobileFilterCount}
              </span>
            ) : null}
          </button>
        </div>

        {/* Mobile Researchers toggle chip */}
        <div className="mt-2.5 flex items-center gap-2 sm:hidden">
          <button
            type="button"
            aria-pressed={currentQuery.researchersOnly}
            onClick={() =>
              navigateWith({ researchersOnly: !currentQuery.researchersOnly })
            }
            className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-sm font-medium transition-colors ${
              currentQuery.researchersOnly
                ? "border-spark bg-lavender text-deep"
                : "border-border bg-white text-ink hover:border-spark"
            }`}
          >
            Researchers
          </button>
        </div>
      </div>

      {/* Desktop filter popovers + Researchers toggle */}
      <div className="hidden flex-wrap items-center gap-2 sm:flex">
        {/* Grade popover */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openPopover === "grade"}
            onClick={() =>
              setOpenPopover((prev) => (prev === "grade" ? null : "grade"))
            }
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-input border px-3.5 text-sm font-medium transition-colors ${
              currentQuery.grade
                ? "border-spark bg-lavender text-deep"
                : "border-border bg-white text-ink hover:border-spark"
            }`}
          >
            <span>{currentQuery.grade ? `Grade: ${currentQuery.grade}` : "Grade"}</span>
            <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
          </button>

          {openPopover === "grade" ? (
            <div
              role="dialog"
              aria-label="Filter by grade"
              className="absolute left-0 top-full z-30 mt-1.5 max-h-64 w-56 overflow-y-auto rounded-card border border-border bg-white p-1.5"
            >
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  navigateWith({ grade: null });
                }}
                className="flex min-h-[44px] w-full items-center rounded-input px-3 text-left text-sm text-muted hover:bg-chalk hover:text-ink"
              >
                All grades
              </button>
              {availableFilters.grades.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setOpenPopover(null);
                    navigateWith({ grade: g });
                  }}
                  className={`flex min-h-[44px] w-full items-center rounded-input px-3 text-left text-sm ${
                    currentQuery.grade === g
                      ? "bg-lavender font-medium text-deep"
                      : "text-ink hover:bg-chalk"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Skill popover */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openPopover === "skill"}
            onClick={() =>
              setOpenPopover((prev) => (prev === "skill" ? null : "skill"))
            }
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-input border px-3.5 text-sm font-medium transition-colors ${
              currentQuery.skill
                ? "border-spark bg-lavender text-deep"
                : "border-border bg-white text-ink hover:border-spark"
            }`}
          >
            <span>{currentQuery.skill ? `Skill: ${currentQuery.skill}` : "Skill"}</span>
            <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
          </button>

          {openPopover === "skill" ? (
            <div
              role="dialog"
              aria-label="Filter by skill"
              className="absolute left-0 top-full z-30 mt-1.5 max-h-64 w-64 overflow-y-auto rounded-card border border-border bg-white p-1.5"
            >
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  navigateWith({ skill: null });
                }}
                className="flex min-h-[44px] w-full items-center rounded-input px-3 text-left text-sm text-muted hover:bg-chalk hover:text-ink"
              >
                All skills
              </button>
              {availableFilters.skills.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => {
                    setOpenPopover(null);
                    navigateWith({ skill: sk });
                  }}
                  className={`flex min-h-[44px] w-full items-center rounded-input px-3 text-left text-sm ${
                    currentQuery.skill === sk
                      ? "bg-lavender font-medium text-deep"
                      : "text-ink hover:bg-chalk"
                  }`}
                >
                  {sk}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Research area popover */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openPopover === "research"}
            onClick={() =>
              setOpenPopover((prev) => (prev === "research" ? null : "research"))
            }
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-input border px-3.5 text-sm font-medium transition-colors ${
              currentQuery.research
                ? "border-spark bg-lavender text-deep"
                : "border-border bg-white text-ink hover:border-spark"
            }`}
          >
            <span>
              {currentQuery.research
                ? `Research: ${currentQuery.research}`
                : "Research area"}
            </span>
            <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
          </button>

          {openPopover === "research" ? (
            <div
              role="dialog"
              aria-label="Filter by research area"
              className="absolute left-0 top-full z-30 mt-1.5 w-72 rounded-card border border-border bg-white p-3"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setOpenPopover(null);
                  navigateWith({ research: researchInput.trim() || null });
                }}
                className="space-y-2.5"
              >
                <label
                  htmlFor="popover-research"
                  className="block text-xs font-medium text-ink"
                >
                  Topic, question, or method
                </label>
                <input
                  id="popover-research"
                  type="search"
                  value={researchInput}
                  onChange={(e) => setResearchInput(e.target.value)}
                  placeholder="e.g. genomics, climate, EEG..."
                  maxLength={120}
                  className="min-h-[44px] w-full rounded-input border border-border bg-white px-3 text-sm text-ink placeholder:text-muted/80 focus:border-spark focus:outline-none"
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setResearchInput("");
                      setOpenPopover(null);
                      navigateWith({ research: null });
                    }}
                    className="min-h-[44px] px-2 text-xs font-medium text-muted hover:text-ink"
                  >
                    Clear
                  </button>
                  <Button type="submit" variant="primary" size="sm">
                    Filter
                  </Button>
                </div>
              </form>
            </div>
          ) : null}
        </div>

        {/* School popover */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openPopover === "school"}
            onClick={() =>
              setOpenPopover((prev) => (prev === "school" ? null : "school"))
            }
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-input border px-3.5 text-sm font-medium transition-colors ${
              currentQuery.school
                ? "border-spark bg-lavender text-deep"
                : "border-border bg-white text-ink hover:border-spark"
            }`}
          >
            <span>
              {currentQuery.school ? `School: ${currentQuery.school}` : "School"}
            </span>
            <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
          </button>

          {openPopover === "school" ? (
            <div
              role="dialog"
              aria-label="Filter by school"
              className="absolute left-0 top-full z-30 mt-1.5 max-h-64 w-72 overflow-y-auto rounded-card border border-border bg-white p-1.5"
            >
              <button
                type="button"
                onClick={() => {
                  setOpenPopover(null);
                  navigateWith({ school: null });
                }}
                className="flex min-h-[44px] w-full items-center rounded-input px-3 text-left text-sm text-muted hover:bg-chalk hover:text-ink"
              >
                All schools
              </button>
              {availableFilters.schools.map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => {
                    setOpenPopover(null);
                    navigateWith({ school: sc });
                  }}
                  className={`flex min-h-[44px] w-full items-center rounded-input px-3 text-left text-sm ${
                    currentQuery.school === sc
                      ? "bg-lavender font-medium text-deep"
                      : "text-ink hover:bg-chalk"
                  }`}
                >
                  {sc}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Researchers toggle chip */}
        <button
          type="button"
          aria-pressed={currentQuery.researchersOnly}
          onClick={() =>
            navigateWith({ researchersOnly: !currentQuery.researchersOnly })
          }
          className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-sm font-medium transition-colors ${
            currentQuery.researchersOnly
              ? "border-spark bg-lavender text-deep"
              : "border-border bg-white text-ink hover:border-spark"
          }`}
        >
          Researchers
        </button>
      </div>

      {/* Removable active-filter chips + Clear all */}
      {activeChips.length > 0 || anyActive ? (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-lilac/45 bg-lavender px-3.5 text-xs font-medium text-deep transition-colors hover:border-spark"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          {anyActive ? (
            <button
              type="button"
              onClick={handleClearAll}
              className="min-h-[44px] px-2 text-xs font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Clear all
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Mobile bottom sheet for filters */}
      {mobileSheetOpen ? (
        <div className="fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label="Directory filters">
          <div
            className="fixed inset-0 bg-ink/40"
            onClick={() => setMobileSheetOpen(false)}
          />
          <div className="fixed inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-border bg-white p-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-semibold text-ink">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close filters"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-input text-muted hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="mobile-grade" className="block text-xs font-medium text-ink">
                  Grade
                </label>
                <select
                  id="mobile-grade"
                  value={currentQuery.grade ?? ""}
                  onChange={(e) => navigateWith({ grade: e.target.value || null })}
                  className="min-h-[44px] w-full rounded-input border border-border bg-white px-3 text-sm text-ink focus:border-spark focus:outline-none"
                >
                  <option value="">All grades</option>
                  {availableFilters.grades.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="mobile-skill" className="block text-xs font-medium text-ink">
                  Skill
                </label>
                <select
                  id="mobile-skill"
                  value={currentQuery.skill ?? ""}
                  onChange={(e) => navigateWith({ skill: e.target.value || null })}
                  className="min-h-[44px] w-full rounded-input border border-border bg-white px-3 text-sm text-ink focus:border-spark focus:outline-none"
                >
                  <option value="">All skills</option>
                  {availableFilters.skills.map((sk) => (
                    <option key={sk} value={sk}>
                      {sk}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="mobile-research" className="block text-xs font-medium text-ink">
                  Research area
                </label>
                <input
                  id="mobile-research"
                  type="search"
                  value={researchInput}
                  onChange={(e) => setResearchInput(e.target.value)}
                  placeholder="e.g. genomics, climate..."
                  maxLength={120}
                  className="min-h-[44px] w-full rounded-input border border-border bg-white px-3 text-sm text-ink focus:border-spark focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="mobile-school" className="block text-xs font-medium text-ink">
                  School
                </label>
                <select
                  id="mobile-school"
                  value={currentQuery.school ?? ""}
                  onChange={(e) => navigateWith({ school: e.target.value || null })}
                  className="min-h-[44px] w-full rounded-input border border-border bg-white px-3 text-sm text-ink focus:border-spark focus:outline-none"
                >
                  <option value="">All schools</option>
                  {availableFilters.schools.map((sc) => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
              <button
                type="button"
                onClick={handleClearAll}
                className="min-h-[44px] px-3 text-sm font-medium text-muted hover:text-ink"
              >
                Clear all
              </button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => {
                  setMobileSheetOpen(false);
                  if (researchInput.trim() !== (currentQuery.research ?? "")) {
                    navigateWith({ research: researchInput.trim() || null });
                  }
                }}
              >
                Show results
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
