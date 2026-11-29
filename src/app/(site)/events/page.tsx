import type { Metadata } from "next";
import { EventsHero } from "@/components/events/EventsHero";
import { FeaturedEvent } from "@/components/events/FeaturedEvent";
import { PastEventsSection } from "@/components/events/PastEventsSection";
import { UpcomingEventsList } from "@/components/events/UpcomingEventsList";
import { getPublishedEvents, partitionEvents } from "@/lib/events/service";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Discover workshops, hackathons, cloud study jams, and technical sessions hosted by GDG on Campus – Sri Eshwar College of Engineering.",
  openGraph: {
    title: "Events | GDG on Campus SECE",
    description:
      "Workshops, hackathons, and technical sessions at Sri Eshwar College of Engineering.",
  },
};

export default async function EventsPage() {
  const events = await getPublishedEvents();
  const { featured, upcoming, past } = partitionEvents(events);

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Hero Section */}
      <EventsHero />

      {/* Featured Event Section */}
      {featured ? <FeaturedEvent event={featured} /> : null}

      {/* Upcoming Events List with Live Filters & Search */}
      <UpcomingEventsList events={upcoming} />

      {/* Past Events & Community Archive */}
      <PastEventsSection events={past} />
    </div>
  );
}
