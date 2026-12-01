import { unstable_cache } from "next/cache";
import { assertRole, getAuthContext, getCurrentUser } from "@/lib/auth/session";
import { isValidSeceStudentEmail } from "@/lib/auth/validation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient, createPublicClient } from "@/lib/supabase/server";
import { computeSessionLiveState, isValidGoogleMeetUrl } from "@/lib/utils/session-helpers";
import type { GDGSession, LearningResource } from "@/types";
import type { Database } from "@/types/database";

export { computeSessionLiveState, isValidGoogleMeetUrl };

export type SessionRow = Database["public"]["Tables"]["sessions"]["Row"];
export type SessionInsert = Database["public"]["Tables"]["sessions"]["Insert"];
export type SessionUpdate = Database["public"]["Tables"]["sessions"]["Update"];

function mapRowToSession(
  row: SessionRow & { domain?: { name: string } | null; registrations?: { count: number }[] | null },
  currentUserId?: string | null,
  isRegistered = false,
  participantCount?: number
): GDGSession {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    fullDescription: row.full_description ?? undefined,
    speakerName: row.speaker_name,
    speakerRole: row.speaker_role ?? undefined,
    speakerPhoto: row.speaker_photo ?? undefined,
    speakerBio: row.speaker_bio ?? undefined,
    domainId: row.domain_id ?? undefined,
    domainName: row.domain?.name ?? undefined,
    sessionDate: row.session_date,
    startTime: row.start_time,
    endTime: row.end_time,
    timezone: row.timezone ?? "Asia/Kolkata",
    platform: row.platform ?? "Google Meet",
    bannerImage: row.banner_image,
    learningResources: Array.isArray(row.learning_resources)
      ? (row.learning_resources as unknown as LearningResource[])
      : undefined,
    registrationRequired: row.registration_required,
    maxParticipants: row.max_participants ?? undefined,
    registrationDeadline: row.registration_deadline ?? undefined,
    status: row.status,
    participantCount,
    isRegistered,
  };
}

const getCachedPublicSessionsRows = unstable_cache(
  async () => {
    if (!isSupabaseConfigured()) return [];
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("sessions")
        .select("*, domain:domains(name)")
        .eq("status", "published")
        .order("session_date", { ascending: false });

      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  },
  ["public-published-sessions"],
  { revalidate: 60, tags: ["sessions"] }
);

/**
 * Returns all published sessions from Supabase (cached base list + parallel auth check if logged in).
 */
export async function getPublishedSessions(): Promise<GDGSession[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const [data, user] = await Promise.all([
      getCachedPublicSessionsRows(),
      getCurrentUser(),
    ]);

    if (!data.length) return [];

    let userRegistrationIds = new Set<string>();
    if (user) {
      const supabase = await createClient();
      const { data: regs } = await supabase
        .from("session_registrations")
        .select("session_id")
        .eq("student_id", user.id)
        .eq("status", "registered");

      if (regs) {
        userRegistrationIds = new Set(regs.map((r) => r.session_id));
      }
    }

    return data.map((row) => {
      const isRegistered = userRegistrationIds.has(row.id);
      return mapRowToSession(row, user?.id, isRegistered);
    });
  } catch {
    return [];
  }
}

/**
 * Returns a single session by its slug from Supabase (cached base session + parallel auth check).
 */
export async function getSessionBySlug(slug: string): Promise<GDGSession | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const getCachedSession = unstable_cache(
      async () => {
        const supabase = createPublicClient();
        const { data, error } = await supabase
          .from("sessions")
          .select("*, domain:domains(name)")
          .eq("slug", slug)
          .eq("status", "published")
          .single();
        if (error || !data) return null;
        return data;
      },
      [`public-session-slug-${slug}`],
      { revalidate: 60, tags: ["sessions", `session-${slug}`] }
    );

    const [data, user] = await Promise.all([getCachedSession(), getCurrentUser()]);
    if (!data) return null;

    const publicSupabase = createPublicClient();
    const [{ count }, regRes] = await Promise.all([
      publicSupabase
        .from("session_registrations")
        .select("*", { count: "exact", head: true })
        .eq("session_id", data.id)
        .eq("status", "registered"),
      user
        ? (await createClient())
            .from("session_registrations")
            .select("id")
            .eq("session_id", data.id)
            .eq("student_id", user.id)
            .eq("status", "registered")
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

    return mapRowToSession(data, user?.id, !!regRes.data, count ?? 0);
  } catch {
    return null;
  }
}

/**
 * Registers the current authenticated student for a session.
 */
