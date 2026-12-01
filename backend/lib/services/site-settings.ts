import { unstable_cache } from "next/cache";
import { assertRole, getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, createPublicClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

export async function getPublicSiteSetting<T = unknown>(key: string): Promise<T | null> {
  if (!isSupabaseConfigured()) return null;

  return unstable_cache(
    async () => {
      try {
        const supabase = createPublicClient();
        const { data, error } = await supabase
          .from("site_settings")
          .select("value")
          .eq("key", key)
          .eq("is_public", true)
          .single();

        if (error || !data) return null;
        return data.value as T;
      } catch {
        return null;
      }
    },
    [`public-site-setting-${key}`],
    { revalidate: 60, tags: ["site-settings", `site-setting-${key}`] }
  )();
}

export async function getAllSiteSettings() {
  await assertRole("editor");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .order("key", { ascending: true });

  if (error) throw error;
  return data;
}

export async function updateSiteSetting(
  key: string,
  value: Json,
  description?: string,
  isPublic = true
) {
  await assertRole("admin");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_settings")
    .upsert({
      key,
      value,
      description,
      is_public: isPublic,
      updated_by: user?.id,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
