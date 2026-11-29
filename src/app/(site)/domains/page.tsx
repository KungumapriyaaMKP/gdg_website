import type { Metadata } from "next";
import {
  BrainCircuit,
  CalendarCheck2,
  Camera,
  CloudCog,
  Code2,
  Layers,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";

import { DomainCard3D } from "@/components/domains/DomainCard3D";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  getPublicDomains,
  resolveDomainCategory,
  resolveDomainTags,
  type DomainRow,
} from "@/lib/services/domains";

export const metadata: Metadata = {
  title: "Learning Domains",
  description:
    "Explore the Technical and Non-Technical learning domains at GDG on Campus – Sri Eshwar College of Engineering.",
};

type AccentTheme = {
  bar: string;
  badge: string;
  iconBox: string;
  cardHover: string;
  glow: string;
  tagHover: string;
  dot: string;
};

const ACCENT_STYLES: Record<"blue" | "red" | "yellow" | "green", AccentTheme> = {
  blue: {
    bar: "from-google-blue via-google-blue-light to-google-blue/20",
    badge: "border-google-blue/30 bg-google-blue/10 text-google-blue",
    iconBox:
      "border-google-blue/25 bg-google-blue/10 text-google-blue group-hover:bg-google-blue group-hover:text-white",
    cardHover: "hover:border-google-blue/45",
    glow: "from-google-blue/12 via-transparent to-transparent",
    tagHover: "group-hover:border-google-blue/25",
    dot: "bg-google-blue",
  },
  red: {
    bar: "from-google-red via-google-red-light to-google-red/20",
    badge: "border-google-red/30 bg-google-red/10 text-google-red",
    iconBox:
      "border-google-red/25 bg-google-red/10 text-google-red group-hover:bg-google-red group-hover:text-white",
    cardHover: "hover:border-google-red/45",
    glow: "from-google-red/12 via-transparent to-transparent",
    tagHover: "group-hover:border-google-red/25",
    dot: "bg-google-red",
  },
  yellow: {
    bar: "from-google-yellow via-google-yellow-light to-google-yellow/20",
    badge:
      "border-google-yellow/35 bg-google-yellow/10 text-google-yellow-dark dark:text-google-yellow",
    iconBox:
      "border-google-yellow/30 bg-google-yellow/10 text-google-yellow-dark dark:text-google-yellow group-hover:bg-google-yellow group-hover:text-neutral-950",
    cardHover: "hover:border-google-yellow/50",
    glow: "from-google-yellow/12 via-transparent to-transparent",
    tagHover: "group-hover:border-google-yellow/30",
    dot: "bg-google-yellow",
  },
  green: {
    bar: "from-google-green via-google-green-light to-google-green/20",
    badge: "border-google-green/30 bg-google-green/10 text-google-green",
    iconBox:
      "border-google-green/25 bg-google-green/10 text-google-green group-hover:bg-google-green group-hover:text-white",
    cardHover: "hover:border-google-green/45",
    glow: "from-google-green/12 via-transparent to-transparent",
    tagHover: "group-hover:border-google-green/25",
    dot: "bg-google-green",
  },
};

const GOOGLE_ORDER: Array<"blue" | "green" | "yellow" | "red"> = [
  "blue",
  "green",
  "yellow",
  "red",
];

function resolveAccentKey(
  rawAccent: string | null | undefined,
  index: number
): "blue" | "red" | "yellow" | "green" {
  const normalized = (rawAccent ?? "").toLowerCase();
  if (normalized === "blue" || normalized.includes("4285f4")) return "blue";
  if (normalized === "red" || normalized.includes("ea4335")) return "red";
  if (normalized === "yellow" || normalized.includes("fbbc04")) return "yellow";
  if (normalized === "green" || normalized.includes("34a853")) return "green";
  return GOOGLE_ORDER[index % GOOGLE_ORDER.length] ?? "blue";
}

function renderDomainIcon(domain: DomainRow) {
  const key = `${domain.icon_name ?? ""} ${domain.slug} ${domain.name}`.toLowerCase();
  if (key.includes("brain") || key.includes("ai") || key.includes("machine")) {
    return <BrainCircuit className="size-6" />;
  }
  if (key.includes("cloud") || key.includes("devops")) {
    return <CloudCog className="size-6" />;
  }
  if (key.includes("terminal") || key.includes("competitive") || key.includes("algorithm")) {
    return <Terminal className="size-6" />;
  }
  if (key.includes("shield") || key.includes("cyber") || key.includes("security")) {
    return <ShieldCheck className="size-6" />;
  }
  if (key.includes("camera") || key.includes("photo") || key.includes("design")) {
    return <Camera className="size-6" />;
  }
  if (key.includes("megaphone") || key.includes("outreach") || key.includes("marketing")) {
    return <Megaphone className="size-6" />;
  }
  if (key.includes("calendar") || key.includes("event") || key.includes("content")) {
    return <CalendarCheck2 className="size-6" />;
  }
  if (key.includes("code") || key.includes("web") || key.includes("app")) {
    return <Code2 className="size-6" />;
  }
  return <Layers className="size-6" />;
}

