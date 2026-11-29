"use server";

import { revalidatePath } from "next/cache";
import {
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  type AnnouncementInsert,
  type AnnouncementUpdate,
} from "@/lib/services/announcements";

export async function createAnnouncementAction(
  input: Omit<AnnouncementInsert, "created_by">
) {
  const result = await createAnnouncement(input);
  revalidatePath("/admin/announcements");
  revalidatePath("/");
  return result;
}

export async function updateAnnouncementAction(
  id: string,
  updates: AnnouncementUpdate
) {
  const result = await updateAnnouncement(id, updates);
  revalidatePath("/admin/announcements");
  revalidatePath("/");
  return result;
}

export async function deleteAnnouncementAction(id: string) {
  const result = await deleteAnnouncement(id);
  revalidatePath("/admin/announcements");
  revalidatePath("/");
  return result;
}
