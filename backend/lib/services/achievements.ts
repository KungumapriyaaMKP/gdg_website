import { unstable_cache } from "next/cache";
import { assertRole, getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, createPublicClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type AchievementRow = Database["public"]["Tables"]["achievements"]["Row"];
export type AchievementInsert = Database["public"]["Tables"]["achievements"]["Insert"];
export type AchievementUpdate = Database["public"]["Tables"]["achievements"]["Update"];

export const getPublicAchievements = unstable_cache(
  async () => {
    if (!isSupabaseConfigured()) return [];
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("achievements")
        .select("*")
        .eq("status", "published")
        .order("display_order", { ascending: true })
        .order("date_awarded", { ascending: false });

      if (error) {
        console.error("Error fetching achievements:", error);
        return [];
      }
      return data;
    } catch {
      return [];
    }
  },
  ["public-achievements"],
  { revalidate: 60, tags: ["achievements"] }
);

export async function getAdminAchievements() {
  await assertRole("editor");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function createAchievement(input: Omit<AchievementInsert, "created_by">) {
  await assertRole("editor");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("achievements")
    .insert({
      ...input,
      created_by: user?.id,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateAchievement(id: string, updates: AchievementUpdate) {
  await assertRole("editor");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("achievements")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAchievement(id: string) {
  await assertRole("admin");
  const supabase = await createClient();

  const { error } = await supabase.from("achievements").delete().eq("id", id);
  if (error) throw error;
  return true;
}
