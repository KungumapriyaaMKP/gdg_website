import { assertRole, getAuthContext, getCurrentUser } from "@/lib/auth/session";
import { isValidSeceStudentEmail, normalizeEmail } from "@/lib/auth/validation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Database, JoinRequestStatus } from "@/types/database";

export type { JoinRequestStatus };
export type JoinRequestRow = Database["public"]["Tables"]["join_requests"]["Row"];
export type JoinRequestInsert = Database["public"]["Tables"]["join_requests"]["Insert"];

/**
 * Authenticated student endpoint to submit a membership join request.
 * Enforces logged-in `@sece.ac.in` identity server-side.
 */
export async function submitJoinRequest(input: JoinRequestInsert) {
  if (!isSupabaseConfigured()) {
    throw new Error("Application backend is currently undergoing maintenance. Please try again shortly.");
  }

  const auth = await getAuthContext();
  if (!auth.user || !auth.profile) {
    throw new Error("Please sign in with your @sece.ac.in account to submit a join application.");
  }

  const verifiedEmail = normalizeEmail(auth.user.email ?? "");
  if (!auth.isStaff && !isValidSeceStudentEmail(verifiedEmail)) {
    throw new Error("Only @sece.ac.in student accounts are permitted to submit community applications.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("join_requests")
    .insert({
      ...input,
      email: verifiedEmail,
    })
    .select()
    .single();

  if (error) {
    console.error("Error submitting join request:", error);
    throw new Error(error.message);
  }

  return data;
}

/**
 * Admin view of all incoming join requests.
 */
export async function getAdminJoinRequests(status?: JoinRequestStatus) {
  await assertRole("editor");
  const supabase = await createClient();

  let query = supabase
    .from("join_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

/**
 * Review/status change on a join request.
 */
export async function updateJoinRequestStatus(
  id: string,
  status: JoinRequestStatus,
  adminNotes?: string
) {
  await assertRole("admin");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("join_requests")
    .update({
      status,
      admin_notes: adminNotes,
      reviewed_by: user?.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Delete a join request (restricted to Super Admin only).
 */
export async function deleteJoinRequest(id: string) {
  await assertRole("super_admin");
  const supabase = await createClient();

  const { error } = await supabase.from("join_requests").delete().eq("id", id);
  if (error) throw error;
  return true;
}
