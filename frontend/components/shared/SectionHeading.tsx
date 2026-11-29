import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";
import type { GoogleColor } from "@/types";

const accentDot: Record<GoogleColor, string> = {
  blue: "bg-google-blue",
  red: "bg-google-red",
  yellow: "bg-google-yellow",
  green: "bg-google-green",
};

export interface SectionHeadingProps {
  /** Small mono label above the title, e.g. "Upcoming events". */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  /** Heading level; use `h1` only once per page. */
  as?: "h1" | "h2" | "h3";
  size?: "lg" | "md";
  accent?: GoogleColor;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  as: Heading = "h2",
  size = "lg",
  accent = "blue",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div className={cn("flex max-w-3xl flex-col gap-4", centered && "mx-auto items-center text-center", className)}>
      {eyebrow ? (
        <p className="inline-flex items-center gap-2.5 font-mono text-eyebrow uppercase text-foreground-muted">
          <span aria-hidden className={cn("size-1.5 rounded-full", accentDot[accent])} />
          {eyebrow}
        </p>
      ) : null}
      <Heading
        className={cn(
          "font-display font-semibold text-foreground",
          size === "lg" ? "text-display-lg" : "text-display-md",
        )}
      >
        {title}
      </Heading>
      {description ? <p className="max-w-2xl text-body-lg text-foreground-muted">{description}</p> : null}
    </div>
  );
}
