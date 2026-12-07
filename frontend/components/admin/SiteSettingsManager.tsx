"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Globe,
  Loader2,
  Save,
  Share2,
} from "lucide-react";
import { updateSiteSettingAction } from "@/lib/actions/admin-settings-actions";
import type { Database, Json } from "@/types/database";

type SiteSettingRow = Database["public"]["Tables"]["site_settings"]["Row"];

interface SiteSettingsManagerProps {
  initialSettings: SiteSettingRow[];
}

export function SiteSettingsManager({ initialSettings }: SiteSettingsManagerProps) {
  const router = useRouter();

  // Find setting values or supply defaults
  const findValue = <T,>(key: string, defaultVal: T): T => {
    const row = initialSettings.find((s) => s.key === key);
    if (!row || !row.value) return defaultVal;
    return row.value as T;
  };

  // General Settings
  const defaultGeneral = {
    chapter_name: "GDG on Campus - Sri Eshwar College of Engineering",
    institution: "Sri Eshwar College of Engineering",
    tagline: "Connect. Learn. Grow.",
    contact_email: "gdg@sece.ac.in",
    location: "Coimbatore, Tamil Nadu, India",
  };
  const [general, setGeneral] = useState(findValue("general", defaultGeneral));

  // Social Links
  const defaultSocial = {
    github: "https://github.com/gdg-sece",
    linkedin: "https://www.linkedin.com/company/gdg-on-campus-sece/",
    instagram: "https://instagram.com/gdg_sece",
    youtube: "https://youtube.com/@gdg_sece",
    community_platform: "https://gdg.community.dev/gdg-on-campus-sri-eshwar-college-of-engineering-coimbatore-india/",
  };
  const [social, setSocial] = useState(findValue("social_links", defaultSocial));

  // Hero Copy
  const defaultHero = {
    headline: "Build for Everyone with Google Technologies",
    subheadline: "Empowering student developers at SECE through peer learning, real-world projects, hackathons, and Google Cloud study jams.",
    cta_primary_label: "Explore Events",
    cta_primary_url: "/events",
  };
  const [hero, setHero] = useState(findValue("hero_banner", defaultHero));

  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [successKey, setSuccessKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const saveSetting = async (key: string, value: unknown, description: string) => {
    setSavingKey(key);
    setSuccessKey(null);
    setError(null);

    try {
      await updateSiteSettingAction(key, value as Json, description, true);
      setSuccessKey(key);
      setTimeout(() => setSuccessKey(null), 3000);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : `Failed to save ${key}.`);
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Website Settings
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Manage chapter metadata, social channels, and public landing page configurations.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-google-red/30 bg-google-red/10 p-3.5 text-xs text-google-red">
          {error}
        </div>
      )}

      {/* 1. General Chapter Metadata */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Globe className="size-4 text-google-blue" />
            <h3 className="font-display text-sm font-bold text-foreground">
              General Chapter Information
            </h3>
          </div>
          <button
            onClick={() =>
              saveSetting("general", general, "General chapter contact and college information")
            }
            disabled={savingKey === "general"}
            className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-4 py-1.5 text-xs font-mono font-semibold text-white hover:bg-google-blue/90 disabled:opacity-50"
          >
            {savingKey === "general" ? (
              <Loader2 className="size-3 animate-spin" />
            ) : successKey === "general" ? (
              <Check className="size-3 text-white" />
            ) : (
              <Save className="size-3" />
            )}
            <span>{successKey === "general" ? "Saved!" : "Save Information"}</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Chapter Name</label>
            <input
              type="text"
              value={general.chapter_name}
              onChange={(e) => setGeneral({ ...general, chapter_name: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Institution / College</label>
            <input
              type="text"
              value={general.institution}
              onChange={(e) => setGeneral({ ...general, institution: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Tagline</label>
            <input
              type="text"
              value={general.tagline}
              onChange={(e) => setGeneral({ ...general, tagline: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Official Contact Email</label>
            <input
              type="email"
              value={general.contact_email}
              onChange={(e) => setGeneral({ ...general, contact_email: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Location</label>
            <input
              type="text"
              value={general.location}
              onChange={(e) => setGeneral({ ...general, location: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>
      </div>

      {/* 2. Social Channels & Community Platform */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Share2 className="size-4 text-google-green" />
            <h3 className="font-display text-sm font-bold text-foreground">
              Community & Social Media Channels
            </h3>
          </div>
          <button
            onClick={() =>
              saveSetting("social_links", social, "External social profiles and community links")
            }
            disabled={savingKey === "social_links"}
            className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-4 py-1.5 text-xs font-mono font-semibold text-white hover:bg-google-blue/90 disabled:opacity-50"
          >
            {savingKey === "social_links" ? (
              <Loader2 className="size-3 animate-spin" />
            ) : successKey === "social_links" ? (
              <Check className="size-3 text-white" />
            ) : (
              <Save className="size-3" />
            )}
            <span>{successKey === "social_links" ? "Saved!" : "Save Social Links"}</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">LinkedIn Organization URL</label>
            <input
              type="url"
              value={social.linkedin}
              onChange={(e) => setSocial({ ...social, linkedin: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">GitHub Organization URL</label>
            <input
              type="url"
              value={social.github}
              onChange={(e) => setSocial({ ...social, github: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Instagram Profile URL</label>
            <input
              type="url"
              value={social.instagram}
              onChange={(e) => setSocial({ ...social, instagram: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">YouTube Channel URL</label>
            <input
              type="url"
              value={social.youtube}
              onChange={(e) => setSocial({ ...social, youtube: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Google Community Platform Page</label>
            <input
              type="url"
              value={social.community_platform}
              onChange={(e) => setSocial({ ...social, community_platform: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>
      </div>

      {/* 3. Hero Section Copy */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2 rounded-full bg-google-yellow" />
            <h3 className="font-display text-sm font-bold text-foreground">
              Homepage Hero Section
            </h3>
          </div>
          <button
            onClick={() =>
              saveSetting("hero_banner", hero, "Homepage main hero banner messaging and CTAs")
            }
            disabled={savingKey === "hero_banner"}
            className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-4 py-1.5 text-xs font-mono font-semibold text-white hover:bg-google-blue/90 disabled:opacity-50"
          >
            {savingKey === "hero_banner" ? (
              <Loader2 className="size-3 animate-spin" />
            ) : successKey === "hero_banner" ? (
              <Check className="size-3 text-white" />
            ) : (
              <Save className="size-3" />
            )}
            <span>{successKey === "hero_banner" ? "Saved!" : "Save Hero"}</span>
          </button>
        </div>

        <div className="space-y-1">
          <label className="font-mono text-xs text-foreground-muted">Headline</label>
          <input
            type="text"
            value={hero.headline}
            onChange={(e) => setHero({ ...hero, headline: e.target.value })}
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="space-y-1">
          <label className="font-mono text-xs text-foreground-muted">Subheadline</label>
          <textarea
            rows={3}
            value={hero.subheadline}
            onChange={(e) => setHero({ ...hero, subheadline: e.target.value })}
            className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Primary CTA Label</label>
            <input
              type="text"
              value={hero.cta_primary_label}
              onChange={(e) => setHero({ ...hero, cta_primary_label: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>

          <div className="space-y-1">
            <label className="font-mono text-xs text-foreground-muted">Primary CTA Link</label>
            <input
              type="text"
              value={hero.cta_primary_url}
              onChange={(e) => setHero({ ...hero, cta_primary_url: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-google-blue"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
