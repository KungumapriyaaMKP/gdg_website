import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/config/site";
import { getPublishedEvents } from "@/lib/events/service";
import { getPublishedSessions } from "@/lib/services/sessions";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const baseUrl = siteConfig.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/events`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/sessions`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/domains`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/achievements`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/join`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  const [events, sessions] = await Promise.all([
    getPublishedEvents().catch(() => []),
    getPublishedSessions().catch(() => []),
  ]);

  const eventRoutes: MetadataRoute.Sitemap = events.map((event) => ({
    url: `${baseUrl}/events/${event.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const sessionRoutes: MetadataRoute.Sitemap = sessions.map((session) => ({
    url: `${baseUrl}/sessions/${session.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...eventRoutes, ...sessionRoutes];
}
