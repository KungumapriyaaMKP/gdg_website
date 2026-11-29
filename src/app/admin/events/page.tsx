import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminEvents } from "@/lib/services/events";

export const metadata: Metadata = {
  title: "Events Management",
};

export default async function AdminEventsPage() {
  const events = await getAdminEvents().catch(() => []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Events Management
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Create, edit, schedule, and manage hackathons, workshops, and study jams.
          </p>
        </div>

        <Link
          href="/admin/events/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-google-blue/90 shadow-soft transition-colors"
        >
          <Plus className="size-4" />
          <span>Create New Event</span>
        </Link>
      </div>

      {/* Events Table Container */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-elevated font-mono uppercase text-foreground-muted">
              <tr>
                <th className="px-6 py-3.5">Title</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Date & Time</th>
                <th className="px-6 py-3.5">Venue</th>
                <th className="px-6 py-3.5">Students</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {events.length > 0 ? (
                events.map((evt) => (
                  <tr key={evt.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="px-6 py-4 font-semibold text-foreground max-w-xs truncate">
                      <Link
                        href={`/admin/events/${evt.id}`}
                        className="hover:text-google-blue hover:underline transition-colors"
                      >
                        {evt.title}
                      </Link>
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted">
                      {evt.category}
                    </td>
                    <td className="px-6 py-4 text-foreground-muted whitespace-nowrap">
                      {evt.event_date} ({evt.start_time})
                    </td>
                    <td className="px-6 py-4 text-foreground-muted max-w-[150px] truncate">
                      {evt.venue}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs whitespace-nowrap">
                      <span className="font-semibold text-foreground">{evt.registered_count}</span>
                      <span className="text-foreground-muted"> registered</span>
                      {evt.attended_count > 0 ? (
                        <span className="ml-1.5 text-google-green">
                          · {evt.attended_count} attended
                        </span>
                      ) : null}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] uppercase ${
                          evt.status === "published"
                            ? "bg-google-green/10 text-google-green border border-google-green/30"
                            : "bg-surface-elevated text-foreground-muted border border-border"
                        }`}
                      >
                        {evt.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <Link
                        href={`/events/${evt.slug}`}
                        target="_blank"
                        className="font-mono text-xs text-foreground-muted hover:text-foreground"
                      >
                        View &rarr;
                      </Link>
                      <Link
                        href={`/admin/events/${evt.id}/edit`}
                        className="font-mono text-xs text-google-blue hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-foreground-muted">
                    No events created yet. Click &quot;Create New Event&quot; to publish.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
