import type { Metadata } from "next";
import { getAdminDomains } from "@/lib/services/domains";
import { TeamForm } from "@/components/admin/TeamForm";

export const metadata: Metadata = {
  title: "Add Team Member | Admin",
};

export default async function CreateTeamMemberPage() {
  const domains = await getAdminDomains().catch(() => []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Add New Team Member
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Add chapter leadership, domain leads, and faculty advisors to the team roster.
        </p>
      </div>

      <TeamForm domains={domains} />
    </div>
  );
}
