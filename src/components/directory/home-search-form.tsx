"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HomeSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/students?q=${encodeURIComponent(trimmed)}` : "/students"
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search published student profiles"
      className="flex w-full max-w-xl flex-col gap-2 sm:flex-row"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <label htmlFor="home-directory-search" className="sr-only">
          Search students by topic, skill, or school
        </label>
        <input
          id="home-directory-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search topics, skills, or schools..."
          maxLength={120}
          className="min-h-[44px] w-full rounded-input border border-border bg-white pl-10 pr-3 text-sm text-ink placeholder:text-muted/80 focus:border-spark focus:outline-none"
        />
      </div>
      <Button type="submit" variant="primary" size="md">
        Search
      </Button>
    </form>
  );
}

