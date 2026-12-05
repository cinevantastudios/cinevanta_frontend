"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { Button, Container } from "@/components/ui";
import { RotatingBadge } from "@/components/home/RotatingBadge";
import { content } from "@/lib/content";

const EASE_MOVE = [0.22, 0.8, 0.2, 1] as const;

/**
 * Primary home page hero featuring the animated expanded display headline,
 * interactive 3D cinema camera emblem, and primary navigation CTAs.
 */
export function Hero() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <LazyMotion features={domAnimation}>
      <section className="relative bg-cream pt-10 pb-4 md:pt-12 md:pb-5 lg:pt-14 lg:pb-6">
        <Container className="relative">
          {/* Mobile 3D cinema camera aligned top-right beside the headline */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.48, ease: EASE_MOVE }}
            className="absolute top-0 right-5 z-[2] lg:hidden"
          >
            <RotatingBadge />
          </m.div>

          {/* Desktop 3D cinema camera aligned with the H1 display block */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.35, ease: EASE_MOVE }}
            className="hidden lg:block lg:absolute lg:top-2 lg:right-6 lg:z-[2] xl:top-3 xl:right-8"
          >
            <RotatingBadge />
          </m.div>

          <div className="max-w-[900px] space-y-6">
            <h1 className="font-display-expanded text-h1 pr-28 text-ink lg:pr-0">
              {content.hero.headlineLines.map((line, index) => {
                const isOutlined = index === content.hero.outlinedLineIndex;
                const isFirst = index === 0;
                const breakBefore = index === content.hero.outlinedLineIndex;

                return (
                  <span key={line}>
                    {breakBefore ? <br className="hidden lg:block" /> : null}
                    {breakBefore ? " " : null}
                    <span className="inline-block overflow-hidden align-bottom">
                      <m.span
                        className={isOutlined ? "text-outline-ink inline-block" : "inline-block"}
                        initial={prefersReducedMotion ? false : { y: "105%" }}
                        animate={{ y: "0%" }}
                        transition={{ duration: 0.7, delay: index * 0.12, ease: EASE_MOVE }}
                      >
                        {line}
                        {isFirst ? "\u00A0" : ""}
                      </m.span>
                    </span>
                  </span>
                );
              })}
            </h1>

            <p className="max-w-[46ch] text-[16.2px] leading-[1.6] text-muted">
              {content.hero.lead}
            </p>

            <m.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.85, ease: "easeOut" }}
              className="hero-cta-group flex flex-col gap-3 pt-2 md:flex-row md:items-center md:gap-4"
            >
              <div className="w-full md:w-auto">
                <Button
                  href={content.hero.primaryCta.href}
                  variant="ink"
                  withArrow
                  className="w-full transition-[scale,transform,background-color,color,border-color]! duration-200! hover:bg-ink! active:scale-[0.98] motion-reduce:scale-100 md:w-auto"
                >
                  {content.hero.primaryCta.label}
                </Button>
              </div>
              <div className="w-full md:w-auto">
                <Button
                  href={content.hero.secondaryCta.href}
                  variant="yellow"
                  withArrow
                  className="w-full transition-[scale,transform,background-color,color,border-color]! duration-200! hover:border-transparent! hover:bg-yellow! active:scale-[0.98] motion-reduce:scale-100 md:w-auto"
                >
                  {content.hero.secondaryCta.label}
                </Button>
              </div>
            </m.div>
          </div>
        </Container>
      </section>
    </LazyMotion>
  );
}

