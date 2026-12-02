import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/Container";
import {
  FacultyMentorSpotlight,
  GdgLeadsSection,
} from "@/components/team/TeamEditorialSections";
import { getPublicSiteSetting } from "@/lib/services/site-settings";

export const metadata: Metadata = {
  title: "About GDG on Campus SECE",
  description:
    "Meet the Faculty Mentor, GDG Leads, mission, and core pillars of Google Developer Groups on Campus at Sri Eshwar College of Engineering.",
};

const PILLARS = [
  {
    index: "01",
    title: "Connect",
    description:
      "Meet fellow student developers, designers, and mentors across departments at SECE and collaborate on real ideas.",
    dotClass: "bg-google-blue",
    barClass: "bg-google-blue",
  },
  {
    index: "02",
    title: "Learn",
    description:
      "Master Google Cloud, Gemini AI, Android, Flutter, Web, and Cybersecurity through guided study jams and live sessions.",
    dotClass: "bg-google-red",
    barClass: "bg-google-red",
  },
  {
    index: "03",
    title: "Grow",
    description:
      "Turn classroom concepts into deployed projects, open-source contributions, and hackathon-winning solutions.",
    dotClass: "bg-google-green",
    barClass: "bg-google-green",
  },
] as const;

const PROGRAMS = [
  {
    index: "01",
    title: "Hands-On Workshops & Study Jams",
    detail:
      "Interactive labs and peer-led study jams covering Google Cloud, AI/ML, Web & App Development, and Competitive Programming.",
    accent: "text-google-blue",
  },
  {
    index: "02",
    title: "Live Technical Sessions",
    detail:
      "Virtual masterclasses and tech talks with Google Developer Experts (GDEs), alumni engineers, and domain leads.",
    accent: "text-google-red",
  },
  {
    index: "03",
    title: "Hackathons & Solution Challenge",
    detail:
      "Cross-functional team building to solve real-world community problems for the Google Solution Challenge and national hackathons.",
    accent: "text-google-yellow-dark dark:text-google-yellow",
  },
  {
    index: "04",
    title: "XP & Community Recognition",
    detail:
      "Earn XP for every event and session you attend, level up your developer profile, and climb the SECE chapter leaderboard.",
    accent: "text-google-green",
  },
] as const;

