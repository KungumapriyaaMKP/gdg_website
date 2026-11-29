"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SessionCard } from "@/components/sessions/SessionCard";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { computeSessionLiveState } from "@/lib/utils/session-helpers";
import { cn } from "@/lib/utils/cn";
import type { GDGSession } from "@/types";

interface SessionsListProps {
  sessions: GDGSession[];
  isAuthenticated?: boolean;
}

export function SessionsList({ sessions, isAuthenticated = false }: SessionsListProps) {
  const [filterTab, setFilterTab] = useState<"all" | "live" | "upcoming" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Re-evaluate session statuses every 30s only while tab is visible and sessions exist
  useEffect(() => {
    if (sessions.length === 0) return;

    const tick = () => {
      if (!document.hidden) {
        setNowMs(Date.now());
      }
    };
    const interval = setInterval(tick, 30000);
    const onVisibility = () => {
      if (!document.hidden) setNowMs(Date.now());
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [sessions.length]);

  const categorized = useMemo(() => {
    return sessions.map((s) => ({
      ...s,
      computedState: computeSessionLiveState(
        s.sessionDate,
        s.startTime,
        s.endTime,
        s.timezone,
        nowMs
      ),
    }));
  }, [sessions, nowMs]);

  const filteredSessions = useMemo(() => {
    return categorized.filter((s) => {
      // Tab filter
      if (filterTab === "live" && s.computedState !== "live") return false;
      if (filterTab === "upcoming" && s.computedState !== "upcoming") return false;
      if (filterTab === "completed" && s.computedState !== "completed") return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = s.title.toLowerCase().includes(q);
        const matchesDesc = s.description.toLowerCase().includes(q);
        const matchesSpeaker = s.speakerName.toLowerCase().includes(q);
        const matchesDomain = s.domainName?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesSpeaker && !matchesDomain) return false;
      }

      return true;
    });
  }, [categorized, filterTab, searchQuery]);

  const liveCount = categorized.filter((s) => s.computedState === "live").length;

  return (
    <section className="py-10 md:py-16">
      <Container className="flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Online Technical Hub"
            title="Live Sessions & Webinars"
            description="Virtual masterclasses, Google Cloud deep dives, and live coding sessions streamed via Google Meet."
            accent="blue"
          />

          {liveCount > 0 ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-google-red/40 bg-google-red/10 px-3.5 py-1.5 text-xs font-bold text-google-red">
              <span className="size-2 rounded-full bg-google-red animate-ping" />
              <span>{liveCount} Session Streaming Live</span>
            </div>
          ) : null}
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col items-stretch justify-between gap-3 rounded-xl border border-border bg-surface/80 p-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:p-4">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(
              [
                { id: "all", label: "All Sessions" },
                { id: "live", label: "Live Now" },
                { id: "upcoming", label: "Upcoming" },
                { id: "completed", label: "Completed" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-medium transition-colors sm:py-1.5",
                  filterTab === tab.id
                    ? "bg-google-blue text-white shadow-soft"
                    : "text-foreground-muted hover:bg-surface-hover hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-64 sm:min-w-[240px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by topic or speaker..."
              className="w-full rounded-full border border-border bg-surface-elevated py-2 pl-9 pr-4 text-sm text-foreground transition-colors focus:border-google-blue focus:outline-none sm:py-1.5 sm:text-xs"
            />
          </div>
        </div>

        {/* Grid */}
        {filteredSessions.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                nowMs={nowMs}
                isAuthenticated={isAuthenticated}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center text-sm text-foreground-muted">
            No technical sessions match your selected filter criteria.
          </div>
        )}
      </Container>
    </section>
  );
}
