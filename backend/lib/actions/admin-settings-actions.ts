"use server";

import { revalidatePath } from "next/cache";
import { updateSiteSetting } from "@/lib/services/site-settings";
import type { Json } from "@/types/database";

export async function updateSiteSettingAction(
  key: string,
  value: Json,
  description?: string,
  isPublic = true
) {
  const result = await updateSiteSetting(key, value, description, isPublic);
  revalidatePath("/admin/settings");
  revalidatePath("/about");
  revalidatePath("/");
  return result;
}
