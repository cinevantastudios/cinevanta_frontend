import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export interface WordmarkProps {
  size?: "sm" | "md" | "giant";
  tone?: "ink" | "cream";
  withAsterisk?: boolean;
  outlined?: boolean;
  className?: string;
}

const imageSizeClasses: Record<Exclude<NonNullable<WordmarkProps["size"]>, "giant">, string> = {
  sm: "h-12 w-auto md:h-14",
  md: "h-14 w-auto md:h-16",
};

const textSizeClasses: Record<NonNullable<WordmarkProps["size"]>, string> = {
  sm: "text-[21.6px] leading-none",
  md: "text-[25.2px] leading-none",
  giant: "text-wordmark-giant leading-[0.92]",
};

/**
 * Brand wordmark rendered as the studio logo asset in compact headers (`sm`/`md`)
 * and as expanded display typography when `outlined` or `size="giant"` (bottom footer).
 */
export function Wordmark({
  size = "sm",
  tone = "ink",
  withAsterisk = true,
  outlined = false,
  className,
}: WordmarkProps) {
  if (outlined || size === "giant") {
    const colorClass = outlined
      ? tone === "cream"
        ? "text-outline-cream"
        : "text-outline-ink"
      : tone === "cream"
        ? "text-cream"
        : "text-ink";

    return (
      <span
        className={cn(
          "font-display-expanded inline-flex items-baseline whitespace-nowrap select-none",
          textSizeClasses[size],
          colorClass,
          className,
        )}
      >
        {site.wordmark}
        {withAsterisk ? (
          <span
            aria-hidden="true"
            className={cn(outlined ? "" : tone === "cream" ? "text-cream" : "text-ink")}
          >
            *
          </span>
        ) : null}
      </span>
    );
  }

  const logoSrc = tone === "cream" ? "/images/logo-cream.png" : "/images/logo.png";

  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap select-none",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Static brand logo asset rendered at intrinsic aspect ratio */}
      <img
        src={logoSrc}
        alt=""
        aria-hidden="true"
        className={cn("object-contain", imageSizeClasses[size])}
      />
      <span className="sr-only">
        {site.wordmark}
        {withAsterisk ? "*" : ""}
      </span>
    </span>
  );
}


