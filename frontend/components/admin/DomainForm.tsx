"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import {
  resolveDomainCategory,
  resolveDomainTags,
  type DomainCategory,
  type DomainRow,
  type DomainInsert,
  type DomainUpdate,
} from "@/lib/utils/domain-helpers";
import {
  createDomainAction,
  updateDomainAction,
  deleteDomainAction,
} from "@/lib/actions/admin-content-actions";

interface DomainFormProps {
  initialData?: DomainRow | null;
}

export function DomainForm({ initialData }: DomainFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const [name, setName] = useState(initialData?.name ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [category, setCategory] = useState<DomainCategory>(
    initialData ? resolveDomainCategory(initialData) : "technical"
  );
  const [shortDescription, setShortDescription] = useState(initialData?.short_description ?? "");
  const [fullDescription, setFullDescription] = useState(initialData?.full_description ?? "");
  const [tagsInput, setTagsInput] = useState(
    initialData ? resolveDomainTags(initialData).join(", ") : ""
  );
  const [iconName, setIconName] = useState(initialData?.icon_name ?? "code");
  const [colorAccent, setColorAccent] = useState(initialData?.color_accent ?? "blue");
  const [coverImage, setCoverImage] = useState(initialData?.cover_image ?? "");
  const [displayOrder, setDisplayOrder] = useState(initialData?.display_order ?? 1);
  const [status, setStatus] = useState<"draft" | "published" | "archived">(
    initialData?.status ?? "published"
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (val: string) => {
    setName(val);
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

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      if (isEditing && initialData) {
        const payload: DomainUpdate = {
          name: name.trim(),
          slug: slug.trim(),
          category,
          short_description: shortDescription.trim(),
          full_description: fullDescription.trim() || null,
          icon_name: iconName.trim() || null,
          color_accent: colorAccent.trim(),
          cover_image: coverImage.trim() || null,
          tags: parsedTags,
          display_order: Number(displayOrder),
          status,
        };
        await updateDomainAction(initialData.id, payload);
      } else {
        const payload: Omit<DomainInsert, "created_by"> = {
          name: name.trim(),
          slug: slug.trim(),
          category,
          short_description: shortDescription.trim(),
          full_description: fullDescription.trim() || null,
          icon_name: iconName.trim() || null,
          color_accent: colorAccent.trim(),
          cover_image: coverImage.trim() || null,
          tags: parsedTags,
          display_order: Number(displayOrder),
          status,
        };
        await createDomainAction(payload);
      }
      router.push("/admin/domains");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save domain.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData) return;
    if (!confirm(`Are you sure you want to delete "${initialData.name}"? This action cannot be undone.`)) {
      return;
    }

    setLoading(true);
    try {
      await deleteDomainAction(initialData.id);
      router.push("/admin/domains");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete domain.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/domains"
          className="inline-flex items-center gap-1.5 text-xs text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Domains</span>
        </Link>
        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-google-red/30 px-3 py-1.5 text-xs font-mono text-google-red hover:bg-google-red/10 transition-colors"
          >
            <Trash2 className="size-3.5" />
            <span>Delete Track</span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-google-red/30 bg-google-red/10 p-3.5 text-xs text-google-red">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Domain Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. AI & Machine Learning"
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
              placeholder="e.g. ai-machine-learning"
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Domain Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DomainCategory)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="technical">Technical Domain</option>
              <option value="non_technical">Non-Technical Domain</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Short Description *</label>
          <input
            type="text"
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Brief 1-2 sentence overview shown on domain cards"
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">
            Technology / Topic Tags (comma-separated)
          </label>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="e.g. Artificial Intelligence, Machine Learning, Deep Learning, NLP, Generative AI"
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs text-foreground-muted">Full Description</label>
          <textarea
            rows={3}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            placeholder="Detailed learning path, curriculum, and domain roadmap"
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Icon Key</label>
            <select
              value={iconName}
              onChange={(e) => setIconName(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="brain">Brain / AI</option>
              <option value="code">Code / Web & App</option>
              <option value="cloud">Cloud & DevOps</option>
              <option value="terminal">Terminal / Competitive Programming</option>
              <option value="shield">Shield / Cybersecurity</option>
              <option value="camera">Camera / Photography & Design</option>
              <option value="megaphone">Megaphone / Outreach & Marketing</option>
              <option value="calendar">Calendar / Event Management & Content</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Google Color Accent</label>
            <select
              value={colorAccent}
              onChange={(e) => setColorAccent(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            >
              <option value="blue">Google Blue (#4285F4)</option>
              <option value="red">Google Red (#EA4335)</option>
              <option value="yellow">Google Yellow (#FBBC04)</option>
              <option value="green">Google Green (#34A853)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Display Order</label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-foreground-muted">Cover Image URL (Optional)</label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://..."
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
              <option value="published">Published (Visible on /domains)</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <Link
          href="/admin/domains"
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
          <span>{isEditing ? "Save Changes" : "Create Domain Track"}</span>
        </button>
      </div>
    </form>
  );
}
