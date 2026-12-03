import { UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function StudentProfileNotFound() {
  return (
    <div className="mx-auto max-w-container px-4 py-16 sm:px-6 sm:py-24">
      <Card variant="lavender" className="mx-auto max-w-lg p-8 text-center sm:p-10">
        <div className="space-y-4">
          <UserX className="mx-auto h-9 w-9 text-spark" aria-hidden="true" />
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              Student profile not available
            </h1>
            <p className="text-sm leading-relaxed text-muted">
              This profile may have been unpublished, had directory consent
              withdrawn, or does not exist at this URL.
            </p>
          </div>
          <div className="pt-2">
            <Button href="/students" variant="primary" size="md">
              Browse student directory
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

