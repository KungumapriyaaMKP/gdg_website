import type { SessionLiveState } from "@/types";

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000; // Asia/Kolkata = UTC+05:30

/**
 * Validates whether a provided string is a valid Google Meet URL.
 */
export function isValidGoogleMeetUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      (parsed.hostname === "meet.google.com" || parsed.hostname === "meet.google.com/") &&
      parsed.pathname.length > 1
    );
  } catch {
    return false;
  }
}

/**
 * Parses a time string in PostgreSQL `time` format (`HH:MM:SS`, `HH:MM:SS.sss`),
 * 24-hour `HH:MM`, or 12-hour `HH:MM AM/PM` (`HH:MM:SS AM/PM`) into `{ hours, minutes, seconds }`.
 */
export function parseSessionTimeOfDay(timeStr: string): {
  hours: number;
  minutes: number;
  seconds: number;
} | null {
  if (!timeStr) return null;
  const cleaned = timeStr.trim();

  // Match HH:MM, HH:MM:SS, HH:MM:SS.sss with optional AM/PM and optional timezone suffix
  const match = cleaned.match(
    /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(AM|PM)?(?:[+-]\d{2}:?\d{2}|Z)?$/i
  );
  if (!match) return null;

  let hours = parseInt(match[1] ?? "0", 10);
  const minutes = parseInt(match[2] ?? "0", 10);
  const seconds = parseInt(match[3] ?? "0", 10);
  const meridiem = match[4]?.toUpperCase();

  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    Number.isNaN(seconds) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59 ||
    seconds < 0 ||
    seconds > 59
  ) {
    return null;
  }

  return { hours, minutes, seconds };
}

/**
 * Converts a session's `sessionDate` (`YYYY-MM-DD`), `startTime`, and `endTime`
 * in `Asia/Kolkata` (IST, UTC+05:30) into exact UTC epoch timestamps (`startAtMs`, `endAtMs`, `joinWindowStartMs`).
 * Automatically handles sessions crossing midnight (`endTime <= startTime`).
 */
export function getSessionTimestampsIST(
  sessionDate: string,
  startTime: string,
  endTime: string
): {
  startAtMs: number;
  endAtMs: number;
  joinWindowStartMs: number;
} | null {
  if (!sessionDate) return null;

  const datePart = sessionDate.trim().slice(0, 10);
  const parts = datePart.split("-").map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];

  if (!year || !month || !day) return null;

  const startParsed = parseSessionTimeOfDay(startTime);
  const endParsed = parseSessionTimeOfDay(endTime);
  if (!startParsed || !endParsed) return null;

  const startAtMs =
    Date.UTC(
      year,
      month - 1,
      day,
      startParsed.hours,
      startParsed.minutes,
      startParsed.seconds
    ) - IST_OFFSET_MS;

  let endAtMs =
    Date.UTC(
      year,
      month - 1,
      day,
      endParsed.hours,
      endParsed.minutes,
      endParsed.seconds
    ) - IST_OFFSET_MS;

  // If end time is earlier than or equal to start time, the session crosses midnight into the next day
  if (endAtMs <= startAtMs) {
    endAtMs += 24 * 60 * 60 * 1000;
  }

  // 10-minute-before-start join window for registered students
  const joinWindowStartMs = startAtMs - 10 * 60 * 1000;

  return {
    startAtMs,
    endAtMs,
    joinWindowStartMs,
  };
}

export interface SessionLifecycleInfo {
  /**
   * Strict session status:
   * - `upcoming`: now < startAt
   * - `live`: now >= startAt && now <= endAt
   * - `completed`: now > endAt
   */
  status: SessionLiveState;
  /**
   * True when `now >= startAt - 10 minutes` AND `now <= endAt`.
   * Registered students can retrieve and join the Google Meet link during this window.
   */
  canJoinMeet: boolean;
  /** True when within the 10-minute pre-start join window (`startAt - 10m <= now < startAt`). */
  isWithinPreStartJoinWindow: boolean;
  startAtMs: number;
  endAtMs: number;
  joinWindowStartMs: number;
}

/**
 * Computes full session lifecycle state in `Asia/Kolkata` (IST).
 * Deterministic across all server and browser timezones.
 */
export function computeSessionLifecycle(
  sessionDate: string,
  startTime: string,
  endTime: string,
  _timezone = "Asia/Kolkata",
  nowMs: number = Date.now()
): SessionLifecycleInfo {
  void _timezone;
  const bounds = getSessionTimestampsIST(sessionDate, startTime, endTime);

  if (!bounds) {
    return {
      status: "upcoming",
      canJoinMeet: false,
      isWithinPreStartJoinWindow: false,
      startAtMs: 0,
      endAtMs: 0,
      joinWindowStartMs: 0,
    };
  }

  const { startAtMs, endAtMs, joinWindowStartMs } = bounds;

  let status: SessionLiveState;
  if (nowMs < startAtMs) {
    status = "upcoming";
  } else if (nowMs >= startAtMs && nowMs <= endAtMs) {
    status = "live";
  } else {
    status = "completed";
  }

  const canJoinMeet = nowMs >= joinWindowStartMs && nowMs <= endAtMs;
  const isWithinPreStartJoinWindow = nowMs >= joinWindowStartMs && nowMs < startAtMs;

  return {
    status,
    canJoinMeet,
    isWithinPreStartJoinWindow,
    startAtMs,
    endAtMs,
    joinWindowStartMs,
  };
}

/**
 * Computes whether a session is `upcoming`, `live`, or `completed` in Asia/Kolkata (IST).
 * - Current time < start time: `upcoming`
 * - Current time >= start time AND current time <= end time: `live`
 * - Current time > end time: `completed`
 */
export function computeSessionLiveState(
  sessionDate: string,
  startTime: string,
  endTime: string,
  timezone = "Asia/Kolkata",
  nowMs: number = Date.now()
): SessionLiveState {
  return computeSessionLifecycle(sessionDate, startTime, endTime, timezone, nowMs).status;
}

/**
 * Formats a database time string (`23:30:00` or `23:30`) into clean `23:30` (HH:MM) display format.
 */
export function formatSessionTimeIST(timeStr: string): string {
  const parsed = parseSessionTimeOfDay(timeStr);
  if (!parsed) return timeStr;
  const hh = String(parsed.hours).padStart(2, "0");
  const mm = String(parsed.minutes).padStart(2, "0");
  return `${hh}:${mm}`;
}
