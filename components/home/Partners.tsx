"use client";

import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Container, Sticker } from "@/components/ui";
import { content } from "@/lib/content";
import { site, type ClientReview, type PartnerCredit } from "@/lib/site";
import { cn, isExternalHref, isSafeHref } from "@/lib/utils";

export interface PartnersProps {
  /** Collaborator pills rendered in the dual-row marquee; defaults to `site.partners`. */
  partners?: readonly PartnerCredit[];
  /** Client and collaborator reviews rendered inside the divided showcase frame; defaults to `site.reviews`. */
  reviews?: readonly ClientReview[];
}

interface PartnerPillProps {
  partner: PartnerCredit;
  isClone?: boolean;
}

/** Single rounded partner pill rendered inside the counter-scrolling marquee rows. */
function PartnerPill({ partner, isClone = false }: PartnerPillProps) {
  const safeLink = isSafeHref(partner.href);
  const external = safeLink && isExternalHref(partner.href);

  const pillClasses = cn(
    "inline-flex min-h-[2.625rem] shrink-0 items-center whitespace-nowrap rounded-pill border-2 border-ink/25 bg-sand/55 px-5 py-2 text-ink",
    "transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-move)]",
    safeLink && "hover:border-ink hover:bg-yellow focus-visible:border-ink focus-visible:bg-yellow",
  );

  const labelNode = (
    <span className="font-display-expanded text-[0.875rem] leading-none md:text-[0.9375rem]">
      {partner.name}
    </span>
  );

  if (!safeLink) {
    return <span className={pillClasses}>{labelNode}</span>;
  }

  if (external) {
    return (
      <a
        href={partner.href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isClone ? -1 : undefined}
        title={`${partner.name} — ${partner.credit}`}
        className={pillClasses}
      >
        {labelNode}
      </a>
    );
  }

  return (
    <Link
      href={partner.href}
      tabIndex={isClone ? -1 : undefined}
      title={`${partner.name} — ${partner.credit}`}
      className={pillClasses}
    >
      {labelNode}
    </Link>
  );
}

interface PartnerMarqueeRowProps {
  items: readonly PartnerCredit[];
  reverse?: boolean;
}

/**
 * Single seamless horizontal pill row with 2 identical copies per half (4x total)
 * so even 2K/4K ultra-wide screens never show a trailing gap during the 50% loop.
 * Pauses smoothly on hover/focus and collapses clones under `prefers-reduced-motion`.
 */
