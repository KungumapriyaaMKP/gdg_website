import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Event Details | Admin",
};

interface AdminEventDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEventDetailPage({ params }: AdminEventDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const regClient = supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: string) => {
          order: (
            col: string,
            opts: { ascending: boolean }
          ) => Promise<{
            data: Array<{
              id: string;
              status: string;
              registered_at: string;
              student: {
                id?: string;
                full_name?: string;
                email?: string;
                department?: string;
                academic_year?: number;
                role?: string;
              } | null;
            }> | null;
          }>;
        };
      };
    };
  };

  const [{ data: event }, { data: regs }] = await Promise.all([
    supabase.from("events").select("*").eq("id", id).single(),
    regClient
      .from("event_registrations")
      .select("id, status, registered_at, student:profiles(id, full_name, email, department, academic_year, role)")
      .eq("event_id", id)
      .order("registered_at", { ascending: false }),
  ]);

  if (!event) {
    notFound();
  }

  const studentRegs = (regs ?? []).filter(
    (r) => !r.student?.role || r.student.role === "student"
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1.5 text-xs text-foreground-muted hover:text-foreground mb-2"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Events</span>
          </Link>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            {event.title}
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Category: {event.category} · Status: {event.status}
          </p>
        </div>

        <Link
          href={`/admin/events/${event.id}/edit`}
          className="rounded-xl border border-border bg-surface px-4 py-2 font-mono text-xs font-semibold text-foreground hover:bg-surface-elevated transition-colors"
        >
          Edit Event
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs text-foreground-muted">
            <Calendar className="size-4 text-google-blue" />
            <span>Date & Time</span>
          </div>
          <p className="mt-2 font-mono text-sm font-semibold text-foreground">
            {event.event_date} ({event.start_time})
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs text-foreground-muted">
            <MapPin className="size-4 text-google-red" />
            <span>Venue</span>
          </div>
          <p className="mt-2 font-mono text-sm font-semibold text-foreground truncate">
            {event.venue}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs text-foreground-muted">
            <Users className="size-4 text-google-green" />
            <span>Registered Students</span>
          </div>
          <p className="mt-2 font-mono text-sm font-semibold text-foreground">
            {studentRegs.length} students
          </p>
        </div>
      </div>

      {/* Registered Students Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <div className="border-b border-border bg-surface-elevated px-6 py-4">
          <h2 className="font-display text-sm font-semibold text-foreground">
            Registered Students ({studentRegs.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-elevated/60 font-mono uppercase text-foreground-muted">
              <tr>
                <th className="px-6 py-3.5">Student Name</th>
                <th className="px-6 py-3.5">Email</th>
                <th className="px-6 py-3.5">Department</th>
                <th className="px-6 py-3.5">Year</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Registered At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {studentRegs.length > 0 ? (
                studentRegs.map((reg) => (
                  <tr key={reg.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="px-6 py-4 font-semibold text-foreground">
                      {reg.student?.full_name ?? "Student"}
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted">
                      {reg.student?.email ?? "-"}
                    </td>
                    <td className="px-6 py-4 text-foreground-muted">
                      {reg.student?.department ?? "-"}
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted">
                      {reg.student?.academic_year ? `Year ${reg.student.academic_year}` : "-"}
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full border border-google-green/30 bg-google-green/10 px-2.5 py-0.5 font-mono text-[0.65rem] uppercase text-google-green">
                        {reg.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted">
                      {new Date(reg.registered_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-foreground-muted">
                    No students have registered for this event yet.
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
