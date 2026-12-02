const TICKER_ITEMS = [
  {
    label: "GDG ON CAMPUS",
    textClass: "text-google-blue",
    dotClass: "bg-google-blue",
  },
  {
    label: "CONNECT",
    textClass: "text-google-red",
    dotClass: "bg-google-red",
  },
  {
    label: "LEARN",
    textClass: "text-google-yellow-dark dark:text-google-yellow",
    dotClass: "bg-google-yellow",
  },
  {
    label: "GROW",
    textClass: "text-google-green",
    dotClass: "bg-google-green",
  },
] as const;

function TickerGroup({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <div
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center"
    >
      {Array.from({ length: 3 }).map((_, repIdx) => (
        <div key={repIdx} className="flex shrink-0 items-center">
          {TICKER_ITEMS.map((item) => (
            <span
              key={`${repIdx}-${item.label}`}
              className="inline-flex shrink-0 items-center gap-6 px-3 sm:gap-8 sm:px-4"
            >
              <span
                className={`font-mono text-xs font-semibold tracking-[0.2em] uppercase sm:text-[0.8rem] ${item.textClass}`}
              >
                {item.label}
              </span>
              <span
                aria-hidden="true"
                className={`size-1.5 shrink-0 rounded-full ${item.dotClass}`}
              />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Full-width horizontal GDG chapter mantra marquee strip directly below the hero.
 */
export function GdgTickerStrip() {
  return (
    <div
      aria-label="GDG on Campus: Connect, Learn, Grow"
      className="relative overflow-hidden border-t border-border bg-surface/85 py-3.5 select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-google-blue/[0.04] via-google-red/[0.03] to-google-green/[0.04]"
      />
      <div className="relative flex w-max motion-safe:animate-[gdg-marquee_32s_linear_infinite] hover:[animation-play-state:paused]">
        <TickerGroup />
        <TickerGroup ariaHidden />
      </div>
    </div>
  );
}
