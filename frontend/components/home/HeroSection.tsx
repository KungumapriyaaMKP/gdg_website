"use client";

import { ArrowRight, Pause, Play } from "lucide-react";
import { useRef, useState } from "react";

import { LazyHeroCritters } from "@/components/home/LazyHeroCritters";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { GDG_CRITTERS } from "@/components/ui/fuzzy-critter-stage";
import { siteConfig } from "@/lib/config/site";

const SECE_LETTERS = [
  { char: "S", className: "text-google-blue" },
  { char: "E", className: "text-google-red" },
  { char: "C", className: "text-google-yellow" },
  { char: "E", className: "text-google-green" },
] as const;

export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const [paused, setPaused] = useState(false);

  return (
    <section
      ref={heroRef}
      className="relative -mt-20 flex min-h-[min(92dvh,48rem)] flex-col justify-between overflow-hidden bg-background sm:-mt-24 sm:min-h-dvh"
    >
      {/* Subtle GDG pastel radial shadows at both top corners + lower-center glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 46% 24% at 6% 6%, rgb(52 168 83 / 0.24), transparent 72%), " +
            "radial-gradient(ellipse 32% 18% at 22% 4%, rgb(66 133 244 / 0.14), transparent 70%), " +
            "radial-gradient(ellipse 46% 24% at 94% 6%, rgb(251 188 4 / 0.24), transparent 72%), " +
            "radial-gradient(ellipse 32% 18% at 78% 4%, rgb(234 67 53 / 0.14), transparent 70%), " +
            "radial-gradient(ellipse 44% 34% at 50% 82%, rgb(66 133 244 / 0.18), transparent 72%)",
        }}
      />

      {/* Crisp engineering grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-grid mask-radial-fade opacity-80 dark:opacity-100"
      />

      {/* Giant faint background wordmark positioned cleanly behind the critters */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-16 z-[1] flex justify-center overflow-hidden select-none sm:bottom-12 lg:bottom-14"
      >
        <span className="font-display text-[19vw] leading-[0.82] font-bold tracking-[-0.045em] whitespace-nowrap text-foreground/[0.06] sm:text-[17.5vw] dark:text-foreground/[0.07]">
          GDG SECE
        </span>
      </div>

      {/* Interactive 3D Fuzzy Critters (cubes & friends) sitting along the hero floor */}
      <LazyHeroCritters
        rootRef={heroRef}
        critters={GDG_CRITTERS}
        density={0.85}
        dropMode="immediate"
        idleHops
        sound
        paused={paused}
        floorOffset={0}
        className="z-[2]"
      />

      {/* Foreground Hero UI Overlay — proportional spacing across mobile, tablet, and desktop */}
      <Container className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pt-24 pb-44 text-center sm:px-6 sm:pt-32 sm:pb-56 md:pb-64 lg:pb-72">
        <div
          data-critter-ignore
          className="flex w-full max-w-5xl flex-col items-center gap-5 sm:gap-6 lg:gap-7"
        >
          {/* Institution & Tenure Pill */}
          <div className="motion-safe:animate-fade-in inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 shadow-soft sm:gap-2.5 sm:px-4 sm:py-1.5">
            <span
              aria-hidden="true"
              className="flex size-3.5 shrink-0 items-center justify-center rounded-full bg-google-green/15 sm:size-4"
            >
              <span className="motion-safe:animate-pulse-dot size-1.5 rounded-full bg-google-green sm:size-2" />
            </span>
            <span className="font-mono text-[0.6rem] font-medium tracking-[0.07em] uppercase text-foreground-muted sm:text-xs sm:tracking-[0.14em]">
              Sri Eshwar College of Engineering • 2026–27 Tenure
            </span>
          </div>

          {/* Primary Display Headline (bold 2-line lockup on narrow phones, single line on sm+) */}
          <h1 className="motion-safe:animate-fade-up font-display text-[clamp(2.15rem,9vw,2.75rem)] leading-[1.06] font-bold tracking-[-0.03em] text-foreground sm:whitespace-nowrap sm:text-[clamp(2.25rem,4.8vw,4.75rem)]">
            GDG on Campus{" "}
            <span className="inline-block">
              {SECE_LETTERS.map((letter, idx) => (
                <span key={idx} className={letter.className}>
                  {letter.char}
                </span>
              ))}
            </span>
          </h1>

          {/* Mission Subtitle (clean measure on mobile, 2 balanced lines on md+) */}
          <p className="motion-safe:animate-fade-up max-w-[36ch] text-[0.95rem] leading-relaxed text-foreground-muted [animation-delay:100ms] sm:max-w-4xl sm:text-[1.0625rem]">
            A student-led developer community empowering engineers to learn Google technologies,
            <br className="hidden md:inline" /> architect production software, and build impactful solutions together.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="motion-safe:animate-fade-up flex w-full flex-wrap items-center justify-center gap-3 pt-1 [animation-delay:180ms] sm:mb-6 sm:w-auto sm:gap-3.5 sm:pt-2">
            <Button
              href={siteConfig.communityUrl}
              external
              size="lg"
              className="h-11 px-5 text-sm shadow-glow-blue hover:-translate-y-0.5 sm:h-13 sm:px-7 sm:text-base"
              rightIcon={<ArrowRight className="size-4" />}
            >
              Join Chapter
            </Button>
            <Button
              href="/events"
              size="lg"
              variant="outline"
              className="h-11 border-border bg-surface px-5 text-sm text-foreground shadow-soft hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface-elevated sm:h-13 sm:px-7 sm:text-base"
            >
              Explore Events
            </Button>
          </div>
        </div>
      </Container>

      {/* Subtle accessible pause/resume control */}
      <button
        type="button"
        onClick={() => setPaused((prev) => !prev)}
        aria-label={paused ? "Play background animation" : "Pause background animation"}
        className="absolute right-2.5 bottom-2.5 z-20 inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-surface/80 text-foreground-muted opacity-50 shadow-soft transition-opacity hover:opacity-100 focus-visible:opacity-100 sm:right-3 sm:bottom-3"
      >
        {paused ? (
          <Play className="size-3.5" aria-hidden="true" />
        ) : (
          <Pause className="size-3.5" aria-hidden="true" />
        )}
      </button>

      <p className="sr-only">
        Interactive 3D fuzzy critters in Google brand colors sit along the bottom
        of the hero background. Drag them around or click one to make it hop.
      </p>
    </section>
  );
}
