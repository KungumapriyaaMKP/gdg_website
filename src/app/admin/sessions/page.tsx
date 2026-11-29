import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getAdminSessions } from "@/lib/services/sessions";

export const metadata: Metadata = {
  title: "Admin Sessions Management",
};

export default async function AdminSessionsPage() {
  const sessions = await getAdminSessions().catch(() => []);

  return (
    <div className="py-8 md:py-12">
      <Container size="wide" className="flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-foreground-muted hover:text-foreground mb-3"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Admin Dashboard</span>
            </Link>
            <SectionHeading
              as="h1"
              size="md"
              eyebrow="Content Management"
              title="Technical Sessions & Webinars"
              description="Manage virtual masterclasses, Google Meet links, speaker details, and registration limits."
            />
          </div>

          <Button href="/admin/sessions/create" rightIcon={<Plus className="size-4" />}>
            Create New Session
          </Button>
        </div>

        {/* Sessions Table */}
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-foreground">
              <thead className="border-b border-border bg-surface-elevated font-mono text-xs text-foreground-muted uppercase">
                <tr>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Speaker</th>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Students</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Platform / Link</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sessions.length > 0 ? (
                  sessions.map((s) => (
                    <tr key={s.id} className="hover:bg-surface-hover/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-foreground max-w-xs truncate">
                        <Link
                          href={`/admin/sessions/${s.id}`}
                          className="hover:text-google-blue hover:underline transition-colors"
                        >
                          {s.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-xs text-foreground-muted">
                        {s.speaker_name}
                      </td>
                      <td className="px-6 py-4 text-xs text-foreground-muted whitespace-nowrap">
                        {s.session_date} ({s.start_time})
                      </td>
                      <td className="px-6 py-4 font-mono text-xs whitespace-nowrap">
                        <span className="font-semibold text-foreground">{s.registered_count}</span>
                        <span className="text-foreground-muted"> registered</span>
                        {s.attended_count > 0 ? (
                          <span className="ml-1.5 text-google-green">
                            · {s.attended_count} attended
                          </span>
                        ) : null}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] uppercase ${
                            s.status === "published"
                              ? "bg-google-green/10 text-google-green border border-google-green/30"
                              : "bg-surface-elevated text-foreground-muted border border-border"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs">
                        {s.meeting_url ? (
                          <a
                            href={s.meeting_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-google-blue hover:underline max-w-[140px] truncate block"
                          >
                            Google Meet
                          </a>
                        ) : (
                          <span className="text-foreground-subtle">No link set</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                        <Link
                          href={`/sessions/${s.slug}`}
                          target="_blank"
                          className="font-mono text-xs text-foreground-muted hover:text-foreground"
                        >
                          View &rarr;
                        </Link>
                        <Link
                          href={`/admin/sessions/${s.id}/edit`}
                          className="font-mono text-xs text-google-blue hover:underline"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-xs text-foreground-muted">
                      No technical sessions created yet. Click &quot;Create New Session&quot; to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Container>
    </div>
  );
}
