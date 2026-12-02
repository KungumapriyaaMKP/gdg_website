import Link from "next/link";

import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils/cn";

/** Official GDG `< >` bracket mark SVG. */
export function GdgMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="2 3 82 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-7 w-auto shrink-0", className)}
    >
      {/* Left chevron (<): Red behind, Blue on top */}
      <rect
        x="4.5"
        y="20.5"
        width="39"
        height="15"
        rx="7.5"
        fill="#EA4335"
        stroke="#111111"
        strokeWidth="2.2"
        transform="rotate(-37 12 28)"
      />
      <rect
        x="4.5"
        y="20.5"
        width="39"
        height="15"
        rx="7.5"
        fill="#4285F4"
        stroke="#111111"
        strokeWidth="2.2"
        transform="rotate(37 12 28)"
      />

      {/* Right chevron (>): Yellow behind, Green on top */}
      <rect
        x="42.5"
        y="20.5"
        width="39"
        height="15"
        rx="7.5"
        fill="#FBBC04"
        stroke="#111111"
        strokeWidth="2.2"
        transform="rotate(-37 74 28)"
      />
      <rect
        x="42.5"
        y="20.5"
        width="39"
        height="15"
        rx="7.5"
        fill="#34A853"
        stroke="#111111"
        strokeWidth="2.2"
        transform="rotate(37 74 28)"
      />
    </svg>
  );
}

/** Official GDG `< >` bracket mark with wordmark. */
export function Logo({
  className,
  variant = "default",
}: {
  className?: string;
  variant?: "default" | "pill";
}) {
  if (variant === "pill") {
    return (
      <Link
        href="/"
        aria-label={`${siteConfig.name} – home`}
        className={cn("group inline-flex min-w-0 items-center gap-2.5 rounded-full pr-1 sm:gap-3", className)}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl border border-border/80 bg-surface-elevated/70 shadow-xs transition-transform duration-(--duration-base) ease-standard group-hover:scale-105 sm:size-11">
          <GdgMark className="h-4 w-auto sm:h-5" />
        </span>
        <span className="flex min-w-0 flex-col leading-none">
          <span className="truncate font-display text-[0.85rem] font-bold tracking-tight text-foreground sm:text-[0.95rem]">
            {siteConfig.name}
          </span>
          <span className="mt-1 hidden font-mono text-[0.65rem] text-foreground-muted sm:block">
            {siteConfig.institution}
          </span>
        </span>
      </Link>
    );
  }

  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} – home`}
      className={cn("group inline-flex items-center gap-3 rounded-md", className)}
    >
      <GdgMark className="transition-transform duration-(--duration-base) ease-standard group-hover:scale-105" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[0.95rem] font-semibold tracking-tight text-foreground">GDG on Campus</span>
        <span className="mt-1 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-foreground-subtle">SECE</span>
      </span>
    </Link>
  );
}
