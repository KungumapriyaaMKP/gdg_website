"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, RefreshCw } from "lucide-react";
import { syncOfficialDomainsAction } from "@/lib/actions/admin-content-actions";

export function SyncOfficialDomainsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [synced, setSynced] = useState(false);

  const handleSync = async () => {
    setLoading(true);
    setSynced(false);
    try {
      await syncOfficialDomainsAction();
      setSynced(true);
      setTimeout(() => setSynced(false), 3000);
      router.refresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to sync official domains.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSync}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 font-mono text-xs font-medium text-foreground hover:border-google-blue/40 hover:bg-surface-elevated shadow-soft transition-colors disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin text-google-blue" />
      ) : synced ? (
        <Check className="size-3.5 text-google-green" />
      ) : (
        <RefreshCw className="size-3.5 text-google-blue" />
      )}
      <span>{synced ? "8 Domains Synced" : "Sync 8 Official Domains"}</span>
    </button>
  );
}
