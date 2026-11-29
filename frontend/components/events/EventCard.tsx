"use client";

import { useRouter } from "next/navigation";
import { formatEventDate } from "@/components/events/EventBadges";
import { InteractiveTravelCard } from "@/components/ui/3d-card";
import type { GDGEvent } from "@/types";

interface EventCardProps {
  event: GDGEvent;
}

const FALLBACK_EVENT_IMAGE =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80";

export function EventCard({ event }: EventCardProps) {
  const router = useRouter();
  const detailHref = `/events/${event.slug}`;

  return (
    <div style={{ perspective: "1000px" }} className="w-full">
      <InteractiveTravelCard
        title={event.title}
        subtitle={`${formatEventDate(event.eventDate)} · ${event.venue}`}
        imageUrl={event.coverImage || FALLBACK_EVENT_IMAGE}
        actionText={
          event.registrationStatus === "open" ? "Register / View Event" : "View Event Details"
        }
        href={detailHref}
        onActionClick={() => router.push(detailHref)}
      />
    </div>
  );
}
