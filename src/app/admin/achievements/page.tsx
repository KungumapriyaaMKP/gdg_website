import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminAchievements } from "@/lib/services/achievements";

export const metadata: Metadata = {
  title: "Achievements Management",
};

export default async function AdminAchievementsPage() {
  const achievements = await getAdminAchievements().catch(() => []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Awards & Chapter Achievements
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Showcase hackathon trophies, recognition awards, and chapter milestones on /achievements.
          </p>
        </div>

        <Link
          href="/admin/achievements/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-google-blue/90 shadow-soft transition-colors"
        >
          <Plus className="size-4" />
          <span>Add Achievement</span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.length > 0 ? (
          achievements.map((ach) => (
            <div
              key={ach.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-soft"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[0.65rem] uppercase text-google-yellow">
                    {ach.date_awarded}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[0.65rem] uppercase ${
                      ach.status === "published"
                        ? "bg-google-green/10 text-google-green border border-google-green/30"
                        : "bg-surface-elevated text-foreground-muted border border-border"
                    }`}
                  >
                    {ach.status}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-foreground">
                  {ach.title}
                </h3>
                <p className="text-xs text-foreground-muted mt-1 line-clamp-2">
                  {ach.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-mono">
                <span className="text-foreground-subtle">{ach.rank_or_award ?? "Recognition"}</span>
                <Link
                  href={`/admin/achievements/${ach.id}/edit`}
                  className="text-google-blue hover:underline"
                >
                  Edit &rarr;
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-2xl border border-dashed border-border py-12 text-center text-xs text-foreground-muted">
            No achievements logged yet. Click &quot;Add Achievement&quot; to showcase chapter accomplishments.
          </div>
        )}
      </div>
    </div>
  );
}
