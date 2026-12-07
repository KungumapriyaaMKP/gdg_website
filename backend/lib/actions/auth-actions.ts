"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  isValidSeceStudentEmail,
  normalizeEmail,
  sanitizeRedirectPath,
} from "@/lib/auth/validation";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export interface RegisterStudentInput {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  department: string;
  academicYear: number;
  areasOfInterest: string[];
  nextPath?: string;
}

export interface RegisterStudentResult {
  success: boolean;
  requiresEmailVerification?: boolean;
  redirectTo?: string;
  error?: string;
}

/**
 * Server-side student registration action.
 * Enforces `@sece.ac.in` domain validation, password confirmation, and
 * delegates user creation to Supabase Auth (triggering email verification and
 * the database `handle_new_user()` profile trigger with `role = 'student'`).
 */
export async function registerStudentAction(
  input: RegisterStudentInput
): Promise<RegisterStudentResult> {
  const fullName = input.fullName?.trim() ?? "";
  const normalizedEmail = normalizeEmail(input.email ?? "");
  const password = input.password ?? "";
  const confirmPassword = input.confirmPassword ?? "";
  const department = input.department?.trim() ?? "";
  const academicYear = Number(input.academicYear);

  if (fullName.length < 2) {
    return { success: false, error: "Please enter your full name." };
  }

  if (!isValidSeceStudentEmail(normalizedEmail)) {
    return {
      success: false,
      error:
        "Only official Sri Eshwar College of Engineering email addresses (@sece.ac.in) are allowed for student registration.",
    };
  }

  if (password.length < 6) {
    return {
      success: false,
      error: "Password must be at least 6 characters long.",
    };
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      error: "Password and Confirm Password do not match.",
    };
  }

  if (!department) {
    return { success: false, error: "Please select your department." };
  }

  if (!Number.isInteger(academicYear) || academicYear < 1 || academicYear > 4) {
    return { success: false, error: "Please select a valid academic year (1–4)." };
  }

  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Registration is temporarily unavailable because the authentication backend is not configured.",
    };
  }

  try {
    const hdrs = await headers();
    const origin =
      hdrs.get("origin") ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      "http://localhost:3000";

    const safeNext = sanitizeRedirectPath(input.nextPath, "/dashboard");
    const emailRedirectTo = `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;

    const supabase = await createClient();

    const userMetadata = {
      full_name: fullName,
      department,
      academic_year: academicYear,
      areas_of_interest: Array.isArray(input.areasOfInterest)
        ? input.areasOfInterest.slice(0, 10)
        : [],
    };

    // Create confirmed student user directly when service role key is available (no email confirmation)
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const adminClient = createSupabaseAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { autoRefreshToken: false, persistSession: false } }
      );
      const { error: createErr } = await adminClient.auth.admin.createUser({
        email: normalizedEmail,
        password,
        email_confirm: true,
        user_metadata: userMetadata,
      });

      if (createErr) {
        return { success: false, error: createErr.message };
      }

      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (signInErr) {
        return { success: false, error: signInErr.message };
      }

      return {
        success: true,
        requiresEmailVerification: false,
        redirectTo: safeNext,
      };
    }

    // Fallback: standard signUp when service role key is not configured
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: userMetadata,
        emailRedirectTo,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (data.session) {
      return {
        success: true,
        requiresEmailVerification: false,
        redirectTo: safeNext,
      };
    }

    return {
      success: true,
      requiresEmailVerification: true,
    };
  } catch (err) {
    console.error("Student registration failed:", err);
    return {
      success: false,
      error: "Unable to complete registration right now. Please try again later.",
    };
  }
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out errors and redirect home
    }
  }
  redirect("/");
}
