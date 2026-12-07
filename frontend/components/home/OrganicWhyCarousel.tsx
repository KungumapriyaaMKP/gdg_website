"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { formatEventDate } from "@/components/events/EventBadges";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import type { EventCategory, EventRegistrationStatus, GDGEvent, GoogleColor } from "@/types";

type CardIllustrationKind = "events" | "hackathons" | "studyjams" | "mentors";

interface UpcomingCardItem {
  id: string;
  tag: string;
  statusLabel: string;
  statusTone: "open" | "coming_soon" | "closed" | "upcoming";
  title: string;
  description: string;
  dateLabel: string;
  venueLabel: string;
  footerHint: string;
  ctaLabel: string;
  href: string;
  coverImage?: string;
  accent: GoogleColor;
  illustration: CardIllustrationKind;
}

const ACCENT_STYLES: Record<
  GoogleColor,
  {
    topBar: string;
    dot: string;
    glow: string;
    hoverBorder: string;
    hoverTitle: string;
  }
> = {
  blue: {
    topBar: "from-google-blue via-google-blue-light to-google-blue",
    dot: "bg-google-blue",
    glow: "rgb(66 133 244 / 0.55)",
    hoverBorder: "group-hover:border-google-blue/40",
    hoverTitle: "group-hover:text-google-blue dark:group-hover:text-google-blue-light",
  },
  red: {
    topBar: "from-google-red via-google-red-light to-google-red",
    dot: "bg-google-red",
    glow: "rgb(234 67 53 / 0.5)",
    hoverBorder: "group-hover:border-google-red/40",
    hoverTitle: "group-hover:text-google-red dark:group-hover:text-google-red-light",
  },
  yellow: {
    topBar: "from-google-yellow-dark via-google-yellow to-google-yellow-light",
    dot: "bg-google-yellow",
    glow: "rgb(251 188 4 / 0.5)",
    hoverBorder: "group-hover:border-google-yellow/45",
    hoverTitle: "group-hover:text-google-yellow-dark dark:group-hover:text-google-yellow",
  },
  green: {
    topBar: "from-google-green via-google-green-light to-google-green",
    dot: "bg-google-green",
    glow: "rgb(52 168 83 / 0.5)",
    hoverBorder: "group-hover:border-google-green/40",
    hoverTitle: "group-hover:text-google-green dark:group-hover:text-google-green-light",
  },
};

const CATEGORY_THEME: Record<
  EventCategory,
  { accent: GoogleColor; illustration: CardIllustrationKind }
> = {
  Workshops: { accent: "blue", illustration: "events" },
  Hackathons: { accent: "red", illustration: "hackathons" },
  "Technical Sessions": { accent: "yellow", illustration: "mentors" },
  "Industry Connect": { accent: "green", illustration: "mentors" },
  "Community Meetups": { accent: "blue", illustration: "events" },
  Competitions: { accent: "yellow", illustration: "studyjams" },
};

const STATUS_META: Record<
  EventRegistrationStatus | "upcoming",
  { label: string; dotClass: string; textClass: string }
> = {
  open: {
    label: "Registration Open",
    dotClass: "bg-google-green motion-safe:animate-pulse-dot",
    textClass: "text-google-green dark:text-google-green-light",
  },
  coming_soon: {
    label: "Coming Soon",
    dotClass: "bg-google-yellow",
    textClass: "text-google-yellow-dark dark:text-google-yellow",
  },
  closed: {
    label: "Registration Closed",
    dotClass: "bg-foreground-subtle",
    textClass: "text-foreground-muted",
  },
  upcoming: {
    label: "Upcoming",
    dotClass: "bg-google-blue",
    textClass: "text-google-blue dark:text-google-blue-light",
  },
};

