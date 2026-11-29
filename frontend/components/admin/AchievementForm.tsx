"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import type {
  AchievementRow,
  AchievementInsert,
  AchievementUpdate,
} from "@/lib/services/achievements";
import {
  createAchievementAction,
  updateAchievementAction,
  deleteAchievementAction,
} from "@/lib/actions/admin-content-actions";

interface AchievementFormProps {
  initialData?: AchievementRow | null;
}

export function AchievementForm({ initialData }: AchievementFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [recipientName, setRecipientName] = useState(initialData?.recipient_name ?? "");
  const [eventOrHackathon, setEventOrHackathon] = useState(initialData?.event_or_hackathon ?? "");
  const [rankOrAward, setRankOrAward] = useState(initialData?.rank_or_award ?? "");
  const [dateAwarded, setDateAwarded] = useState(
    initialData?.date_awarded ?? new Date().toISOString().split("T")[0]
  );
  const [imageUrl, setImageUrl] = useState(initialData?.image_url ?? "");
  const [badgeColor, setBadgeColor] = useState(initialData?.badge_color ?? "#FBBC04");
  const [isFeatured, setIsFeatured] = useState(initialData?.is_featured ?? false);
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
        const payload: AchievementUpdate = {
          title: title.trim(),
          description: description.trim(),
          recipient_name: recipientName.trim() || null,
          event_or_hackathon: eventOrHackathon.trim() || null,
          rank_or_award: rankOrAward.trim() || null,
          date_awarded: String(dateAwarded || new Date().toISOString().slice(0, 10)),
          image_url: imageUrl.trim() || null,
          badge_color: badgeColor.trim(),
          is_featured: isFeatured,
          display_order: Number(displayOrder),
          status,
        };
        await updateAchievementAction(initialData.id, payload);
      } else {
        const payload: Omit<AchievementInsert, "created_by"> = {
          title: title.trim(),
          description: description.trim(),
          recipient_name: recipientName.trim() || null,
          event_or_hackathon: eventOrHackathon.trim() || null,
          rank_or_award: rankOrAward.trim() || null,
          date_awarded: String(dateAwarded || new Date().toISOString().slice(0, 10)),
          image_url: imageUrl.trim() || null,
          badge_color: badgeColor.trim(),
          is_featured: isFeatured,
          display_order: Number(displayOrder),
          status,
        };
        await createAchievementAction(payload);
      }
      router.push("/admin/achievements");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save achievement.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData) return;
    if (!confirm(`Are you sure you want to delete "${initialData.title}"?`)) {
      return;
    }

    setLoading(true);
    try {
      await deleteAchievementAction(initialData.id);
      router.push("/admin/achievements");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete achievement.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/achievements"
          className="inline-flex items-center gap-1.5 text-xs text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Achievements</span>
        </Link>
        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-google-red/30 px-3 py-1.5 text-xs font-mono text-google-red hover:bg-google-red/10 transition-colors"
          >
            <Trash2 className="size-3.5" />
            <span>Delete Award</span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-google-red/30 bg-google-red/10 p-3.5 text-xs text-google-red">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft space-y-5">
        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Achievement Title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. 1st Place at National Smart India Hackathon"
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Description *</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Details of the recognition, project pitch, and jury highlights..."
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Recipient / Team Name</label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="e.g. Team NeuralCoders / John Doe"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Event / Hackathon Name</label>
            <input
              type="text"
              value={eventOrHackathon}
              onChange={(e) => setEventOrHackathon(e.target.value)}
              placeholder="e.g. Google Solution Challenge 2026"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Rank / Award Tier</label>
            <input
              type="text"
              value={rankOrAward}
              onChange={(e) => setRankOrAward(e.target.value)}
              placeholder="e.g. Winner, Top 10 Finalist"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Date Awarded *</label>
            <input
              type="date"
              required
              value={dateAwarded}
              onChange={(e) => setDateAwarded(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Badge Color (HEX)</label>
            <input
              type="text"
              value={badgeColor}
              onChange={(e) => setBadgeColor(e.target.value)}
              placeholder="#FBBC04"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Certificate / Award Image URL</label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://... (or Supabase achievement-images bucket URL)"
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3 items-center">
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
            <label className="font-mono text-xs text-foreground-muted">Publication Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "draft" | "published" | "archived")}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="draft">Draft (Hidden)</option>
              <option value="published">Published (Visible)</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-5">
            <input
              type="checkbox"
              id="is_featured"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="size-4 rounded border-border text-google-blue focus:ring-google-blue"
            />
            <label htmlFor="is_featured" className="font-mono text-xs text-foreground cursor-pointer">
              Feature on Homepage
            </label>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <Link
          href="/admin/achievements"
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
          <span>{isEditing ? "Save Changes" : "Publish Achievement"}</span>
        </button>
      </div>
    </form>
  );
}