export async function registerForSession(sessionId: string): Promise<{ success: boolean; error?: string }> {
  const auth = await getAuthContext();
  if (!auth.user || !auth.profile) {
    return { success: false, error: "Authentication required to register for sessions." };
  }

  const email = auth.user.email ?? "";
  if (!auth.isStaff && !isValidSeceStudentEmail(email)) {
    return {
      success: false,
      error: "Only @sece.ac.in college accounts are permitted to register for sessions.",
    };
  }

  const user = auth.user;

  if (!isSupabaseConfigured()) {
    return { success: false, error: "Database connection not configured." };
  }

  const supabase = await createClient();

  const { data: session, error: sessionErr } = await supabase
    .from("sessions")
    .select("id, max_participants, registration_deadline, status")
    .eq("id", sessionId)
    .single();

  if (sessionErr || !session) {
    return { success: false, error: "Session not found." };
  }

  if (session.status !== "published") {
    return { success: false, error: "Registration is not available for this session." };
  }

  if (session.registration_deadline && new Date() > new Date(session.registration_deadline)) {
    return { success: false, error: "Registration deadline has passed." };
  }

  if (session.max_participants) {
    const { count } = await supabase
      .from("session_registrations")
      .select("*", { count: "exact", head: true })
      .eq("session_id", sessionId)
      .eq("status", "registered");

    if (count !== null && count >= session.max_participants) {
      return { success: false, error: "Session has reached maximum participant capacity." };
    }
  }

  const { error } = await supabase.from("session_registrations").upsert(
    {
      session_id: sessionId,
      student_id: user.id,
      status: "registered",
      registered_at: new Date().toISOString(),
    },
    { onConflict: "session_id,student_id" }
  );

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Cancels a student's session registration.
 */
export async function cancelSessionRegistration(sessionId: string): Promise<{ success: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Authentication required." };
  }

  if (!isSupabaseConfigured()) {
    return { success: false, error: "Database connection not configured." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("session_registrations")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("session_id", sessionId)
    .eq("student_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Returns all sessions registered by the current user for their student dashboard.
 */
export async function getStudentRegistrations() {
  const user = await getCurrentUser();
  if (!user || !isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("session_registrations")
    .select("*, session:sessions(*, domain:domains(name))")
    .eq("student_id", user.id)
    .eq("status", "registered")
    .order("registered_at", { ascending: false });

  if (error || !data) return [];
  return data;
}

// -----------------------------------------------------------------------------
// Admin CRUD Operations for Sessions
// -----------------------------------------------------------------------------

export async function getAdminSessions() {
  await assertRole("editor");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sessions")
    .select("*, domain:domains(name), credentials:session_credentials(meeting_url)")
    .order("session_date", { ascending: false });

  if (error) throw error;

  const countsBySession = new Map<string, { registered: number; attended: number }>();
  const [{ data: regs }, { data: staffProfiles }] = await Promise.all([
    supabase.from("session_registrations").select("session_id, student_id, status"),
    supabase.from("profiles").select("id").in("role", ["super_admin", "admin", "editor"]),
  ]);

  const staffIds = new Set((staffProfiles ?? []).map((p) => p.id));

  for (const r of regs ?? []) {
    if (staffIds.has(r.student_id)) continue;
    const entry = countsBySession.get(r.session_id) ?? { registered: 0, attended: 0 };
    entry.registered += 1;
    if (r.status === "attended") entry.attended += 1;
    countsBySession.set(r.session_id, entry);
  }

  return (data || []).map((row) => {
    const counts = countsBySession.get(row.id) ?? { registered: 0, attended: 0 };
    return {
      ...row,
      meeting_url: (row.credentials as { meeting_url?: string } | null)?.meeting_url ?? null,
      registered_count: counts.registered,
      attended_count: counts.attended,
    };
  });
}

export async function createSession(
  input: Omit<SessionInsert, "created_by"> & { meeting_url?: string | null }
) {
  await assertRole("editor");
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { meeting_url, ...sessionData } = input;

  if (meeting_url && !isValidGoogleMeetUrl(meeting_url)) {
    throw new Error("Invalid meeting URL. Please provide a valid Google Meet link (e.g. https://meet.google.com/xxx-yyyy-zzz).");
  }

  const { data, error } = await supabase
    .from("sessions")
    .insert({
      ...sessionData,
      created_by: user?.id,
    })
    .select()
    .single();

  if (error) throw error;

  if (meeting_url && data) {
    await supabase.from("session_credentials").upsert({
      session_id: data.id,
      meeting_url,
    });
  }

  return data;
}

export async function updateSession(
  id: string,
  updates: SessionUpdate & { meeting_url?: string | null }
) {
  await assertRole("editor");
  const supabase = await createClient();

  const { meeting_url, ...sessionUpdates } = updates;

  if (meeting_url && !isValidGoogleMeetUrl(meeting_url)) {
    throw new Error("Invalid meeting URL. Please provide a valid Google Meet link.");
  }

  const { data, error } = await supabase
    .from("sessions")
    .update(sessionUpdates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  if (meeting_url !== undefined && data) {
    if (meeting_url) {
      await supabase.from("session_credentials").upsert({
        session_id: data.id,
        meeting_url,
      });
    } else {
      await supabase.from("session_credentials").delete().eq("session_id", data.id);
    }
  }

  return data;
}

export async function deleteSession(id: string) {
  await assertRole("admin");
  const supabase = await createClient();

  const { error } = await supabase.from("sessions").delete().eq("id", id);
  if (error) throw error;
  return true;
}
