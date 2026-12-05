import Link from "next/link";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StickerProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  rotation?: -4 | -3 | 0;
  borderTone?: "ink" | "white";
}

const rotationClasses: Record<NonNullable<StickerProps["rotation"]>, string> = {
  [-4]: "-rotate-4",
  [-3]: "-rotate-3",
  0: "rotate-0",
};

const borderToneClasses: Record<NonNullable<StickerProps["borderTone"]>, string> = {
  ink: "border-ink",
  white: "border-white",
};

/** Tilted yellow pill badge used beside section headings or on ad slides. */
export function Sticker({
  children,
  rotation = -4,
  borderTone = "ink",
  className,
  ...props
}: StickerProps) {
  return (
    <span
      className={cn(
        "font-meta inline-flex items-center rounded-pill border-2 bg-yellow px-4 py-[6.3px] text-ink select-none",
        borderToneClasses[borderTone],
        rotationClasses[rotation],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

/** Interactive tilted yellow pill link used for section-heading actions. */
export function StickerLink({
  href,
  children,
  borderTone = "ink",
  className,
}: {
  href: string;
  children: ReactNode;
  borderTone?: StickerProps["borderTone"];
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-[2.75rem] items-center rounded-pill focus-visible:outline-offset-4",
        className,
      )}
    >
      <Sticker
        borderTone={borderTone}
        className="transition-transform duration-200 ease-[var(--ease-move)] group-hover:rotate-0 group-hover:scale-[1.04] group-focus-visible:rotate-0 motion-reduce:transform-none"
      >
        {children}
      </Sticker>
    </Link>
  );
}

