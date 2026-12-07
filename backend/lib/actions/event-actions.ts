"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/lib/auth/session";
import { isValidSeceStudentEmail } from "@/lib/auth/validation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Server Action: Verifies student authentication (`@sece.ac.in` or staff),
 * records the registration in `event_registrations` (when available) using
 * server-side `auth.uid()`, and returns the event's registration URL if set.
 */
export async function getEventRegistrationUrlAction(eventId: string): Promise<{
  success: boolean;
  registrationUrl?: string | null;
  recorded?: boolean;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Event registration is temporarily unavailable because the backend is not configured.",
    };
  }

  const auth = await getAuthContext();
  if (!auth.user || !auth.profile) {
    return {
      success: false,
      error: "Please sign in with your @sece.ac.in account to register for this event.",
    };
  }

  if (auth.isStaff) {
    return {
      success: false,
      error: "Administrators cannot register for student events.",
    };
  }

  const email = auth.user.email ?? "";
  if (!isValidSeceStudentEmail(email)) {
    return {
      success: false,
      error: "Only @sece.ac.in student accounts are permitted to register for events.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("registration_url, registration_status, status")
    .eq("id", eventId)
    .eq("status", "published")
    .single();

  if (error || !data) {
    return { success: false, error: "Event not found or unavailable." };
  }

  if (data.registration_status !== "open") {
    return { success: false, error: "Registration is not currently open for this event." };
  }

  // Record internal event registration linked to authenticated auth.uid() if table exists
  let recorded = false;
  try {
    const regClient = supabase as unknown as {
      from: (table: string) => {
        upsert: (
          values: Record<string, unknown>,
          opts: { onConflict: string }
        ) => Promise<{ error: unknown }>;
      };
    };
    const { error: regErr } = await regClient.from("event_registrations").upsert(
      {
        event_id: eventId,
        student_id: auth.user.id,
        status: "registered",
        registered_at: new Date().toISOString(),
      },
      { onConflict: "event_id,student_id" }
    );
    if (!regErr) {
      recorded = true;
      revalidatePath("/dashboard");
      revalidatePath("/dashboard/my-events");
    }
  } catch {
    // Graceful no-op if optional event_registrations migration has not been applied yet
  }

  return {
    success: true,
    registrationUrl: data.registration_url ?? null,
    recorded,
  };
}
