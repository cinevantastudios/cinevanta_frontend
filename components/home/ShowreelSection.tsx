"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Play } from "lucide-react";
import { Container, Placeholder, SafeImage } from "@/components/ui";
import { reportError } from "@/lib/analytics";
import { content, showreelVideos, type ShowreelVideo } from "@/lib/content";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { mediaConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export interface ShowreelSectionProps {
  /** Editable reel array: index 0 plays inline on the left by default; remaining items scroll vertically on the right. */
  videos?: readonly ShowreelVideo[];
}

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{6,20}$/;
const AUTO_SCROLL_PX_PER_SEC = 18;
const NUDGE_SCROLL_PX = 175;

/**
 * Validates a YouTube video ID and returns a privacy-enhanced embed URL.
 * Rejects malformed or injected strings so no untrusted iframe src is ever mounted.
 */
export function toShowreelEmbedUrl(youtubeId: string, autoplay = false): string | null {
  const trimmed = youtubeId.trim();
  if (!YOUTUBE_ID_PATTERN.test(trimmed)) {
    return null;
  }
  return `${mediaConfig.youtubeEmbedBaseUrl}/embed/${trimmed}?autoplay=${autoplay ? 1 : 0}&rel=0`;
}

interface ReelThumbCardProps {
  video: ShowreelVideo;
  /** True for the seamless duplicate loop group so headings and tab stops are never duplicated. */
  isClone?: boolean;
  onSelect: () => void;
}

/**
 * Compact 16:9 poster card inside the framed right-hand vertical reel console.
 * Uses subtle crop scaling to trim outer thumbnail borders, hard yellow offset shadow,
 * centered yellow play button, bottom-left duration chip, and center-aligned title.
 */
function ReelThumbCard({ video, isClone = false, onSelect }: ReelThumbCardProps) {
  const TitleTag = isClone ? "span" : "h3";

  return (
    <button
      type="button"
      tabIndex={isClone ? -1 : undefined}
      onClick={onSelect}
      aria-label={content.showreel.playVideoAriaLabel(video.title, video.duration)}
      className="group block w-full text-center focus-visible:rounded-2xl"
    >
      {/* Reserve right and bottom gutter so the hard yellow offset shadow stays crisp inside the rail */}
      <div className="pr-1.5 pb-1.5">
        <div
          data-surface="ink"
          className={cn(
            "relative aspect-video w-full overflow-hidden rounded-xl border-[2.5px] border-ink bg-ink",
            "shadow-[5px_5px_0_0_var(--yellow)]",
            "transition-transform duration-200 ease-[var(--ease-move)]",
            "group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:transform-none",
          )}
        >
          <SafeImage
            src={video.poster}
            alt=""
            fill
            sizes="(max-width: 1023px) 100vw, 26vw"
            className="scale-[1.06] object-cover transition-transform duration-300 ease-[var(--ease-move)] group-hover:scale-[1.12] motion-reduce:scale-[1.06] motion-reduce:transition-none"
            fallbackLabel={video.title}
            fallbackTone="ink"
            fallbackRatio="16/9"
          />

          {/* Subtle dark gradient overlay for play button and duration chip contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-ink/10"
          />

          {/* Centered yellow circular play button with ink border and hover scale */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 left-1/2 inline-flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[2.5px] border-ink bg-yellow text-ink xl:h-12 xl:w-12",
              "shadow-[0_6px_16px_rgba(21,17,14,0.35)]",
              "transition-transform duration-200 ease-[var(--ease-move)]",
              "group-hover:scale-110 group-focus-visible:scale-110 motion-reduce:transform-none",
            )}
          >
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>

          {/* Bottom-left mono duration chip */}
          <span
            aria-hidden="true"
            className="font-meta pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-pill border-2 border-ink bg-ink/90 px-2.5 py-0.5 text-cream"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-yellow" />
            <span>{video.duration}</span>
          </span>
        </div>
      </div>

      {/* Center-aligned title beneath each reel card */}
      <div className="mt-2 flex justify-center px-1">
        <TitleTag className="font-display-expanded block text-center text-[0.9375rem] leading-tight text-ink group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 xl:text-[1rem]">
          {video.title}
        </TitleTag>
      </div>
    </button>
  );
}

