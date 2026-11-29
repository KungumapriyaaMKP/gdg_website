import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAdminDomains } from "@/lib/services/domains";
import { EventForm } from "@/components/admin/EventForm";
import type { EventRow } from "@/lib/services/events";

export const metadata: Metadata = {
  title: "Edit Event | Admin",
};

interface EditEventPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditEventPage({ params }: EditEventPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [eventRes, domains] = await Promise.all([
    supabase.from("events").select("*").eq("id", id).single(),
    getAdminDomains().catch(() => []),
  ]);

  if (!eventRes.data) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Edit Event: {eventRes.data.title}
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Modify event schedule, capacity, venue, or publication status.
        </p>
      </div>

      <EventForm initialData={eventRes.data as EventRow} domains={domains} />
    </div>
  );
}
