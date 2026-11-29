"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import type { TeamMemberRow, TeamMemberInsert, TeamMemberUpdate } from "@/lib/services/team";
import type { DomainRow } from "@/lib/services/domains";
import {
  createTeamMemberAction,
  updateTeamMemberAction,
  deleteTeamMemberAction,
} from "@/lib/actions/admin-content-actions";

interface TeamFormProps {
  initialData?: TeamMemberRow | null;
  domains?: DomainRow[];
}

export function TeamForm({ initialData, domains = [] }: TeamFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const [name, setName] = useState(initialData?.name ?? "");
  const [role, setRole] = useState(initialData?.role ?? "");
  const [teamTier, setTeamTier] = useState(initialData?.team_tier ?? "core");
  const [domainId, setDomainId] = useState(initialData?.domain_id ?? "");
  const [avatarUrl, setAvatarUrl] = useState(initialData?.avatar_url ?? "");
  const [bio, setBio] = useState(initialData?.bio ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(initialData?.linkedin_url ?? "");
  const [githubUrl, setGithubUrl] = useState(initialData?.github_url ?? "");
  const [xUrl, setXUrl] = useState(initialData?.x_url ?? "");
  const [displayOrder, setDisplayOrder] = useState(initialData?.display_order ?? 0);
  const [status, setStatus] = useState<"draft" | "published" | "archived">(
    initialData?.status ?? "published"
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEditing && initialData) {
        const payload: TeamMemberUpdate = {
          name: name.trim(),
          role: role.trim(),
          team_tier: teamTier.trim(),
          domain_id: domainId || null,
          avatar_url: avatarUrl.trim(),
          bio: bio.trim() || null,
          linkedin_url: linkedinUrl.trim() || null,
          github_url: githubUrl.trim() || null,
          x_url: xUrl.trim() || null,
          display_order: Number(displayOrder),
          status,
        };
        await updateTeamMemberAction(initialData.id, payload);
      } else {
        const payload: Omit<TeamMemberInsert, "created_by"> = {
          name: name.trim(),
          role: role.trim(),
          team_tier: teamTier.trim(),
          domain_id: domainId || null,
          avatar_url: avatarUrl.trim(),
          bio: bio.trim() || null,
          linkedin_url: linkedinUrl.trim() || null,
          github_url: githubUrl.trim() || null,
          x_url: xUrl.trim() || null,
          display_order: Number(displayOrder),
          status,
        };
        await createTeamMemberAction(payload);
      }
      router.push("/admin/team");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save team member.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData) return;
    if (!confirm(`Are you sure you want to remove "${initialData.name}" from the team roster?`)) {
      return;
    }

    setLoading(true);
    try {
      await deleteTeamMemberAction(initialData.id);
      router.push("/admin/team");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete team member.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/team"
          className="inline-flex items-center gap-1.5 text-xs text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Team Roster</span>
        </Link>
        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-google-red/30 px-3 py-1.5 text-xs font-mono text-google-red hover:bg-google-red/10 transition-colors"
          >
            <Trash2 className="size-3.5" />
            <span>Remove Member</span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-google-red/30 bg-google-red/10 p-3.5 text-xs text-google-red">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aditi Sharma"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Designation / Role *</label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Chapter Organizer, AI Lead, Webmaster"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Team Tier *</label>
            <select
              value={teamTier}
              onChange={(e) => setTeamTier(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="lead">Lead / Organizer</option>
              <option value="core">Core Team Member</option>
              <option value="mentor">Technical Mentor</option>
              <option value="faculty">Faculty Advisor</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Associated Technical Domain</label>
            <select
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="">General Leadership / None</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Avatar / Photo URL *</label>
          <input
            type="url"
            required
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://... (or Supabase team-profiles bucket URL)"
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Short Biography</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Passionate open-source contributor and full-stack engineer..."
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">LinkedIn Profile URL</label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">GitHub Profile URL</label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">X (Twitter) Profile URL</label>
            <input
              type="url"
              value={xUrl}
              onChange={(e) => setXUrl(e.target.value)}
              placeholder="https://x.com/..."
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Display Order</label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "draft" | "published" | "archived")}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="draft">Draft (Hidden)</option>
              <option value="published">Published (Visible on /team)</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <Link
          href="/admin/team"
          className="rounded-xl border border-border px-4 py-2 text-xs font-mono text-foreground-muted hover:bg-surface-elevated transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-google-blue px-5 py-2 text-xs font-mono font-semibold text-white hover:bg-google-blue/90 shadow-soft transition-colors disabled:opacity-50"
        >
          {loading && <Loader2 className="size-3.5 animate-spin" />}
          <span>{isEditing ? "Save Changes" : "Add Team Member"}</span>
        </button>
      </div>
    </form>
  );
}
