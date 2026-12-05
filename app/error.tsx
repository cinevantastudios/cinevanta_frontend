"use client";

import { useEffect } from "react";
import { Button, Container, Section } from "@/components/ui";
import { reportError } from "@/lib/analytics";
import { content } from "@/lib/content";
import { routes } from "@/lib/site";

/**
 * Route-level error boundary.
 * Logs the full error for diagnostics while showing a calm, actionable recovery screen
 * without exposing any technical details to the user.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportError("ErrorPage", error, { digest: error.digest });
  }, [error]);

  return (
    <main id="main-content">
      <Section tone="cream" className="py-14 sm:py-20 md:py-28">
        <Container className="space-y-6">
          <h1 className="font-display-expanded text-h2 leading-[1.06] text-ink md:leading-[0.96]">
            {content.errors.errorTitle}
          </h1>
          <p className="max-w-[52ch] text-[1rem] leading-[1.6] text-muted sm:text-[1.125rem]">
            {content.errors.errorDescription}
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Button type="button" variant="yellow" onClick={() => reset()} className="w-full sm:w-auto">
              {content.errors.errorCta}
            </Button>
            <Button href={routes.home} variant="ink" withArrow className="w-full sm:w-auto">
              {content.errors.errorHomeCta}
            </Button>
            <Button href={routes.contact} variant="outline" className="w-full sm:w-auto">
              {content.errors.errorContactCta}
            </Button>
          </div>
        </Container>
      </Section>
    </main>
  );
}
