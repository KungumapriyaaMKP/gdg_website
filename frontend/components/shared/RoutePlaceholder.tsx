import type { ReactNode } from "react";

import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { GoogleColor } from "@/types";

export interface RoutePlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
  accent?: GoogleColor;
  children?: ReactNode;
}

/**
 * Temporary scaffold for routes whose content is built in later phases.
 * Intentionally contains no invented content — only the page's purpose.
 */
export function RoutePlaceholder({ eyebrow, title, description, accent = "blue", children }: RoutePlaceholderProps) {
  return (
    <section className="relative overflow-hidden py-section">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial-fade opacity-60" />
      <Container className="relative flex flex-col gap-10">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} description={description} accent={accent} />
        <div className="inline-flex w-fit items-center gap-3 rounded-full border border-border bg-surface px-4 py-2 font-mono text-xs text-foreground-subtle">
          <span aria-hidden className="size-2 animate-pulse-dot rounded-full bg-google-yellow" />
          Section under development
        </div>
        {children}
      </Container>
    </section>
  );
}
