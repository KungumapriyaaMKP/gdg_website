import { unstable_cache } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/server";
import type { EventCategory, GDGEvent } from "@/types";
import type { Database } from "@/types/database";

type EventRow = Database["public"]["Tables"]["events"]["Row"];

function mapRowToEvent(row: EventRow): GDGEvent {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    fullDescription: row.full_description ?? undefined,
    category: row.category as EventCategory,
    eventDate: row.event_date,
    startTime: row.start_time,
    endTime: row.end_time,
    venue: row.venue,
    coverImage: row.cover_image,
    registrationUrl: row.registration_url ?? undefined,
    registrationStatus: row.registration_status,
    isPublished: row.status === "published",
    isFeatured: row.is_featured,
    speakers: Array.isArray(row.speakers) ? (row.speakers as unknown as GDGEvent["speakers"]) : undefined,
    gallery: undefined,
    tags: Array.isArray(row.tags) ? row.tags : undefined,
  };
}

/**
 * Returns all published events from Supabase, cached with ISR (60s) and invalidated on admin edits.
 */
export const getPublishedEvents = unstable_cache(
  async (): Promise<GDGEvent[]> => {
    if (!isSupabaseConfigured()) return [];

    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("status", "published")
        .order("event_date", { ascending: false });

      if (error || !data) return [];
      return data.map(mapRowToEvent);
    } catch {
      return [];
    }
  },
  ["public-published-events"],
  { revalidate: 60, tags: ["events"] }
);

/**
 * Returns a single event by its slug from Supabase, cached with ISR (60s).
 */
export async function getEventBySlug(slug: string): Promise<GDGEvent | null> {
  if (!isSupabaseConfigured()) return null;

  return unstable_cache(
    async () => {
      try {
        const supabase = createPublicClient();
        const { data, error } = await supabase
          .from("events")
          .select("*")
          .eq("slug", slug)
          .eq("status", "published")
          .single();

        if (error || !data) return null;
        return mapRowToEvent(data);
      } catch {
        return null;
      }
    },
    [`public-event-slug-${slug}`],
    { revalidate: 60, tags: ["events", `event-${slug}`] }
  )();
}

/**
 * Categorizes events into Featured, Upcoming, and Past according to the current date.
 */
export function partitionEvents(events: GDGEvent[]) {
  const today = new Date().toISOString().split("T")[0] ?? "";

  const upcoming = events
    .filter((e) => (e.eventDate ?? "") >= today)
    .sort((a, b) => (a.eventDate ?? "").localeCompare(b.eventDate ?? ""));

  const past = events
    .filter((e) => (e.eventDate ?? "") < today)
    .sort((a, b) => (b.eventDate ?? "").localeCompare(a.eventDate ?? ""));

  const featured = upcoming.find((e) => e.isFeatured) ?? upcoming[0] ?? null;

  return { featured, upcoming, past };
}
