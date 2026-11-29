import { cn } from "@/lib/utils/cn";
import type { EventCategory, EventRegistrationStatus, GoogleColor } from "@/types";

export const CATEGORY_COLORS: Record<EventCategory, { bg: string; text: string; dot: string; color: GoogleColor }> = {
  Workshops: {
    bg: "bg-google-blue/10 border-google-blue/20",
    text: "text-google-blue dark:text-google-blue-light",
    dot: "bg-google-blue",
    color: "blue",
  },
  Hackathons: {
    bg: "bg-google-red/10 border-google-red/20",
    text: "text-google-red dark:text-google-red-light",
    dot: "bg-google-red",
    color: "red",
  },
  "Technical Sessions": {
    bg: "bg-google-yellow/10 border-google-yellow/20",
    text: "text-google-yellow-dark dark:text-google-yellow-light",
    dot: "bg-google-yellow",
    color: "yellow",
  },
  "Industry Connect": {
    bg: "bg-google-green/10 border-google-green/20",
    text: "text-google-green dark:text-google-green-light",
    dot: "bg-google-green",
    color: "green",
  },
  "Community Meetups": {
    bg: "bg-purple-500/10 border-purple-500/20",
    text: "text-purple-600 dark:text-purple-400",
    dot: "bg-purple-500",
    color: "blue",
  },
  Competitions: {
    bg: "bg-google-yellow/10 border-google-yellow/20",
    text: "text-google-yellow-dark dark:text-google-yellow",
    dot: "bg-google-yellow",
    color: "yellow",
  },
};

export function CategoryBadge({
  category,
  className,
}: {
  category: EventCategory;
  className?: string;
}) {
  const meta = CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Workshops;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[0.7rem] font-medium tracking-wide",
        meta.bg,
        meta.text,
        className
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", meta.dot)} />
      {category}
    </span>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: EventRegistrationStatus;
  className?: string;
}) {
  const config = {
    open: {
      label: "Registration Open",
      bg: "bg-google-green/10 border-google-green/30 text-google-green dark:text-google-green-light",
      dot: "bg-google-green animate-pulse-dot",
    },
    closed: {
      label: "Registration Closed",
      bg: "bg-foreground-subtle/10 border-border text-foreground-muted",
      dot: "bg-foreground-subtle",
    },
    coming_soon: {
      label: "Coming Soon",
      bg: "bg-google-yellow/10 border-google-yellow/30 text-google-yellow-dark dark:text-google-yellow",
      dot: "bg-google-yellow",
    },
  }[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[0.68rem] font-medium uppercase tracking-wider backdrop-blur-sm",
        config.bg,
        className
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}

export function formatEventDate(dateString: string): string {
  try {
    const [year, month, day] = dateString.split("-").map(Number);
    if (!year || !month || !day) return dateString;
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}
