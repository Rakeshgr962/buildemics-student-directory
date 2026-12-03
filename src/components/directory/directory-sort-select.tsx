"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DirectorySort, PublicDirectoryQuery } from "@/lib/directory/types";
import { buildDirectoryHref } from "@/lib/directory/urls";

interface DirectorySortSelectProps {
  currentQuery: PublicDirectoryQuery;
}

export function DirectorySortSelect({ currentQuery }: DirectorySortSelectProps) {
  const router = useRouter();
  const [sort, setSort] = useState<DirectorySort>(currentQuery.sort);

  function handleChange(nextSort: DirectorySort) {
    setSort(nextSort);
    const href = buildDirectoryHref({
      query: currentQuery.query,
      school: currentQuery.school,
      grade: currentQuery.grade,
      skill: currentQuery.skill,
      research: currentQuery.research,
      researchersOnly: currentQuery.researchersOnly,
      sort: nextSort,
      page: 1,
    });
    router.push(href);
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="directory-sort" className="text-xs font-medium text-muted">
        Sort
      </label>
      <select
        id="directory-sort"
        name="sort"
        value={sort}
        onChange={(e) => handleChange(e.target.value as DirectorySort)}
        className="min-h-[44px] rounded-input border border-border bg-white px-3 text-sm text-ink focus:border-spark focus:outline-none"
      >
        <option value="recent">Recently published</option>
        <option value="name_asc">Name (A–Z)</option>
        <option value="name_desc">Name (Z–A)</option>
      </select>
    </div>
  );
}

