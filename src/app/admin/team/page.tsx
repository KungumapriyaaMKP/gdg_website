import type { Metadata } from "next";
import Link from "next/link";
import { Plus, User } from "lucide-react";
import { SafeImage } from "@/components/shared/SafeImage";
import { getAdminTeamMembers } from "@/lib/services/team";

export const metadata: Metadata = {
  title: "Team Management",
};

export default async function AdminTeamPage() {
  const members = await getAdminTeamMembers().catch(() => []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Chapter Core Team
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Student leadership, organizers, mentors, and faculty advisors displayed on /team.
          </p>
        </div>

        <Link
          href="/admin/team/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-google-blue/90 shadow-soft transition-colors"
        >
          <Plus className="size-4" />
          <span>Add Member</span>
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-elevated font-mono uppercase text-foreground-muted">
              <tr>
                <th className="px-6 py-3.5">Member</th>
                <th className="px-6 py-3.5">Designation / Role</th>
                <th className="px-6 py-3.5">Tier</th>
                <th className="px-6 py-3.5">Display Order</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {members.length > 0 ? (
                members.map((m) => (
                  <tr key={m.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="relative size-8 overflow-hidden rounded-full border border-border">
                        {m.avatar_url ? (
                          <SafeImage src={m.avatar_url} alt={m.name} fill className="object-cover" />
                        ) : (
                          <div className="flex size-full items-center justify-center bg-surface-elevated">
                            <User className="size-4 text-foreground-muted" />
                          </div>
                        )}
                      </div>
                      <span className="font-semibold text-foreground">{m.name}</span>
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted">
                      {m.role}
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted uppercase">
                      {m.team_tier}
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted">
                      #{m.display_order}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] uppercase ${
                          m.status === "published"
                            ? "bg-google-green/10 text-google-green border border-google-green/30"
                            : "bg-surface-elevated text-foreground-muted border border-border"
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/team/${m.id}/edit`}
                        className="font-mono text-xs text-google-blue hover:underline"
                      >
                        Edit &rarr;
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-foreground-muted">
                    No team profiles published yet. Click &quot;Add Member&quot; to publish leadership profiles.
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
