/**
 * Instant Suspense streaming skeleton for Admin Console transitions.
 */
export default function AdminLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-52 animate-pulse rounded-xl bg-surface-elevated" />
          <div className="h-4 w-80 animate-pulse rounded-lg bg-surface-elevated" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-xl bg-surface-elevated" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-border bg-surface p-5 shadow-soft"
          />
        ))}
      </div>

      <div className="h-72 animate-pulse rounded-2xl border border-border bg-surface shadow-soft" />
    </div>
  );
}
