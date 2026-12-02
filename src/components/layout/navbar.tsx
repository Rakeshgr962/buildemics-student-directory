"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex h-16 max-w-container items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            onClick={closeMenu}
            className="rounded-input text-xl font-semibold tracking-tight text-ink"
          >
            buildemics<span className="text-spark">.</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            <Link
              href="/directory"
              prefetch={false}
              className="rounded-input px-1 py-1 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              Directory
            </Link>
            <Link
              href="/#about"
              className="rounded-input px-1 py-1 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              About
            </Link>
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Button href="/login" prefetch={false} variant="ghost" size="sm">
            Log in
          </Button>
          <Button
            href="/create-profile"
            prefetch={false}
            variant="primary"
            size="sm"
          >
            Create profile
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-input border border-border bg-white text-ink transition-colors hover:bg-lavender hover:text-deep md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-white px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            <Link
              href="/directory"
              prefetch={false}
              onClick={closeMenu}
              className="rounded-input px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-lavender hover:text-deep"
            >
              Directory
            </Link>
            <Link
              href="/#about"
              onClick={closeMenu}
              className="rounded-input px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-lavender hover:text-deep"
            >
              About
            </Link>
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            <Button
              href="/login"
              prefetch={false}
              variant="secondary"
              className="w-full"
              onClick={closeMenu}
            >
              Log in
            </Button>
            <Button
              href="/create-profile"
              prefetch={false}
              variant="primary"
              className="w-full"
              onClick={closeMenu}
            >
              Create profile
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}

