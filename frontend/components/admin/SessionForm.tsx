"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import type { SessionRow, SessionInsert, SessionUpdate } from "@/lib/services/sessions";
import type { DomainRow } from "@/lib/services/domains";
import {
  createSessionAction,
  updateSessionAction,
  deleteSessionAction,
} from "@/lib/actions/admin-events-actions";

interface SessionFormProps {
  initialData?: (SessionRow & { meeting_url?: string | null }) | null;
  domains?: DomainRow[];
}

export function SessionForm({ initialData, domains = [] }: SessionFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [fullDescription, setFullDescription] = useState(initialData?.full_description ?? "");
  const [speakerName, setSpeakerName] = useState(initialData?.speaker_name ?? "");
  const [speakerRole, setSpeakerRole] = useState(initialData?.speaker_role ?? "");
  const [speakerPhoto, setSpeakerPhoto] = useState(initialData?.speaker_photo ?? "");
  const [speakerBio, setSpeakerBio] = useState(initialData?.speaker_bio ?? "");
  const [domainId, setDomainId] = useState(initialData?.domain_id ?? "");
  const [sessionDate, setSessionDate] = useState(
    initialData?.session_date ?? new Date().toISOString().split("T")[0]
  );
  const [startTime, setStartTime] = useState(initialData?.start_time ?? "18:00:00");
  const [endTime, setEndTime] = useState(initialData?.end_time ?? "19:30:00");
  const [platform, setPlatform] = useState(initialData?.platform ?? "Google Meet");
  const [meetingUrl, setMeetingUrl] = useState(initialData?.meeting_url ?? "");
  const [bannerImage, setBannerImage] = useState(
    initialData?.banner_image ?? "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4"
  );
  const [maxParticipants, setMaxParticipants] = useState<number | string>(
    initialData?.max_participants ?? 250
  );
  const [registrationRequired, setRegistrationRequired] = useState(
    initialData?.registration_required ?? true
  );
  const [status, setStatus] = useState<"draft" | "published" | "archived">(
    initialData?.status ?? "published"
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEditing && !slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formattedStart = startTime.includes(":")
      ? startTime.length === 5
        ? `${startTime}:00`
        : startTime
      : "18:00:00";
    const formattedEnd = endTime.includes(":")
      ? endTime.length === 5
        ? `${endTime}:00`
        : endTime
      : "19:30:00";

    try {
      if (isEditing && initialData) {
        const payload: SessionUpdate & { meeting_url?: string | null } = {
          title: title.trim(),
          slug: slug.trim(),
          description: description.trim(),
          full_description: fullDescription.trim() || null,
          speaker_name: speakerName.trim(),
          speaker_role: speakerRole.trim() || null,
          speaker_photo: speakerPhoto.trim() || null,
          speaker_bio: speakerBio.trim() || null,
          domain_id: domainId || null,
          session_date: String(sessionDate || new Date().toISOString().slice(0, 10)),
          start_time: formattedStart,
          end_time: formattedEnd,
          timezone: "Asia/Kolkata",
          platform: platform.trim(),
          banner_image: bannerImage.trim(),
          registration_required: registrationRequired,
          max_participants: maxParticipants ? Number(maxParticipants) : null,
          status,
          meeting_url: meetingUrl.trim() || null,
        };
        await updateSessionAction(initialData.id, payload);
      } else {
        const payload: Omit<SessionInsert, "created_by"> & { meeting_url?: string | null } = {
          title: title.trim(),
          slug: slug.trim(),
          description: description.trim(),
          full_description: fullDescription.trim() || null,
          speaker_name: speakerName.trim(),
          speaker_role: speakerRole.trim() || null,
          speaker_photo: speakerPhoto.trim() || null,
          speaker_bio: speakerBio.trim() || null,
          domain_id: domainId || null,
          session_date: String(sessionDate || new Date().toISOString().slice(0, 10)),
          start_time: formattedStart,
          end_time: formattedEnd,
          timezone: "Asia/Kolkata",
          platform: platform.trim(),
          banner_image: bannerImage.trim(),
          learning_resources: [],
          registration_required: registrationRequired,
          max_participants: maxParticipants ? Number(maxParticipants) : null,
          status,
          meeting_url: meetingUrl.trim() || null,
        };
        await createSessionAction(payload);
      }
      router.push("/admin/sessions");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save session.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData) return;
    if (!confirm(`Are you sure you want to delete session "${initialData.title}"?`)) {
      return;
    }

    setLoading(true);
    try {
      await deleteSessionAction(initialData.id);
      router.push("/admin/sessions");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete session.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/sessions"
          className="inline-flex items-center gap-1.5 text-xs text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Sessions</span>
        </Link>
        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-google-red/30 px-3 py-1.5 text-xs font-mono text-google-red hover:bg-google-red/10 transition-colors"
          >
            <Trash2 className="size-3.5" />
            <span>Delete Session</span>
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
            <label className="font-mono text-xs text-foreground-muted">Session Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Masterclass: Building Microservices with Go"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">URL Slug *</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. microservices-with-go"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Short Description *</label>
          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="1-2 sentences summarizing the masterclass scope"
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Full Description & Agenda</label>
          <textarea
            rows={4}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            placeholder="Detailed takeaways, prerequisites, lab repositories, and session flow..."
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Speaker Name *</label>
            <input
              type="text"
              required
              value={speakerName}
              onChange={(e) => setSpeakerName(e.target.value)}
              placeholder="e.g. Dr. Rajesh Kumar / Jane Doe"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Speaker Title / Company</label>
            <input
              type="text"
              value={speakerRole}
              onChange={(e) => setSpeakerRole(e.target.value)}
              placeholder="e.g. Staff Engineer @ Google Cloud"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Speaker Photo URL</label>
            <input
              type="url"
              value={speakerPhoto}
              onChange={(e) => setSpeakerPhoto(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Banner Image URL</label>
            <input
              type="url"
              value={bannerImage}
              onChange={(e) => setBannerImage(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Speaker Biography</label>
            <input
              type="text"
              value={speakerBio}
              onChange={(e) => setSpeakerBio(e.target.value)}
              placeholder="Short bio or achievements of the speaker"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Platform</label>
            <input
              type="text"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              placeholder="e.g. Google Meet / YouTube Live"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Session Date (Asia/Kolkata) *</label>
            <input
              type="date"
              required
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Start Time (IST) *</label>
            <input
              type="time"
              required
              value={startTime.slice(0, 5)}
              onChange={(e) => setStartTime(`${e.target.value}:00`)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">End Time (IST) *</label>
            <input
              type="time"
              required
              value={endTime.slice(0, 5)}
              onChange={(e) => setEndTime(`${e.target.value}:00`)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Google Meet URL (Secure)</label>
            <input
              type="url"
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              placeholder="https://meet.google.com/xyz-abcd-efg"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
            <p className="text-[0.65rem] text-foreground-muted">
              Securely stored in session_credentials. Exposed ONLY 10 min before start to registered students.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Technical Domain</label>
            <select
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="">General Technical Session</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Max Seats / Capacity</label>
            <input
              type="number"
              value={maxParticipants}
              onChange={(e) => setMaxParticipants(e.target.value)}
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
              <option value="published">Published (Live)</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-5">
            <input
              type="checkbox"
              id="registration_required"
              checked={registrationRequired}
              onChange={(e) => setRegistrationRequired(e.target.checked)}
              className="size-4 rounded border-border text-google-blue focus:ring-google-blue"
            />
            <label htmlFor="registration_required" className="font-mono text-xs text-foreground cursor-pointer">
              Require RSVP
            </label>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <Link
          href="/admin/sessions"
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
          <span>{isEditing ? "Save Session Changes" : "Publish Session"}</span>
        </button>
      </div>
    </form>
  );
}
