import Link from "next/link";

import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils/cn";

const dots = ["bg-google-blue", "bg-google-red", "bg-google-yellow", "bg-google-green"];

/** Text wordmark. Replace the mark with official GDG brand assets once provided. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} – home`}
      className={cn("group inline-flex items-center gap-3 rounded-md", className)}
    >
      <span aria-hidden className="grid grid-cols-2 gap-0.75">
        {dots.map((color) => (
          <span
            key={color}
            className={cn(
              "size-2 rounded-full transition-transform duration-(--duration-base) ease-standard group-hover:scale-110",
              color,
            )}
          />
        ))}
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[0.95rem] font-semibold tracking-tight text-foreground">GDG on Campus</span>
        <span className="mt-1 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-foreground-subtle">SECE</span>
      </span>
    </Link>
  );
}
