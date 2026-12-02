import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/shared/Container";

const DOMAIN_PILLS = [
  { label: "AI & ML", dot: "bg-google-blue" },
  { label: "Web & App", dot: "bg-google-green" },
  { label: "Cloud & DevOps", dot: "bg-google-yellow" },
  { label: "Security & CP", dot: "bg-google-red" },
] as const;

const XP_BARS = [
  "h-9 bg-google-blue/80 motion-safe:animate-[gdg-voice-wave_1.15s_ease-in-out_infinite] [animation-delay:0ms]",
  "h-13 bg-google-red/80 motion-safe:animate-[gdg-voice-wave_0.95s_ease-in-out_infinite] [animation-delay:180ms]",
  "h-11 bg-google-yellow/85 motion-safe:animate-[gdg-voice-wave_1.25s_ease-in-out_infinite] [animation-delay:340ms]",
  "h-14 bg-google-green/85 motion-safe:animate-[gdg-voice-wave_1.05s_ease-in-out_infinite] [animation-delay:120ms]",
  "h-10 bg-google-blue/75 motion-safe:animate-[gdg-voice-wave_1.2s_ease-in-out_infinite] [animation-delay:260ms]",
] as const;

/**
 * Sleek, minimalist 7/5 - 5/7 alternating Bento grid showcasing GDG on Campus SECE.
 */
export function ChapterHighlightsSection() {
  return (
    <section className="relative border-t border-border bg-background py-section">
      <Container className="flex flex-col gap-10 sm:gap-12">
        {/* Restrained Editorial Section Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-eyebrow uppercase text-google-blue">
              Ecosystem
            </span>
            <h2 className="font-display text-display-md font-semibold tracking-tight text-foreground">
              Built for builders.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-foreground-muted">
            Domains, Discord community, workshops, and chapter recognition in one place.
          </p>
        </div>

        {/* Sleek Alternating 7/5 -> 5/7 Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          {/* TILE 1 (col-span-7): 08 Domains */}
          <Link
            href="/domains"
            className="group relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-3xl border border-border bg-surface p-7 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated sm:p-9 lg:col-span-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-25"
              style={{
                background:
                  "radial-gradient(circle, rgb(66 133 244 / 0.6), transparent 70%)",
              }}
            />

            <div className="relative flex items-start justify-between gap-4">
              <span className="font-display text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
                08
              </span>
              <ArrowUpRight
                className="size-5 shrink-0 text-foreground-subtle transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                aria-hidden="true"
              />
            </div>

            <div className="relative flex flex-col gap-4 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  Learning Domains
                </h3>
                <p className="mt-1 text-sm text-foreground-muted">
                  5 technical &amp; 3 creative tracks across campus.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {DOMAIN_PILLS.map((pill) => (
                  <span
                    key={pill.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated/70 px-2.5 py-1 font-mono text-[0.65rem] text-foreground-muted"
                  >
                    <span
                      aria-hidden="true"
                      className={`size-1.5 rounded-full ${pill.dot}`}
                    />
                    {pill.label}
                  </span>
                ))}
              </div>
            </div>
          </Link>

          {/* TILE 2 (col-span-5): Join Discord Community */}
          <a
            href="https://discord.gg/JgwNRMQkU"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-3xl border border-border bg-surface p-7 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-[#5865F2]/50 hover:shadow-elevated sm:p-9 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-25"
              style={{
                background:
                  "radial-gradient(circle, rgb(88 101 242 / 0.6), transparent 70%)",
              }}
            />

            <div className="relative flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex size-16 items-center justify-center rounded-2xl border border-[#5865F2]/25 bg-[#5865F2]/10 p-3 sm:size-18">
                  <Image
                    src="/images/discord-logo.png"
                    alt="Discord"
                    width={44}
                    height={34}
                    className="h-auto w-10 object-contain sm:w-11"
                  />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated/80 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-foreground-muted">
                  <span
                    aria-hidden="true"
                    className="motion-safe:animate-pulse-dot size-1.5 rounded-full bg-[#5865F2]"
                  />
                  <span>Discord</span>
                </span>
              </div>

              <ArrowUpRight
                className="size-5 shrink-0 text-foreground-subtle transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#5865F2]"
                aria-hidden="true"
              />
            </div>

            <div className="relative pt-6">
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Join Discord Community
              </h3>
              <p className="mt-1 text-sm text-foreground-muted">
                Connect with peers, mentors &amp; project teammates.
              </p>
            </div>
          </a>

          {/* TILE 3 (col-span-5): Events & Study Jams */}
          <Link
            href="/events"
            className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl border border-border bg-surface p-7 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated sm:p-9 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-20 size-64 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-25"
              style={{
                background:
                  "radial-gradient(circle, rgb(251 188 4 / 0.55), transparent 70%)",
              }}
            />

            <div className="relative flex items-start justify-between gap-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-elevated/80 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-foreground-muted">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-google-yellow"
                />
                <span>Hands-on</span>
              </div>

              <ArrowUpRight
                className="size-5 shrink-0 text-foreground-subtle transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                aria-hidden="true"
              />
            </div>

            <div className="relative pt-6">
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Workshops &amp; Study Jams
              </h3>
              <p className="mt-1 text-sm text-foreground-muted">
                Codelabs, tech talks &amp; Solution Challenge.
              </p>
            </div>
          </Link>

          {/* TILE 4 (col-span-7): XP Leaderboard */}
          <Link
            href="/achievements"
            className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl border border-border bg-surface p-7 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated sm:p-9 lg:col-span-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -bottom-20 size-64 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-25"
              style={{
                background:
                  "radial-gradient(circle, rgb(52 168 83 / 0.55), transparent 70%)",
              }}
            />

            <div className="relative flex items-start justify-between gap-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-elevated/80 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-foreground-muted">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-google-green"
                />
                <span>XP Leaderboard</span>
              </div>

              <ArrowUpRight
                className="size-5 shrink-0 text-foreground-subtle transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                aria-hidden="true"
              />
            </div>

            <div className="relative flex flex-col gap-5 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  Grow with GDG on Campus SECE
                </h3>
                <p className="mt-1 text-sm text-foreground-muted">
                  Track your campus XP and ship real software with peers.
                </p>
              </div>

              <div aria-hidden="true" className="flex h-14 shrink-0 items-end gap-1.5">
                {XP_BARS.map((bar, idx) => (
                  <span
                    key={idx}
                    className={`w-2 origin-bottom rounded-full ${bar}`}
                  />
                ))}
              </div>
            </div>
          </Link>
        </div>
      </Container>
    </section>
  );
}
