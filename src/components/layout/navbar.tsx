"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, LogOut, Menu, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export interface NavbarUser {
  id: string;
  email: string | null;
  name: string | null;
}

interface NavbarProps {
  initialUser: NavbarUser | null;
}

function getUserDisplayName(user: NavbarUser): string {
  if (user.name && user.name.trim().length > 0) {
    return user.name.trim();
  }
  if (user.email) {
    return user.email.split("@")[0];
  }
  return "Account";
}

function extractMetadataName(
  metadata: Record<string, unknown> | undefined
): string | null {
  if (!metadata) return null;
  const candidates = [
    metadata.full_name,
    metadata.name,
    metadata.preferred_username,
    metadata.user_name,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }
  return null;
}

export function Navbar({ initialUser }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<NavbarUser | null>(initialUser);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLogoutError(null);
      if (!session?.user) {
        setUser(null);
        return;
      }

      const sessionUser = session.user;
      setUser((prev) => ({
        id: sessionUser.id,
        email: sessionUser.email ?? null,
        name:
          (prev?.id === sessionUser.id ? prev.name : null) ??
          extractMetadataName(sessionUser.user_metadata),
      }));
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const closeMenu = () => setMobileOpen(false);

  async function handleLogout() {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        setLogoutError("Unable to sign out. Please try again.");
        return;
      }
      setUser(null);
      closeMenu();
      if (pathname.startsWith("/dashboard")) {
        router.push("/login");
      }
      router.refresh();
    } catch {
      setLogoutError("Unable to sign out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  const displayName = user ? getUserDisplayName(user) : null;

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
              href="/students"
              className={`rounded-input px-1 py-1 text-sm font-medium transition-colors ${
                pathname === "/students" || pathname.startsWith("/students/")
                  ? "text-deep"
                  : "text-muted hover:text-ink"
              }`}
            >
              Directory
            </Link>
            <Link
              href="/#about"
              className="rounded-input px-1 py-1 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              About
            </Link>
            {user ? (
              <Link
                href="/dashboard"
                className={`rounded-input px-1 py-1 text-sm font-medium transition-colors ${
                  pathname.startsWith("/dashboard")
                    ? "text-deep"
                    : "text-muted hover:text-ink"
                }`}
              >
                Dashboard
              </Link>
            ) : null}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user && displayName ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-input px-2 py-1 text-sm font-medium text-ink transition-colors hover:bg-lavender hover:text-deep"
              >
                <Avatar name={displayName} size="sm" />
                <span className="max-w-[140px] truncate">{displayName}</span>
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {isLoggingOut ? "Signing out..." : "Log out"}
              </Button>
            </>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button href="/register" variant="primary" size="sm">
                Create profile
              </Button>
            </>
          )}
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
              href="/students"
              onClick={closeMenu}
              className={`rounded-input px-3 py-2 text-sm font-medium transition-colors hover:bg-lavender hover:text-deep ${
                pathname === "/students" || pathname.startsWith("/students/")
                  ? "bg-lavender text-deep"
                  : "text-ink"
              }`}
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
            {user ? (
              <Link
                href="/dashboard"
                onClick={closeMenu}
                className="rounded-input px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-lavender hover:text-deep"
              >
                Dashboard
              </Link>
            ) : null}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            {user && displayName ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-input px-3 py-2 text-sm font-medium text-ink hover:bg-lavender"
                >
                  <Avatar name={displayName} size="sm" />
                  <span className="truncate">{displayName}</span>
                </Link>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {isLoggingOut ? "Signing out..." : "Log out"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  href="/login"
                  variant="secondary"
                  className="w-full"
                  onClick={closeMenu}
                >
                  Log in
                </Button>
                <Button
                  href="/register"
                  variant="primary"
                  className="w-full"
                  onClick={closeMenu}
                >
                  Create profile
                </Button>
              </>
            )}
          </div>
        </div>
      ) : null}

      {logoutError ? (
        <div
          role="alert"
          className="border-t border-[#E5B8B8] bg-[#FDF4F4] px-4 py-2 text-xs text-[#7A1F1F]"
        >
          <div className="mx-auto flex max-w-container items-center gap-2 sm:px-2">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{logoutError}</span>
          </div>
        </div>
      ) : null}
    </header>
  );
}
