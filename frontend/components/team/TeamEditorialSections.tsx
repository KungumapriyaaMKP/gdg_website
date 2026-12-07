import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { SafeImage } from "@/components/shared/SafeImage";

import {
  FACULTY_MENTOR,
  GDG_LEADS,
  type DomainTeamMember,
} from "@/lib/config/team";
import { OFFICIAL_GDG_DOMAINS } from "@/lib/utils/domain-helpers";

const ACCENT_STYLES: Record<
  string,
  { bar: string; text: string; badge: string; dot: string }
> = {
  blue: {
    bar: "bg-google-blue",
    text: "text-google-blue",
    badge: "border-google-blue/25 bg-google-blue/10 text-google-blue",
    dot: "bg-google-blue",
  },
  red: {
    bar: "bg-google-red",
    text: "text-google-red",
    badge: "border-google-red/25 bg-google-red/10 text-google-red",
    dot: "bg-google-red",
  },
  yellow: {
    bar: "bg-google-yellow",
    text: "text-google-yellow-dark dark:text-google-yellow",
    badge:
      "border-google-yellow/30 bg-google-yellow/10 text-google-yellow-dark dark:text-google-yellow",
    dot: "bg-google-yellow",
  },
  green: {
    bar: "bg-google-green",
    text: "text-google-green",
    badge: "border-google-green/25 bg-google-green/10 text-google-green",
    dot: "bg-google-green",
  },
};

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function FacultyMentorSpotlight({
  institution,
}: {
  institution: string;
}) {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="font-mono text-eyebrow uppercase text-google-blue">
          Chapter Guidance
        </span>
        <h2 className="font-display text-display-md font-bold tracking-tight text-foreground">
          Faculty Mentor
        </h2>
      </div>

      <div className="relative overflow-hidden rounded-xs border border-border bg-surface shadow-soft">
        <div aria-hidden="true" className="h-[2px] w-full bg-google-blue" />

        <div className="grid items-stretch md:grid-cols-12">
          {/* Portrait */}
          <div className="relative aspect-square w-full overflow-hidden bg-surface-elevated md:col-span-5 md:aspect-auto md:min-h-[380px] lg:col-span-4">
            <Image
              src={FACULTY_MENTOR.image}
              alt={`${FACULTY_MENTOR.name} – ${FACULTY_MENTOR.role}`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 380px"
              className="object-cover object-top"
            />
          </div>

          {/* Bio & Identity */}
          <div className="flex flex-col justify-between gap-8 p-7 sm:p-10 md:col-span-7 lg:col-span-8 lg:p-12">
            <div className="flex flex-col gap-4">
              <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-google-blue">
                {FACULTY_MENTOR.eyebrow}
              </span>

              <div>
                <h3 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {FACULTY_MENTOR.name}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-foreground-muted sm:text-base">
                  {FACULTY_MENTOR.role}
                </p>
              </div>

              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground-muted sm:text-base">
                {FACULTY_MENTOR.bio}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <span className="font-mono text-xs text-foreground-subtle">
                {institution}
              </span>
              <span className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-foreground-muted">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-google-blue" />
                Faculty Advisor
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function GdgLeadsSection() {
  return (
    <section className="flex flex-col gap-10">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-eyebrow uppercase text-google-red">
            Chapter Leadership
          </span>
          <h2 className="font-display text-display-md font-bold tracking-tight text-foreground">
            GDG Leads
          </h2>
        </div>
        <p className="max-w-md text-sm text-foreground-muted">
          Student organizers driving technical programs, community events, and
          chapter growth across SECE.
        </p>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {GDG_LEADS.map((lead) => (
          <article
            key={lead.id}
            className="group flex flex-col overflow-hidden rounded-xs border border-border bg-surface shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated"
          >
            <div className="relative aspect-square w-full overflow-hidden bg-surface-elevated">
              <Image
                src={lead.image}
                alt={`${lead.name} – ${lead.role}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div aria-hidden="true" className={`h-[2px] w-full ${lead.barClass}`} />

            <div className="flex flex-1 flex-col justify-between gap-3 p-6">
              <div>
                <p
                  className={`font-mono text-[0.68rem] font-semibold uppercase tracking-[0.15em] ${lead.accentText}`}
                >
                  {lead.role}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-bold tracking-tight text-foreground">
                  {lead.name}
                </h3>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3 font-mono text-[0.7rem] text-foreground-subtle">
                <span>{lead.chapter}</span>
                {lead.year ? <span>{lead.year}</span> : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function DomainCoreTeamSection({
  members,
}: {
  members: DomainTeamMember[];
}) {
  const domainGroups = OFFICIAL_GDG_DOMAINS.map((domain) => ({
    domain,
    members: members.filter((m) => m.domainSlug === domain.slug),
  })).filter((group) => group.members.length > 0);

  const extraMembers = members.filter(
    (m) => !OFFICIAL_GDG_DOMAINS.some((d) => d.slug === m.domainSlug)
  );

  return (
    <section className="flex flex-col gap-12">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-eyebrow uppercase text-google-green">
            Domain-Wise Roster
          </span>
          <h2 className="font-display text-display-md font-bold tracking-tight text-foreground">
            Core Team Members ({members.length})
          </h2>
        </div>
        <p className="max-w-md text-sm text-foreground-muted">
          22 domain-wise builders, leads, and coordinators powering workshops,
          study jams, design, outreach, and chapter operations.
        </p>
      </div>

      <div className="flex flex-col gap-12">
        {domainGroups.map(({ domain, members: groupMembers }) => {
          const accent =
            ACCENT_STYLES[domain.color_accent ?? "blue"] ?? ACCENT_STYLES.blue!;
          const categoryLabel =
            domain.category === "non_technical" ? "Non-Technical" : "Technical";

          return (
            <div key={domain.slug} className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`size-2.5 rounded-full ${accent.dot}`}
                  />
                  <h3 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    {domain.name}
                  </h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[0.65rem] font-semibold uppercase tracking-wider ${accent.badge}`}
                  >
                    {categoryLabel}
                  </span>
                </div>
                <span className="font-mono text-xs text-foreground-subtle">
                  {groupMembers.length}{" "}
                  {groupMembers.length === 1 ? "Member" : "Members"}
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {groupMembers.map((member) => (
                  <MemberCard
                    key={member.id}
                    member={member}
                    accent={accent}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {extraMembers.length > 0 ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-3">
              <h3 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                General Core Team
              </h3>
              <span className="font-mono text-xs text-foreground-subtle">
                {extraMembers.length} Members
              </span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {extraMembers.map((member) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  accent={ACCENT_STYLES.blue!}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function MemberCard({
  member,
  accent,
}: {
  member: DomainTeamMember;
  accent: { bar: string; text: string; badge: string; dot: string };
}) {
  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-xs border border-border bg-surface p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated">
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[2px] ${accent.bar}`}
      />

      <div className="flex items-start gap-4 pt-1">
        <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-elevated">
          {member.avatarUrl ? (
            <SafeImage
              src={member.avatarUrl}
              alt={`${member.name} – ${member.role}`}
              fill
              sizes="56px"
              className="object-cover object-top"
            />
          ) : (
            <span className={`font-mono text-sm font-bold ${accent.text}`}>
              {getInitials(member.name)}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span
              className={`inline-block font-mono text-[0.65rem] font-semibold uppercase tracking-[0.14em] ${accent.text}`}
            >
              {member.role}
            </span>
            {member.year ? (
              <span className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[0.62rem] text-foreground-muted">
                {member.year}
              </span>
            ) : null}
          </div>
          <h4 className="mt-1 truncate font-display text-base font-bold tracking-tight text-foreground">
            {member.name}
          </h4>
          <p className="mt-0.5 truncate font-mono text-[0.7rem] text-foreground-subtle">
            {member.domainName}
          </p>
        </div>
      </div>

      {member.bio ? (
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-foreground-muted">
          {member.bio}
        </p>
      ) : null}

      {member.linkedinUrl || member.githubUrl ? (
        <div className="mt-4 flex items-center gap-4 border-t border-border pt-3 font-mono text-[0.7rem]">
          {member.linkedinUrl ? (
            <a
              href={member.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-foreground-subtle transition-colors hover:text-google-blue"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          ) : null}
          {member.githubUrl ? (
            <a
              href={member.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-foreground-subtle transition-colors hover:text-foreground"
            >
              <span>GitHub</span>
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
