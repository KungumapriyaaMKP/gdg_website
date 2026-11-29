import { createClient } from "@/lib/supabase/server";

export interface DashboardMetrics {
  totalStudents: number;
  totalEvents: number;
  upcomingEvents: number;
  totalSessions: number;
  totalSessionRegistrations: number;
  pendingJoinRequests: number;
  totalAchievements: number;
  recentEvents: Array<{
    id: string;
    title: string;
    event_date: string;
    status: string;
    category: string;
  }>;
  recentSessions: Array<{
    id: string;
    title: string;
    session_date: string;
    speaker_name: string;
    status: string;
  }>;
  recentJoinRequests: Array<{
    id: string;
    full_name: string;
    department: string;
    created_at: string;
    status: string;
  }>;
}

export async function getDashboardOverviewMetrics(): Promise<DashboardMetrics> {
  const supabase = await createClient();

  const [
    studentsCount,
    eventsCount,
    upcomingEventsCount,
    sessionsCount,
    sessionRegsCount,
    joinRequestsCount,
    achievementsCount,
    recentEventsRes,
    recentSessionsRes,
    recentJoinRequestsRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "student"),
    supabase
      .from("events")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("events")
      .select("*", { count: "exact", head: true })
      .gte("event_date", new Date().toISOString().split("T")[0]),
    supabase
      .from("sessions")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("session_registrations")
      .select("*", { count: "exact", head: true })
      .eq("status", "registered"),
    supabase
      .from("join_requests")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("achievements")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("events")
      .select("id, title, event_date, status, category")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("sessions")
      .select("id, title, session_date, speaker_name, status")
      .order("session_date", { ascending: false })
      .limit(5),
    supabase
      .from("join_requests")
      .select("id, full_name, department, created_at, status")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  return {
    totalStudents: studentsCount.count ?? 0,
    totalEvents: eventsCount.count ?? 0,
    upcomingEvents: upcomingEventsCount.count ?? 0,
    totalSessions: sessionsCount.count ?? 0,
    totalSessionRegistrations: sessionRegsCount.count ?? 0,
    pendingJoinRequests: joinRequestsCount.count ?? 0,
    totalAchievements: achievementsCount.count ?? 0,
    recentEvents: recentEventsRes.data ?? [],
    recentSessions: recentSessionsRes.data ?? [],
    recentJoinRequests: recentJoinRequestsRes.data ?? [],
  };
}
