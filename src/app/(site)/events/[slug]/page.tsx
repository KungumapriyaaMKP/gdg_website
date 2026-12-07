import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Share2,
  Users,
} from "lucide-react";
import { CategoryBadge, StatusBadge, formatEventDate } from "@/components/events/EventBadges";
import { EventCard } from "@/components/events/EventCard";
import { EventRegisterButton } from "@/components/events/EventRegisterButton";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SafeImage } from "@/components/shared/SafeImage";
import { getCurrentUser } from "@/lib/auth/session";
import { getEventBySlug, getPublishedEvents } from "@/lib/events/service";

export const dynamic = "force-dynamic";

interface EventPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ register?: string }>;
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return { title: "Event Not Found" };
  }

  return {
    title: event.title,
    description: event.description,
    openGraph: {
      title: `${event.title} | GDG on Campus SECE`,
      description: event.description,
      images: [
        {
          url: event.coverImage,
          width: 1200,
          height: 630,
          alt: event.title,
        },
      ],
    },
  };
}

export default async function EventDetailPage({ params, searchParams }: EventPageProps) {
  const [{ slug }, query, user] = await Promise.all([
    params,
    searchParams,
    getCurrentUser(),
  ]);
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  // Fetch related events in the same category or upcoming
  const allEvents = await getPublishedEvents();
  const relatedEvents = allEvents
    .filter((e) => e.id !== event.id && (e.category === event.category || e.isFeatured))
    .slice(0, 3);

  return (
    <article className="py-8 md:py-12">
      <Container className="flex flex-col gap-8 md:gap-12">
        {/* Breadcrumb / Back button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm font-medium text-foreground-muted hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to all events</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={event.category} />
            <StatusBadge status={event.registrationStatus} />
          </div>
        </div>

        {/* Hero Banner Image */}
        <div className="relative aspect-[16/10] min-h-[200px] w-full overflow-hidden rounded-2xl border border-border bg-surface-elevated shadow-elevated sm:aspect-[21/9] sm:min-h-[360px]">
          <SafeImage
            src={event.coverImage}
            alt={event.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
        </div>

        {/* Main Content Layout */}
        <div className="grid gap-12 lg:grid-cols-12 items-start">
          {/* Left Column: Event Title, Narrative, Speakers & Gallery */}
          <div className="flex flex-col gap-8 lg:col-span-8">
            <div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
                {event.title}
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-foreground-muted">
                {event.description}
              </p>
            </div>

            {/* Detailed Description */}
            {event.fullDescription ? (
              <div className="flex flex-col gap-4 border-t border-border pt-6">
                <h2 className="font-display text-xl font-semibold text-foreground">
                  About this Event
                </h2>
                <div className="prose prose-invert max-w-none text-foreground-muted leading-relaxed text-sm sm:text-base space-y-4">
                  <p>{event.fullDescription}</p>
                </div>
              </div>
            ) : null}

            {/* Speakers / Facilitators Section */}
            {event.speakers && event.speakers.length > 0 ? (
              <div className="flex flex-col gap-4 border-t border-border pt-6">
                <div className="flex items-center gap-2">
                  <Users className="size-5 text-google-blue" />
                  <h2 className="font-display text-xl font-semibold text-foreground">
                    Featured Speakers & Mentors
                  </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {event.speakers.map((speaker) => (
                    <div
                      key={speaker.name}
                      className="flex items-start gap-3.5 rounded-xl border border-border bg-surface p-4"
                    >
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-google-blue/15 text-google-blue font-semibold font-display">
                        {speaker.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-sm text-foreground">
                          {speaker.name}
                        </span>
                        <span className="text-xs text-foreground-muted">
                          {speaker.role}
                        </span>
                        {speaker.company ? (
                          <span className="text-xs text-google-blue dark:text-google-blue-light font-medium mt-0.5">
                            {speaker.company}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Event Gallery / Past Photos */}
            {event.gallery && event.gallery.length > 0 ? (
              <div className="flex flex-col gap-4 border-t border-border pt-6">
                <h2 className="font-display text-xl font-semibold text-foreground">
                  Event Highlights & Gallery
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {event.gallery.map((photoUrl, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-video overflow-hidden rounded-xl border border-border bg-surface-elevated"
                    >
                      <SafeImage
                        src={photoUrl}
                        alt={`${event.title} moment ${idx + 1}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-300 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right Column: Floating Logistics Card & Registration */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-6">
            <div className="rounded-2xl border border-border bg-surface/90 p-6 shadow-elevated backdrop-blur-md">
              <h3 className="font-display text-lg font-semibold text-foreground mb-4">
                Event Logistics
              </h3>

              <div className="flex flex-col gap-4 text-sm text-foreground-muted">
                <div className="flex items-start gap-3">
                  <Calendar className="size-4 text-google-blue shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-foreground block">Date</span>
                    <span>{formatEventDate(event.eventDate)}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="size-4 text-google-green shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-foreground block">Time</span>
                    <span>
                      {event.startTime} – {event.endTime}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="size-4 text-google-red shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-foreground block">Venue</span>
                    <span>{event.venue}</span>
                  </div>
                </div>
              </div>

              {/* Registration Action (Mandatory @sece.ac.in authentication) */}
              <div className="mt-6 pt-5 border-t border-border/80 flex flex-col gap-3">
                <EventRegisterButton
                  eventId={event.id}
                  eventSlug={event.slug}
                  registrationStatus={event.registrationStatus}
                  hasRegistrationUrl={Boolean(event.registrationUrl)}
                  isAuthenticated={!!user}
                  returnedFromLogin={query.register === "1"}
                />

                <p className="text-center text-xs text-foreground-subtle">
                  Official @sece.ac.in student authentication is required to register for events.
                </p>
              </div>
            </div>

            {/* Quick Share or Community link */}
            <div className="rounded-xl border border-border bg-surface/60 p-4 text-xs text-foreground-muted flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Share2 className="size-4 text-foreground-subtle" />
                Share this event with peers
              </span>
              <Button href="/join" size="sm" variant="ghost">
                Join GDG
              </Button>
            </div>
          </aside>
        </div>

        {/* Related Events Section */}
        {relatedEvents.length > 0 ? (
          <div className="mt-12 flex flex-col gap-6 border-t border-border pt-12">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-eyebrow uppercase text-foreground-subtle">
                  More Events
                </span>
                <h3 className="font-display text-2xl font-bold text-foreground">
                  You Might Also Like
                </h3>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-google-blue dark:text-google-blue-light"
              >
                <span>View all</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedEvents.map((relEvent) => (
                <EventCard key={relEvent.id} event={relEvent} />
              ))}
            </div>
          </div>
        ) : null}
      </Container>
    </article>
  );
}
