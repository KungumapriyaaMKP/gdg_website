"use client";

import { ArrowRight, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { GDGEvent } from "@/types";

interface OrganicEventCard {
  id: string;
  tag: string;
  title: string;
  description: string;
  meta: string;
  ctaLabel: string;
  href: string;
  tiltClass: string;
  backSheetOneClass: string;
  backSheetTwoClass: string;
  dotClass: string;
  pillClass: string;
  illustration: "events" | "hackathons" | "studyjams" | "mentors";
}

const DEFAULT_UPCOMING_CARDS: readonly OrganicEventCard[] = [
  {
    id: "community-events",
    tag: "Workshop",
    title: "Community Events",
    description:
      "Campus-wide developer meetups, DevFest-inspired showcases, and collaborative build days.",
    meta: "SECE Campus · Open to All",
    ctaLabel: "View Event",
    href: "/events",
    tiltClass: "-rotate-2",
    backSheetOneClass: "bg-[#1a73e8] rotate-[3.5deg]",
    backSheetTwoClass: "bg-[#8ab4f8] -rotate-[4.5deg]",
    dotClass: "bg-google-blue",
    pillClass:
      "bg-google-blue/12 text-google-blue hover:bg-google-blue/20 dark:bg-google-blue/20 dark:text-google-blue-light",
    illustration: "events",
  },
  {
    id: "hackathons",
    tag: "Hackathon",
    title: "Hackathons",
    description:
      "Compete in 24-hour product sprints, national hackathons, and the annual Google Solution Challenge.",
    meta: "Team Sprint · Building",
    ctaLabel: "View Event",
    href: "/events",
    tiltClass: "rotate-[0.5deg]",
    backSheetOneClass: "bg-[#e37400] -rotate-[2.5deg]",
    backSheetTwoClass: "bg-[#fdd663] rotate-[3deg]",
    dotClass: "bg-google-yellow",
    pillClass:
      "bg-google-yellow/18 text-google-yellow-dark hover:bg-google-yellow/28 dark:text-google-yellow",
    illustration: "hackathons",
  },
  {
    id: "mentors-talks",
    tag: "Live Session",
    title: "Mentors & Tech Talks",
    description:
      "Live interactive sessions with Google Developer Experts, alumni engineers, and domain leads.",
    meta: "Virtual / Hybrid · Q&A",
    ctaLabel: "View Session",
    href: "/sessions",
    tiltClass: "rotate-2",
    backSheetOneClass: "bg-[#188038] -rotate-[3.5deg]",
    backSheetTwoClass: "bg-[#81c995] rotate-[4.5deg]",
    dotClass: "bg-google-green",
    pillClass:
      "bg-google-green/12 text-google-green hover:bg-google-green/20 dark:bg-google-green/20 dark:text-google-green-light",
    illustration: "mentors",
  },
  {
    id: "study-jams",
    tag: "Study Jam",
    title: "Cloud & AI Study Jams",
    description:
      "Guided hands-on codelabs across Google Cloud, Gemini AI, Flutter, Android, and Firebase.",
    meta: "Hands-on Labs · Badges",
    ctaLabel: "View Event",
    href: "/events",
    tiltClass: "-rotate-1.5",
    backSheetOneClass: "bg-[#c5221f] rotate-[3deg]",
    backSheetTwoClass: "bg-[#f28b82] -rotate-[4deg]",
    dotClass: "bg-google-red",
    pillClass:
      "bg-google-red/12 text-google-red hover:bg-google-red/20 dark:bg-google-red/20 dark:text-google-red-light",
    illustration: "studyjams",
  },
] as const;

const CARD_THEMES = [
  {
    tiltClass: "-rotate-2",
    backSheetOneClass: "bg-[#1a73e8] rotate-[3.5deg]",
    backSheetTwoClass: "bg-[#8ab4f8] -rotate-[4.5deg]",
    dotClass: "bg-google-blue",
    pillClass:
      "bg-google-blue/12 text-google-blue hover:bg-google-blue/20 dark:bg-google-blue/20 dark:text-google-blue-light",
    illustration: "events" as const,
  },
  {
    tiltClass: "rotate-[0.5deg]",
    backSheetOneClass: "bg-[#e37400] -rotate-[2.5deg]",
    backSheetTwoClass: "bg-[#fdd663] rotate-[3deg]",
    dotClass: "bg-google-yellow",
    pillClass:
      "bg-google-yellow/18 text-google-yellow-dark hover:bg-google-yellow/28 dark:text-google-yellow",
    illustration: "hackathons" as const,
  },
  {
    tiltClass: "rotate-2",
    backSheetOneClass: "bg-[#188038] -rotate-[3.5deg]",
    backSheetTwoClass: "bg-[#81c995] rotate-[4.5deg]",
    dotClass: "bg-google-green",
    pillClass:
      "bg-google-green/12 text-google-green hover:bg-google-green/20 dark:bg-google-green/20 dark:text-google-green-light",
    illustration: "mentors" as const,
  },
  {
    tiltClass: "-rotate-1.5",
    backSheetOneClass: "bg-[#c5221f] rotate-[3deg]",
    backSheetTwoClass: "bg-[#f28b82] -rotate-[4deg]",
    dotClass: "bg-google-red",
    pillClass:
      "bg-google-red/12 text-google-red hover:bg-google-red/20 dark:bg-google-red/20 dark:text-google-red-light",
    illustration: "studyjams" as const,
  },
];

function CardIllustration({ kind }: { kind: OrganicEventCard["illustration"] }) {
  if (kind === "events") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 260 155"
        fill="none"
        className="h-full w-full"
      >
        <rect
          x="52"
          y="16"
          width="156"
          height="84"
          rx="10"
          className="fill-surface stroke-foreground/75"
          strokeWidth="2.5"
        />
        <rect
          x="104"
          y="36"
          width="18"
          height="7"
          rx="3.5"
          fill="#4285F4"
          transform="rotate(-35 113 39)"
        />
        <rect
          x="104"
          y="46"
          width="18"
          height="7"
          rx="3.5"
          fill="#EA4335"
          transform="rotate(35 113 49)"
        />
        <rect
          x="138"
          y="36"
          width="18"
          height="7"
          rx="3.5"
          fill="#FBBC04"
          transform="rotate(35 147 39)"
        />
        <rect
          x="138"
          y="46"
          width="18"
          height="7"
          rx="3.5"
          fill="#34A853"
          transform="rotate(-35 147 49)"
        />
        <line
          x1="88"
          y1="74"
          x2="172"
          y2="74"
          className="stroke-foreground/30"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="62" cy="116" r="11" fill="#4285F4" />
        <path
          d="M44 146c0-11 8-18 18-18s18 7 18 18"
          fill="#4285F4"
          opacity="0.9"
        />
        <circle cx="104" cy="112" r="12" fill="#FBBC04" />
        <path
          d="M84 146c0-12 9-20 20-20s20 8 20 20"
          fill="#FBBC04"
          opacity="0.95"
        />
        <circle cx="152" cy="114" r="11.5" fill="#EA4335" />
        <path
          d="M133 146c0-11 8.5-19 19-19s19 8 19 19"
          fill="#EA4335"
          opacity="0.9"
        />
        <circle cx="198" cy="115" r="11" fill="#34A853" />
        <path
          d="M180 146c0-11 8-18 18-18s18 7 18 18"
          fill="#34A853"
          opacity="0.95"
        />
      </svg>
    );
  }

  if (kind === "hackathons") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 260 155"
        fill="none"
        className="h-full w-full"
      >
        <path
          d="M130 12v10M106 18l5 8M154 18l-5 8M88 32l8 5M172 32l-8 5"
          stroke="#FBBC04"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="72" cy="68" r="14" fill="#34A853" />
        <path
          d="M48 124c0-17 11-28 24-28s24 11 24 28"
          fill="#34A853"
          opacity="0.92"
        />
        <circle cx="188" cy="68" r="14" fill="#EA4335" />
        <path
          d="M164 124c0-17 11-28 24-28s24 11 24 28"
          fill="#EA4335"
          opacity="0.92"
        />
        <circle cx="130" cy="54" r="16" fill="#4285F4" />
        <path
          d="M98 118c0-20 14-32 32-32s32 12 32 32"
          fill="#4285F4"
        />
        <rect
          x="84"
          y="102"
          width="92"
          height="42"
          rx="8"
          className="fill-surface stroke-foreground/75"
          strokeWidth="2.5"
        />
        <circle cx="130" cy="123" r="6" fill="#FBBC04" />
      </svg>
    );
  }

  if (kind === "mentors") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 260 155"
        fill="none"
        className="h-full w-full"
      >
        <rect
          x="104"
          y="18"
          width="54"
          height="32"
          rx="10"
          fill="#34A853"
        />
        <path d="M124 50l-8 10 18-10" fill="#34A853" />
        <path
          d="M122 30l-6 4 6 4M140 30l6 4-6 4M133 28l-4 12"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="84" cy="66" r="15" fill="#FBBC04" />
        <path
          d="M54 142c0-22 13-36 30-36s30 14 30 36"
          fill="#FBBC04"
          opacity="0.95"
        />
        <circle cx="176" cy="66" r="15" fill="#4285F4" />
        <path
          d="M146 142c0-22 13-36 30-36s30 14 30 36"
          fill="#4285F4"
          opacity="0.95"
        />
        <rect
          x="110"
          y="108"
          width="40"
          height="14"
          rx="7"
          className="fill-surface stroke-foreground/70"
          strokeWidth="2"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 260 155"
      fill="none"
      className="h-full w-full"
    >
      <circle
        cx="130"
        cy="78"
        r="46"
        className="stroke-foreground/25"
        strokeWidth="2"
        strokeDasharray="6 6"
      />
      <circle cx="130" cy="78" r="24" fill="#EA4335" />
      <path
        d="M121 78h18M130 69v18"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="84" cy="52" r="11" fill="#4285F4" />
      <circle cx="178" cy="54" r="11" fill="#FBBC04" />
      <circle cx="88" cy="112" r="11" fill="#34A853" />
      <circle cx="176" cy="110" r="11" fill="#4285F4" />
    </svg>
  );
}

