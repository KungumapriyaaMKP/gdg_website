import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/Container";
import {
  DomainCoreTeamSection,
  FacultyMentorSpotlight,
  GdgLeadsSection,
} from "@/components/team/TeamEditorialSections";
import {
  DEFAULT_DOMAIN_CORE_MEMBERS,
  type DomainTeamMember,
} from "@/lib/config/team";
import { getPublicSiteSetting } from "@/lib/services/site-settings";
import { getPublicTeamMembers } from "@/lib/services/team";
import { OFFICIAL_GDG_DOMAINS } from "@/lib/utils/domain-helpers";

export const metadata: Metadata = {
  title: "Core Team",
  description:
    "Meet the Faculty Mentor, GDG Leads, and 22 domain-wise Core Team members of GDG on Campus – Sri Eshwar College of Engineering.",
};

export default async function TeamPage() {
  const [generalSettings, dbTeam] = await Promise.all([
    getPublicSiteSetting<{ institution?: string }>("general"),
    getPublicTeamMembers(),
  ]);

  const institution =
    generalSettings?.institution ?? "Sri Eshwar College of Engineering";

  // Filter Supabase records for domain/core members (excluding faculty/lead tiers shown above)
  const dbDomainMembers: DomainTeamMember[] = dbTeam
    .filter(
      (m) =>
        m.team_tier !== "faculty_advisor" &&
        m.team_tier !== "faculty" &&
        m.team_tier !== "lead" &&
        m.team_tier !== "co_lead"
    )
    .map((m) => {
      const domainMeta = m.domain as {
        name?: string;
        slug?: string;
        color_accent?: string | null;
      } | null;
      const official = OFFICIAL_GDG_DOMAINS.find(
        (d) => d.slug === domainMeta?.slug
      );

      return {
        id: m.id,
        name: m.name,
        role: m.role,
        domainSlug: domainMeta?.slug ?? "general",
        domainName: domainMeta?.name ?? "Core Team",
        category: official?.category ?? "technical",
        colorAccent: domainMeta?.color_accent ?? official?.color_accent ?? "blue",
        avatarUrl: m.avatar_url || null,
        bio: m.bio ?? null,
        linkedinUrl: m.linkedin_url ?? null,
        githubUrl: m.github_url ?? null,
        xUrl: m.x_url ?? null,
        isLead: m.team_tier === "domain_lead",
      };
    });

  const coreMembers =
    dbDomainMembers.length > 0 ? dbDomainMembers : DEFAULT_DOMAIN_CORE_MEMBERS;

  return (
    <div className="py-14 md:py-24">
      <Container className="flex flex-col gap-24">
        {/* 1. EDITORIAL HEADER */}
        <section className="flex flex-col gap-10">
          <div className="flex flex-col gap-5">
            <div className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid h-1.5 w-8 grid-cols-4 overflow-hidden"
              >
                <span className="bg-google-blue" />
                <span className="bg-google-red" />
                <span className="bg-google-yellow" />
                <span className="bg-google-green" />
              </span>
              <span className="font-mono text-eyebrow uppercase text-foreground-muted">
                Core Team · 2026–27 Tenure
              </span>
            </div>

            <h1 className="max-w-4xl font-display text-display-xl font-bold tracking-tight text-foreground">
              The People Powering{" "}
              <span className="text-gradient-google">GDG on Campus SECE</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-foreground-muted sm:text-[1.05rem]">
              Guided by our Faculty Mentor, led by our Chapter Organizers, and
              built across 8 specialized technical and non-technical domains by
              our {coreMembers.length}-member Core Team at {institution}.
            </p>
          </div>

          <div className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-xs border border-border bg-surface shadow-soft sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="p-5 sm:p-6">
              <p className="font-display text-2xl font-bold text-google-blue sm:text-3xl">
                1
              </p>
              <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-wider text-foreground-muted">
                Faculty Mentor
              </p>
            </div>
            <div className="border-l border-border p-5 sm:border-l-0 sm:p-6">
              <p className="font-display text-2xl font-bold text-google-red sm:text-3xl">
                3
              </p>
              <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-wider text-foreground-muted">
                GDG Organizers
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="font-display text-2xl font-bold text-google-yellow-dark dark:text-google-yellow sm:text-3xl">
                {coreMembers.length}
              </p>
              <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-wider text-foreground-muted">
                Core Members
              </p>
            </div>
            <div className="border-l border-border p-5 sm:border-l-0 sm:p-6">
              <p className="font-display text-2xl font-bold text-google-green sm:text-3xl">
                {OFFICIAL_GDG_DOMAINS.length}
              </p>
              <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-wider text-foreground-muted">
                Active Domains
              </p>
            </div>
          </div>
        </section>

        {/* 2. FACULTY MENTOR */}
        <FacultyMentorSpotlight institution={institution} />

        {/* 3. GDG LEADS (3 ORGANIZERS) */}
        <GdgLeadsSection />

        {/* 4. DOMAIN-WISE 22 CORE TEAM MEMBERS */}
        <DomainCoreTeamSection members={coreMembers} />

        {/* 5. CLOSING CTA STRIP */}
        <section className="relative overflow-hidden rounded-xs border border-border bg-surface-elevated/60 p-7 sm:p-10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 grid h-[2px] grid-cols-4"
          >
            <span className="bg-google-blue" />
            <span className="bg-google-red" />
            <span className="bg-google-yellow" />
            <span className="bg-google-green" />
          </div>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Want to collaborate with a domain team?
              </h2>
              <p className="mt-1.5 text-sm text-foreground-muted">
                Explore our 8 learning domains or apply to join GDG on Campus
                SECE.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/join"
                className="inline-flex items-center gap-2 rounded-xs bg-google-blue px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-google-blue-dark"
              >
                <span>Join Community</span>
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/domains"
                className="inline-flex items-center rounded-xs border border-border bg-surface px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-surface-hover"
              >
                Explore Domains
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}
