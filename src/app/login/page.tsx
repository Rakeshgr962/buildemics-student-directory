import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { getAuthQueryErrorMessage } from "@/lib/auth/errors";
import { getSafeRedirectPath } from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: "Log in | Buildemics Student Directory",
  description:
    "Sign in to your Buildemics account to manage privacy consent and connect with PhD researchers and academic mentors.",
  robots: {
    index: false,
    follow: false,
  },
};

interface LoginPageProps {
  searchParams: Promise<{
    next?: string;
    error?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = getSafeRedirectPath(params.next, "/dashboard");
  const initialError = getAuthQueryErrorMessage(params.error);

  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-5">
          <SectionHeading
            as="h1"
            eyebrow="ACCOUNT ACCESS"
            heading="Sign in to Buildemics"
            description="Access your private workspace on Buildemics—the platform connecting school students exploring research with PhD researchers and academic mentors."
          />

          <Card variant="lavender" className="space-y-3 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-deep">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Private by default</span>
            </div>
            <p className="text-sm leading-relaxed text-ink">
              Signing in never exposes your email address or unpublished profile
              to the public directory. Public visibility requires both explicit
              consent and profile publication.
            </p>
          </Card>
        </div>

        <div className="lg:col-span-7 lg:w-full lg:max-w-lg lg:justify-self-end">
          <AuthForm
            mode="login"
            nextPath={nextPath}
            initialError={initialError}
          />
        </div>
      </div>
    </div>
  );
}
