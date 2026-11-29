import type { Metadata } from "next";
import { SessionsList } from "@/components/sessions/SessionsList";
import { getCurrentUser } from "@/lib/auth/session";
import { getPublishedSessions } from "@/lib/services/sessions";

export const metadata: Metadata = {
  title: "Live Technical Sessions",
  description:
    "Join live coding workshops, webinars, and interactive developer meetups hosted on Google Meet by GDG on Campus SECE.",
};

export const dynamic = "force-dynamic";

export default async function SessionsPage() {
  const [sessions, user] = await Promise.all([
    getPublishedSessions(),
    getCurrentUser(),
  ]);

  return (
    <div className="min-h-dvh">
      <SessionsList sessions={sessions} isAuthenticated={!!user} />
    </div>
  );
}
