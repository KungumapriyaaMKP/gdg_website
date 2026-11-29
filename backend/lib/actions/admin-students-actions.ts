"use server";

import { revalidatePath } from "next/cache";
import { assertRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  updateJoinRequestStatus as updateStatusService,
  type JoinRequestStatus,
} from "@/lib/services/join-requests";

export async function updateJoinRequestAction(
  id: string,
  status: JoinRequestStatus,
  adminNotes?: string
) {
  const result = await updateStatusService(id, status, adminNotes);
  revalidatePath("/admin/join-requests");
  revalidatePath("/admin/dashboard");
  return result;
}

export async function toggleStudentActivationAction(studentId: string, isActive: boolean) {
  await assertRole("admin");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", studentId)
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/admin/students");
  return data;
}
