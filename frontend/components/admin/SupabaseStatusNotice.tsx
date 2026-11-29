import { CircleAlert, CircleCheck } from "lucide-react";

import { cn } from "@/lib/utils/cn";

/** Communicates whether the Supabase environment is wired up. Never reveals values. */
export function SupabaseStatusNotice({ configured }: { configured: boolean }) {
  const Icon = configured ? CircleCheck : CircleAlert;

  return (
    <div
      role="status"
      className={cn(
        "flex gap-4 rounded-lg border bg-surface p-5",
        configured ? "border-google-green/40" : "border-google-yellow/40",
      )}
    >
      <Icon
        aria-hidden
        className={cn("mt-0.5 size-5 shrink-0", configured ? "text-google-green" : "text-google-yellow")}
      />
      <div className="flex flex-col gap-1.5 text-sm">
        <p className="font-medium text-foreground">
          {configured ? "Supabase connection configured" : "Supabase is not configured yet"}
        </p>
        <p className="text-foreground-muted">
          {configured ? (
            "Environment variables are present. Authentication screens will be enabled in the next phase."
          ) : (
            <>
              Copy <code className="font-mono text-foreground">.env.example</code> to{" "}
              <code className="font-mono text-foreground">.env.local</code> and set{" "}
              <code className="font-mono text-foreground">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="font-mono text-foreground">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
