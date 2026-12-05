"use client";

import Link from "next/link";
import { useState } from "react";
import { content } from "@/lib/content";
import { mediaConfig } from "@/lib/site";
import { cn, isExternalHref, isSafeHref } from "@/lib/utils";
import type { Ad } from "@/types/api";

export interface AdSlideProps {
  ad: Ad;
  index: number;
  total: number;
  isActive: boolean;
  isClone?: boolean;
  onSlideClick: (id: string) => void;
}

/** Renders a single ad slide with protocol validation and a yellow display-title fallback on image failure. */
export function AdSlide({
  ad,
  index,
  total,
  isActive,
  isClone = false,
  onSlideClick,
}: AdSlideProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const safeLink = isSafeHref(ad.linkUrl);
  const external = safeLink && isExternalHref(ad.linkUrl);
  const linkClassName = cn(
    "relative block w-full overflow-hidden bg-yellow",
    "aspect-[5/2] md:aspect-[13/2] min-h-[108px] max-h-[220px]",
    "focus-visible:outline-offset-[-4px]",
  );

  const slideContent = (
    <>
      {imageFailed ? (
        <div className="flex h-full w-full items-center justify-center bg-yellow px-12 text-center text-ink">
          <span className="font-display-expanded text-[24px] md:text-[36px]">{ad.title}</span>
        </div>
      ) : (
        <picture className="block h-full w-full">
          <source media={mediaConfig.mobileMediaQuery} srcSet={ad.imageMobile} />
          <img
            src={ad.imageDesktop}
            alt={isClone ? "" : ad.alt}
            fetchPriority={!isClone && index === 0 ? "high" : undefined}
            loading={!isClone && index === 0 ? "eager" : "lazy"}
            decoding={!isClone && index === 0 ? "sync" : "async"}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
            draggable={false}
          />
        </picture>
      )}
    </>
  );

  if (isClone) {
    return (
      <div aria-hidden="true" className="w-full shrink-0 grow-0 basis-full">
        <div className={linkClassName}>{slideContent}</div>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={content.adStrip.slideLabel(index + 1, total)}
      aria-hidden={!isActive}
      className="w-full shrink-0 grow-0 basis-full"
    >
      {!safeLink ? (
        <div className={linkClassName}>{slideContent}</div>
      ) : external ? (
        <a
          href={ad.linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isActive ? 0 : -1}
          onClick={() => onSlideClick(ad.id)}
          className={linkClassName}
        >
          {slideContent}
        </a>
      ) : (
        <Link
          href={ad.linkUrl}
          tabIndex={isActive ? 0 : -1}
          onClick={() => onSlideClick(ad.id)}
          className={linkClassName}
        >
          {slideContent}
        </Link>
      )}
    </div>
  );
}
