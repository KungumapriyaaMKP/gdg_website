import type { Metadata } from "next";
import { getAllSiteSettings } from "@/lib/services/site-settings";
import { SiteSettingsManager } from "@/components/admin/SiteSettingsManager";

export const metadata: Metadata = {
  title: "Website Settings | Admin",
};

export default async function AdminSettingsPage() {
  const settings = await getAllSiteSettings().catch(() => []);

  return <SiteSettingsManager initialSettings={settings} />;
}
