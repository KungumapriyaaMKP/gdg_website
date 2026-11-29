"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useTheme } from "@/components/shared/ThemeProvider";
import { cn } from "@/lib/utils/cn";

const emptySubscribe = () => () => {};

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className={cn("size-9 rounded-full border border-border bg-surface/50", className)} />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className={cn(
        "relative inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-all duration-200 hover:border-foreground-subtle hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-ring",
        className
      )}
    >
      {theme === "dark" ? (
        <Sun className="size-4 text-google-yellow transition-transform duration-200 hover:rotate-45" />
      ) : (
        <Moon className="size-4 text-google-blue transition-transform duration-200 hover:-rotate-12" />
      )}
    </button>
  );
}
