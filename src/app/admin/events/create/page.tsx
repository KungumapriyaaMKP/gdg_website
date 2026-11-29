import type { Metadata } from "next";
import { getAdminDomains } from "@/lib/services/domains";
import { EventForm } from "@/components/admin/EventForm";

export const metadata: Metadata = {
  title: "Create Event | Admin",
};

export default async function CreateEventPage() {
  const domains = await getAdminDomains().catch(() => []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Create New Event
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Publish a hackathon, study jam, or technical workshop to the chapter calendar.
        </p>
      </div>

      <EventForm domains={domains} />
    </div>
  );
}
