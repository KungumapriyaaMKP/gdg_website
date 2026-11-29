"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Crown, Flame, Medal, PartyPopper, Sparkles, Trophy, Zap } from "lucide-react";

const CONFETTI_COLORS = ["#4285F4", "#EA4335", "#FBBC04", "#34A853"];
const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: ((i % 2 === 0 ? 1 : -1) * (25 + ((i * 19) % 140))),
  y: -(60 + ((i * 23) % 130)),
  rotate: (i * 47) % 360,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
  delay: (i % 6) * 0.04,
}));

function ConfettiBurst({ burstKey }: { burstKey: number }) {
  return (
    <div
      key={burstKey}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-12 z-30 flex justify-center overflow-visible"
    >
      {CONFETTI_PIECES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
          animate={{
            opacity: [1, 1, 0],
            x: p.x,
            y: [0, p.y, p.y + 90],
            scale: [0.4, 1.1, 0.8],
            rotate: p.rotate,
          }}
          transition={{ duration: 1.4, delay: p.delay, ease: "easeOut" }}
          className="absolute size-2.5 rounded-sm"
          style={{ backgroundColor: p.color }}
        />
      ))}
    </div>
  );
}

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

const XP_RULES = {
  eventAttended: 100,
  eventRegistered: 50,
  sessionAttended: 75,
  sessionRegistered: 30,
} as const;

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function XpLeaderboard({ entries }: { entries: LeaderboardEntry[] }) {
  const [burstKey, setBurstKey] = useState(0);
  const topThree = entries.slice(0, 3);
  const maxXp = Math.max(entries[0]?.xp ?? 100, 100);

  // Podium order: [2nd (left), 1st (center), 3rd (right)]
  const podiumSlots =
    topThree.length === 3
      ? [
          { entry: topThree[1]!, rank: 2 },
          { entry: topThree[0]!, rank: 1 },
          { entry: topThree[2]!, rank: 3 },
        ]
      : topThree.map((entry, idx) => ({ entry, rank: idx + 1 }));

  return (
    <section className="flex flex-col gap-10">
      {/* XP Rules Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface/90 p-4 sm:px-6 shadow-soft backdrop-blur-sm"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-google-yellow/15 text-google-yellow-dark dark:text-google-yellow">
            <Zap className="size-5" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-foreground">
              How XP Works
            </p>
            <p className="text-xs text-foreground-muted">
              Earn XP automatically when you register and attend GDG SECE events &amp; sessions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 font-mono text-[0.7rem]">
          <span className="rounded-full border border-google-green/30 bg-google-green/10 px-3 py-1 text-google-green">
            +{XP_RULES.eventAttended} XP Event Attended
          </span>
          <span className="rounded-full border border-google-blue/30 bg-google-blue/10 px-3 py-1 text-google-blue">
            +{XP_RULES.sessionAttended} XP Session Attended
          </span>
          <span className="rounded-full border border-google-yellow/35 bg-google-yellow/10 px-3 py-1 text-google-yellow-dark dark:text-google-yellow">
            +{XP_RULES.eventRegistered} XP Event Reg
          </span>
          <span className="rounded-full border border-border bg-surface-elevated px-3 py-1 text-foreground-muted">
            +{XP_RULES.sessionRegistered} XP Session Reg
          </span>
        </div>
      </motion.div>

      {entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-foreground-muted">
          No student XP recorded yet. Register and attend an event or live session to climb the leaderboard!
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-surface via-surface to-surface-elevated/70 p-6 sm:p-10 shadow-elevated">
          <ConfettiBurst burstKey={burstKey} />
          <div className="relative z-20 flex justify-end">
            <button
              type="button"
              onClick={() => setBurstKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/90 px-3 py-1 font-mono text-[0.7rem] font-semibold text-foreground-muted shadow-soft transition-colors hover:border-google-yellow/50 hover:text-foreground"
            >
              <PartyPopper className="size-3.5 text-google-yellow" />
              <span>Pop Confetti</span>
            </button>
          </div>
          {/* Subtle Google ambient glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-google-blue/15 blur-3xl"
          />

          {/* 3D Stepped Podium */}
          <div className="relative z-10 mx-auto grid max-w-4xl grid-cols-1 gap-6 pt-4 md:grid-cols-3 md:items-end md:gap-4">
            {podiumSlots.map(({ entry, rank }) => {
              const isFirst = rank === 1;
              const isSecond = rank === 2;

              const pedestalHeight = isFirst
                ? "md:h-52"
                : isSecond
                  ? "md:h-40"
                  : "md:h-32";

              const pedestalGradient = isFirst
                ? "from-google-yellow/30 via-google-yellow/15 to-google-yellow/5 border-google-yellow/40"
                : isSecond
                  ? "from-google-blue/25 via-google-blue/10 to-google-blue/5 border-google-blue/35"
                  : "from-google-green/25 via-google-green/10 to-google-green/5 border-google-green/35";

              const badgeStyle = isFirst
                ? "bg-google-yellow text-neutral-950 shadow-md"
                : isSecond
                  ? "bg-google-blue text-white shadow-md"
                  : "bg-google-green text-white shadow-md";

              const ringStyle = isFirst
                ? "border-google-yellow ring-4 ring-google-yellow/20"
                : isSecond
                  ? "border-google-blue ring-4 ring-google-blue/20"
                  : "border-google-green ring-4 ring-google-green/20";

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 160,
                    damping: 18,
                    delay: isFirst ? 0.1 : isSecond ? 0.2 : 0.3,
                  }}
                  className={`flex flex-col items-center ${isFirst ? "md:order-2" : isSecond ? "md:order-1" : "md:order-3"}`}
                >
                  {/* Floating Avatar & Trophy */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: isFirst ? 3.2 : 3.8,
                      ease: "easeInOut",
                    }}
                    className="relative mb-3 flex flex-col items-center"
                  >
                    <div
                      className={`mb-2 inline-flex items-center gap-1 rounded-full px-3 py-0.5 font-mono text-[0.7rem] font-bold ${badgeStyle}`}
                    >
                      {isFirst ? (
                        <Crown className="size-3.5" />
                      ) : isSecond ? (
                        <Trophy className="size-3.5" />
                      ) : (
                        <Medal className="size-3.5" />
                      )}
                      <span>NO.{rank}</span>
                    </div>

                    <div
                      className={`flex size-16 items-center justify-center rounded-full border-2 bg-surface font-display text-lg font-bold text-foreground shadow-soft ${ringStyle}`}
                    >
                      {getInitials(entry.fullName)}
                    </div>
                  </motion.div>

                  <h3 className="font-display text-base font-bold text-foreground line-clamp-1">
                    {entry.fullName}
                  </h3>
                  <p className="font-mono text-[0.7rem] text-foreground-muted mb-3">
                    {entry.department}
                    {entry.academicYear ? ` · Y${entry.academicYear}` : ""}
                  </p>

                  {/* Stepped Pedestal */}
                  <div
                    className={`relative flex w-full flex-col items-center justify-between overflow-hidden rounded-t-2xl border border-b-0 bg-gradient-to-b p-4 ${pedestalHeight} ${pedestalGradient}`}
                  >
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-surface/90 px-3 py-1 backdrop-blur-sm">
                      <Flame className="size-3.5 text-google-red" />
                      <span className="font-mono text-xs font-bold text-foreground">
                        {entry.xp} XP
                      </span>
                    </div>

                    <span
                      aria-hidden
                      className="font-display text-5xl font-black tracking-tighter text-foreground/10 select-none"
                    >
                      {rank}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Ranked List */}
          <div className="relative z-20 overflow-hidden rounded-2xl border border-border bg-surface/95 shadow-soft backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-border bg-surface-elevated/80 px-6 py-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-google-blue" />
                <span className="font-display text-xs font-bold uppercase tracking-wider text-foreground">
                  Rank &amp; User
                </span>
              </div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                Points (XP)
              </span>
            </div>

            <div className="divide-y divide-border/70">
              {entries.map((entry, idx) => {
                const rank = idx + 1;
                const pct = Math.min(100, Math.round((entry.xp / maxXp) * 100));
                const rowAccent =
                  rank === 1
                    ? "bg-google-yellow/5"
                    : rank === 2
                      ? "bg-google-blue/5"
                      : rank === 3
                        ? "bg-google-green/5"
                        : "";

                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.4) }}
                    className={`flex flex-col gap-3 px-6 py-4 transition-colors hover:bg-surface-elevated/60 sm:flex-row sm:items-center sm:justify-between ${rowAccent}`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="w-7 font-mono text-sm font-bold text-foreground-subtle">
                        #{rank}
                      </span>
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated font-display text-xs font-bold text-foreground">
                        {getInitials(entry.fullName)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-foreground">
                            {entry.fullName}
                          </p>
                          <span className="rounded-full border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[0.6rem] font-semibold text-foreground-muted">
                            Lv.{entry.level}
                          </span>
                        </div>
                        <p className="font-mono text-[0.7rem] text-foreground-muted">
                          {entry.badgeTitle} · {entry.department}
                          {entry.academicYear ? ` · Year ${entry.academicYear}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:w-72">
                      <div className="flex-1">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-elevated">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
                            className="h-full rounded-full bg-gradient-to-r from-google-blue via-google-green to-google-yellow"
                          />
                        </div>
                      </div>
                      <span className="w-20 text-right font-mono text-xs font-bold text-foreground">
                        {entry.xp} XP
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
