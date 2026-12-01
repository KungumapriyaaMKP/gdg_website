import { unstable_cache } from "next/cache";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/server";

export interface LeaderboardEntry {
  id: string;
  fullName: string;
  department: string;
  academicYear: number | null;
  avatarUrl: string | null;
  xp: number;
  level: number;
  badgeTitle: string;
  eventsAttended: number;
  eventsRegistered: number;
  sessionsAttended: number;
  sessionsRegistered: number;
}

export const XP_RULES = {
  eventAttended: 100,
  eventRegistered: 50,
  sessionAttended: 75,
  sessionRegistered: 30,
} as const;

function resolveBadgeTitle(xp: number): string {
  if (xp >= 500) return "GDG Legend";
  if (xp >= 300) return "Core Builder";
  if (xp >= 150) return "Active Explorer";
  if (xp >= 50) return "Rising Star";
  return "Newcomer";
}

const computeStudentXpLeaderboard = unstable_cache(
  async (): Promise<LeaderboardEntry[]> => {
    if (!isSupabaseConfigured()) return [];

    try {
      const supabase =
        process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL
          ? createSupabaseAdminClient(
              process.env.NEXT_PUBLIC_SUPABASE_URL,
              process.env.SUPABASE_SERVICE_ROLE_KEY,
              { auth: { autoRefreshToken: false, persistSession: false } }
            )
          : createPublicClient();

      const [{ data: students }, { data: sessionRegs }, eventRegsRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, department, academic_year, avatar_url")
          .eq("role", "student")
          .eq("is_active", true),
        supabase.from("session_registrations").select("student_id, status"),
        (
          supabase as unknown as {
            from: (table: string) => {
              select: (cols: string) => Promise<{
                data: Array<{ student_id: string; status: string }> | null;
              }>;
            };
          }
        )
          .from("event_registrations")
          .select("student_id, status"),
      ]);

      const statsMap = new Map<
        string,
        {
          eventsAttended: number;
          eventsRegistered: number;
          sessionsAttended: number;
          sessionsRegistered: number;
        }
      >();

      const getStats = (id: string) => {
        let entry = statsMap.get(id);
        if (!entry) {
          entry = {
            eventsAttended: 0,
            eventsRegistered: 0,
            sessionsAttended: 0,
            sessionsRegistered: 0,
          };
          statsMap.set(id, entry);
        }
        return entry;
      };

      for (const reg of sessionRegs ?? []) {
        if (reg.status === "cancelled") continue;
        const s = getStats(reg.student_id);
        if (reg.status === "attended") s.sessionsAttended += 1;
        else s.sessionsRegistered += 1;
      }

      for (const reg of eventRegsRes.data ?? []) {
        if (reg.status === "cancelled") continue;
        const s = getStats(reg.student_id);
        if (reg.status === "attended") s.eventsAttended += 1;
        else s.eventsRegistered += 1;
      }

      const entries: LeaderboardEntry[] = (students ?? []).map((student) => {
        const s = getStats(student.id);
        const xp =
          s.eventsAttended * XP_RULES.eventAttended +
          s.eventsRegistered * XP_RULES.eventRegistered +
          s.sessionsAttended * XP_RULES.sessionAttended +
          s.sessionsRegistered * XP_RULES.sessionRegistered;

        return {
          id: student.id,
          fullName: student.full_name || "SECE Student",
          department: student.department || "SECE",
          academicYear: student.academic_year ?? null,
          avatarUrl: student.avatar_url ?? null,
          xp,
          level: Math.floor(xp / 150) + 1,
          badgeTitle: resolveBadgeTitle(xp),
          ...s,
        };
      });

      entries.sort((a, b) => {
        if (b.xp !== a.xp) return b.xp - a.xp;
        const bAtt = b.eventsAttended + b.sessionsAttended;
        const aAtt = a.eventsAttended + a.sessionsAttended;
        if (bAtt !== aAtt) return bAtt - aAtt;
        return a.fullName.localeCompare(b.fullName);
      });

      return entries;
    } catch {
      return [];
    }
  },
  ["public-student-xp-leaderboard"],
  { revalidate: 60, tags: ["leaderboard", "events", "sessions"] }
);

export async function getStudentXpLeaderboard(limit = 25): Promise<LeaderboardEntry[]> {
  const entries = await computeStudentXpLeaderboard();
  return entries.slice(0, limit);
}
