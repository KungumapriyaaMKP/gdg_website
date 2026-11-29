import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, ExternalLink, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Session Details | Admin",
};

interface AdminSessionDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminSessionDetailPage({ params }: AdminSessionDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: session }, { data: regs }] = await Promise.all([
    supabase
      .from("sessions")
      .select("*, credentials:session_credentials(meeting_url)")
      .eq("id", id)
      .single(),
    supabase
      .from("session_registrations")
      .select("id, status, registered_at, student:profiles(id, full_name, email, department, academic_year, role)")
      .eq("session_id", id)
      .order("registered_at", { ascending: false }),
  ]);

  if (!session) {
    notFound();
  }

  const meetingUrl =
    (session.credentials as { meeting_url?: string } | null)?.meeting_url ?? null;

  const studentRegs = (regs ?? []).filter((r) => {
    const student = r.student as { role?: string } | null;
    return !student?.role || student.role === "student";
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/sessions"
            className="inline-flex items-center gap-1.5 text-xs text-foreground-muted hover:text-foreground mb-2"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Sessions</span>
          </Link>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            {session.title}
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Speaker: {session.speaker_name}
            {session.speaker_role ? ` · ${session.speaker_role}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/admin/sessions/${session.id}/edit`}
            className="rounded-xl border border-border bg-surface px-4 py-2 font-mono text-xs font-semibold text-foreground hover:bg-surface-elevated transition-colors"
          >
            Edit Session
          </Link>
          {meetingUrl ? (
            <a
              href={meetingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-google-blue/90 transition-colors"
            >
              <span>Open Meet</span>
              <ExternalLink className="size-3.5" />
            </a>
          ) : null}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs text-foreground-muted">
            <Calendar className="size-4 text-google-blue" />
            <span>Date</span>
          </div>
          <p className="mt-2 font-mono text-sm font-semibold text-foreground">
            {session.session_date}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs text-foreground-muted">
            <Clock className="size-4 text-google-green" />
            <span>Time (IST)</span>
          </div>
          <p className="mt-2 font-mono text-sm font-semibold text-foreground">
            {session.start_time} – {session.end_time}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs text-foreground-muted">
            <Users className="size-4 text-google-yellow" />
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
                studentRegs.map((reg) => {
                  const student = reg.student as {
                    full_name?: string;
                    email?: string;
                    department?: string;
                    academic_year?: number;
                  } | null;
                  return (
                    <tr key={reg.id} className="hover:bg-surface-elevated/40 transition-colors">
                      <td className="px-6 py-4 font-semibold text-foreground">
                        {student?.full_name ?? "Student"}
                      </td>
                      <td className="px-6 py-4 font-mono text-foreground-muted">
                        {student?.email ?? "-"}
                      </td>
                      <td className="px-6 py-4 text-foreground-muted">
                        {student?.department ?? "-"}
                      </td>
                      <td className="px-6 py-4 font-mono text-foreground-muted">
                        {student?.academic_year ? `Year ${student.academic_year}` : "-"}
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
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-foreground-muted">
                    No students have registered for this session yet.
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
