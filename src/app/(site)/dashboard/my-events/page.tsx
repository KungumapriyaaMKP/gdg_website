import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export const metadata: Metadata = {
  title: "My Registered Events",
};

export const dynamic = "force-dynamic";

type EventRow = Database["public"]["Tables"]["events"]["Row"];

interface EventRegistrationJoined {
  id: string;
  status: string;
  registered_at: string;
  event: EventRow | null;
}

export default async function MyEventsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/dashboard/my-events");
  }

  let registrations: EventRegistrationJoined[] = [];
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

    registrations = (data ?? []).filter((r) => r.status !== "cancelled" && r.event);
  } catch {
    registrations = [];
  }

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = registrations.filter((r) => (r.event?.event_date ?? "") >= today);
  const past = registrations.filter((r) => (r.event?.event_date ?? "") < today);

  return (
    <div className="py-10 md:py-16">
      <Container className="flex flex-col gap-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-medium text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>

        <SectionHeading
          as="h1"
          size="md"
          eyebrow="My Events"
          title="Your Registered Events"
          description="Track upcoming workshops, hackathons, and past community events you registered for."
          accent="yellow"
        />

        {registrations.length > 0 ? (
          <div className="flex flex-col gap-10">
            {upcoming.length > 0 ? (
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Upcoming Events ({upcoming.length})
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {upcoming.map((reg) => {
                    const e = reg.event!;
                    return (
                      <div
                        key={reg.id}
                        className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-soft"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs uppercase text-google-blue">
                              {e.category}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-google-green/30 bg-google-green/10 px-2.5 py-0.5 font-mono text-[0.65rem] font-semibold text-google-green">
                              <CheckCircle2 className="size-3" />
                              Registered
                            </span>
                          </div>
                          <Link href={`/events/${e.slug}`}>
                            <h3 className="mt-2 font-display text-lg font-bold text-foreground hover:text-google-blue transition-colors">
                              {e.title}
                            </h3>
                          </Link>
                          <p className="mt-1.5 text-xs text-foreground-muted line-clamp-2">
                            {e.description}
                          </p>
                          <div className="mt-4 flex flex-col gap-1 border-t border-border pt-3 text-xs text-foreground-muted">
                            <span className="inline-flex items-center gap-2">
                              <Calendar className="size-3.5 text-google-blue" />
                              {e.event_date}
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <Clock className="size-3.5 text-google-green" />
                              {e.start_time} – {e.end_time}
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <MapPin className="size-3.5 text-google-red" />
                              {e.venue}
                            </span>
                          </div>
                        </div>
                        <div className="mt-5 border-t border-border pt-3">
                          <Link
                            href={`/events/${e.slug}`}
                            className="text-xs font-semibold text-google-blue hover:underline"
                          >
                            View Event Details &rarr;
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {past.length > 0 ? (
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Past Events ({past.length})
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {past.map((reg) => {
                    const e = reg.event!;
                    return (
                      <div
                        key={reg.id}
                        className="flex flex-col justify-between rounded-2xl border border-border bg-surface/80 p-6 opacity-90 shadow-soft"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs uppercase text-foreground-subtle">
                              {e.category}
                            </span>
                            <span className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[0.65rem] text-foreground-muted">
                              Completed
                            </span>
                          </div>
                          <Link href={`/events/${e.slug}`}>
                            <h3 className="mt-2 font-display text-base font-bold text-foreground hover:text-google-blue">
                              {e.title}
                            </h3>
                          </Link>
                          <p className="mt-1 text-xs text-foreground-muted">
                            {e.event_date} · {e.venue}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-foreground-muted">
            You have not registered for any events yet.
            <div className="mt-4">
              <Button href="/events">Browse Upcoming Events</Button>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
