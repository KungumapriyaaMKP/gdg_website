"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/lib/actions/auth-actions";

export function LogoutButton({
  className = "",
  variant = "ghost",
}: {
  className?: string;
  variant?: "ghost" | "button";
}) {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    await signOutAction();
  };

  if (variant === "button") {
    return (
      <button
        type="button"
        disabled={loading}
        onClick={handleLogout}
        className={`inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 font-mono text-xs font-semibold text-foreground-muted hover:border-google-red/40 hover:text-google-red transition-all ${className}`}
      >
        <LogOut className="size-3.5" />
        <span>{loading ? "Signing out..." : "Sign Out"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleLogout}
      className={`inline-flex items-center gap-1.5 font-mono text-xs text-foreground-muted hover:text-google-red transition-colors ${className}`}
      title="Sign out of your session"
    >
      <LogOut className="size-3.5" />
      <span>{loading ? "Signing out..." : "Sign Out"}</span>
    </button>
  );
}
