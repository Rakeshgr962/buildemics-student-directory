import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar, type NavbarUser } from "@/components/layout/navbar";
import { getSiteUrl } from "@/lib/seo/site-url";
import { createClient } from "@/lib/supabase/server";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: "Buildemics Student Directory",
  description:
    "Discover students exploring research and connecting with academic mentors.",
};

function getMetadataName(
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

async function getInitialNavbarUser(): Promise<NavbarUser | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", user.id)
      .maybeSingle<{ name: string | null }>();

    return {
      id: user.id,
      email: user.email ?? null,
      name: profile?.name?.trim() || getMetadataName(user.user_metadata),
    };
  } catch {
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialUser = await getInitialNavbarUser();

  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-chalk font-sans text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-input focus:bg-spark focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        <Navbar initialUser={initialUser} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
