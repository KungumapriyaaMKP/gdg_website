import type { Metadata } from "next";

import { DomainCard3D } from "@/components/domains/DomainCard3D";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  getPublicDomains,
  resolveDomainCategory,
} from "@/lib/services/domains";

export const metadata: Metadata = {
  title: "Learning Domains",
  description:
    "Explore the Technical and Non-Technical learning domains at GDG on Campus – Sri Eshwar College of Engineering.",
};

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
              <span className="size-2 rounded-full bg-google-yellow" />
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
