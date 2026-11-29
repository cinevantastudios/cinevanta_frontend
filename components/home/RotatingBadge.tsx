"use client";

import { useState, type MouseEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface RotatingBadgeProps {
  className?: string;
}

interface TiltState {
  active: boolean;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  shiftX: number;
  shiftY: number;
  scale: number;
}

const REST_TILT: TiltState = {
  active: false,
  rotateX: 0,
  rotateY: 0,
  rotateZ: 0,
  shiftX: 0,
  shiftY: 0,
  scale: 1,
};

const HOVER_DEFAULT_TILT: TiltState = {
  active: true,
  rotateX: 10,
  rotateY: -14,
  rotateZ: -2,
  shiftX: -5,
  shiftY: -5,
  scale: 1.06,
};

/**
 * Flat-editorial 3D 35mm Cinema Camera (#15110E ink, #FFC93C yellow, #FFE7B0 sand).
 * Responds strictly on camera hover & pointer movement over the camera image itself.
 */
export function RotatingBadge({ className }: RotatingBadgeProps) {
  const [tilt, setTilt] = useState<TiltState>(REST_TILT);

  function computeTiltFromElement(clientX: number, clientY: number, element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      setTilt(HOVER_DEFAULT_TILT);
      return;
    }

    const normX = Math.max(-0.5, Math.min(0.5, (clientX - rect.left) / rect.width - 0.5));
    const normY = Math.max(-0.5, Math.min(0.5, (clientY - rect.top) / rect.height - 0.5));

    // Guarantee a noticeable 3D hover pose even if the cursor enters near the dead center
    const effectiveX = Math.abs(normX) < 0.08 ? -0.22 : normX;
    const effectiveY = Math.abs(normY) < 0.08 ? -0.18 : normY;

    setTilt({
      active: true,
      rotateX: Number((-effectiveY * 32).toFixed(2)),
      rotateY: Number((effectiveX * 36).toFixed(2)),
      rotateZ: Number((effectiveX * -6).toFixed(2)),
      shiftX: Number((effectiveX * 14).toFixed(2)),
      shiftY: Number((effectiveY * 12).toFixed(2)),
      scale: 1.06,
    });
  }

  function handleMouseEnter(event: MouseEvent<HTMLDivElement>) {
    computeTiltFromElement(event.clientX, event.clientY, event.currentTarget);
  }

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    computeTiltFromElement(event.clientX, event.clientY, event.currentTarget);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    computeTiltFromElement(event.clientX, event.clientY, event.currentTarget);
  }

  function handleLeave() {
    setTilt(REST_TILT);
  }

  return (
    <div
      aria-hidden="true"
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onPointerMove={handlePointerMove}
      onMouseLeave={handleLeave}
      onPointerLeave={handleLeave}
      style={{ perspective: "700px" }}
      className={cn(
        "relative inline-block h-[100px] w-[106px] cursor-pointer select-none lg:h-[225px] lg:w-[240px] xl:h-[252px] xl:w-[268px]",
        className,
      )}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `translate3d(${tilt.shiftX}px, ${tilt.shiftY}px, 0) scale(${tilt.scale}) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) rotateZ(${tilt.rotateZ}deg)`,
          transition: "transform 180ms cubic-bezier(0.22, 0.8, 0.2, 1)",
        }}
        className="relative h-full w-full will-change-transform"
      >
        {/* Back 3D Parallax Silhouette Shadow Layer (pops out on hover opposite to camera tilt) */}
        {/* eslint-disable-next-line @next/next/no-img-element -- 3D depth parallax shadow plane */}
        <img
          src="/images/hero-cinema-camera.png?v=sand"
          alt=""
          draggable={false}
          style={{
            transform: tilt.active
              ? `translate3d(${-tilt.shiftX * 1.1 + 10}px, ${-tilt.shiftY * 1.1 + 10}px, -30px)`
              : "translate3d(0px, 0px, -10px)",
            transition: "transform 180ms cubic-bezier(0.22, 0.8, 0.2, 1), opacity 180ms ease-out",
            filter: "brightness(0) saturate(100%)",
            opacity: tilt.active ? 0.22 : 0,
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />

        {/* Main Front 3D Camera Plane */}
        {/* eslint-disable-next-line @next/next/no-img-element -- Flat-editorial 3D cinema camera asset */}
        <img
          src="/images/hero-cinema-camera.png?v=sand"
          alt=""
          draggable={false}
          style={{
            transform: tilt.active ? "translateZ(26px)" : "translateZ(0px)",
            transition: "transform 180ms cubic-bezier(0.22, 0.8, 0.2, 1)",
          }}
          className="relative h-full w-full object-contain"
        />
      </div>
    </div>
  );
}