const DEFAULT_UPCOMING_CARDS: readonly UpcomingCardItem[] = [
  {
    id: "community-events",
    tag: "Workshops",
    statusLabel: "Upcoming Series",
    statusTone: "upcoming",
    title: "Developer Workshops & Showcases",
    description:
      "Campus-wide developer meetups, DevFest-inspired showcases, and hands-on engineering build days.",
    dateLabel: "Monthly · On Campus",
    venueLabel: "Sri Eshwar College of Engineering",
    footerHint: "Open to all years",
    ctaLabel: "Explore events",
    href: "/events",
    accent: "blue",
    illustration: "events",
  },
  {
    id: "hackathons",
    tag: "Hackathons",
    statusLabel: "Coming Soon",
    statusTone: "coming_soon",
    title: "24-Hour Product Sprints & Solution Challenge",
    description:
      "Collaborate in cross-functional teams to architect, prototype, and ship real-world products.",
    dateLabel: "Seasonal · Team Sprint",
    venueLabel: "SECE Innovation Center",
    footerHint: "Team collaboration",
    ctaLabel: "Explore hackathons",
    href: "/events",
    accent: "red",
    illustration: "hackathons",
  },
  {
    id: "mentors-talks",
    tag: "Technical Sessions",
    statusLabel: "Live Sessions",
    statusTone: "open",
    title: "GDE Mentors & Architecture Talks",
    description:
      "Interactive deep dives with Google Developer Experts, alumni engineers, and domain leads.",
    dateLabel: "Bi-weekly · Live Q&A",
    venueLabel: "Google Meet · Hybrid",
    footerHint: "Expert-led",
    ctaLabel: "View sessions",
    href: "/sessions",
    accent: "green",
    illustration: "mentors",
  },
  {
    id: "study-jams",
    tag: "Study Jams",
    statusLabel: "Upcoming Labs",
    statusTone: "upcoming",
    title: "Cloud, Gemini AI & Firebase Study Jams",
    description:
      "Structured hands-on codelabs across Google Cloud, Gemini APIs, Flutter, Android, and Firebase.",
    dateLabel: "Cohort Track · Guided",
    venueLabel: "SECE Computing Labs",
    footerHint: "Skill badges",
    ctaLabel: "Browse labs",
    href: "/events",
    accent: "yellow",
    illustration: "studyjams",
  },
] as const;

