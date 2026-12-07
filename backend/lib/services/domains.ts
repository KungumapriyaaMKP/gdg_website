import { unstable_cache } from "next/cache";
import { assertRole, getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, createPublicClient } from "@/lib/supabase/server";
import {
  OFFICIAL_GDG_DOMAINS,
  resolveDomainCategory,
  resolveDomainTags,
  type DomainCategory,
  type DomainInsert,
  type DomainRow,
  type DomainUpdate,
} from "@/lib/utils/domain-helpers";

export {
  OFFICIAL_GDG_DOMAINS,
  resolveDomainCategory,
  resolveDomainTags,
  type DomainCategory,
  type DomainInsert,
  type DomainRow,
  type DomainUpdate,
};

export const getPublicDomains = unstable_cache(
  async (): Promise<DomainRow[]> => {
    if (!isSupabaseConfigured()) {
      return OFFICIAL_GDG_DOMAINS.map((d, idx) => ({
        ...d,
        id: `official-domain-${idx + 1}`,
        created_by: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));
    }

    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("domains")
        .select("*")
        .eq("status", "published")
        .order("display_order", { ascending: true });

      if (error) {
        console.error("Error fetching public domains:", error);
      }

      if (data && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.error("Error fetching public domains:", err);
    }

    // If the database table has no published rows yet, display the 8 official chapter domains
    return OFFICIAL_GDG_DOMAINS.map((d, idx) => ({
      ...d,
      id: `official-domain-${idx + 1}`,
      created_by: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));
  },
  ["public-domains"],
  { revalidate: 60, tags: ["domains"] }
);

export async function getPublicDomainBySlug(slug: string) {
  if (!isSupabaseConfigured()) return null;
  return unstable_cache(
    async () => {
      try {
        const supabase = createPublicClient();
        const { data, error } = await supabase
          .from("domains")
          .select("*")
          .eq("slug", slug)
          .eq("status", "published")
          .single();

        if (error || !data) return null;
        return data;
      } catch {
        return null;
      }
    },
    [`public-domain-${slug}`],
    { revalidate: 60, tags: ["domains"] }
  )();
}

export async function getAdminDomains() {
  await assertRole("editor");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("domains")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw error;
  return data;
}

export async function createDomain(input: Omit<DomainInsert, "created_by">) {
  await assertRole("editor");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("domains")
    .insert({
      ...input,
      created_by: user?.id,
    })
    .select()
    .single();

  // Fallback if `category` or `tags` columns have not been added via migration yet
  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const { category: _cat, tags: _tags, ...baseInput } = input;
    void _cat;
    void _tags;
    const retry = await supabase
      .from("domains")
      .insert({
        ...baseInput,
        created_by: user?.id,
      })
      .select()
      .single();
    if (retry.error) throw retry.error;
    return retry.data;
  }

  if (error) throw error;
  return data;
}

export async function updateDomain(id: string, updates: DomainUpdate) {
  await assertRole("editor");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("domains")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const { category: _cat, tags: _tags, ...baseUpdates } = updates;
    void _cat;
    void _tags;
    const retry = await supabase
      .from("domains")
      .update(baseUpdates)
      .eq("id", id)
      .select()
      .single();
    if (retry.error) throw retry.error;
    return retry.data;
  }

  if (error) throw error;
  return data;
}

export async function deleteDomain(id: string) {
  await assertRole("admin");
  const supabase = await createClient();

  const { error } = await supabase.from("domains").delete().eq("id", id);
  if (error) throw error;
  return true;
}

/**
 * Upserts the 8 official GDG on Campus SECE domains (5 Technical + 3 Non-Technical)
 * into `public.domains` using `onConflict: "slug"` so no duplicates are ever created.
 */
export async function syncOfficialDomains() {
  await assertRole("editor");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const rowsWithCategory = OFFICIAL_GDG_DOMAINS.map((d) => ({
    ...d,
    created_by: user?.id ?? null,
  }));

  const { error } = await supabase
    .from("domains")
    .upsert(rowsWithCategory, { onConflict: "slug" });

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const baseRows = OFFICIAL_GDG_DOMAINS.map(({ category: _c, tags: _t, ...rest }) => {
      void _c;
      void _t;
      return {
        ...rest,
        created_by: user?.id ?? null,
      };
    });
    const retry = await supabase
      .from("domains")
      .upsert(baseRows, { onConflict: "slug" });
    if (retry.error) throw retry.error;
    return { count: baseRows.length };
  }

  if (error) throw error;
  return { count: rowsWithCategory.length };
}