function DomainCard({
  domain,
  index,
  trackLabel,
}: {
  domain: DomainRow;
  index: number;
  trackLabel: string;
}) {
  const accentKey = resolveAccentKey(domain.color_accent, index);
  const style = ACCENT_STYLES[accentKey];
  const tags = resolveDomainTags(domain);

  return (
    <article
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-soft transition-all duration-300 sm:p-7 ${style.cardHover} hover:-translate-y-1.5`}
    >
      {/* Top gradient bar */}
      <div
        aria-hidden
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.bar}`}
      />

      {/* Subtle corner radial glow on hover */}
      <div
        aria-hidden
        className={`pointer-events-none absolute -top-20 -right-20 size-48 rounded-full bg-gradient-to-bl ${style.glow} opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100`}
      />

      <div className="relative z-10">
        {/* Card Header: Icon + Track Badge */}
        <div className="flex items-center justify-between gap-4">
          <div
            className={`flex size-12 items-center justify-center rounded-xl border transition-colors duration-300 ${style.iconBox}`}
          >
            {renderDomainIcon(domain)}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[0.68rem] font-semibold uppercase tracking-wider ${style.badge}`}
          >
            <span className={`size-1.5 rounded-full ${style.dot}`} />
            {trackLabel}
          </span>
        </div>

        {/* Domain Title & Description */}
        <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-foreground">
          {domain.name}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-foreground-muted">
          {domain.short_description}
        </p>
      </div>

      {/* Topic Tags */}
      {tags.length > 0 && (
        <div className="relative z-10 mt-6 border-t border-border/80 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className={`rounded-lg border border-border bg-surface-elevated/80 px-2.5 py-1 font-mono text-[0.7rem] font-medium text-foreground-muted transition-colors duration-200 ${style.tagHover}`}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

export default async function DomainsPage() {
  const domains = await getPublicDomains();

  const technicalDomains = domains.filter(
    (d) => resolveDomainCategory(d) === "technical"
  );
  const nonTechnicalDomains = domains.filter(
    (d) => resolveDomainCategory(d) === "non_technical"
  );

  return (
    <div className="py-12 md:py-20">
      <Container className="flex flex-col gap-20">
        {/* Page Hero Header */}
        <div className="flex flex-col items-center text-center gap-6">
          <SectionHeading
            as="h1"
            align="center"
            eyebrow="GDG on Campus SECE · Learning Portal"
            title={
              <>
                Explore Our{" "}
                <span className="text-gradient-google">Community Domains</span>
              </>
            }
            description="Dive into specialized engineering and creative tracks designed to help student builders master modern technologies, collaborate on impactful projects, and lead community initiatives."
            accent="blue"
          />

          {/* Summary Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 font-mono text-xs text-foreground shadow-soft">
              <span className="size-2 rounded-full bg-google-blue" />
              <span>{technicalDomains.length} Technical Domains</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 font-mono text-xs text-foreground shadow-soft">
              <span className="size-2 rounded-full bg-google-green" />
              <span>{nonTechnicalDomains.length} Non-Technical Domains</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 font-mono text-xs text-foreground-muted shadow-soft">
              <Sparkles className="size-3.5 text-google-yellow" />
              <span>Hands-on Peer Learning</span>
            </div>
          </div>
        </div>

        {/* SECTION 1: TECHNICAL DOMAINS */}
        <section aria-labelledby="technical-domains-heading" className="flex flex-col gap-10">
          <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="01 / Engineering & Technology"
              title="Technical Domains"
              description="Core software engineering, artificial intelligence, cloud infrastructure, algorithmic problem-solving, and security tracks."
              accent="blue"
              size="md"
            />
            <span className="font-mono text-xs uppercase tracking-wider text-foreground-subtle">
              {technicalDomains.length} Active Tracks
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            {technicalDomains.map((domain) => (
              <div key={domain.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
                <DomainCard3D
                  domain={domain}
                  categoryLabel="Technical Domain"
                />
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: NON-TECHNICAL DOMAINS */}
        <section
          aria-labelledby="non-technical-domains-heading"
          className="flex flex-col gap-10"
        >
          <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="02 / Creative, Community & Operations"
              title="Non-Technical Domains"
              description="Visual design, storytelling, community outreach, strategic branding, and campus-wide event orchestration."
              accent="green"
              size="md"
            />
            <span className="font-mono text-xs uppercase tracking-wider text-foreground-subtle">
              {nonTechnicalDomains.length} Active Tracks
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            {nonTechnicalDomains.map((domain) => (
              <div key={domain.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
                <DomainCard3D
                  domain={domain}
                  categoryLabel="Non-Technical Domain"
                />
              </div>
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
