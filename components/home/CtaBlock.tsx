import { Mail, MapPin, Phone } from "lucide-react";
import { Button, Container } from "@/components/ui";
import { content } from "@/lib/content";
import { site } from "@/lib/site";

/** Bottom-of-page conversion banner with clear visual hierarchy: heading, CTA button, and subtle contact details. */
export function CtaBlock() {
  return (
    <section className="bg-cream py-14 md:py-16 lg:py-20">
      <Container>
        <div className="flex flex-col items-center gap-8 rounded-block border-2 border-ink bg-yellow p-7 text-center text-ink sm:p-10 md:p-14 lg:flex-row lg:items-center lg:justify-between lg:p-[4.5rem] lg:text-left">
          <h2 className="font-display-expanded max-w-[38.75rem] text-[2.25rem] leading-[0.94] md:text-[3rem] lg:text-[3.75rem]">
            {content.cta.heading}
          </h2>

          <div className="flex w-fit max-w-full flex-col items-stretch gap-3.5 lg:shrink-0">
            <Button href={content.cta.href} variant="ink" withArrow fullWidth>
              {content.cta.button}
            </Button>

            <ul className="flex w-full flex-col items-start gap-1.5 border-t border-ink/20 px-4 pt-3 text-left text-[0.8125rem] font-medium text-ink/75">
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex items-center gap-2 transition-colors duration-150 hover:text-ink"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-ink/60" aria-hidden="true" />
                  <span>{site.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${site.phone}`}
                  className="inline-flex items-center gap-2 transition-colors duration-150 hover:text-ink"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-ink/60" aria-hidden="true" />
                  <span>{site.phone}</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-ink/60" aria-hidden="true" />
                <span>{site.city}</span>
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

