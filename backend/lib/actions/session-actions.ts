"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/lib/auth/session";
import {
  cancelSessionRegistration as cancelFn,
  registerForSession as registerFn,
} from "@/lib/services/sessions";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { computeSessionLifecycle } from "@/lib/utils/session-helpers";

export async function handleRegisterSession(sessionId: string) {
  const result = await registerFn(sessionId);
  if (result.success) {
    revalidatePath("/sessions");
    revalidatePath(`/sessions/[slug]`, "page");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/my-sessions");
  }
  return result;
}

export async function handleCancelSession(sessionId: string) {
  const result = await cancelFn(sessionId);
  if (result.success) {
    revalidatePath("/sessions");
    revalidatePath(`/sessions/[slug]`, "page");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/my-sessions");
  }
  return result;
}

/**
 * Server Action: Securely access session meeting link.
 * Only returns meeting details if the user is authenticated and registered (or staff).
 */
export async function getSecureMeetingLink(sessionId: string): Promise<{
  success: boolean;
  meetingUrl?: string | null;
  platform?: string;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "Session service is not configured." };
  }

  const auth = await getAuthContext();
  if (!auth.user) {
    return { success: false, error: "Authentication required to view meeting link." };
  }

  const supabase = await createClient();

  // Validate 10-minute-before-start join window for non-staff users in Asia/Kolkata (IST)
  if (!auth.isStaff) {
    const { data: sessionRow, error: sessionErr } = await supabase
      .from("sessions")
      .select("session_date, start_time, end_time, timezone, status")
      .eq("id", sessionId)
      .single();

    if (sessionErr || !sessionRow) {
      return { success: false, error: "Session not found." };
    }

    const lifecycle = computeSessionLifecycle(
      sessionRow.session_date,
      sessionRow.start_time,
      sessionRow.end_time,
      sessionRow.timezone
    );

    if (lifecycle.status === "completed") {
      return { success: false, error: "This session has already completed." };
    }

    if (!lifecycle.canJoinMeet) {
      return {
        success: false,
        error: "Google Meet link unlocks 10 minutes before the scheduled start time.",
      };
    }
  }

  // Call the database security definer procedure (verifies active registration or staff role)
  const { data, error } = await supabase.rpc("get_session_meeting_link" as never, {
    target_session_id: sessionId,
  } as never);

  if (error) {
    return { success: false, error: (error as { message: string }).message };
  }

  const result = (Array.isArray(data) ? data[0] : data) as { meeting_url?: string; platform?: string } | null;
  if (!result?.meeting_url) {
    return {
      success: false,
      error: "Google Meet link has not been configured by the host yet.",
    };
  }

  return {
    success: true,
    meetingUrl: result.meeting_url,
    platform: result.platform ?? "Google Meet",
  };
}

