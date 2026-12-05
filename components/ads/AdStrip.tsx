"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type TouchEvent,
  type TransitionEvent,
} from "react";
import { AdControls } from "@/components/ads/AdControls";
import { AdSlide } from "@/components/ads/AdSlide";
import { content } from "@/lib/content";
import { useDocumentHidden, usePrefersReducedMotion } from "@/lib/hooks";
import { displayLimits, mediaConfig, uiConfig } from "@/lib/site";
import { trackAdClick, trackAdImpressionOnce } from "@/lib/tracking";
import { cn, filterAndSortAds } from "@/lib/utils";
import type { Ad } from "@/types/api";

const AUTOPLAY_INTERVAL_MS = uiConfig.adAutoplayIntervalMs;
const IMPRESSION_DELAY_MS = uiConfig.adImpressionDelayMs;
const SWIPE_DISTANCE_PX = uiConfig.adSwipeDistancePx;
const SWIPE_VELOCITY_PX_PER_MS = uiConfig.adSwipeVelocityPxPerMs;
const SLIDE_TRANSITION_MS = 600;
const WHEEL_IDLE_MS = 100;

export interface AdStripProps {
  ads: Ad[];
  /** Server render timestamp used to keep initial SSR and client hydration filtering deterministic. */
  renderedAtIso?: string;
  className?: string;
}

/**
 * Full-bleed own-event promo carousel rendered directly beneath the Navbar.
 * Supports autoplay, keyboard navigation, touch swiping, visibility/hover/focus pausing,
 * reduced motion, and per-session impression/click tracking.
 */
