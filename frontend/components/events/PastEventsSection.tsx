import { EventCard } from "@/components/events/EventCard";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { GDGEvent } from "@/types";

interface PastEventsSectionProps {
  events: GDGEvent[];
}

export function PastEventsSection({ events }: PastEventsSectionProps) {
  if (events.length === 0) return null;

  return (
    <section className="border-t border-border/80 bg-surface/50 py-16 md:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow="Community Archive"
          title="Past Events & Milestones"
          description="Explore past workshops, devfests, and technical meetups organized by GDG on Campus SECE."
          accent="green"
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </Container>
    </section>
  );
}