/**
 * Scrollable organic stacked-card carousel showcasing Upcoming Events,
 * with a clean card finish and a "Show more" link to /events.
 */
export function OrganicWhyCarousel({
  upcomingEvents = [],
}: {
  upcomingEvents?: GDGEvent[];
}) {
  const cards: readonly OrganicEventCard[] =
    upcomingEvents.length > 0
      ? upcomingEvents.slice(0, 6).map((evt, index) => {
          const theme = CARD_THEMES[index % CARD_THEMES.length]!;
          return {
            id: evt.id,
            tag: evt.category,
            title: evt.title,
            description: evt.description,
            meta: `${evt.eventDate} · ${evt.venue}`,
            ctaLabel: "View Event",
            href: `/events/${evt.slug}`,
            ...theme,
          };
        })
      : DEFAULT_UPCOMING_CARDS;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const pendingTargetRef = useRef<number | null>(null);
  const lastSettledRef = useRef(0);

  const getNearestIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const center = track.scrollLeft + track.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Number.POSITIVE_INFINITY;
    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(elCenter - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, []);

  const scrollToSlide = useCallback((index: number) => {
    const track = trackRef.current;
    const target = slideRefs.current[index];
    if (!track || !target) return;

    pendingTargetRef.current = index;
    setActiveIndex(index);

    const delta =
      target.offsetLeft +
      target.offsetWidth / 2 -
      (track.scrollLeft + track.clientWidth / 2);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: delta,
      behavior: reduced ? "auto" : "smooth",
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let raf = 0;
    let fallbackTimer = 0;
    const supportsScrollEnd = "onscrollend" in window;

    const handleSettle = () => {
      const settled = pendingTargetRef.current ?? getNearestIndex();
      pendingTargetRef.current = null;
      setActiveIndex(settled);
      if (settled !== lastSettledRef.current) {
        lastSettledRef.current = settled;
        setAnnouncement(
          `Slide ${settled + 1} of ${cards.length}: ${cards[settled]?.title ?? ""}`
        );
      }
    };

    const onScroll = () => {
      if (pendingTargetRef.current === null && !raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          const nearest = getNearestIndex();
          setActiveIndex((prev) => (prev === nearest ? prev : nearest));
        });
      }
      if (!supportsScrollEnd) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = window.setTimeout(handleSettle, 140);
      }
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", handleSettle);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(fallbackTimer);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", handleSettle);
    };
  }, [getNearestIndex, cards]);

  const handlePrev = () => {
    const nextIdx = (activeIndex - 1 + cards.length) % cards.length;
    scrollToSlide(nextIdx);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % cards.length;
    scrollToSlide(nextIdx);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Upcoming Events"
      className="relative border-t border-border bg-background py-section"
    >
      <Container className="flex flex-col gap-10">
        <SectionHeading
          align="center"
          eyebrow="Upcoming Events"
          title="What’s coming up at GDG SECE"
          description="Join our upcoming workshops, hackathons, cloud study jams, and mentor-led technical sessions."
          accent="blue"
        />

        <div className="flex flex-col gap-6">
          {/* Controls bar */}
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-xs text-foreground-subtle">
              Scroll or swipe events · 0{activeIndex + 1} / 0{cards.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous upcoming event"
                className="inline-flex size-10 touch-manipulation items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-xs transition-colors hover:border-border-strong hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next upcoming event"
                className="inline-flex size-10 touch-manipulation items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-xs transition-colors hover:border-border-strong hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Horizontal Scroll-Snap Organic Cards Track */}
          <div
            ref={trackRef}
            tabIndex={0}
            role="group"
            aria-label="Upcoming event cards"
            className="flex snap-x snap-mandatory gap-7 overflow-x-auto overscroll-x-contain px-3 pt-5 pb-9 touch-manipulation [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-safe:scroll-smooth sm:gap-9 sm:px-5"
          >
            {cards.map((card, index) => (
              <article
                key={card.id}
                ref={(el) => {
                  slideRefs.current[index] = el;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${cards.length}`}
                className="group relative flex-none basis-[84%] snap-center py-4 sm:basis-[56%] md:basis-[44%] lg:basis-[31.5%]"
              >
                <div
                  className={`relative h-full transition-transform duration-300 ease-out group-hover:rotate-0 group-hover:-translate-y-2 ${card.tiltClass}`}
                >
                  {/* Crisp solid layered backing sheets */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-2xl border border-black/15 shadow-md transition-transform duration-300 dark:border-white/20 ${card.backSheetTwoClass}`}
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-2xl border border-black/15 shadow-md transition-transform duration-300 dark:border-white/20 ${card.backSheetOneClass}`}
                  />

                  {/* Crisp Foreground Card */}
                  <div className="relative flex h-full flex-col justify-between gap-4 rounded-2xl border border-border-strong bg-surface p-5 shadow-[0_16px_36px_-12px_rgba(0,0,0,0.4)] sm:p-6">
                    <div className="flex flex-col gap-4">
                      {/* Card Status Row */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 font-mono text-[0.65rem] font-semibold uppercase tracking-wider text-foreground-muted">
                          <span
                            aria-hidden="true"
                            className={`size-1.5 rounded-full ${card.dotClass}`}
                          />
                          <span>{card.tag}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[0.65rem] text-foreground-subtle">
                          <Calendar className="size-3" aria-hidden="true" />
                          <span>Upcoming</span>
                        </span>
                      </div>

                      {/* Crisp Framed Illustration */}
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-surface-elevated/90 p-2.5">
                        <CardIllustration kind={card.illustration} />
                      </div>

                      {/* Title & Description */}
                      <div>
                        <h3 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                          {card.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 min-h-[3.75rem] text-sm leading-relaxed text-foreground-muted">
                          {card.description}
                        </p>
                      </div>
                    </div>

                    {/* Clean Footer Action Strip */}
                    <div className="flex items-center justify-between gap-3 border-t border-border/80 pt-3.5">
                      <span className="truncate font-mono text-[0.68rem] text-foreground-subtle">
                        {card.meta}
                      </span>

                      <Link
                        href={card.href}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${card.pillClass}`}
                      >
                        <span>{card.ctaLabel}</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Marker Dots */}
          <nav
            aria-label="Choose an upcoming event card"
            className="flex items-center justify-center gap-1"
          >
            {cards.map((card, index) => {
              const isCurrent = activeIndex === index;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => scrollToSlide(index)}
                  aria-label={`Go to slide ${index + 1}: ${card.title}`}
                  aria-current={isCurrent ? "true" : undefined}
                  className="group inline-flex min-h-7 min-w-7 touch-manipulation items-center justify-center p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-300 ${
                      isCurrent
                        ? "w-6 bg-google-blue"
                        : "w-2 bg-border-strong group-hover:bg-foreground-subtle"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Show More CTA */}
          <div className="flex justify-center pt-2">
            <Button
              href="/events"
              variant="outline"
              size="lg"
              className="border-border bg-surface text-foreground shadow-soft hover:border-google-blue/40 hover:bg-surface-elevated"
              rightIcon={<ArrowRight className="size-4" />}
            >
              Show more
            </Button>
          </div>

          {/* Visually hidden live status region */}
          <p className="sr-only" role="status" aria-live="polite">
            {announcement}
          </p>
        </div>
      </Container>
    </section>
  );
}
