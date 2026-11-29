import type { Metadata } from "next";
import Link from "next/link";
import {
  Calendar,
  GraduationCap,
  Plus,
  UserCheck,
  Video,
} from "lucide-react";
import { getDashboardOverviewMetrics } from "@/lib/services/admin-dashboard";

export const metadata: Metadata = {
  title: "Overview",
};

export default async function AdminDashboardOverviewPage() {
  const metrics = await getDashboardOverviewMetrics();

  const statCards = [
    {
      title: "Total Students",
      value: metrics.totalStudents,
      icon: GraduationCap,
      href: "/admin/students",
      color: "text-google-blue",
      bg: "bg-google-blue/10 border-google-blue/20",
    },
    {
      title: "Published Events",
      value: metrics.totalEvents,
      subtitle: `${metrics.upcomingEvents} upcoming`,
      icon: Calendar,
      href: "/admin/events",
      color: "text-google-green",
      bg: "bg-google-green/10 border-google-green/20",
    },
    {
      title: "Technical Sessions",
      value: metrics.totalSessions,
      subtitle: `${metrics.totalSessionRegistrations} RSVPs`,
      icon: Video,
      href: "/admin/sessions",
      color: "text-google-yellow",
      bg: "bg-google-yellow/10 border-google-yellow/20",
    },
    {
      title: "Pending Join Requests",
      value: metrics.pendingJoinRequests,
      icon: UserCheck,
      href: "/admin/join-requests",
      color: "text-google-red",
      bg: "bg-google-red/10 border-google-red/20",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-6 shadow-soft">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-google-blue/30 bg-google-blue/10 px-3 py-1 font-mono text-xs font-semibold text-google-blue mb-2">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-google-blue" />
            <span>GDG on Campus SECE Console</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Chapter Executive Overview
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Real-time analytics and management controls for Sri Eshwar College of Engineering developer community.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/events/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-google-blue/90 shadow-soft transition-colors"
          >
            <Plus className="size-4" />
            <span>New Event</span>
          </Link>
          <Link
            href="/admin/sessions/create"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated px-3.5 py-2 font-mono text-xs font-semibold text-foreground hover:bg-surface-hover transition-colors"
          >
            <Plus className="size-4" />
            <span>New Session</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-soft transition-all hover:border-google-blue/40 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-foreground-muted">
                  {card.title}
                </span>
                <div className={`rounded-xl border p-2 ${card.bg}`}>
                  <Icon className={`size-4 ${card.color}`} />
                </div>
              </div>
              <div className="mt-4">
                <span className="font-display text-3xl font-bold text-foreground">
                  {card.value}
                </span>
                {card.subtitle && (
                  <p className="font-mono text-xs text-foreground-subtle mt-0.5">
                    {card.subtitle}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Activity Tables Split */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Events */}
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
            <h2 className="font-display text-base font-bold text-foreground flex items-center gap-2">
              <Calendar className="size-4 text-google-blue" />
              <span>Recent & Upcoming Events</span>
            </h2>
            <Link
              href="/admin/events"
              className="font-mono text-xs text-google-blue hover:underline"
            >
              View all ({metrics.totalEvents}) &rarr;
            </Link>
          </div>

          {metrics.recentEvents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-foreground-muted font-mono uppercase">
                    <th className="pb-2">Title</th>
                    <th className="pb-2">Category</th>
                    <th className="pb-2">Date</th>
                    <th className="pb-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {metrics.recentEvents.map((evt) => (
                    <tr key={evt.id} className="hover:bg-surface-elevated/50">
                      <td className="py-2.5 font-medium text-foreground max-w-xs truncate">
                        {evt.title}
                      </td>
                      <td className="py-2.5 font-mono text-foreground-muted">
                        {evt.category}
                      </td>
                      <td className="py-2.5 text-foreground-muted whitespace-nowrap">
                        {evt.event_date}
                      </td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[0.65rem] uppercase ${
                            evt.status === "published"
                              ? "bg-google-green/10 text-google-green border border-google-green/30"
                              : "bg-surface-elevated text-foreground-muted border border-border"
                          }`}
                        >
                          {evt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border py-8 text-center text-xs text-foreground-muted">
              No events found in the database yet. Click &quot;New Event&quot; to publish your first event.
            </div>
          )}
        </div>

        {/* Quick Links & Pending Requests */}
        <div className="flex flex-col gap-6">
          {/* Pending Applications Box */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-border">
              <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
                <UserCheck className="size-4 text-google-red" />
                <span>Join Requests</span>
              </h3>
              <Link
                href="/admin/join-requests"
                className="font-mono text-xs text-google-blue hover:underline"
              >
                Manage &rarr;
              </Link>
            </div>

            {metrics.recentJoinRequests.length > 0 ? (
              <div className="space-y-3">
                {metrics.recentJoinRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between rounded-xl bg-surface-elevated p-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{req.full_name}</p>
                      <p className="text-[0.7rem] text-foreground-muted truncate max-w-[140px]">
                        {req.department}
                      </p>
                    </div>
                    <span className="rounded-full bg-google-yellow/10 border border-google-yellow/30 px-2 py-0.5 font-mono text-[0.65rem] text-google-yellow uppercase">
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-foreground-muted">
                No pending join applications.
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <h3 className="font-display text-sm font-bold text-foreground mb-3 pb-2 border-b border-border">
              Content Shortcuts
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <Link
                href="/admin/domains"
                className="rounded-xl border border-border bg-surface-elevated p-2.5 text-foreground hover:border-google-blue/40 transition-colors"
              >
                &rarr; Domains
              </Link>
              <Link
                href="/admin/team"
                className="rounded-xl border border-border bg-surface-elevated p-2.5 text-foreground hover:border-google-blue/40 transition-colors"
              >
                &rarr; Core Team
              </Link>
              <Link
                href="/admin/achievements"
                className="rounded-xl border border-border bg-surface-elevated p-2.5 text-foreground hover:border-google-blue/40 transition-colors"
              >
                &rarr; Achievements ({metrics.totalAchievements})
              </Link>
              <Link
                href="/admin/settings"
                className="rounded-xl border border-border bg-surface-elevated p-2.5 text-foreground hover:border-google-blue/40 transition-colors"
              >
                &rarr; Site Settings
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
