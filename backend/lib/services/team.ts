import { unstable_cache } from "next/cache";
import { assertRole, getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, createPublicClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type TeamMemberRow = Database["public"]["Tables"]["team_members"]["Row"];
export type TeamMemberInsert = Database["public"]["Tables"]["team_members"]["Insert"];
export type TeamMemberUpdate = Database["public"]["Tables"]["team_members"]["Update"];

export const getPublicTeamMembers = unstable_cache(
  async () => {
    if (!isSupabaseConfigured()) return [];
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("team_members")
        .select("*, domain:domains(name, slug, color_accent)")
        .eq("status", "published")
        .order("display_order", { ascending: true });

      if (error || !data) {
        if (error) console.error("Error fetching team members:", error);
        return [];
      }
      return data;
    } catch (err) {
      console.error("Error fetching team members:", err);
      return [];
    }
  },
  ["public-team-members"],
  { revalidate: 60, tags: ["team"] }
);

export async function getAdminTeamMembers() {
  await assertRole("editor");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select("*, domain:domains(name, slug)")
    .order("display_order", { ascending: true });

  if (error) throw error;
  return data;
}

export async function createTeamMember(input: Omit<TeamMemberInsert, "created_by">) {
  await assertRole("editor");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("team_members")
    .insert({
      ...input,
      created_by: user?.id,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateTeamMember(id: string, updates: TeamMemberUpdate) {
  await assertRole("editor");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("team_members")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTeamMember(id: string) {
  await assertRole("admin");
  const supabase = await createClient();

  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) throw error;
  return true;
}
