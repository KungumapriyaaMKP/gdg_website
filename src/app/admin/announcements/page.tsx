import type { Metadata } from "next";
import { getAdminAnnouncements } from "@/lib/services/announcements";
import { AnnouncementManager } from "@/components/admin/AnnouncementManager";

export const metadata: Metadata = {
  title: "Announcements Management | Admin",
};

export default async function AdminAnnouncementsPage() {
  const announcements = await getAdminAnnouncements().catch(() => []);

  return <AnnouncementManager initialAnnouncements={announcements} />;
}
