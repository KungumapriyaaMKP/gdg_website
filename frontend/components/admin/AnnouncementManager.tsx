"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Plus,
  X,
} from "lucide-react";
import type { AnnouncementRow } from "@/lib/services/announcements";
import {
  createAnnouncementAction,
  updateAnnouncementAction,
  deleteAnnouncementAction,
} from "@/lib/actions/admin-announcements-actions";

interface AnnouncementManagerProps {
  initialAnnouncements: AnnouncementRow[];
}

export function AnnouncementManager({ initialAnnouncements }: AnnouncementManagerProps) {
  const router = useRouter();
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>(initialAnnouncements);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AnnouncementRow | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<"info" | "alert" | "event" | "success">("info");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  const [startsAt, setStartsAt] = useState(new Date().toISOString().slice(0, 16));
  const [expiresAt, setExpiresAt] = useState("");
  const [isDismissible, setIsDismissible] = useState(true);
  const [status, setStatus] = useState<"published" | "draft" | "archived">("published");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setTitle("");
    setMessage("");
    setType("info");
    setLinkUrl("");
    setLinkLabel("");
    setStartsAt(new Date().toISOString().slice(0, 16));
    setExpiresAt("");
    setIsDismissible(true);
    setStatus("published");
    setEditingItem(null);
    setError(null);
  };

  const openCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEdit = (item: AnnouncementRow) => {
    setEditingItem(item);
    setTitle(item.title);
    setMessage(item.message);
    setType(item.type);
    setLinkUrl(item.link_url ?? "");
    setLinkLabel(item.link_label ?? "");
    setStartsAt(item.starts_at ? new Date(item.starts_at).toISOString().slice(0, 16) : "");
    setExpiresAt(item.expires_at ? new Date(item.expires_at).toISOString().slice(0, 16) : "");
    setIsDismissible(item.is_dismissible);
    setStatus(item.status as "published" | "draft" | "archived");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (editingItem) {
        await updateAnnouncementAction(editingItem.id, {
          title: title.trim(),
          message: message.trim(),
          type,
          link_url: linkUrl.trim() || null,
          link_label: linkLabel.trim() || null,
          starts_at: new Date(startsAt).toISOString(),
          expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
          is_dismissible: isDismissible,
          status,
        });
      } else {
        await createAnnouncementAction({
          title: title.trim(),
          message: message.trim(),
          type,
          link_url: linkUrl.trim() || null,
          link_label: linkLabel.trim() || null,
          starts_at: new Date(startsAt).toISOString(),
          expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
          is_dismissible: isDismissible,
          status,
        });
      }

      setIsModalOpen(false);
      resetForm();
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save announcement.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete announcement "${title}"?`)) return;
    try {
      await deleteAnnouncementAction(id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete announcement.");
    }
  };

  const handleToggleStatus = async (item: AnnouncementRow) => {
    const nextStatus = item.status === "published" ? "draft" : "published";
    try {
      await updateAnnouncementAction(item.id, { status: nextStatus });
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, status: nextStatus } : a))
      );
      router.refresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Announcements & Alerts
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Publish site-wide alert banners, hackathon reminders, and registration notices.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-google-blue/90 shadow-soft transition-colors"
        >
          <Plus className="size-4" />
          <span>New Announcement</span>
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-display text-base font-bold text-foreground">
                {editingItem ? "Edit Announcement" : "Create New Announcement"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-foreground-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-google-red/30 bg-google-red/10 p-3 text-xs text-google-red">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="font-mono text-xs text-foreground-muted">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Solution Challenge Registration Extended"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-xs text-foreground-muted">Message *</label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Full text displayed in announcement banners and notification lists..."
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-mono text-xs text-foreground-muted">Type</label>
                  <select
                    value={type}
                    onChange={(e) =>
                      setType(e.target.value as "info" | "alert" | "event" | "success")
                    }
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
                  >
                    <option value="info">Info (Blue)</option>
                    <option value="alert">Alert (Red / Urgent)</option>
                    <option value="event">Event (Yellow)</option>
                    <option value="success">Success (Green)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-xs text-foreground-muted">Publication Status</label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as "published" | "draft" | "archived")
                    }
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-mono text-xs text-foreground-muted">Call to Action Link</label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://... or /events/..."
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-xs text-foreground-muted">Link Label</label>
                  <input
                    type="text"
                    value={linkLabel}
                    onChange={(e) => setLinkLabel(e.target.value)}
                    placeholder="e.g. Register Now"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-mono text-xs text-foreground-muted">Starts At *</label>
                  <input
                    type="datetime-local"
                    required
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-xs text-foreground-muted">Expires At (Optional)</label>
                  <input
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="is_dismissible"
                  checked={isDismissible}
                  onChange={(e) => setIsDismissible(e.target.checked)}
                  className="size-4 rounded border-border text-google-blue focus:ring-google-blue"
                />
                <label htmlFor="is_dismissible" className="font-mono text-xs text-foreground cursor-pointer">
                  Allow students to dismiss this banner
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-mono text-foreground-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-google-blue px-5 py-2 text-xs font-mono font-semibold text-white hover:bg-google-blue/90 disabled:opacity-50"
                >
                  {loading && <Loader2 className="size-3.5 animate-spin" />}
                  <span>{editingItem ? "Save Changes" : "Create Announcement"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Announcements Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-elevated font-mono uppercase text-foreground-muted">
              <tr>
                <th className="px-6 py-3.5">Title & Message</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Active Window</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {announcements.length > 0 ? (
                announcements.map((a) => (
                  <tr key={a.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="px-6 py-4 max-w-sm">
                      <p className="font-semibold text-foreground">{a.title}</p>
                      <p className="text-foreground-muted line-clamp-1 mt-0.5">{a.message}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[0.65rem] uppercase ${
                          a.type === "alert"
                            ? "bg-google-red/10 text-google-red"
                            : a.type === "event"
                            ? "bg-google-yellow/10 text-google-yellow"
                            : a.type === "success"
                            ? "bg-google-green/10 text-google-green"
                            : "bg-google-blue/10 text-google-blue"
                        }`}
                      >
                        {a.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted whitespace-nowrap">
                      {new Date(a.starts_at).toLocaleDateString()}
                      {a.expires_at ? ` - ${new Date(a.expires_at).toLocaleDateString()}` : " (Indefinite)"}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleStatus(a)}
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] uppercase cursor-pointer hover:opacity-80 ${
                          a.status === "published"
                            ? "bg-google-green/10 text-google-green border border-google-green/30"
                            : "bg-surface-elevated text-foreground-muted border border-border"
                        }`}
                      >
                        {a.status}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button
                        onClick={() => openEdit(a)}
                        className="font-mono text-xs text-google-blue hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(a.id, a.title)}
                        className="font-mono text-xs text-google-red hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-foreground-muted">
                    No announcements created. Click &quot;New Announcement&quot; to post a broadcast.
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
