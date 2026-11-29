import { Container } from "@/components/shared/Container";

/**
 * Instant Suspense fallback for public pages so route transitions feel immediate (< 16ms)
 * while dynamic or uncached server payloads stream in.
 */
export default function SiteLoading() {
  return (
    <div className="py-12 md:py-20">
      <Container className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <div className="h-4 w-28 animate-pulse rounded-full bg-surface-elevated" />
          <div className="h-9 w-72 animate-pulse rounded-xl bg-surface-elevated" />
          <div className="h-4 w-full max-w-xl animate-pulse rounded-lg bg-surface-elevated" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex h-60 flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-soft"
            >
              <div className="space-y-3">
                <div className="h-4 w-20 animate-pulse rounded-full bg-surface-elevated" />
                <div className="h-6 w-3/4 animate-pulse rounded-lg bg-surface-elevated" />
                <div className="h-4 w-full animate-pulse rounded-lg bg-surface-elevated" />
              </div>
              <div className="h-8 w-28 animate-pulse rounded-xl bg-surface-elevated" />
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
