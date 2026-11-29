"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser, getCurrentProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function updateAdminProfileAction(input: {
  full_name: string;
  avatar_url?: string | null;
  department?: string | null;
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized.");

  const profile = await getCurrentProfile();
  if (!profile || !["super_admin", "admin", "editor"].includes(profile.role)) {
    throw new Error("Forbidden: Staff privileges required.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: input.full_name.trim(),
      avatar_url: input.avatar_url?.trim() || null,
      department: input.department?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    throw new Error(`Profile update failed: ${error.message}`);
  }

  revalidatePath("/admin/profile");
  revalidatePath("/admin/dashboard");
  return { success: true };
}

export async function updateAdminPasswordAction(newPassword: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized.");

  if (!newPassword || newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw new Error(`Password reset failed: ${error.message}`);
  }

  return { success: true };
}
