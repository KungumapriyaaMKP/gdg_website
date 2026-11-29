"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import type { EventRow, EventInsert, EventUpdate } from "@/lib/services/events";
import type { DomainRow } from "@/lib/services/domains";
import type { EventRegStatus } from "@/types/database";
import {
  createEventAction,
  updateEventAction,
  deleteEventAction,
} from "@/lib/actions/admin-events-actions";

interface EventFormProps {
  initialData?: EventRow | null;
  domains?: DomainRow[];
}

export function EventForm({ initialData, domains = [] }: EventFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [fullDescription, setFullDescription] = useState(initialData?.full_description ?? "");
  const [category, setCategory] = useState(initialData?.category ?? "workshop");
  const [domainId, setDomainId] = useState(initialData?.domain_id ?? "");
  const [eventDate, setEventDate] = useState(
    initialData?.event_date ?? new Date().toISOString().split("T")[0]
  );
  const [startTime, setStartTime] = useState(initialData?.start_time ?? "10:00:00");
  const [endTime, setEndTime] = useState(initialData?.end_time ?? "12:00:00");
  const [venue, setVenue] = useState(initialData?.venue ?? "Auditorium / CSE Lab");
  const [coverImage, setCoverImage] = useState(
    initialData?.cover_image ?? "https://images.unsplash.com/photo-1540575467063-178a50c2df87"
  );
  const [registrationUrl, setRegistrationUrl] = useState(initialData?.registration_url ?? "");
  const [registrationStatus, setRegistrationStatus] = useState<EventRegStatus>(
    initialData?.registration_status ?? "open"
  );
  const [isFeatured, setIsFeatured] = useState(initialData?.is_featured ?? false);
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
      : "10:00:00";
    const formattedEnd = endTime.includes(":")
      ? endTime.length === 5
        ? `${endTime}:00`
        : endTime
      : "12:00:00";

    try {
      if (isEditing && initialData) {
        const payload: EventUpdate = {
          title: title.trim(),
          slug: slug.trim(),
          description: description.trim(),
          full_description: fullDescription.trim() || null,
          category,
          domain_id: domainId || null,
          event_date: String(eventDate || new Date().toISOString().slice(0, 10)),
          start_time: formattedStart,
          end_time: formattedEnd,
          venue: venue.trim(),
          cover_image: coverImage.trim() || "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
          registration_url: registrationUrl.trim() || null,
          registration_status: registrationStatus,
          is_featured: isFeatured,
          status,
        };
        await updateEventAction(initialData.id, payload);
      } else {
        const payload: Omit<EventInsert, "created_by"> = {
          title: title.trim(),
          slug: slug.trim(),
          description: description.trim(),
          full_description: fullDescription.trim() || null,
          category,
          domain_id: domainId || null,
          event_date: String(eventDate || new Date().toISOString().slice(0, 10)),
          start_time: formattedStart,
          end_time: formattedEnd,
          venue: venue.trim(),
          cover_image: coverImage.trim() || "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
          registration_url: registrationUrl.trim() || null,
          registration_status: registrationStatus,
          is_featured: isFeatured,
          speakers: [],
          tags: [],
          status,
        };
        await createEventAction(payload);
      }
      router.push("/admin/events");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save event.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData) return;
    if (!confirm(`Are you sure you want to delete event "${initialData.title}"?`)) {
      return;
    }

    setLoading(true);
    try {
      await deleteEventAction(initialData.id);
      router.push("/admin/events");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete event.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-1.5 text-xs text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Events</span>
        </Link>
        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-google-red/30 px-3 py-1.5 text-xs font-mono text-google-red hover:bg-google-red/10 transition-colors"
          >
            <Trash2 className="size-3.5" />
            <span>Delete Event</span>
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
            <label className="font-mono text-xs text-foreground-muted">Event Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Solution Challenge 2026 Kickoff"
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
              placeholder="e.g. solution-challenge-2026"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Short Description *</label>
          <textarea
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief overview displayed on event cards"
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Full Description</label>
          <textarea
            rows={4}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            placeholder="Detailed agenda, prerequisites, speaker highlights, and participation instructions..."
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="workshop">Hands-on Workshop</option>
              <option value="hackathon">Hackathon</option>
              <option value="study_jam">Google Study Jam</option>
              <option value="speaker_session">Tech Talk / Webinar</option>
              <option value="contest">Coding Contest</option>
              <option value="general">General Meetup</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Technical Domain</label>
            <select
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="">General Community Event</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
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
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Event Date *</label>
            <input
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Start Time *</label>
            <input
              type="time"
              required
              value={startTime.slice(0, 5)}
              onChange={(e) => setStartTime(`${e.target.value}:00`)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">End Time *</label>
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
            <label className="font-mono text-xs text-foreground-muted">Venue / Location *</label>
            <input
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Mechanical Seminar Hall / Google Meet"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Cover Banner Image URL</label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://... (or Supabase event-banners bucket URL)"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 items-center">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Registration Status</label>
            <select
              value={registrationStatus}
              onChange={(e) => setRegistrationStatus(e.target.value as EventRegStatus)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="open">Registration Open</option>
              <option value="closing_soon">Closing Soon</option>
              <option value="closed">Closed</option>
              <option value="waitlist">Waitlist Only</option>
              <option value="external_only">External Platform Only</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">External Registration Link</label>
            <input
              type="url"
              value={registrationUrl}
              onChange={(e) => setRegistrationUrl(e.target.value)}
              placeholder="https://forms.gle/... or community dev link"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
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
          href="/admin/events"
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
          <span>{isEditing ? "Save Event Changes" : "Publish Event"}</span>
        </button>
      </div>
    </form>
  );
}
