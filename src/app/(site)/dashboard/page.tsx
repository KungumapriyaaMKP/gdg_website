import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, CheckCircle2, Clock, User, Video } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth/session";
import { getStudentRegistrations } from "@/lib/services/sessions";
import { createClient } from "@/lib/supabase/server";
import {
  computeSessionLifecycle,
  formatSessionTimeIST,
} from "@/lib/utils/session-helpers";
import type { Database } from "@/types/database";

export const metadata: Metadata = {
  title: "Student Dashboard",
};

export const dynamic = "force-dynamic";

type EventRow = Database["public"]["Tables"]["events"]["Row"];

interface EventRegistrationJoined {
  id: string;
  status: string;
  registered_at: string;
  event: EventRow | null;
}

export default async function StudentDashboardPage() {
  const user = await getCurrentUser();
  const profile = await getCurrentProfile();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  if (profile?.role === "super_admin" || profile?.role === "admin" || profile?.role === "editor") {
    redirect("/admin/dashboard");
  }

  const sessionRegistrations = await getStudentRegistrations();

  let eventRegistrations: EventRegistrationJoined[] = [];
  try {
    const supabase = await createClient();
    const client = supabase as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          eq: (col: string, val: string) => {
            order: (col: string, opts: { ascending: boolean }) => Promise<{
              data: EventRegistrationJoined[] | null;
            }>;
          };
        };
      };
    };
    const { data } = await client
      .from("event_registrations")
      .select("id, status, registered_at, event:events(*)")
      .eq("student_id", user.id)
      .order("registered_at", { ascending: false });
    eventRegistrations = (data ?? []).filter((r) => r.status !== "cancelled" && r.event);
  } catch {
    eventRegistrations = [];
  }

  const upcomingSessions = sessionRegistrations.filter((reg) => {
    if (!reg.session) return false;
    return (
      computeSessionLifecycle(
        reg.session.session_date,
        reg.session.start_time,
        reg.session.end_time
      ).status !== "completed"
    );
  });

  const pastSessions = sessionRegistrations.filter((reg) => {
    if (!reg.session) return false;
    return (
      computeSessionLifecycle(
        reg.session.session_date,
        reg.session.start_time,
        reg.session.end_time
      ).status === "completed"
    );
  });

  const today = new Date().toISOString().slice(0, 10);
  const upcomingEvents = eventRegistrations.filter(
    (r) => (r.event?.event_date ?? "") >= today
  );
  const pastEvents = eventRegistrations.filter(
    (r) => (r.event?.event_date ?? "") < today
  );

  return (
    <div className="py-10 md:py-16">
      <Container className="flex flex-col gap-10">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-google-blue/30 bg-google-blue/10 px-3 py-1 font-mono text-xs font-medium text-google-blue mb-3">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-google-blue" />
              <span>Student Learning Portal</span>
            </div>
            <SectionHeading
              as="h1"
              size="md"
              title={`Welcome back, ${profile?.full_name ?? user?.email?.split("@")[0] ?? "Developer"}`}
              description="Track your upcoming events, live session RSVPs, past participation, and verified Google Meet links."
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button href="/events" variant="outline">
              Browse Events
            </Button>
            <Button href="/sessions" variant="outline">
              Live Sessions
            </Button>
            <Button href="/dashboard/my-sessions">
              My Sessions ({sessionRegistrations.length})
            </Button>
            <LogoutButton variant="button" />
          </div>
        </div>

        {/* Profile Card & Upcoming Sessions */}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft md:col-span-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex size-12 items-center justify-center rounded-full bg-surface-elevated text-google-blue">
                  <User className="size-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-foreground text-sm">
                    {profile?.full_name ?? "Student Member"}
                  </h3>
                  <p className="truncate text-xs text-foreground-muted">
                    {profile?.email ?? user?.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-border pt-4 text-xs text-foreground-muted">
                <div>
                  <span className="font-medium text-foreground">Department: </span>
                  {profile?.department ?? "Engineering"}
                </div>
                <div>
                  <span className="font-medium text-foreground">Academic Year: </span>
                  {profile?.academic_year ? `Year ${profile.academic_year}` : "Undergraduate"}
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-border pt-3">
              <Link
                href="/dashboard/profile"
                className="font-mono text-xs text-google-blue hover:underline"
              >
                View Full Profile &rarr;
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-4 shadow-soft sm:p-6 md:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display font-semibold text-foreground text-base mb-1">
                  Upcoming Live Sessions ({upcomingSessions.length})
                </h3>
                <p className="text-xs text-foreground-muted">
                  Google Meet links unlock automatically 10 minutes prior to session start.
                </p>
              </div>
              <Link
                href="/dashboard/my-sessions"
                className="shrink-0 font-mono text-xs text-google-blue hover:underline"
              >
                View all &rarr;
              </Link>
            </div>

            {upcomingSessions.length > 0 ? (
              <div className="mt-4 flex flex-col gap-3">
                {upcomingSessions.slice(0, 3).map((reg) => {
                  const s = reg.session!;
                  const lifecycle = computeSessionLifecycle(
                    s.session_date,
                    s.start_time,
                    s.end_time
                  );
                  return (
                    <div
                      key={reg.id}
                      className="flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-surface-elevated p-3.5 sm:flex-row sm:items-center sm:p-4"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/sessions/${s.slug}`}
                          className="font-semibold text-sm text-foreground hover:text-google-blue transition-colors"
                        >
                          {s.title}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground-muted">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3.5 text-google-blue" />
                            {s.session_date}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5 text-google-green" />
                            {formatSessionTimeIST(s.start_time)} - {formatSessionTimeIST(s.end_time)} (IST)
                          </span>
                        </div>
                      </div>

                      {lifecycle.canJoinMeet ? (
                        <Button
                          href={`/sessions/${s.slug}`}
                          size="sm"
                          rightIcon={<Video className="size-4" />}
                        >
                          Join Google Meet
                        </Button>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-google-green/30 bg-google-green/10 px-2.5 py-1 font-mono text-xs text-google-green">
                          <CheckCircle2 className="size-3.5" />
                          Registered
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center text-xs text-foreground-muted">
                You have no upcoming registered live sessions.
                <div className="mt-2">
                  <Link href="/sessions" className="font-semibold text-google-blue hover:underline">
                    Explore Live Sessions &rarr;
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Events + Past Events & Sessions */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-semibold text-foreground">
                Registered Upcoming Events ({upcomingEvents.length})
              </h3>
              <Link
                href="/dashboard/my-events"
                className="font-mono text-xs text-google-blue hover:underline"
              >
                My Events &rarr;
              </Link>
            </div>

            {upcomingEvents.length > 0 ? (
              <div className="flex flex-col gap-3">
                {upcomingEvents.slice(0, 3).map((reg) => {
                  const e = reg.event!;
                  return (
                    <div
                      key={reg.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated p-3.5"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/events/${e.slug}`}
                          className="block truncate font-semibold text-sm text-foreground hover:text-google-blue"
                        >
                          {e.title}
                        </Link>
                        <p className="text-xs text-foreground-muted">
                          {e.event_date} · {e.venue}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-google-green/30 bg-google-green/10 px-2.5 py-0.5 font-mono text-[0.65rem] text-google-green">
                        Registered
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-foreground-muted">
                No upcoming event registrations yet.{" "}
                <Link href="/events" className="font-semibold text-google-blue hover:underline">
                  Browse Events &rarr;
                </Link>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
            <h3 className="font-display text-base font-semibold text-foreground mb-4">
              Past Events & Completed Sessions ({pastEvents.length + pastSessions.length})
            </h3>

            {pastEvents.length + pastSessions.length > 0 ? (
              <div className="flex flex-col gap-3">
                {pastSessions.slice(0, 3).map((reg) => (
                  <div
                    key={reg.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated/60 p-3.5"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/sessions/${reg.session!.slug}`}
                        className="block truncate font-semibold text-sm text-foreground hover:text-google-blue"
                      >
                        {reg.session!.title}
                      </Link>
                      <p className="text-xs text-foreground-muted">
                        Live Session · {reg.session!.session_date}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-border px-2.5 py-0.5 font-mono text-[0.65rem] text-foreground-muted">
                      Session Completed
                    </span>
                  </div>
                ))}

                {pastEvents.slice(0, 3).map((reg) => (
                  <div
                    key={reg.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-elevated/60 p-3.5"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/events/${reg.event!.slug}`}
                        className="block truncate font-semibold text-sm text-foreground hover:text-google-blue"
                      >
                        {reg.event!.title}
                      </Link>
                      <p className="text-xs text-foreground-muted">
                        Event · {reg.event!.event_date}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-border px-2.5 py-0.5 font-mono text-[0.65rem] text-foreground-muted">
                      Completed
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-foreground-muted">
                No past event or session history recorded yet.
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
