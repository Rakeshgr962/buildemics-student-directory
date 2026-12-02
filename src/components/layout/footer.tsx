import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto flex max-w-container flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="max-w-md space-y-2">
          <Link
            href="/"
            className="inline-block rounded-input text-lg font-semibold tracking-tight text-ink"
          >
            buildemics<span className="text-spark">.</span>
          </Link>
          <p className="text-sm leading-relaxed text-muted">
            An academic directory introducing emerging student researchers,
            active investigations, and project artifacts to PhD mentors.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-6 text-sm font-medium"
          >
            <Link
              href="/directory"
              prefetch={false}
              className="rounded-input py-1 text-muted transition-colors hover:text-ink"
            >
              Directory
            </Link>
            <Link
              href="/styleguide"
              className="rounded-input py-1 text-muted transition-colors hover:text-ink"
            >
              Styleguide
            </Link>
          </nav>
          <p className="text-xs text-muted">
            Phase 1 foundation · Design system &amp; static profile preview
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="h-2 w-full bg-footer-band" />
    </footer>
  );
}