export default async function AboutPage() {
  const generalSettings = await getPublicSiteSetting<{
    name?: string;
    tagline?: string;
    contact_email?: string;
    institution?: string;
  }>("general");

  const institution = generalSettings?.institution ?? "Sri Eshwar College of Engineering";
  const contactEmail = generalSettings?.contact_email ?? "gdg@sece.ac.in";
  const tagline = generalSettings?.tagline ?? "Connect. Learn. Grow.";

  return (
    <div className="py-14 md:py-24">
      <Container className="flex flex-col gap-24">
        {/* 1. EDITORIAL HERO & MISSION */}
        <section className="flex flex-col gap-12">
          <div className="flex flex-col gap-5">
            <div className="inline-flex items-center gap-3">
              <span aria-hidden="true" className="grid h-1.5 w-8 grid-cols-4 overflow-hidden">
                <span className="bg-google-blue" />
                <span className="bg-google-red" />
                <span className="bg-google-yellow" />
                <span className="bg-google-green" />
              </span>
              <span className="font-mono text-eyebrow uppercase text-foreground-muted">
                About the Chapter
              </span>
            </div>

            <h1 className="max-w-4xl font-display text-display-xl font-bold tracking-tight text-foreground">
              Google Developer Groups on Campus{" "}
              <span className="text-gradient-google">SECE</span>
            </h1>
          </div>

          <div className="grid gap-10 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Meta Column */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-5">
              <div>
                <p className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {tagline}
                </p>
                <p className="mt-2 text-sm text-foreground-muted">{institution}</p>
              </div>

              <div className="flex flex-col gap-4 border-t border-border pt-6">
                <div>
                  <span className="block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-foreground-subtle">
                    Official Chapter Contact
                  </span>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="mt-1 inline-block text-sm font-semibold text-foreground transition-colors hover:text-google-blue"
                  >
                    {contactEmail}
                  </a>
                </div>

                <Link
                  href="/domains"
                  className="group inline-flex w-fit items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-google-blue transition-colors hover:text-google-blue-dark dark:hover:text-google-blue-light"
                >
                  <span>Explore 8 Learning Domains</span>
                  <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Right Narrative Column */}
            <div className="flex flex-col gap-5 text-base leading-relaxed text-foreground-muted lg:col-span-7 sm:text-[1.05rem]">
              <p>
                <strong className="font-semibold text-foreground">
                  Google Developer Groups on Campus (GDG on Campus)
                </strong>{" "}
                at {institution} is a student-led developer community backed by Google Developers.
              </p>
              <p>
                Our core mission is to bridge the gap between academic theory and practical
                software engineering. Through hands-on workshops, cloud study jams, collaborative
                hackathons, and technical sessions, we empower student developers to build
                real-world solutions for local and global challenges.
              </p>
            </div>
          </div>
        </section>

        {/* 2. FACULTY MENTOR SPOTLIGHT */}
        <FacultyMentorSpotlight institution={institution} />

        {/* 3. GDG LEADS */}
        <GdgLeadsSection />

        {/* 4. CORE PILLARS */}
        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-eyebrow uppercase text-google-green">
              Our Philosophy
            </span>
            <h2 className="font-display text-display-md font-bold tracking-tight text-foreground">
              Connect · Learn · Grow
            </h2>
          </div>

          <div className="grid divide-y divide-border overflow-hidden rounded-xs border border-border bg-surface shadow-soft md:grid-cols-3 md:divide-x md:divide-y-0">
            {PILLARS.map((pillar) => (
              <div key={pillar.title} className="relative flex flex-col gap-4 p-7 sm:p-8">
                <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-[2px] ${pillar.barClass}`} />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold tracking-widest text-foreground-subtle">
                    {pillar.index}
                  </span>
                  <span aria-hidden="true" className={`size-2 rounded-full ${pillar.dotClass}`} />
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-foreground">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-foreground-muted">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. CHAPTER PROGRAMS */}
        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-eyebrow uppercase text-google-yellow-dark dark:text-google-yellow">
              Chapter Programs
            </span>
            <h2 className="font-display text-display-md font-bold tracking-tight text-foreground">
              What We Build Together
            </h2>
          </div>

          <div className="grid overflow-hidden rounded-xs border border-border bg-surface shadow-soft sm:grid-cols-2">
            {PROGRAMS.map((item, idx) => (
              <div
                key={item.title}
                className={`flex flex-col gap-3 p-7 sm:p-8 ${
                  idx >= 2 ? "border-t border-border" : ""
                } ${idx % 2 === 1 ? "sm:border-l sm:border-border" : ""} ${
                  idx === 1 ? "border-t border-border sm:border-t-0" : ""
                }`}
              >
                <span className={`font-mono text-xs font-semibold tracking-widest ${item.accent}`}>
                  {item.index}
                </span>
                <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-foreground-muted">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. CLOSING CTA STRIP */}
        <section className="relative overflow-hidden rounded-xs border border-border bg-surface-elevated/60 p-7 sm:p-10">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 grid h-[2px] grid-cols-4">
            <span className="bg-google-blue" />
            <span className="bg-google-red" />
            <span className="bg-google-yellow" />
            <span className="bg-google-green" />
          </div>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Ready to build with GDG on Campus SECE?
              </h2>
              <p className="mt-1.5 text-sm text-foreground-muted">
                Browse upcoming events, join a live session, or check the student XP leaderboard.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-xs bg-google-blue px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-google-blue-dark"
              >
                <span>Browse Events</span>
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/sessions"
                className="inline-flex items-center rounded-xs border border-border bg-surface px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-surface-hover"
              >
                Live Sessions
              </Link>
              <Link
                href="/achievements"
                className="inline-flex items-center rounded-xs border border-border bg-surface px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-surface-hover"
              >
                XP Leaderboard
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}