export function AdStrip({ ads, renderedAtIso, className }: AdStripProps) {
  const activeAds = useMemo(() => {
    const referenceDate = renderedAtIso ? new Date(renderedAtIso) : new Date();
    return filterAndSortAds(ads, referenceDate, displayLimits.maxAdSlides);
  }, [ads, renderedAtIso]);
  const total = activeAds.length;

  const [trackIndex, setTrackIndex] = useState(1);
  const [isInstantSnap, setIsInstantSnap] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isHalfVisible, setIsHalfVisible] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);

  const reducedMotion = usePrefersReducedMotion();
  const isTabHidden = useDocumentHidden();

  const stripRef = useRef<HTMLElement | null>(null);
  const trackViewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef(0);
  const touchStartYRef = useRef(0);
  const touchStartTimeRef = useRef(0);
  const touchAxisRef = useRef<"x" | "y" | null>(null);
  const mouseStartXRef = useRef(0);
  const mouseStartYRef = useRef(0);
  const mouseStartTimeRef = useRef(0);
  const mouseAxisRef = useRef<"x" | "y" | null>(null);
  const dragOffsetRef = useRef(0);
  const didMouseDragRef = useRef(false);
  const wheelAccumXRef = useRef(0);
  const wheelAxisRef = useRef<"x" | "y" | null>(null);
  const wheelCooldownRef = useRef(false);
  const wheelResetTimerRef = useRef<number | null>(null);

  const effectiveTrackIndex =
    total <= 1 ? 0 : Math.min(Math.max(trackIndex, 0), total + 1);
  const activeIndex =
    total <= 1 ? 0 : (((effectiveTrackIndex - 1) % total) + total) % total;
  const currentAd = activeAds[activeIndex];
  const firstAd = activeAds[0];
  const lastAd = activeAds[total - 1];

  const effectiveTrackIndexRef = useRef(effectiveTrackIndex);
  effectiveTrackIndexRef.current = effectiveTrackIndex;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const isAutoplayPaused =
    total <= 1 ||
    reducedMotion ||
    userPaused ||
    isHovered ||
    isFocusWithin ||
    isTabHidden ||
    !isInView ||
    isDragging;

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setIsInstantSnap(false);
    if (reducedMotion) {
      setTrackIndex((prev) => {
        const cur = (((prev - 1) % total) + total) % total;
        return ((cur + 1) % total) + 1;
      });
      return;
    }
    setTrackIndex((prev) => (prev >= total + 1 ? 2 : prev + 1));
  }, [reducedMotion, total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setIsInstantSnap(false);
    if (reducedMotion) {
      setTrackIndex((prev) => {
        const cur = (((prev - 1) % total) + total) % total;
        return ((cur - 1 + total) % total) + 1;
      });
      return;
    }
    setTrackIndex((prev) => (prev <= 0 ? total - 1 : prev - 1));
  }, [reducedMotion, total]);

  const goTo = useCallback(
    (index: number) => {
      if (total <= 1) return;
      setIsInstantSnap(false);
      const normalized = ((index % total) + total) % total;
      setTrackIndex(normalized + 1);
    },
    [total],
  );

  const snapFromCloneIfNeeded = useCallback(() => {
    if (total <= 1) return;
    if (effectiveTrackIndex === 0) {
      setIsInstantSnap(true);
      setTrackIndex(total);
    } else if (effectiveTrackIndex === total + 1) {
      setIsInstantSnap(true);
      setTrackIndex(1);
    }
  }, [effectiveTrackIndex, total]);

  // Pause when scrolled out of view & track >= 50% visibility for impressions.
  useEffect(() => {
    const element = stripRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting && entry.intersectionRatio > 0);
        setIsHalfVisible(entry.isIntersecting && entry.intersectionRatio >= 0.5);
      },
      { threshold: [0, 0.5] },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [total]);

  // Autoplay interval.
  useEffect(() => {
    if (isAutoplayPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      goNext();
    }, AUTOPLAY_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [isAutoplayPaused, goNext, activeIndex]);

  // Fallback snap timer for cloned boundary slides in case transitionend does not fire (e.g., jsdom).
  useEffect(() => {
    if (total <= 1 || isDragging) return;
    if (effectiveTrackIndex !== 0 && effectiveTrackIndex !== total + 1) return;

    const timer = window.setTimeout(() => {
      snapFromCloneIfNeeded();
    }, SLIDE_TRANSITION_MS + 50);

    return () => {
      window.clearTimeout(timer);
    };
  }, [effectiveTrackIndex, total, isDragging, snapFromCloneIfNeeded]);

  const applyTrackTransform = useCallback((offsetPx: number, instant: boolean) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transitionDuration =
      instant || reducedMotionRef.current ? "0ms" : `${SLIDE_TRANSITION_MS}ms`;
    track.style.transform = `translate3d(calc(-${effectiveTrackIndexRef.current * 100}% + ${offsetPx}px), 0, 0)`;
  }, []);

  // Keep DOM transform synced with dragOffsetRef across the single re-render when isDragging flips true.
  useLayoutEffect(() => {
    if (isDragging) {
      applyTrackTransform(dragOffsetRef.current, true);
    }
  }, [isDragging, applyTrackTransform]);

  // Trackpad two-finger horizontal slide via non-passive wheel listener.
  useEffect(() => {
    const viewport = trackViewportRef.current;
    if (!viewport || total <= 1) return;

    const handleWheel = (event: WheelEvent) => {
      if (wheelAxisRef.current === null) {
        if (Math.abs(event.deltaX) < 1 && Math.abs(event.deltaY) < 1) return;
        wheelAxisRef.current =
          Math.abs(event.deltaX) > Math.abs(event.deltaY) ? "x" : "y";
      }

      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }

      if (wheelAxisRef.current !== "x") {
        wheelResetTimerRef.current = window.setTimeout(() => {
          wheelAxisRef.current = null;
          wheelResetTimerRef.current = null;
        }, WHEEL_IDLE_MS);
        return;
      }

      event.preventDefault();

      if (!wheelCooldownRef.current) {
        const viewportWidth = viewport.clientWidth || 600;
        const commitDistancePx = Math.max(80, Math.min(160, viewportWidth * 0.15));

        wheelAccumXRef.current += event.deltaX;
        const clampedOffset = Math.max(
          -viewportWidth,
          Math.min(viewportWidth, -wheelAccumXRef.current),
        );
        dragOffsetRef.current = clampedOffset;
        setIsInstantSnap(false);
        setIsDragging(true);
        applyTrackTransform(clampedOffset, true);

        if (Math.abs(wheelAccumXRef.current) >= commitDistancePx) {
          if (wheelAccumXRef.current > 0) {
            goNext();
          } else {
            goPrev();
          }
          wheelAccumXRef.current = 0;
          dragOffsetRef.current = 0;
          wheelCooldownRef.current = true;
          setIsDragging(false);
        }
      }

      wheelResetTimerRef.current = window.setTimeout(() => {
        if (!wheelCooldownRef.current && Math.abs(wheelAccumXRef.current) >= SWIPE_DISTANCE_PX) {
          if (wheelAccumXRef.current > 0) {
            goNext();
          } else {
            goPrev();
          }
        }
        wheelAccumXRef.current = 0;
        wheelAxisRef.current = null;
        wheelCooldownRef.current = false;
        dragOffsetRef.current = 0;
        setIsDragging(false);
        wheelResetTimerRef.current = null;
      }, WHEEL_IDLE_MS);
    };

    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      viewport.removeEventListener("wheel", handleWheel);
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }
    };
  }, [total, goNext, goPrev, applyTrackTransform]);

  // Mouse left-click + drag across window.
  useEffect(() => {
    if (!isMouseDown) return;

    const handleMouseMove = (event: globalThis.MouseEvent) => {
      const dx = event.clientX - mouseStartXRef.current;
      const dy = event.clientY - mouseStartYRef.current;

      if (mouseAxisRef.current === null) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        mouseAxisRef.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }

      if (mouseAxisRef.current === "x") {
        didMouseDragRef.current = true;
        dragOffsetRef.current = dx;
        setIsDragging(true);
        applyTrackTransform(dx, true);
      }
    };

    const handleMouseUp = () => {
      if (mouseAxisRef.current === "x") {
        const dx = dragOffsetRef.current;
        const elapsed = Math.max(1, performance.now() - mouseStartTimeRef.current);
        const velocity = Math.abs(dx) / elapsed;
        const shouldSwipe =
          Math.abs(dx) >= SWIPE_DISTANCE_PX ||
          velocity > SWIPE_VELOCITY_PX_PER_MS;

        if (shouldSwipe) {
          if (dx < 0) {
            goNext();
          } else {
            goPrev();
          }
        }
      }

      mouseAxisRef.current = null;
      dragOffsetRef.current = 0;
      setIsMouseDown(false);
      setIsDragging(false);

      window.setTimeout(() => {
        didMouseDragRef.current = false;
      }, 0);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isMouseDown, goNext, goPrev, applyTrackTransform]);

  // Impression tracking: >= 50% visible for 1s, once per session per ad.
  useEffect(() => {
    if (!currentAd || !isHalfVisible || isTabHidden) {
      return;
    }

    const adId = currentAd.id;
    const timer = window.setTimeout(() => {
      trackAdImpressionOnce(adId);
    }, IMPRESSION_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [currentAd, isHalfVisible, isTabHidden]);

  // Preload next slide image when current becomes active.
  useEffect(() => {
    if (total <= 1 || typeof window === "undefined") {
      return;
    }

    const nextSlide = activeAds[(activeIndex + 1) % total];
    if (!nextSlide) return;

    const isMobile =
      typeof window.matchMedia === "function" &&
      window.matchMedia(mediaConfig.mobileMediaQuery).matches;
    const img = new window.Image();
    img.src = isMobile ? nextSlide.imageMobile : nextSlide.imageDesktop;
  }, [activeAds, activeIndex, total]);

  function handleFocus() {
    setIsFocusWithin(true);
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocusWithin(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (total <= 1) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (total <= 1) return;
    const touch = event.touches[0];
    if (!touch) return;

    setIsInstantSnap(false);
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
    touchStartTimeRef.current = performance.now();
    touchAxisRef.current = null;
    dragOffsetRef.current = 0;
  }

  function handleTouchMove(event: TouchEvent<HTMLDivElement>) {
    if (total <= 1) return;
    const touch = event.touches[0];
    if (!touch) return;

    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;

    if (touchAxisRef.current === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      touchAxisRef.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (touchAxisRef.current === "x") {
      dragOffsetRef.current = dx;
      setIsDragging(true);
      applyTrackTransform(dx, true);
    }
  }

  function handleTouchEnd() {
    if (total <= 1) return;

    if (touchAxisRef.current === "x") {
      const dx = dragOffsetRef.current;
      const elapsed = Math.max(1, performance.now() - touchStartTimeRef.current);
      const velocity = Math.abs(dx) / elapsed;
      const shouldSwipe =
        Math.abs(dx) >= SWIPE_DISTANCE_PX ||
        velocity > SWIPE_VELOCITY_PX_PER_MS;

      if (shouldSwipe) {
        if (dx < 0) {
          goNext();
        } else {
          goPrev();
        }
      }
    }

    touchAxisRef.current = null;
    dragOffsetRef.current = 0;
    setIsDragging(false);
  }

  function handleMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    if (total <= 1 || event.button !== 0) return;

    setIsInstantSnap(false);
    mouseStartXRef.current = event.clientX;
    mouseStartYRef.current = event.clientY;
    mouseStartTimeRef.current = performance.now();
    mouseAxisRef.current = null;
    dragOffsetRef.current = 0;
    didMouseDragRef.current = false;
    setIsMouseDown(true);
  }

  function handleClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (didMouseDragRef.current) {
      event.preventDefault();
      event.stopPropagation();
      didMouseDragRef.current = false;
    }
  }

  function handleTrackTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") {
      return;
    }
    snapFromCloneIfNeeded();
  }

  if (total === 0) {
    return null;
  }

  return (
    <section
      ref={stripRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={content.adStrip.regionLabel}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn(
        "group/strip relative z-[var(--z-ad-strip)] w-full border-y-[3px] border-ink bg-yellow",
        className,
      )}
    >
      {/* Live region: polite only when autoplay is paused */}
      <div
        aria-live={isAutoplayPaused ? "polite" : "off"}
        aria-atomic="true"
        className="sr-only"
      >
        {currentAd
          ? content.adStrip.announcement(activeIndex + 1, total, currentAd.title)
          : ""}
      </div>

      {/* Slides track */}
      <div ref={trackViewportRef} className="relative w-full overflow-hidden">
        <div
          ref={trackRef}
          onMouseDown={handleMouseDown}
          onClickCapture={handleClickCapture}
          onDragStart={(event) => event.preventDefault()}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          onTransitionEnd={handleTrackTransitionEnd}
          style={{
            touchAction: "pan-y",
            transform: `translate3d(calc(-${effectiveTrackIndex * 100}% + ${isDragging ? dragOffsetRef.current : 0}px), 0, 0)`,
            transitionDuration:
              isDragging || isInstantSnap || reducedMotion
                ? "0ms"
                : `${SLIDE_TRANSITION_MS}ms`,
            transitionTimingFunction: "cubic-bezier(0.22, 0.8, 0.2, 1)",
          }}
          className={cn(
            "flex w-full transition-transform will-change-transform select-none",
            total > 1 && "cursor-grab active:cursor-grabbing",
          )}
        >
          {total > 1 && lastAd ? (
            <AdSlide
              key={`clone-last-${lastAd.id}`}
              ad={lastAd}
              index={total - 1}
              total={total}
              isActive={false}
              isClone
              onSlideClick={trackAdClick}
            />
          ) : null}
          {activeAds.map((ad, index) => (
            <AdSlide
              key={ad.id}
              ad={ad}
              index={index}
              total={total}
              isActive={index === activeIndex}
              onSlideClick={trackAdClick}
            />
          ))}
          {total > 1 && firstAd ? (
            <AdSlide
              key={`clone-first-${firstAd.id}`}
              ad={firstAd}
              index={0}
              total={total}
              isActive={false}
              isClone
              onSlideClick={trackAdClick}
            />
          ) : null}
        </div>
      </div>

      {/* Controls: Prev, Next, Pause/Play, Dots, Progress bar */}
      <AdControls
        total={total}
        activeIndex={activeIndex}
        isUserPaused={userPaused}
        isProgressPaused={isAutoplayPaused}
        reducedMotion={reducedMotion}
        intervalMs={AUTOPLAY_INTERVAL_MS}
        onPrev={goPrev}
        onNext={goNext}
        onSelectSlide={goTo}
        onTogglePause={() => setUserPaused((prev) => !prev)}
      />
    </section>
  );
}
