import {
  Code2,
  Compass,
  Globe2,
  Layers,
  Rocket,
  Sparkles,
  Users,
} from "lucide-react";

import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import StackingCards, { StackingCardItem } from "@/components/ui/stacking-cards";

const WHAT_PILLARS = [
  {
    label: "Connect",
    detail: "Meet passionate student builders, faculty mentors, and Google Developer Experts.",
    dotClass: "bg-google-blue",
    borderHover: "hover:border-google-blue/40",
  },
  {
    label: "Learn",
    detail: "Master Google Cloud, AI/ML, Android, Flutter, and Web technologies through hands-on labs.",
    dotClass: "bg-google-red",
    borderHover: "hover:border-google-red/40",
  },
  {
    label: "Grow",
    detail: "Ship real-world solutions in hackathons, study jams, and the Google Solution Challenge.",
    dotClass: "bg-google-green",
    borderHover: "hover:border-google-green/40",
  },
] as const;

const WHY_REASONS = [
  {
    icon: Code2,
    eyebrow: "01 / HANDS-ON LEARNING",
    title: "Google Technologies & Study Jams",
    description:
      "Gain practical experience with Google Cloud, Gemini AI, Android, Flutter, and Firebase through structured workshops, codelabs, and peer-led study jams.",
    accentBorder: "hover:border-google-blue/50",
    iconBg: "bg-google-blue/10 text-google-blue border-google-blue/25",
    barColor: "bg-google-blue",
    image:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Developer coding on a laptop during a hands-on workshop",
  },
  {
    icon: Rocket,
    eyebrow: "02 / BUILD FOR IMPACT",
    title: "Hackathons & Solution Challenge",
    description:
      "Form cross-functional teams to solve real community problems and compete in the annual Google Solution Challenge and national-level hackathons.",
    accentBorder: "hover:border-google-red/50",
    iconBg: "bg-google-red/10 text-google-red border-google-red/25",
    barColor: "bg-google-red",
    image:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Students collaborating at a hackathon",
  },
  {
    icon: Sparkles,
    eyebrow: "03 / EXPERT MENTORSHIP",
    title: "Live Tech Talks & Domain Leads",
    description:
      "Interact directly with Google Developer Experts (GDEs), industry engineers, and senior chapter mentors during live technical sessions and code reviews.",
    accentBorder: "hover:border-google-yellow/50",
    iconBg: "bg-google-yellow/10 text-google-yellow-dark dark:text-google-yellow border-google-yellow/25",
    barColor: "bg-google-yellow",
    image:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Developer team mentoring and collaborating together",
  },
  {
    icon: Globe2,
    eyebrow: "04 / COMMUNITY & CAREER",
    title: "Global Developer Ecosystem",
    description:
      "Showcase your projects, build an industry-ready engineering portfolio, and grow alongside a supportive network of developers at SECE and worldwide.",
    accentBorder: "hover:border-google-green/50",
    iconBg: "bg-google-green/10 text-google-green border-google-green/25",
    barColor: "bg-google-green",
    image:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Clean code on screen representing open source and portfolio projects",
  },
] as const;

export function WhatWhyGdgSection() {
  return (
    <section className="relative border-t border-border bg-background py-section">
      <Container className="flex flex-col gap-20">
        {/* PART 1: WHAT IS GDG */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <SectionHeading
              eyebrow="What is GDG on Campus?"
              title={
                <>
                  Bridging academic theory and{" "}
                  <span className="text-gradient-google">real-world engineering</span>
                </>
              }
              description="Google Developer Groups on Campus (GDG on Campus) at Sri Eshwar College of Engineering is a student-led developer community backed by Google Developers."
              accent="blue"
            />
            <p className="max-w-2xl text-sm leading-relaxed text-foreground-muted sm:text-base">
              We provide an inclusive peer-to-peer learning environment where students from every discipline explore modern software development, cloud computing, artificial intelligence, and open-source collaboration—turning classroom concepts into deployed products.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 font-mono text-xs text-foreground-muted shadow-soft">
                <Users className="size-3.5 text-google-blue" />
                Peer-to-Peer Community
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 font-mono text-xs text-foreground-muted shadow-soft">
                <Layers className="size-3.5 text-google-red" />
                Multi-Domain Tracks
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 font-mono text-xs text-foreground-muted shadow-soft">
                <Compass className="size-3.5 text-google-green" />
                Open to All Years
              </span>
            </div>
          </div>

          {/* 3 Core Pillars Card Stack */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {WHAT_PILLARS.map((pillar) => (
              <div
                key={pillar.label}
                className={`rounded-2xl border border-border bg-surface p-5 shadow-soft transition-all duration-300 ${pillar.borderHover} hover:-translate-y-0.5`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`size-2.5 rounded-full ${pillar.dotClass}`} />
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {pillar.label}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-foreground-muted sm:text-sm">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* PART 2: WHY GDG ON CAMPUS SECE */}
        <div className="flex flex-col gap-12 border-t border-border pt-16">
          <SectionHeading
            align="center"
            eyebrow="Why GDG on Campus – SECE?"
            title="Designed to accelerate your developer journey"
            description="Four reasons why student developers, designers, and innovators build with our chapter at Sri Eshwar College of Engineering."
            accent="green"
          />

          <StackingCards
            totalCards={WHY_REASONS.length}
            scaleMultiplier={0.04}
            className="relative mx-auto flex w-full max-w-6xl flex-col pb-28"
          >
            {WHY_REASONS.map((item, index) => {
              const Icon = item.icon;
              return (
                <StackingCardItem
                  key={item.title}
                  index={index}
                  topPosition={`${92 + index * 20}px`}
                  className="h-[460px] sm:h-[520px]"
                >
                  <div
                    className={`group relative flex min-h-[360px] flex-col gap-8 overflow-hidden rounded-3xl border border-border bg-surface p-8 shadow-soft transition-all duration-300 sm:min-h-[420px] sm:flex-row sm:items-center sm:justify-between sm:gap-12 sm:p-12 ${item.accentBorder}`}
                  >
                    {/* Top Google color accent bar */}
                    <div className={`absolute inset-x-0 top-0 h-1.5 ${item.barColor} opacity-90`} />

                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex size-11 items-center justify-center rounded-xl border ${item.iconBg}`}
                        >
                          <Icon className="size-5" />
                        </div>
                        <span className="font-mono text-xs font-medium tracking-wider text-foreground-subtle">
                          {item.eyebrow}
                        </span>
                      </div>

                      <h3 className="mt-6 font-display text-2xl font-bold text-foreground sm:text-4xl">
                        {item.title}
                      </h3>
                      <p className="mt-4 text-base leading-relaxed text-foreground-muted sm:text-lg">
                        {item.description}
                      </p>
                    </div>

                    <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl border border-border/60 bg-surface-elevated sm:w-[48%]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </div>
                </StackingCardItem>
              );
            })}
          </StackingCards>
        </div>
      </Container>
    </section>
  );
}
