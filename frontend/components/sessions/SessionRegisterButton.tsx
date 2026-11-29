"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Loader2, Users, Video } from "lucide-react";
import { Button } from "@/components/shared/Button";
import {
  getSecureMeetingLink,
  handleCancelSession,
  handleRegisterSession,
} from "@/lib/actions/session-actions";
import { computeSessionLifecycle } from "@/lib/utils/session-helpers";

interface SessionRegisterButtonProps {
  sessionId: string;
  sessionSlug: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  timezone?: string;
  isRegistered: boolean;
  isAuthenticated: boolean;
  initialParticipantCount?: number;
  maxParticipants?: number;
  autoRegister?: boolean;
  showHelperText?: boolean;
}

export function SessionRegisterButton({
  sessionId,
  sessionSlug,
  sessionDate,
  startTime,
  endTime,
  timezone = "Asia/Kolkata",
  isRegistered: initialRegistered,
  isAuthenticated,
  initialParticipantCount = 0,
  maxParticipants,
  autoRegister = false,
  showHelperText = true,
}: SessionRegisterButtonProps) {
  const router = useRouter();
  const [overrideRegistered, setOverrideRegistered] = useState<boolean | null>(null);
  const registered = overrideRegistered ?? initialRegistered;
  const [participantCount, setParticipantCount] = useState<number>(initialParticipantCount);
  const [loading, setLoading] = useState(false);
  const [joiningMeet, setJoiningMeet] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const autoTriggeredRef = useRef(false);

  // Real-time lifecycle ticker (updates every 5s and at exact transition boundaries)
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const interval = setInterval(tick, 5000);

    const bounds = computeSessionLifecycle(
      sessionDate,
      startTime,
      endTime,
      timezone,
      Date.now()
    );
    const now = Date.now();
    const upcomingTransitions = [
      bounds.joinWindowStartMs - now,
      bounds.startAtMs - now,
      bounds.endAtMs + 100 - now,
    ].filter((ms) => ms > 0 && ms < 24 * 60 * 60 * 1000);

    const timers = upcomingTransitions.map((delay) => setTimeout(tick, delay));

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, [sessionDate, startTime, endTime, timezone]);

  const lifecycle = computeSessionLifecycle(
    sessionDate,
    startTime,
    endTime,
    timezone,
    nowMs
  );

  // Automatically continue registration when returning from unified login (?action=register)
  useEffect(() => {
    if (
      autoRegister &&
      isAuthenticated &&
      !initialRegistered &&
      !autoTriggeredRef.current &&
      lifecycle.status !== "completed"
    ) {
      autoTriggeredRef.current = true;
      void (async () => {
        setLoading(true);
        setError(null);
        try {
          const res = await handleRegisterSession(sessionId);
          if (res.success) {
            setOverrideRegistered(true);
            setParticipantCount((c) => c + 1);
            setSuccessMsg("Registration confirmed! Your seat is reserved.");
          } else {
            setError(res.error ?? "Failed to complete session registration.");
          }
        } catch {
          setError("An unexpected error occurred while completing registration.");
        } finally {
          setLoading(false);
          router.refresh();
        }
      })();
    }
  }, [autoRegister, isAuthenticated, initialRegistered, lifecycle.status, sessionId, router]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      const returnTo = `/sessions/${sessionSlug}?action=register`;
      router.push(`/login?next=${encodeURIComponent(returnTo)}`);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await handleRegisterSession(sessionId);
      if (res.success) {
        setOverrideRegistered(true);
        if (!registered) setParticipantCount((c) => c + 1);
        setSuccessMsg("Registration confirmed! Your seat is reserved.");
      } else {
        setError(res.error ?? "Failed to register for session");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
      router.refresh();
    }
  };

  const handleCancel = async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await handleCancelSession(sessionId);
      if (res.success) {
        setOverrideRegistered(false);
        setParticipantCount((c) => Math.max(0, c - 1));
      } else {
        setError(res.error ?? "Failed to cancel registration");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
      router.refresh();
    }
  };

  const handleJoinMeet = async () => {
    if (!isAuthenticated) {
      const returnTo = `/sessions/${sessionSlug}`;
      router.push(`/login?next=${encodeURIComponent(returnTo)}`);
      return;
    }

    setJoiningMeet(true);
    setError(null);

    try {
      const res = await getSecureMeetingLink(sessionId);
      if (res.success && res.meetingUrl) {
        window.open(res.meetingUrl, "_blank", "noopener,noreferrer");
      } else {
        setError(res.error ?? "Unable to retrieve Google Meet link.");
      }
    } catch {
      setError("Failed to retrieve meeting credentials. Please try again.");
    } finally {
      setJoiningMeet(false);
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      {/* Live Registration Count */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-xs text-foreground-muted">
        <span className="inline-flex items-center gap-1.5 font-mono">
          <Users className="size-3.5 text-google-blue" />
          Registered Students
        </span>
        <span className="font-mono font-bold text-foreground">
          {participantCount}
          {maxParticipants ? ` / ${maxParticipants}` : ""}
        </span>
      </div>

      {successMsg ? (
        <div className="flex items-center gap-2 rounded-lg border border-google-green/30 bg-google-green/10 p-2.5 text-[0.72rem] font-medium text-google-green">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      ) : null}

      {error ? (
        <span className="text-[0.7rem] text-google-red dark:text-google-red-light font-medium text-center">
          {error}
        </span>
      ) : null}

      {/* 1. After End Time: Session Completed */}
      {lifecycle.status === "completed" ? (
        <Button size="lg" fullWidth variant="outline" disabled>
          Session Completed
        </Button>
      ) : registered && lifecycle.canJoinMeet ? (
        /* 2. Registered & within 10m before start OR during session: Join Google Meet */
        <Button
          size="lg"
          fullWidth
          disabled={joiningMeet}
          onClick={handleJoinMeet}
          className="bg-google-red hover:bg-google-red-dark text-white shadow-glow-red"
          rightIcon={
            joiningMeet ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Video className="size-4" />
            )
          }
        >
          {joiningMeet ? "Opening Google Meet..." : "Join Google Meet"}
        </Button>
      ) : registered ? (
        /* 3. Upcoming (>10m before start) & already registered: Registered */
        <div className="flex flex-col gap-2">
          <Button
            size="lg"
            fullWidth
            variant="outline"
            disabled={loading}
            rightIcon={<Check className="size-4 text-google-green" />}
          >
            Registered
          </Button>
          <button
            type="button"
            disabled={loading}
            onClick={handleCancel}
            className="text-center font-mono text-[0.68rem] text-foreground-subtle hover:text-google-red transition-colors"
          >
            {loading ? "Cancelling registration..." : "Cancel registration"}
          </button>
        </div>
      ) : (
        /* 4. Upcoming or Live & not registered: Register Now (never expose Meet link) */
        <Button
          size="lg"
          fullWidth
          variant="primary"
          disabled={loading}
          onClick={handleRegister}
          rightIcon={loading ? <Loader2 className="size-4 animate-spin" /> : undefined}
        >
          {loading ? "Registering..." : "Register Now"}
        </Button>
      )}

      {showHelperText ? (
        <p className="text-center text-[0.7rem] text-foreground-subtle leading-tight">
          {lifecycle.status === "completed"
            ? "This technical session has concluded."
            : registered && lifecycle.canJoinMeet
            ? "Meet link opens in a new tab. Please use your SECE student Google account."
            : "Google Meet link unlocks 10 minutes before the session starts for registered attendees."}
        </p>
      ) : null}
    </div>
  );
}