function PartnerMarqueeRow({ items, reverse = false }: PartnerMarqueeRowProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="w-full overflow-hidden py-1">
      <div
        style={{ animationDuration: reverse ? "68s" : "60s" }}
        className={cn(
          "flex w-max motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-3 motion-reduce:px-5",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
        )}
      >
        {/* Half 1: primary accessible partner links + hidden filler copy */}
        <div className="flex shrink-0 items-center motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center">
          <div className="flex shrink-0 items-center gap-3 pr-3 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0">
            {items.map((partner) => (
              <PartnerPill key={`a1-${partner.name}`} partner={partner} />
            ))}
          </div>
          <div aria-hidden="true" className="flex shrink-0 items-center gap-3 pr-3 motion-reduce:hidden">
            {items.map((partner) => (
              <PartnerPill key={`a2-${partner.name}`} partner={partner} isClone />
            ))}
          </div>
        </div>

        {/* Half 2: identical 50%-width seamless loop clone hidden from screen readers and reduced-motion */}
        <div aria-hidden="true" className="flex shrink-0 items-center motion-reduce:hidden">
          {[0, 1].map((copyIndex) => (
            <div key={copyIndex} className="flex shrink-0 items-center gap-3 pr-3">
              {items.map((partner) => (
                <PartnerPill key={`b${copyIndex}-${partner.name}`} partner={partner} isClone />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Reviews & Partners showcase aligned with Cinevanta's cream/ink/sand visual language:
 * - Centered eyebrow pill + bold expanded display heading ("Words that speak.")
 * - 3-up sand editorial quote cards with quote mark, divider, circular avatar, author, role/project, and 5 ink stars
 * - Full-bleed dual-row counter-scrolling partner pill marquee fading smoothly at viewport edges
 */
export function Partners({
  partners = site.partners,
  reviews = site.reviews,
}: PartnersProps) {
  const [activePage, setActivePage] = useState(0);

  if (partners.length === 0 && reviews.length === 0) {
    return null;
  }

  const splitAt = Math.ceil(partners.length / 2);
  const firstRowPartners = partners.slice(0, splitAt);
  const secondRowPartners = partners.slice(splitAt);

  const pageSize = 3;
  const totalPages = Math.ceil(reviews.length / pageSize);
  const safePage = totalPages > 0 ? activePage % totalPages : 0;
  const visibleReviews = reviews.slice(safePage * pageSize, safePage * pageSize + pageSize);

  function goPrevPage() {
    if (totalPages <= 1) return;
    setActivePage((prev) => (prev - 1 + totalPages) % totalPages);
  }

  function goNextPage() {
    if (totalPages <= 1) return;
    setActivePage((prev) => (prev + 1) % totalPages);
  }

  function handleReviewKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (totalPages <= 1) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrevPage();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNextPage();
    }
  }

  return (
    <section
      aria-labelledby="partners-heading"
      className="bg-cream pt-14 pb-0 text-ink md:pt-16 lg:pt-20"
    >
      <Container className="space-y-9 md:space-y-10">
        {/* Centered header */}
        <div className="flex flex-col items-center gap-4 text-center">
          <Sticker rotation={-3}>{content.partners.label}</Sticker>
          <h2 id="partners-heading" className="font-display-expanded text-h2 text-ink">
            <span>{content.partners.headingPrimary} </span>
            <span className="text-outline-ink">{content.partners.headingOutlined}</span>
          </h2>
        </div>

        {/* Dark ink divided 3-column review frame with yellow accents */}
        {visibleReviews.length > 0 ? (
          <div
            role="region"
            aria-label={content.partners.reviewsRegionLabel}
            onKeyDown={handleReviewKeyDown}
          >
            <div className="pr-2 pb-2">
              <div
                data-surface="ink"
                className="overflow-hidden rounded-card border-[3px] border-ink bg-ink text-cream shadow-[8px_8px_0_0_var(--yellow)]"
              >
                <div className="grid grid-cols-1 divide-y divide-line-on-ink lg:grid-cols-3 lg:divide-x lg:divide-y-0">
                  {visibleReviews.map((review) => {
                    const clampedRating = Math.max(1, Math.min(5, Math.round(review.rating)));

                    return (
                      <article
                        key={`${review.author}-${review.project}`}
                        className="flex h-full flex-col justify-between gap-6 p-6 md:p-7"
                      >
                        <div>
                          {/* Opening quote mark */}
                          <svg
                            viewBox="0 0 32 24"
                            fill="currentColor"
                            aria-hidden="true"
                            className="mb-3.5 h-5 w-7 text-yellow/35"
                          >
                            <path d="M12.8 0C5.7 0 0 5.7 0 12.8V24h11.2V12.8H5.6c0-4 3.2-7.2 7.2-7.2V0Zm19.2 0c-7.1 0-12.8 5.7-12.8 12.8V24h11.2V12.8h-5.6c0-4 3.2-7.2 7.2-7.2V0Z" />
                          </svg>

                          {/* Quote body */}
                          <blockquote className="text-[0.9375rem] leading-[1.6] text-cream/95 italic md:text-[1rem]">
                            {review.quote}
                          </blockquote>
                        </div>

                        {/* Divider + author/role left + 5 yellow stars right */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-on-ink/70 pt-4">
                          <div className="min-w-0 space-y-0.5">
                            <p className="font-display-expanded text-[0.9375rem] leading-tight text-yellow">
                              {review.author}
                            </p>
                            <p className="text-[0.8125rem] leading-snug text-muted-on-ink">
                              {review.role}
                            </p>
                          </div>

                          <div
                            role="img"
                            aria-label={`${clampedRating} out of 5 stars`}
                            className="inline-flex shrink-0 items-center gap-0.5"
                          >
                            {Array.from({ length: clampedRating }).map((_, idx) => (
                              <Star
                                key={idx}
                                aria-hidden="true"
                                className="h-3.5 w-3.5 fill-yellow text-yellow"
                              />
                            ))}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>

            {totalPages > 1 ? (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={goPrevPage}
                  aria-label="Previous reviews"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-cream text-ink transition-colors duration-150 hover:bg-yellow"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }).map((_, index) => {
                    const isActive = index === safePage;
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setActivePage(index)}
                        aria-label={`Show reviews page ${index + 1} of ${totalPages}`}
                        aria-current={isActive ? "true" : undefined}
                        className="inline-flex min-h-[24px] min-w-[24px] cursor-pointer items-center justify-center"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "block h-2 rounded-pill transition-[width,background-color] duration-200 ease-[var(--ease-move)]",
                            isActive ? "w-6 bg-ink" : "w-2 bg-ink/30",
                          )}
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={goNextPage}
                  aria-label="Next reviews"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-cream text-ink transition-colors duration-150 hover:bg-yellow"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </Container>

      {/* Full-bleed dual-row counter-scrolling partner pill marquee */}
      {partners.length > 0 ? (
        <div
          role="region"
          aria-label={content.partners.marqueeRegionLabel}
          className="relative mt-9 space-y-3 md:mt-11"
        >
          {/* Left & right soft cream edge fade masks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-12 bg-gradient-to-r from-cream via-cream/85 to-transparent sm:w-24"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-[2] w-12 bg-gradient-to-l from-cream via-cream/85 to-transparent sm:w-24"
          />

          <PartnerMarqueeRow items={firstRowPartners} />
          {secondRowPartners.length > 0 ? (
            <PartnerMarqueeRow items={secondRowPartners} reverse />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
