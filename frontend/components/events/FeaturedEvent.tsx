import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin } from "lucide-react";
import { CategoryBadge, StatusBadge, formatEventDate } from "@/components/events/EventBadges";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SafeImage } from "@/components/shared/SafeImage";
import type { GDGEvent } from "@/types";

interface FeaturedEventProps {
  event: GDGEvent;
}

export function FeaturedEvent({ event }: FeaturedEventProps) {
  return (
    <section className="py-8">
      <Container>
        <div className="flex items-center gap-2 mb-6">
          <span aria-hidden="true" className="size-2 rounded-full bg-google-yellow" />
          <h2 className="font-mono text-eyebrow uppercase tracking-widest text-foreground-muted">
            Featured Highlight
          </h2>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-border bg-surface/90 shadow-elevated transition-all duration-300 hover:border-google-blue/40 dark:hover:border-google-blue/30">
          <div className="grid lg:grid-cols-12 items-stretch">
            {/* Visual Banner */}
            <div className="relative min-h-[280px] lg:col-span-7 lg:min-h-[440px] overflow-hidden">
              <SafeImage
                src={event.coverImage}
                alt={event.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent lg:hidden" />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <CategoryBadge category={event.category} />
                <StatusBadge status={event.registrationStatus} />
              </div>
            </div>

            {/* Content Details */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <div className="flex flex-col gap-4">
                <div className="hidden lg:flex items-center gap-2">
                  <CategoryBadge category={event.category} />
                  <StatusBadge status={event.registrationStatus} />
                </div>

                <Link href={`/events/${event.slug}`}>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground transition-colors group-hover:text-google-blue dark:group-hover:text-google-blue-light">
                    {event.title}
                  </h3>
                </Link>

                <p className="text-foreground-muted text-sm sm:text-base leading-relaxed line-clamp-3">
                  {event.description}
                </p>

                {/* Event Logistics */}
                <div className="mt-2 flex flex-col gap-2.5 border-t border-border/80 pt-4 text-xs sm:text-sm text-foreground-muted">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="size-4 text-google-blue shrink-0" />
                    <span>{formatEventDate(event.eventDate)}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="size-4 text-google-green shrink-0" />
                    <span>
                      {event.startTime} – {event.endTime}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="size-4 text-google-red shrink-0" />
                    <span className="truncate">{event.venue}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button href={`/events/${event.slug}`} rightIcon={<ArrowRight className="size-4" />}>
                  Explore Event
                </Button>
                {event.registrationUrl && event.registrationStatus === "open" ? (
                  <Button href={event.registrationUrl} external variant="outline">
                    Register Now
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
