"use client";

import { useEffect, useState } from "react";
import { Radio } from "lucide-react";
import { computeSessionLifecycle } from "@/lib/utils/session-helpers";

interface SessionStatusBadgeProps {
  sessionDate: string;
  startTime: string;
  endTime: string;
  timezone?: string;
  variant?: "card" | "detail";
}

export function SessionStatusBadge({
  sessionDate,
  startTime,
  endTime,
  timezone = "Asia/Kolkata",
  variant = "card",
}: SessionStatusBadgeProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const interval = setInterval(tick, 5000);
    return () => clearInterval(interval);
  }, []);

  const lifecycle = computeSessionLifecycle(
    sessionDate,
    startTime,
    endTime,
    timezone,
    nowMs
  );

  if (variant === "detail") {
    if (lifecycle.status === "live") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-google-red/40 bg-google-red/10 px-3 py-1 font-mono text-xs font-bold text-google-red animate-pulse">
          <Radio className="size-3.5" />
          LIVE SESSION
        </span>
      );
    }
    if (lifecycle.status === "completed") {
      return (
        <span className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-foreground-muted">
          Session Completed
        </span>
      );
    }
    return (
      <span className="rounded-full border border-google-blue/30 bg-google-blue/10 px-3 py-1 font-mono text-xs font-semibold text-google-blue dark:text-google-blue-light">
        Upcoming
      </span>
    );
  }

  // Card variant
  if (lifecycle.status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-google-red/40 bg-google-red/90 px-3 py-1 font-mono text-xs font-bold text-white shadow-glow-red animate-pulse">
        <Radio className="size-3.5" />
        LIVE NOW
      </span>
    );
  }

  if (lifecycle.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface/90 px-2.5 py-0.5 font-mono text-[0.65rem] font-medium text-foreground-muted backdrop-blur-sm">
        Session Completed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-google-blue/30 bg-surface/90 px-2.5 py-0.5 font-mono text-[0.65rem] font-medium text-google-blue dark:text-google-blue-light backdrop-blur-sm">
      Upcoming
    </span>
  );
}
