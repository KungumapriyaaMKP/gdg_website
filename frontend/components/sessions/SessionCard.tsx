"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { InteractiveTravelCard } from "@/components/ui/3d-card";
import { getSecureMeetingLink, handleRegisterSession } from "@/lib/actions/session-actions";
import {
  computeSessionLifecycle,
  formatSessionTimeIST,
} from "@/lib/utils/session-helpers";
import type { GDGSession } from "@/types";

interface SessionCardProps {
  session: GDGSession;
  nowMs?: number;
  isAuthenticated?: boolean;
}

const FALLBACK_SESSION_IMAGE =
  "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80";

export function SessionCard({
  session,
  nowMs,
  isAuthenticated = false,
}: SessionCardProps) {
  const router = useRouter();
  const [joining, setJoining] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [overrideRegistered, setOverrideRegistered] = useState<boolean | null>(null);
  const isRegistered = overrideRegistered ?? (session.isRegistered ?? false);
  const [localNowMs] = useState<number>(() => Date.now());

  const lifecycle = computeSessionLifecycle(
    session.sessionDate,
    session.startTime,
    session.endTime,
    session.timezone,
    nowMs ?? localNowMs
  );
  const liveState = lifecycle.status;
  const detailHref = `/sessions/${session.slug}`;

  const handleQuickRegister = async () => {
    if (!isAuthenticated) {
      const returnTo = `/sessions/${session.slug}?action=register`;
      router.push(`/login?next=${encodeURIComponent(returnTo)}`);
      return;
    }

    setRegistering(true);
    try {
      const res = await handleRegisterSession(session.id);
      if (res.success) {
        setOverrideRegistered(true);
        router.refresh();
      } else {
        alert(res.error ?? "Unable to register for session.");
      }
    } finally {
      setRegistering(false);
    }
  };

  const handleJoinMeet = async () => {
    setJoining(true);
    try {
      const res = await getSecureMeetingLink(session.id);
      if (res.success && res.meetingUrl) {
        window.open(res.meetingUrl, "_blank", "noopener,noreferrer");
      } else {
        alert(res.error ?? "Unable to retrieve Google Meet link.");
      }
    } finally {
      setJoining(false);
    }
  };

  const actionText =
    liveState === "completed"
      ? "Session Completed"
      : lifecycle.canJoinMeet && isRegistered
        ? joining
          ? "Opening Meet..."
          : "Join Google Meet"
        : isRegistered
          ? "Registered · View Session"
          : registering
            ? "Registering..."
            : "Register Now";

  const handleActionClick = () => {
    if (liveState === "completed" || (isRegistered && !lifecycle.canJoinMeet)) {
      router.push(detailHref);
      return;
    }
    if (lifecycle.canJoinMeet && isRegistered) {
      void handleJoinMeet();
      return;
    }
    void handleQuickRegister();
  };

  return (
    <div style={{ perspective: "1000px" }} className="w-full">
      <InteractiveTravelCard
        title={session.title}
        subtitle={`${session.sessionDate} · ${formatSessionTimeIST(session.startTime)} – ${formatSessionTimeIST(session.endTime)} IST`}
        imageUrl={session.bannerImage || FALLBACK_SESSION_IMAGE}
        actionText={actionText}
        href={detailHref}
        onActionClick={handleActionClick}
      />
    </div>
  );
}
