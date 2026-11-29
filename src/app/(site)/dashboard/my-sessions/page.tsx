import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Clock, Video } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getCurrentUser } from "@/lib/auth/session";
import { getStudentRegistrations } from "@/lib/services/sessions";
import {
  computeSessionLifecycle,
  formatSessionTimeIST,
} from "@/lib/utils/session-helpers";

export const metadata: Metadata = {
  title: "My Registered Sessions",
};

export const dynamic = "force-dynamic";

export default async function MySessionsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/dashboard/my-sessions");
  }

  const registrations = await getStudentRegistrations();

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
          eyebrow="My Registrations"
          title="Your Registered Learning Sessions"
          description="View access credentials, scheduled Google Meet links, and session status."
        />

        {registrations.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {registrations.map((reg) => {
              const s = reg.session;
              if (!s) return null;
              const lifecycle = computeSessionLifecycle(
                s.session_date,
                s.start_time,
                s.end_time
              );
              const liveState = lifecycle.status;

              return (
                <div
                  key={reg.id}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-soft"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs uppercase text-google-blue">
                        {s.platform ?? "Google Meet"}
                      </span>
                      {liveState === "live" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-google-red/40 bg-google-red/10 px-2.5 py-0.5 font-mono text-[0.65rem] font-bold text-google-red animate-pulse">
                          <span className="size-1.5 rounded-full bg-google-red" />
                          LIVE NOW
                        </span>
                      ) : (
                        <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[0.65rem] text-foreground-subtle capitalize">
                          {liveState === "completed" ? "Session Completed" : "Upcoming"}
                        </span>
                      )}
                    </div>

                    <Link href={`/sessions/${s.slug}`}>
                      <h3 className="font-display text-lg font-bold text-foreground hover:text-google-blue transition-colors">
                        {s.title}
                      </h3>
                    </Link>

                    <p className="text-xs text-foreground-muted line-clamp-2">
                      {s.description}
                    </p>

                    <div className="mt-3 flex flex-col gap-1 text-xs text-foreground-muted border-t border-border pt-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="size-3.5 text-google-blue" />
                        <span>{s.session_date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="size-3.5 text-google-green" />
                        <span>
                          {formatSessionTimeIST(s.start_time)} - {formatSessionTimeIST(s.end_time)} (IST)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                    <Link
                      href={`/sessions/${s.slug}`}
                      className="text-xs font-semibold text-google-blue hover:underline"
                    >
                      Session Details &rarr;
                    </Link>

                    {lifecycle.canJoinMeet ? (
                      <Button href={`/sessions/${s.slug}`} size="sm" rightIcon={<Video className="size-4" />}>
                        Join Google Meet
                      </Button>
                    ) : liveState === "completed" ? (
                      <span className="inline-flex items-center gap-1 text-xs text-foreground-muted">
                        <CheckCircle2 className="size-4 text-google-green" />
                        Session Completed
                      </span>
                    ) : (
                      <span className="text-xs text-google-green font-medium">Registered</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-foreground-muted">
            You have not registered for any sessions yet.
            <div className="mt-4">
              <Button href="/sessions">Browse Available Sessions</Button>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
