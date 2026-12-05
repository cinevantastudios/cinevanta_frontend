import { Button, Container, Section } from "@/components/ui";
import { content } from "@/lib/content";

/**
 * Custom 404 page shown when a route does not exist.
 * Provides clear next-step navigation so visitors are never stranded.
 */
export default function NotFound() {
  return (
    <main id="main-content">
      <Section tone="cream" className="py-14 sm:py-20 md:py-28">
        <Container className="space-y-6">
          <h1 className="font-display-expanded text-h1 leading-[1.04] text-ink md:leading-[0.94]">
            {content.errors.notFoundTitle}
          </h1>
          <p className="max-w-[46ch] text-[1rem] leading-[1.6] text-muted sm:text-[1.125rem]">
            {content.errors.notFoundDescription}
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Button href="/" variant="ink" withArrow className="w-full sm:w-auto">
              {content.errors.notFoundCta}
            </Button>
            {content.errors.notFoundLinks.map((link) => (
              <Button key={link.href} href={link.href} variant="outline" className="w-full sm:w-auto">
                {link.label}
              </Button>
            ))}
          </div>
        </Container>
      </Section>
    </main>
  );
}