function ArchitecturalGraphic({
  kind,
  accent,
}: {
  kind: CardIllustrationKind;
  accent: GoogleColor;
}) {
  const palette = {
    blue: { primary: "#4285F4" },
    red: { primary: "#EA4335" },
    yellow: { primary: "#FBBC04" },
    green: { primary: "#34A853" },
  }[accent];

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-surface-elevated">
      {/* Subtle blueprint grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Ambient radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25 dark:opacity-30"
        style={{
          background: `radial-gradient(circle at 75% 25%, ${palette.primary}, transparent 62%)`,
        }}
      />

      {kind === "events" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          fill="none"
          className="relative h-full w-full transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
        >
          <rect
            x="44"
            y="26"
            width="232"
            height="128"
            rx="14"
            className="fill-surface/95 stroke-border-strong"
            strokeWidth="1.5"
          />
          <line
            x1="44"
            y1="52"
            x2="276"
            y2="52"
            className="stroke-border"
            strokeWidth="1.2"
          />
          <circle cx="62" cy="39" r="3" fill="#EA4335" />
          <circle cx="74" cy="39" r="3" fill="#FBBC04" />
          <circle cx="86" cy="39" r="3" fill="#34A853" />
          <path
            d="M126 92l-18 12 18 12"
            stroke="#4285F4"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M194 92l18 12-18 12"
            stroke="#34A853"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M168 82l-16 44"
            stroke="#FBBC04"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect
            x="212"
            y="34"
            width="48"
            height="10"
            rx="5"
            className="fill-surface-elevated stroke-border"
          />
        </svg>
      )}

      {kind === "hackathons" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          fill="none"
          className="relative h-full w-full transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
        >
          <path
            d="M72 124L132 64L194 108L248 56"
            className="stroke-border-strong"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <rect
            x="52"
            y="102"
            width="44"
            height="44"
            rx="10"
            className="fill-surface stroke-border-strong"
            strokeWidth="1.5"
          />
          <circle cx="74" cy="124" r="7" fill="#4285F4" />

          <rect
            x="110"
            y="42"
            width="44"
            height="44"
            rx="10"
            className="fill-surface stroke-border-strong"
            strokeWidth="1.5"
          />
          <circle cx="132" cy="64" r="7" fill="#EA4335" />

          <rect
            x="172"
            y="86"
            width="44"
            height="44"
            rx="10"
            className="fill-surface stroke-border-strong"
            strokeWidth="1.5"
          />
          <circle cx="194" cy="108" r="7" fill="#FBBC04" />

          <rect
            x="226"
            y="34"
            width="44"
            height="44"
            rx="10"
            className="fill-surface stroke-border-strong"
            strokeWidth="1.5"
          />
          <circle cx="248" cy="56" r="7" fill="#34A853" />
        </svg>
      )}

      {kind === "mentors" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          fill="none"
          className="relative h-full w-full transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
        >
          <rect
            x="48"
            y="34"
            width="148"
            height="112"
            rx="12"
            className="fill-surface stroke-border-strong"
            strokeWidth="1.5"
          />
          <circle cx="76" cy="64" r="12" fill="#34A853" fillOpacity="0.18" />
          <circle cx="76" cy="64" r="5" fill="#34A853" />
          <rect x="98" y="57" width="76" height="6" rx="3" className="fill-foreground/75" />
          <rect x="98" y="69" width="52" height="5" rx="2.5" className="fill-foreground-subtle/60" />

          <rect x="66" y="96" width="112" height="32" rx="8" className="fill-surface-elevated stroke-border" />
          <rect x="78" y="108" width="12" height="8" rx="4" fill="#4285F4" />
          <rect x="96" y="108" width="68" height="8" rx="4" className="fill-border-strong" />

          <rect
            x="208"
            y="50"
            width="64"
            height="80"
            rx="12"
            className="fill-surface stroke-border-strong"
            strokeWidth="1.5"
          />
          <rect x="224" y="94" width="6" height="20" rx="3" fill="#4285F4" />
          <rect x="236" y="78" width="6" height="36" rx="3" fill="#34A853" />
          <rect x="248" y="86" width="6" height="28" rx="3" fill="#FBBC04" />
        </svg>
      )}

      {kind === "studyjams" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          fill="none"
          className="relative h-full w-full transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
        >
          <circle
            cx="160"
            cy="90"
            r="58"
            className="stroke-border-strong"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <circle
            cx="160"
            cy="90"
            r="38"
            className="fill-surface stroke-border-strong"
            strokeWidth="1.5"
          />
          <path
            d="M148 90h24M160 78v24"
            stroke="#FBBC04"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="160" cy="32" r="9" className="fill-surface stroke-border-strong" strokeWidth="1.5" />
          <circle cx="160" cy="32" r="4" fill="#4285F4" />
          <circle cx="218" cy="90" r="9" className="fill-surface stroke-border-strong" strokeWidth="1.5" />
          <circle cx="218" cy="90" r="4" fill="#34A853" />
          <circle cx="160" cy="148" r="9" className="fill-surface stroke-border-strong" strokeWidth="1.5" />
          <circle cx="160" cy="148" r="4" fill="#EA4335" />
          <circle cx="102" cy="90" r="9" className="fill-surface stroke-border-strong" strokeWidth="1.5" />
          <circle cx="102" cy="90" r="4" fill="#FBBC04" />
        </svg>
      )}
    </div>
  );
}

function mapEventToCard(evt: GDGEvent): UpcomingCardItem {
  const theme = CATEGORY_THEME[evt.category] ?? CATEGORY_THEME.Workshops;
  const normalizedTone: UpcomingCardItem["statusTone"] =
    evt.registrationStatus in STATUS_META ? evt.registrationStatus : "upcoming";
  const statusMeta = STATUS_META[normalizedTone];

  return {
    id: evt.id,
    tag: evt.category || "Event",
    statusLabel: statusMeta.label,
    statusTone: normalizedTone,
    title: evt.title,
    description: evt.description,
    dateLabel: evt.startTime
      ? `${formatEventDate(evt.eventDate)} · ${evt.startTime}`
      : formatEventDate(evt.eventDate),
    venueLabel: evt.venue || "SECE Campus",
    footerHint:
      evt.tags && evt.tags.length > 0
        ? evt.tags.slice(0, 2).join(" · ")
        : normalizedTone === "open"
          ? "Seats available"
          : "Event details",
    ctaLabel: normalizedTone === "open" ? "Register" : "View details",
    href: `/events/${evt.slug}`,
    coverImage: evt.coverImage || undefined,
    accent: theme.accent,
    illustration: theme.illustration,
  };
}

/**
 * Editorial horizontal scroll-snap carousel showcasing Upcoming Events,
 * with precision-aligned cards, structured logistics, and full keyboard/a11y support.
 */
export function OrganicWhyCarousel({
  upcomingEvents = [],
}: {
  upcomingEvents?: GDGEvent[];
}) {
  const cards: readonly UpcomingCardItem[] =
    upcomingEvents.length > 0
      ? upcomingEvents.slice(0, 6).map(mapEventToCard)
      : DEFAULT_UPCOMING_CARDS;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const pendingTargetRef = useRef<number | null>(null);
  const lastSettledRef = useRef(0);

  const getNearestIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (maxScroll <= 2 || track.scrollLeft <= 2) return 0;
    if (track.scrollLeft >= maxScroll - 2) return cards.length - 1;

    const padLeft = Number.parseFloat(getComputedStyle(track).paddingLeft) || 0;
    let bestIdx = 0;
    let bestDist = Number.POSITIVE_INFINITY;

    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      const targetLeft = Math.min(maxScroll, Math.max(0, el.offsetLeft - padLeft));
      const dist = Math.abs(targetLeft - track.scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });

    return bestIdx;
  }, [cards.length]);

  const scrollToSlide = useCallback((index: number) => {
    const track = trackRef.current;
    const target = slideRefs.current[index];
    if (!track || !target) return;

    pendingTargetRef.current = index;
    setActiveIndex(index);

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const padLeft = Number.parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const targetLeft = Math.min(maxScroll, Math.max(0, target.offsetLeft - padLeft));
    const delta = targetLeft - track.scrollLeft;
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
        {/* Editorial Header & Carousel Controls */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex max-w-2xl flex-col gap-2.5">
            <p className="inline-flex items-center gap-2 font-mono text-eyebrow uppercase text-google-blue">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-google-blue" />
              <span>Upcoming Events</span>
            </p>
            <h2 className="font-display text-display-md font-semibold tracking-tight text-foreground">
              What’s coming up at GDG SECE
            </h2>
            <p className="text-sm leading-relaxed text-foreground-muted sm:text-base">
              Hands-on workshops, 24-hour hackathons, cloud study jams, and mentor-led
              technical sessions.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="font-mono text-xs tabular-nums text-foreground-subtle">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(cards.length).padStart(2, "0")}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous upcoming event"
                className="inline-flex size-10 touch-manipulation items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-xs transition-[background-color,border-color,transform] duration-150 hover:border-border-strong hover:bg-surface-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next upcoming event"
                className="inline-flex size-10 touch-manipulation items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-xs transition-[background-color,border-color,transform] duration-150 hover:border-border-strong hover:bg-surface-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Scroll-Snap Track */}
        <div className="flex flex-col gap-6">
          <div
            ref={trackRef}
            tabIndex={0}
            role="group"
            aria-label="Upcoming event cards"
            className="relative -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain px-1 pt-2 pb-5 touch-manipulation [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-safe:scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:gap-6"
          >
            {cards.map((card, index) => {
              const accent = ACCENT_STYLES[card.accent] ?? ACCENT_STYLES.blue;
              const statusMeta = STATUS_META[card.statusTone] ?? STATUS_META.upcoming;

              return (
                <div
                  key={card.id}
                  ref={(el) => {
                    slideRefs.current[index] = el;
                  }}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${cards.length}`}
                  className="flex-none basis-[86%] snap-start sm:basis-[56%] md:basis-[46%] lg:basis-[calc((100%-3rem)/3)]"
                >
                  <Link
                    href={card.href}
                    className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    <article
                      className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-standard motion-safe:group-hover:-translate-y-1 group-hover:shadow-elevated ${accent.hoverBorder}`}
                    >
                      {/* Top Google accent hairline */}
                      <div
                        aria-hidden="true"
                        className={`h-[3px] w-full bg-gradient-to-r opacity-90 ${accent.topBar}`}
                      />

                      {/* Subtle ambient hover glow */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-24 size-52 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-20"
                        style={{
                          background: `radial-gradient(circle, ${accent.glow}, transparent 70%)`,
                        }}
                      />

                      {/* Visual Media Header */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border/80 bg-surface-elevated">
                        {card.coverImage ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={card.coverImage}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent"
                            />
                          </>
                        ) : (
                          <ArchitecturalGraphic
                            kind={card.illustration}
                            accent={card.accent}
                          />
                        )}

                        {/* Category & Status Overlay Badges */}
                        <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface/90 px-2.5 py-1 font-mono text-[0.65rem] font-semibold uppercase tracking-wider text-foreground backdrop-blur-md">
                            <span
                              aria-hidden="true"
                              className={`size-1.5 rounded-full ${accent.dot}`}
                            />
                            <span>{card.tag}</span>
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface/90 px-2.5 py-1 font-mono text-[0.65rem] font-medium backdrop-blur-md ${statusMeta.textClass}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`size-1.5 rounded-full ${statusMeta.dotClass}`}
                            />
                            <span>{card.statusLabel}</span>
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="relative flex flex-1 flex-col justify-between p-5 sm:p-6">
                        <div>
                          <h3
                            className={`line-clamp-2 font-display text-lg font-semibold tracking-tight text-foreground transition-colors duration-200 sm:text-xl ${accent.hoverTitle}`}
                          >
                            {card.title}
                          </h3>
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-foreground-muted">
                            {card.description}
                          </p>
                        </div>

                        <div className="mt-5 flex flex-col gap-4">
                          {/* Structured Event Logistics */}
                          <div className="flex flex-col gap-1.5 border-t border-border/70 pt-3.5 text-xs text-foreground-muted">
                            <div className="flex items-center gap-2">
                              <Calendar
                                className="size-3.5 shrink-0 text-google-blue"
                                aria-hidden="true"
                              />
                              <span className="truncate font-medium text-foreground/90">
                                {card.dateLabel}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin
                                className="size-3.5 shrink-0 text-foreground-subtle"
                                aria-hidden="true"
                              />
                              <span className="truncate">{card.venueLabel}</span>
                            </div>
                          </div>

                          {/* Card Footer Strip */}
                          <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3.5">
                            <span className="truncate font-mono text-[0.68rem] text-foreground-subtle">
                              {card.footerHint}
                            </span>

                            <span
                              className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-foreground transition-colors ${accent.hoverTitle}`}
                            >
                              <span>{card.ctaLabel}</span>
                              <ArrowUpRight
                                className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Marker Dots (>=24px target size) */}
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
                    className={`block h-2 rounded-full transition-all duration-300 ${isCurrent
                      ? "w-7 bg-google-blue"
                      : "w-2 bg-border-strong group-hover:bg-foreground-subtle"
                      }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Show More CTA */}
          <div className="flex justify-center pt-1">
            <Button
              href="/events"
              variant="outline"
              size="lg"
              className="border-border bg-surface text-foreground shadow-soft hover:border-google-blue/40 hover:bg-surface-elevated"
              rightIcon={<ArrowRight className="size-4" />}
            >
              Explore all events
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
