import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { Loader2 } from "lucide-react";
import { cn, isExternalHref } from "@/lib/utils";

export type ButtonVariant = "ink" | "yellow" | "outline";

interface ButtonBaseProps {
  variant?: ButtonVariant;
  hoverVariant?: "default" | "yellow";
  bordered?: boolean;
  withArrow?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = ButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> & {
    href?: undefined;
    ref?: Ref<HTMLButtonElement>;
  };

type ButtonAsAnchor = ButtonBaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonBaseProps> & {
    href: string;
    external?: boolean;
    ref?: Ref<HTMLAnchorElement>;
  };

export type ButtonProps = ButtonAsButton | ButtonAsAnchor;

/** Custom crisp right-arrow icon rendered inside trailing circular button badges and service cards. */
export function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5", className)}
    >
      <path
        d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const variantClasses: Record<ButtonVariant, string> = {
  ink: "bg-ink text-cream border-2 border-ink",
  yellow: "bg-yellow text-ink border-2 hover:bg-[#F2B728]",
  outline: "bg-transparent text-ink border-2 border-ink hover:bg-sand hover:text-ink",
};

const inkHoverClasses: Record<NonNullable<ButtonBaseProps["hoverVariant"]>, string> = {
  default: "hover:bg-[#28221D]",
  yellow: "hover:text-ink focus-visible:text-ink",
};

const iconCircleClasses: Record<ButtonVariant, string> = {
  ink: "bg-yellow text-ink",
  yellow: "bg-ink text-yellow",
  outline: "bg-ink text-cream group-hover:text-yellow",
};

/**
 * Primary interactive pill button that renders either a semantic `<button>`, Next `<Link>`,
 * or external `<a>` depending on whether `href` is passed. Enforces a 44px minimum touch target.
 */
export function Button(props: ButtonProps) {
  const {
    variant = "ink",
    hoverVariant = "default",
    bordered = false,
    withArrow = false,
    loading = false,
    fullWidth = false,
    className,
    children,
  } = props;

  const showTrailingCircle = withArrow && !loading;
  const hasYellowSwipe = variant === "ink" && hoverVariant === "yellow";

  const baseClasses = cn(
    "group relative inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-pill text-[12.6px] font-semibold leading-none select-none",
    hasYellowSwipe
      ? "transition-colors duration-200 ease-out"
      : "transition-[background-color,color,border-color] duration-150 ease-out",
    "disabled:pointer-events-none disabled:opacity-55",
    showTrailingCircle ? "py-[7px] pl-6 pr-[9px]" : "px-6 py-[12.5px]",
    variantClasses[variant],
    variant === "ink" && inkHoverClasses[hoverVariant],
    variant === "yellow" && (bordered ? "border-ink" : "border-transparent hover:border-ink"),
    fullWidth && "w-full",
    className,
  );

  const contentNode = (
    <>
      {hasYellowSwipe ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-yellow transition-transform duration-200 ease-[var(--ease-move)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
        />
      ) : null}
      {loading ? <Loader2 className="relative z-[1] h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      <span className="relative z-[1]">{children}</span>
      {showTrailingCircle ? (
        <span
          aria-hidden="true"
          className={cn(
            "relative z-[1] inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
            "transition-[transform,background-color,color] duration-150 ease-out",
            "group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px] motion-reduce:transform-none",
            iconCircleClasses[variant],
            hasYellowSwipe &&
              "group-hover:bg-ink group-hover:text-yellow group-focus-visible:bg-ink group-focus-visible:text-yellow",
          )}
        >
          <ArrowRightIcon />
        </span>
      ) : null}
    </>
  );

  if (typeof props.href === "string") {
    const {
      href,
      external,
      variant: _variant,
      hoverVariant: _hoverVariant,
      bordered: _bordered,
      withArrow: _withArrow,
      loading: _loading,
      fullWidth: _fullWidth,
      className: _className,
      children: _children,
      rel,
      target,
      ...anchorProps
    } = props;

    if (isExternalHref(href, external)) {
      const safeRel = target === "_blank" ? rel || "noopener noreferrer" : rel;
      return (
        <a href={href} target={target} rel={safeRel} className={baseClasses} {...anchorProps}>
          {contentNode}
        </a>
      );
    }

    return (
      <Link href={href} className={baseClasses} {...anchorProps}>
        {contentNode}
      </Link>
    );
  }

  const {
    variant: _variant,
    hoverVariant: _hoverVariant,
    bordered: _bordered,
    withArrow: _withArrow,
    loading: _loading,
    fullWidth: _fullWidth,
    className: _className,
    children: _children,
    disabled,
    type = "button",
    ...buttonProps
  } = props;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={baseClasses}
      {...buttonProps}
    >
      {contentNode}
    </button>
  );
}
