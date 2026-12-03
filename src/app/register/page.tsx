import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { getAuthQueryErrorMessage } from "@/lib/auth/errors";
import { getSafeRedirectPath } from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: "Create Account | Buildemics Student Directory",
  description:
    "Create your Buildemics account for school students exploring research and connecting with PhD researchers and academic mentors.",
  robots: {
    index: false,
    follow: false,
  },
};

interface RegisterPageProps {
  searchParams: Promise<{
    next?: string;
    error?: string;
  }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const nextPath = getSafeRedirectPath(params.next, "/dashboard");
  const initialError = getAuthQueryErrorMessage(params.error);

  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-5">
          <SectionHeading
            as="h1"
            eyebrow="STUDENT ONBOARDING"
            heading="Create your Buildemics account"
            description="Join Buildemics, connecting school students exploring research with PhD researchers and academic mentors. Register with email or GitHub to initialize a private, unpublished profile."
          />

          <Card variant="lavender" className="space-y-3 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-deep">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>What happens when you register</span>
            </div>
            <ul className="space-y-2 text-sm leading-relaxed text-ink">
              <li>1. Your profile starts empty, unpublished, and private.</li>
              <li>2. Directory consent defaults to off until you enable it.</li>
              <li>3. Your email remains private inside authentication records.</li>
            </ul>
          </Card>
        </div>

        <div className="lg:col-span-7 lg:w-full lg:max-w-lg lg:justify-self-end">
          <AuthForm
            mode="register"
            nextPath={nextPath}
            initialError={initialError}
          />
        </div>
      </div>
    </div>
  );
}
