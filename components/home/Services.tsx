import Link from "next/link";
import { ArrowRightIcon, Container, SectionHeading, StickerLink } from "@/components/ui";
import { content, type ServiceCardTone } from "@/lib/content";
import { routes } from "@/lib/site";
import { cn } from "@/lib/utils";

const cardToneClasses: Record<ServiceCardTone, string> = {
  yellow: "bg-yellow text-ink",
  sand: "bg-sand text-ink",
  white: "bg-white text-ink",
  ink: "bg-ink text-cream",
};

const arrowCircleClasses: Record<ServiceCardTone, string> = {
  yellow: "border-ink bg-cream text-ink group-hover:bg-sand group-focus-visible:bg-sand",
  sand: "border-ink bg-cream text-ink group-hover:bg-yellow group-focus-visible:bg-yellow",
  white: "border-ink bg-cream text-ink group-hover:bg-yellow group-focus-visible:bg-yellow",
  ink: "border-cream bg-yellow text-ink group-hover:bg-cream group-hover:text-ink group-focus-visible:bg-cream group-focus-visible:text-ink",
};

export function Services() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="bg-cream py-11 text-ink md:py-14 lg:py-16"
    >
      <Container className="space-y-8 md:space-y-10">
        <SectionHeading
          id="services-heading"
          title={content.services.heading}
          action={<StickerLink href={routes.services}>{content.services.seeAll}</StickerLink>}
        />

        {/* Mobile: horizontal scroll-snap row; Tablet (768-1199): 3 + 2 spanning equally; Desktop (1200+): 5 in one row */}
        <div
          className={cn(
            "-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2",
            "md:mx-0 md:grid md:grid-cols-6 md:gap-5 md:overflow-visible md:px-0 md:pb-0",
            "min-[1200px]:grid-cols-5",
          )}
        >
          {content.services.items.map((service, index) => {
            const isInk = service.tone === "ink";
            const tabletSpan =
              index < 3
                ? "md:col-span-2 min-[1200px]:col-span-1"
                : "md:col-span-3 min-[1200px]:col-span-1";

            return (
              <Link
                key={service.id}
                href={service.href}
                data-surface={isInk ? "ink" : undefined}
                className={cn(
                  "group block w-[80%] shrink-0 snap-start rounded-card focus-visible:outline-offset-2",
                  "md:w-auto",
                  tabletSpan,
                )}
              >
                <div
                  className={cn(
                    "flex h-full min-h-[16.875rem] flex-col justify-between rounded-card border-2 border-ink p-[1.625rem]",
                    "transition-transform duration-200 ease-[var(--ease-move)]",
                    "group-hover:-translate-y-1.5 group-hover:rotate-[0.6deg] group-focus-visible:-translate-y-1.5 group-focus-visible:rotate-[0.6deg]",
                    "motion-reduce:transform-none",
                    cardToneClasses[service.tone],
                  )}
                >
                  <div className="flex justify-end">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors duration-200",
                        arrowCircleClasses[service.tone],
                      )}
                    >
                      <ArrowRightIcon />
                    </span>
                  </div>

                  <div className="space-y-2.5 pt-8">
                    <h3 className="font-display-expanded text-h3">{service.title}</h3>
                    <p
                      className={cn(
                        "text-[0.875rem] leading-relaxed",
                        isInk ? "text-muted-on-ink" : "text-ink/80",
                      )}
                    >
                      {service.description}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

