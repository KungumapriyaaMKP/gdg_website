import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SessionForm } from "@/components/admin/SessionForm";
import { getAdminDomains } from "@/lib/services/domains";
import type { SessionRow } from "@/lib/services/sessions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit Session | Admin",
};

interface EditSessionPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditSessionPage({ params }: EditSessionPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [sessionRes, domains] = await Promise.all([
    supabase
      .from("sessions")
      .select("*, credentials:session_credentials(meeting_url)")
      .eq("id", id)
      .single(),
    getAdminDomains().catch(() => []),
  ]);

  if (!sessionRes.data) {
    notFound();
  }

  const meetingUrl =
    (sessionRes.data.credentials as { meeting_url?: string } | null)?.meeting_url ?? null;

  const initialData: SessionRow & { meeting_url?: string | null } = {
    ...(sessionRes.data as SessionRow),
    meeting_url: meetingUrl,
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Edit Session: {sessionRes.data.title}
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Modify session schedule, speaker details, protected Google Meet link, or publication status.
        </p>
      </div>

      <SessionForm initialData={initialData} domains={domains} />
    </div>
  );
}
