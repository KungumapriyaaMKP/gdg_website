import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  User,
  Users,
  Video,
} from "lucide-react";
import { SessionRegisterButton } from "@/components/sessions/SessionRegisterButton";
import { SessionStatusBadge } from "@/components/sessions/SessionStatusBadge";
import { Container } from "@/components/shared/Container";
import { SafeImage } from "@/components/shared/SafeImage";
import { getCurrentUser } from "@/lib/auth/session";
import { getSessionBySlug } from "@/lib/services/sessions";
import { formatSessionTimeIST } from "@/lib/utils/session-helpers";

export const dynamic = "force-dynamic";

interface SessionDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ action?: string }>;
}

export async function generateMetadata({ params }: SessionDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const session = await getSessionBySlug(slug);

  if (!session) return { title: "Session Not Found" };

  return {
    title: session.title,
    description: session.description,
  };
}

export default async function SessionDetailPage({
  params,
  searchParams,
}: SessionDetailPageProps) {
  const [{ slug }, query, user] = await Promise.all([
    params,
    searchParams,
    getCurrentUser(),
  ]);
  const session = await getSessionBySlug(slug);

  if (!session) notFound();

  return (
    <article className="py-8 md:py-14">
      <Container className="flex flex-col gap-8 md:gap-10">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/sessions"
            className="inline-flex items-center gap-2 text-xs font-semibold text-foreground-muted hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to sessions</span>
          </Link>

          <SessionStatusBadge
            sessionDate={session.sessionDate}
            startTime={session.startTime}
            endTime={session.endTime}
            timezone={session.timezone}
            variant="detail"
          />
        </div>

        {/* Hero Visual */}
        <div className="relative aspect-[16/10] min-h-[200px] w-full overflow-hidden rounded-2xl border border-border bg-surface-elevated shadow-elevated sm:aspect-[21/9] sm:min-h-[340px]">
          <SafeImage
            src={session.bannerImage}
            alt={session.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/25 to-transparent" />
        </div>

        {/* Two-Column Layout */}
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Main Content */}
          <div className="flex flex-col gap-8 lg:col-span-8">
            <div>
              <span className="font-mono text-xs text-google-blue dark:text-google-blue-light uppercase tracking-wider font-semibold">
                {session.domainName ?? "Technical Session"} · {session.platform}
              </span>
              <h1 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
                {session.title}
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-foreground-muted">
                {session.description}
              </p>
            </div>

            {/* Extended Narrative */}
            {session.fullDescription ? (
              <div className="border-t border-border pt-6">
                <h2 className="font-display text-xl font-bold text-foreground mb-3">
                  Session Overview
                </h2>
                <div className="text-foreground-muted text-sm sm:text-base leading-relaxed space-y-3">
                  <p>{session.fullDescription}</p>
                </div>
              </div>
            ) : null}

            {/* Speaker Showcase */}
            <div className="border-t border-border pt-6">
              <h2 className="font-display text-xl font-bold text-foreground mb-4">
                Speaker & Session Host
              </h2>
              <div className="flex items-start gap-4 rounded-xl border border-border bg-surface p-5">
                {session.speakerPhoto ? (
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-full border border-border">
                    <SafeImage
                      src={session.speakerPhoto}
                      alt={session.speakerName}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-surface-elevated text-google-blue">
                    <User className="size-8" />
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="font-display text-base font-bold text-foreground">
                    {session.speakerName}
                  </span>
                  {session.speakerRole ? (
                    <span className="text-xs text-google-blue dark:text-google-blue-light font-medium mt-0.5">
                      {session.speakerRole}
                    </span>
                  ) : null}
                  {session.speakerBio ? (
                    <p className="mt-2 text-xs sm:text-sm text-foreground-muted leading-relaxed">
                      {session.speakerBio}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Learning Resources */}
            {session.learningResources && session.learningResources.length > 0 ? (
              <div className="border-t border-border pt-6">
                <h2 className="font-display text-xl font-bold text-foreground mb-3">
                  Learning Resources & Materials
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {session.learningResources.map((res: { title: string; url: string; type?: string }, i: number) => (
                    <a
                      key={i}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-border bg-surface p-3.5 text-xs font-medium text-foreground hover:border-google-blue hover:text-google-blue transition-colors group"
                    >
                      <span className="flex items-center gap-2.5">
                        <FileText className="size-4 text-google-yellow" />
                        <span>{res.title}</span>
                      </span>
                      <ExternalLink className="size-3.5 text-foreground-subtle group-hover:text-google-blue" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Logistics & Registration Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-6">
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-elevated">
              <h3 className="font-display text-lg font-bold text-foreground mb-4">
                Schedule & Platform
              </h3>

              <div className="flex flex-col gap-3.5 text-sm text-foreground-muted">
                <div className="flex items-start gap-3">
                  <Calendar className="size-4 text-google-blue shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-foreground block text-xs">Date</span>
                    <span>{session.sessionDate}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="size-4 text-google-green shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-foreground block text-xs">Time (IST)</span>
                    <span>
                      {formatSessionTimeIST(session.startTime)} – {formatSessionTimeIST(session.endTime)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Video className="size-4 text-google-red shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-foreground block text-xs">Platform</span>
                    <span>{session.platform}</span>
                  </div>
                </div>

                {session.maxParticipants ? (
                  <div className="flex items-start gap-3">
                    <Users className="size-4 text-google-yellow shrink-0 mt-0.5" />
                    <div>
                      <span className="font-medium text-foreground block text-xs">Capacity</span>
                      <span>Limited to {session.maxParticipants} participants</span>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Action Buttons (Dynamic real-time status & 10-minute Meet join window) */}
              <div className="mt-6 border-t border-border pt-5 flex flex-col gap-3">
                <SessionRegisterButton
                  sessionId={session.id}
                  sessionSlug={session.slug}
                  sessionDate={session.sessionDate}
                  startTime={session.startTime}
                  endTime={session.endTime}
                  timezone={session.timezone}
                  isRegistered={session.isRegistered ?? false}
                  isAuthenticated={!!user}
                  initialParticipantCount={session.participantCount ?? 0}
                  maxParticipants={session.maxParticipants}
                  autoRegister={query.action === "register"}
                />
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </article>
  );
}
