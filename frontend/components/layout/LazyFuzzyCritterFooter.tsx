"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { FuzzyCritterFooterProps } from "@/components/ui/fuzzy-critter-footer";

const FuzzyCritterFooter = dynamic(
  () => import("@/components/ui/fuzzy-critter-footer"),
  { ssr: false }
);

/**
 * Renders a lightweight semantic HTML footer immediately (zero Three.js download on
 * initial page load) and hydrates the interactive WebGL critters only when the user
 * scrolls within 350px of the footer.
 */
export function LazyFuzzyCritterFooter(props: FuzzyCritterFooterProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [shouldLoadWebGL, setShouldLoadWebGL] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || shouldLoadWebGL || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadWebGL(true);
          observer.disconnect();
        }
      },
      { rootMargin: "350px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadWebGL]);

  if (shouldLoadWebGL) {
    return <FuzzyCritterFooter {...props} />;
  }

  const columns = props.columns ?? [];

  return (
    <div ref={sentinelRef}>
      <footer className="w-full border-t border-border bg-background px-5 pt-12 pb-16 text-foreground sm:px-12 sm:pt-18">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-center gap-10 md:gap-24">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-start sm:gap-4 sm:text-left">
            {props.logo ? <div className="shrink-0 pt-0.5">{props.logo}</div> : null}
            <div>
              <p className="text-[22px] leading-tight font-medium tracking-tight">
                {props.name}
              </p>
              <p className="mt-2 max-w-[26ch] text-[15px] leading-relaxed text-foreground-muted">
                {props.tagline}
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap justify-center gap-10 md:gap-24"
          >
            {columns.map((col) => (
              <div key={col.title}>
                <p className="mb-3.5 text-[13px] leading-tight text-foreground-muted">
                  {col.title}
                </p>
                <ul className="space-y-2.5 text-[15px]">
                  {col.links.map((l) => {
                    const external = /^https?:\/\//.test(l.href);
                    return (
                      <li key={l.label}>
                        <a
                          href={l.href}
                          target={external ? "_blank" : undefined}
                          rel={external ? "noopener noreferrer" : undefined}
                          className="text-foreground transition-colors hover:text-foreground-muted"
                        >
                          {l.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 border-t border-border pt-5 text-center text-[13px] text-foreground-muted sm:mt-16">
          <span>{props.copyright}</span>
        </div>
      </footer>
    </div>
  );
}
