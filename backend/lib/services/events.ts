import { unstable_cache } from "next/cache";
import { assertRole, getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, createPublicClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type EventRow = Database["public"]["Tables"]["events"]["Row"];
export type EventInsert = Database["public"]["Tables"]["events"]["Insert"];
export type EventUpdate = Database["public"]["Tables"]["events"]["Update"];

export const getPublicEvents = unstable_cache(
  async () => {
    if (!isSupabaseConfigured()) return [];
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("events")
      .select("*, domain:domains(*)")
      .eq("status", "published")
      .order("event_date", { ascending: false });

    if (error) {
      console.error("Error fetching public events:", error);
      return [];
    }
    return data;
  },
  ["public-events-with-domains"],
  { revalidate: 60, tags: ["events"] }
);

export async function getPublicEventBySlug(slug: string) {
  if (!isSupabaseConfigured()) return null;
  return unstable_cache(
    async () => {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("events")
        .select("*, domain:domains(*)")
        .eq("slug", slug)
        .eq("status", "published")
        .single();

      if (error || !data) return null;
      return data;
    },
    [`public-event-domain-${slug}`],
    { revalidate: 60, tags: ["events"] }
  )();
}

export async function getAdminEvents() {
  await assertRole("editor");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("*, domain:domains(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;

  const countsByEvent = new Map<string, { registered: number; attended: number }>();
  const { data: regs } = await (
    supabase as unknown as {
      from: (table: string) => {
        select: (cols: string) => Promise<{
          data: Array<{ event_id: string; status: string }> | null;
        }>;
      };
    }
  )
    .from("event_registrations")
    .select("event_id, status");

  for (const r of regs ?? []) {
    const entry = countsByEvent.get(r.event_id) ?? { registered: 0, attended: 0 };
    entry.registered += 1;
    if (r.status === "attended") entry.attended += 1;
    countsByEvent.set(r.event_id, entry);
  }

  return (data ?? []).map((evt) => {
    const counts = countsByEvent.get(evt.id) ?? { registered: 0, attended: 0 };
    return {
      ...evt,
      registered_count: counts.registered,
      attended_count: counts.attended,
    };
  });
}

export async function createEvent(input: Omit<EventInsert, "created_by">) {
  await assertRole("editor");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("events")
    .insert({
      ...input,
      created_by: user?.id,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateEvent(id: string, updates: EventUpdate) {
  await assertRole("editor");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("events")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteEvent(id: string) {
  await assertRole("admin");
  const supabase = await createClient();

  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw error;
  return true;
}
