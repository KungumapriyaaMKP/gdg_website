import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAdminDomains } from "@/lib/services/domains";
import { TeamForm } from "@/components/admin/TeamForm";
import type { TeamMemberRow } from "@/lib/services/team";

export const metadata: Metadata = {
  title: "Edit Team Member | Admin",
};

interface EditTeamPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditTeamMemberPage({ params }: EditTeamPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [memberRes, domains] = await Promise.all([
    supabase.from("team_members").select("*").eq("id", id).single(),
    getAdminDomains().catch(() => []),
  ]);

  if (!memberRes.data) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Edit Member: {memberRes.data.name}
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Update role, tier, bio, and social handles.
        </p>
      </div>

      <TeamForm initialData={memberRes.data as TeamMemberRow} domains={domains} />
    </div>
  );
}
