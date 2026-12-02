"use client";

import { useEffect, useState, useTransition } from "react";
import { AlertCircle, CheckCircle2, Loader2, Shield } from "lucide-react";
import { updatePublicConsentAction } from "@/app/dashboard/actions";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface ConsentControlProps {
  initialConsent: boolean;
  initialIsPublic: boolean;
  initialConsentUpdatedAt: string | null;
}

function formatConsentDate(iso: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function ConsentControl({
  initialConsent,
  initialIsPublic,
  initialConsentUpdatedAt,
}: ConsentControlProps) {
  const [consent, setConsent] = useState(initialConsent);
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [consentUpdatedAt, setConsentUpdatedAt] = useState<string | null>(
    initialConsentUpdatedAt
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setConsent(initialConsent);
    setIsPublic(initialIsPublic);
    setConsentUpdatedAt(initialConsentUpdatedAt);
  }, [initialConsent, initialIsPublic, initialConsentUpdatedAt]);

  function handleToggle() {
    const nextValue = !consent;
    setErrorMessage(null);
    setStatusMessage(null);

    startTransition(async () => {
      const result = await updatePublicConsentAction(nextValue);

      if (!result.ok) {
        setErrorMessage(
          result.error ?? "Unable to update consent preference."
        );
        return;
      }

      const updatedConsent = result.publicConsent ?? nextValue;
      const updatedPublic = result.isPublic ?? false;

      setConsent(updatedConsent);
      setIsPublic(updatedPublic);
      setConsentUpdatedAt(result.consentUpdatedAt ?? null);
      setStatusMessage(
        updatedConsent
          ? "Consent recorded. Your profile remains private and unpublished until Phase 3 publishing."
          : "Consent withdrawn. Public visibility is immediately disabled."
      );
    });
  }

  const formattedUpdatedAt = formatConsentDate(consentUpdatedAt);

  return (
    <Card className="p-6 sm:p-8">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-spark" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-ink">
                Public Directory Consent
              </h2>
            </div>
            <p className="text-sm text-muted">
              Explicit permission for search indexing and public directory
              visibility.
            </p>
          </div>

          <Badge>
            {consent ? "Consent Granted" : "Consent Off (Default)"}
          </Badge>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-ink">
          <p>
            Enabling consent permits your student profile to become{" "}
            <strong className="font-semibold">
              publicly searchable and indexed
            </strong>{" "}
            once you explicitly publish it.
          </p>
          <ul className="space-y-2 rounded-input border border-border bg-chalk p-4 text-sm text-muted">
            <li>
              <strong className="font-medium text-ink">
                Does not auto-publish:
              </strong>{" "}
              Turning consent on does not publish an empty or draft profile.
              Your record stays private until you publish in Phase 3.
            </li>
            <li>
              <strong className="font-medium text-ink">
                Immediate withdrawal:
              </strong>{" "}
              Turning consent off immediately sets public visibility to{" "}
              <span className="font-medium text-ink">false</span> and removes
              public read access.
            </li>
            <li>
              <strong className="font-medium text-ink">Email privacy:</strong>{" "}
              Your account email address is never stored on public profile rows
              or exposed publicly.
            </li>
          </ul>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-input border border-[#E5B8B8] bg-[#FDF4F4] p-3.5 text-sm text-[#7A1F1F]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {statusMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-input border border-lilac/50 bg-lavender p-3.5 text-sm text-deep"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        ) : null}

        <div className="flex flex-col justify-between gap-4 rounded-input border border-border bg-white p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p id="consent-switch-label" className="text-sm font-medium text-ink">
              Allow public profile search &amp; indexing when published
            </p>
            <p className="text-xs text-muted">
              Current state:{" "}
              <span className="font-medium text-ink">
                {consent ? "Consent enabled" : "Consent off"}
              </span>{" "}
              · Public listing:{" "}
              <span className="font-medium text-ink">
                {isPublic ? "Public" : "Private (hidden)"}
              </span>
              {formattedUpdatedAt ? ` · Updated ${formattedUpdatedAt}` : ""}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={consent}
            aria-labelledby="consent-switch-label"
            disabled={isPending}
            onClick={handleToggle}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark disabled:cursor-not-allowed disabled:opacity-60 ${
              consent
                ? "border-spark bg-spark"
                : "border-border bg-chalk"
            }`}
          >
            <span className="sr-only">
              {consent ? "Withdraw public profile consent" : "Grant public profile consent"}
            </span>
            <span
              aria-hidden="true"
              className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-white transition-transform ${
                consent ? "translate-x-6" : "translate-x-1"
              }`}
            >
              {isPending ? (
                <Loader2
                  className="h-3 w-3 animate-spin text-spark"
                  aria-hidden="true"
                />
              ) : null}
            </span>
          </button>
        </div>
      </div>
    </Card>
  );
}

