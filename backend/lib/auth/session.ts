import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { AppRole, Database } from "@/types/database";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export interface AuthContext {
  user: User | null;
  profile: Profile | null;
  role: AppRole | null;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isStaff: boolean; // super_admin, admin, or editor
}

/**
 * Returns the authenticated user for the current request, or `null`.
 * Short-circuits in 0ms when no Supabase auth cookie (`sb-*`) is present,
 * avoiding unnecessary remote network round-trips for anonymous visitors.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!isSupabaseConfigured()) return null;

  try {
    const cookieStore = await cookies();
    const hasAuthCookie = cookieStore
      .getAll()
      .some((c) => c.name.startsWith("sb-") || c.name.includes("auth-token"));
    if (!hasAuthCookie) return null;

    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return data.user;
  } catch {
    return null;
  }
});

/**
 * Returns the full user profile including role and active state.
 */
export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const user = await getCurrentUser();
  if (!user) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .eq("is_active", true)
      .single();

    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
});

/**
 * Retrieves the complete server auth context in a single cached call.
 */
export const getAuthContext = cache(async (): Promise<AuthContext> => {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      profile: null,
      role: null,
      isSuperAdmin: false,
      isAdmin: false,
      isStaff: false,
    };
  }

  const profile = await getCurrentProfile();
  const role = profile?.role ?? null;

  return {
    user,
    profile,
    role,
    isSuperAdmin: role === "super_admin",
    isAdmin: role === "super_admin" || role === "admin",
    isStaff: role === "super_admin" || role === "admin" || role === "editor",
  };
});

/**
 * Throws or returns error if caller lacks required role.
 * Protects Server Actions and Route Handlers.
 */
export async function assertRole(requiredRole: AppRole): Promise<AuthContext> {
  const auth = await getAuthContext();

  if (!auth.user || !auth.profile) {
    throw new Error("Unauthorized: Authentication required");
  }

  if (requiredRole === "super_admin" && !auth.isSuperAdmin) {
    throw new Error("Forbidden: Super Admin access required");
  }

  if (requiredRole === "admin" && !auth.isAdmin) {
    throw new Error("Forbidden: Admin access required");
  }

  if (requiredRole === "editor" && !auth.isStaff) {
    throw new Error("Forbidden: Staff privileges required");
  }

  return auth;
}