interface IndexedReel {
  video: ShowreelVideo;
  index: number;
}

interface VerticalAutoReelRailProps {
  items: readonly IndexedReel[];
  onSelect: (index: number) => void;
}

/** Wraps an arbitrary float offset cleanly into `[0, span)`. */
export function wrapOffset(offset: number, span: number): number {
  if (span <= 0) return 0;
  return ((offset % span) + span) % span;
}

/**
 * Framed vertical reel console matched flush to the main player's exact height on desktop.
 * Uses a single rAF loop for both gentle infinite auto-scroll and smooth Up/Down button nudges
 * so manual nudges never fight native smooth-scroll or vibrate across the loop seam.
 */
function VerticalAutoReelRail({ items, onSelect }: VerticalAutoReelRailProps) {
  const reducedMotion = usePrefersReducedMotion();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const firstGroupRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const floatOffsetRef = useRef(0);
  const nudgeRemainingRef = useRef(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || reducedMotion || items.length <= 1) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    floatOffsetRef.current = el.scrollTop;

    function tick(now: number) {
      const dtSeconds = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const node = scrollRef.current;
      const groupHeight = firstGroupRef.current?.offsetHeight ?? 0;

      if (node && groupHeight > 0 && node.scrollHeight > node.clientHeight + 2) {
        if (Math.abs(nudgeRemainingRef.current) > 0.5) {
          // Ease manual Up/Down nudges smoothly inside rAF and wrap modulo groupHeight without jitter
          const step = nudgeRemainingRef.current * Math.min(1, 12 * dtSeconds);
          nudgeRemainingRef.current -= step;
          floatOffsetRef.current = wrapOffset(floatOffsetRef.current + step, groupHeight);
          node.scrollTop = floatOffsetRef.current;
        } else if (nudgeRemainingRef.current !== 0) {
          floatOffsetRef.current = wrapOffset(
            floatOffsetRef.current + nudgeRemainingRef.current,
            groupHeight,
          );
          nudgeRemainingRef.current = 0;
          node.scrollTop = floatOffsetRef.current;
        } else if (!pausedRef.current) {
          floatOffsetRef.current = wrapOffset(
            floatOffsetRef.current + AUTO_SCROLL_PX_PER_SEC * dtSeconds,
            groupHeight,
          );
          node.scrollTop = floatOffsetRef.current;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, items.length]);

  if (items.length === 0) {
    return null;
  }

  /** Syncs native wheel/touch scrolling across the seamless loop without fighting rAF writes. */
  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;

    // Ignore scroll events emitted by our own rAF scrollTop assignments
    if (Math.abs(el.scrollTop - floatOffsetRef.current) <= 1.5) {
      return;
    }

    nudgeRemainingRef.current = 0;
    const groupHeight = firstGroupRef.current?.offsetHeight ?? 0;

    if (!reducedMotion && groupHeight > 0 && el.scrollHeight > el.clientHeight + 2) {
      if (el.scrollTop >= groupHeight) {
        el.scrollTop -= groupHeight;
      } else if (el.scrollTop <= 2) {
        el.scrollTop += groupHeight;
      }
    }

    floatOffsetRef.current = el.scrollTop;
  }

  /** Queues a smooth directional nudge processed inside the rAF loop so Up/Down wrap seamlessly. */
  function handleNudge(direction: -1 | 1) {
    const el = scrollRef.current;
    if (!el) return;

    const groupHeight = firstGroupRef.current?.offsetHeight ?? 0;
    if (reducedMotion || groupHeight <= 0) {
      el.scrollTop = Math.max(0, el.scrollTop + direction * NUDGE_SCROLL_PX);
      floatOffsetRef.current = el.scrollTop;
      return;
    }

    nudgeRemainingRef.current += direction * NUDGE_SCROLL_PX;
  }

  function pauseScroll() {
    pausedRef.current = true;
  }

  function resumeScroll() {
    const el = scrollRef.current;
    if (el) {
      floatOffsetRef.current = el.scrollTop;
    }
    pausedRef.current = false;
  }

  return (
    <div className="h-full pr-2 pb-2">
      <div
        role="region"
        aria-label={content.showreel.carouselLabel}
        onMouseEnter={pauseScroll}
        onMouseLeave={resumeScroll}
        onFocus={pauseScroll}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            resumeScroll();
          }
        }}
        onTouchStart={pauseScroll}
        onTouchEnd={resumeScroll}
        className="group/rail flex h-full flex-col rounded-card border-[3px] border-ink bg-cream p-3.5 shadow-[8px_8px_0_0_var(--yellow)] md:p-4"
      >
        {/* Matching compact console header aligned with the left player's header bar */}
        <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
          <span className="font-display-expanded text-[0.9375rem] leading-none text-ink md:text-[1rem]">
            {content.showreel.upNextHeading}
          </span>
          <span aria-hidden="true" className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-ink bg-yellow" />
            <span className="h-2 w-2 rounded-full border border-ink bg-ink" />
          </span>
        </div>

        {/* Scrollable reel viewport with deeper edge fades and hover-revealed Up/Down nudge buttons */}
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl">
          {/* Deeper top & bottom cream gradient masks for seamless film-strip emergence */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-10 bg-gradient-to-b from-cream via-cream/85 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-12 bg-gradient-to-t from-cream via-cream/90 to-transparent"
          />

          {/* Subtle hover-revealed Up nudge button */}
          <button
            type="button"
            onClick={() => handleNudge(-1)}
            aria-label={content.showreel.scrollUpLabel}
            className="absolute top-1.5 left-1/2 z-[3] inline-flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-2 border-ink bg-yellow text-ink opacity-0 shadow-[2px_2px_0_0_var(--ink)] transition-[opacity,background-color,color] duration-200 hover:bg-ink hover:text-yellow focus-visible:opacity-100 group-hover/rail:opacity-100 group-focus-within/rail:opacity-100 motion-reduce:opacity-100"
          >
            <ChevronUp className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </button>

          {/* Subtle hover-revealed Down nudge button */}
          <button
            type="button"
            onClick={() => handleNudge(1)}
            aria-label={content.showreel.scrollDownLabel}
            className="absolute bottom-1.5 left-1/2 z-[3] inline-flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-2 border-ink bg-yellow text-ink opacity-0 shadow-[2px_2px_0_0_var(--ink)] transition-[opacity,background-color,color] duration-200 hover:bg-ink hover:text-yellow focus-visible:opacity-100 group-hover/rail:opacity-100 group-focus-within/rail:opacity-100 motion-reduce:opacity-100"
          >
            <ChevronDown className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </button>

          {/* Triple-group infinite scroll track: Group A (accessible) + Clones B & C prevent browser scroll clamping */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="scrollbar-none h-full overflow-y-auto px-0.5"
          >
            <div ref={firstGroupRef} className="flex flex-col gap-4 pb-4">
              {items.map(({ video, index }) => (
                <ReelThumbCard
                  key={`reel-${index}-${video.youtubeId}`}
                  video={video}
                  onSelect={() => onSelect(index)}
                />
              ))}
            </div>

            {items.length > 1 ? (
              <>
                <div aria-hidden="true" className="flex flex-col gap-4 pb-4 motion-reduce:hidden">
                  {items.map(({ video, index }) => (
                    <ReelThumbCard
                      key={`reel-clone-1-${index}-${video.youtubeId}`}
                      video={video}
                      isClone
                      onSelect={() => onSelect(index)}
                    />
                  ))}
                </div>
                <div aria-hidden="true" className="flex flex-col gap-4 pb-4 motion-reduce:hidden">
                  {items.map(({ video, index }) => (
                    <ReelThumbCard
                      key={`reel-clone-2-${index}-${video.youtubeId}`}
                      video={video}
                      isClone
                      onSelect={() => onSelect(index)}
                    />
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Single-screen home page Showreel cinema console:
 * - Left: Framed inline YouTube player open by default (active title, NOW PLAYING pill, 16:9 embed).
 * - Right: Matching framed vertical reel rail locked flush to the player's height, gliding
 *   smoothly in an infinite loop with pause-on-hover, wheel/touch scroll, and Up/Down nudges.
 */
export function ShowreelSection({ videos = showreelVideos }: ShowreelSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [shouldAutoplay, setShouldAutoplay] = useState(false);

  const safeActiveIndex = videos.length > 0 ? activeIndex % videos.length : 0;
  const activeVideo = videos[safeActiveIndex] ?? null;
  const activeEmbedUrl = activeVideo
    ? toShowreelEmbedUrl(activeVideo.youtubeId, shouldAutoplay)
    : null;

  useEffect(() => {
    if (activeVideo && !activeEmbedUrl) {
      reportError("ShowreelSection", new Error("Invalid YouTube video ID"), {
        youtubeId: activeVideo.youtubeId,
        title: activeVideo.title,
      });
    }
  }, [activeVideo, activeEmbedUrl]);

  // Build ordered "Up Next" list containing every video except the currently playing one
  const railItems: IndexedReel[] =
    videos.length > 1
      ? Array.from({ length: videos.length - 1 }, (_, offset) => {
        const idx = (safeActiveIndex + 1 + offset) % videos.length;
        const video = videos[idx];
        return video ? { video, index: idx } : null;
      }).filter((entry): entry is IndexedReel => entry !== null)
      : [];

  function handleSelectReel(index: number) {
    setActiveIndex(index);
    setShouldAutoplay(true);
  }

  return (
    <section
      id="showreel"
      aria-labelledby="showreel-heading"
      className="bg-cream pt-9 pb-14 text-ink md:pt-10 md:pb-16 lg:pt-12 lg:pb-[4.25rem]"
    >
      <Container>
        <h2 id="showreel-heading" className="sr-only">
          {content.showreel.eyebrow}
        </h2>

        {/* One-screen two-column cinema console: left player defines the exact row height on desktop */}
        <div
          className={cn(
            "grid grid-cols-1 gap-7",
            railItems.length > 0 && "lg:grid-cols-12 lg:items-stretch lg:gap-7",
          )}
        >
          {/* Left column: Default framed inline YouTube player */}
          <div
            className={cn(
              railItems.length > 0
                ? "lg:col-span-8 xl:col-span-9"
                : "mx-auto w-full max-w-[58rem]",
            )}
          >
            <div className="pr-2 pb-2">
              <div className="rounded-card border-[3px] border-ink bg-cream p-3.5 shadow-[8px_8px_0_0_var(--yellow)] md:p-4">
                {activeVideo ? (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display-expanded text-[1.125rem] leading-tight text-ink md:text-[1.375rem]">
                      {activeVideo.title}
                    </h3>
                    <span className="font-meta inline-flex shrink-0 items-center gap-1.5 rounded-pill border-2 border-ink bg-yellow px-3 py-1 text-ink">
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ink" />
                      <span>{content.showreel.nowPlayingLabel}</span>
                    </span>
                  </div>
                ) : null}

                <div
                  data-surface="ink"
                  className="relative aspect-video w-full overflow-hidden rounded-2xl border-[3px] border-ink bg-ink"
                >
                  {!activeVideo ? (
                    <Placeholder
                      tone="ink"
                      ratio="16/9"
                      label={content.showreel.placeholderLabel}
                      className="rounded-none"
                    />
                  ) : activeEmbedUrl ? (
                    <iframe
                      key={`${activeVideo.youtubeId}-${shouldAutoplay ? "autoplay" : "ready"}`}
                      src={activeEmbedUrl}
                      title={activeVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-6 text-center text-cream">
                      <p className="max-w-[44ch] text-[0.9375rem] leading-relaxed text-muted-on-ink">
                        {content.showreel.invalidVideoMessage}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Framed vertical rail locked flush top-to-bottom with the left player on desktop */}
          {railItems.length > 0 ? (
            <div className="h-[26rem] lg:relative lg:col-span-4 lg:h-auto xl:col-span-3">
              <div className="h-full lg:absolute lg:inset-0">
                <VerticalAutoReelRail items={railItems} onSelect={handleSelectReel} />
              </div>
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
