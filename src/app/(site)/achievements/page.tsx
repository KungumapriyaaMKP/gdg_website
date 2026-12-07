import type { Metadata } from "next";
import { Award, Calendar } from "lucide-react";
import { XpLeaderboard } from "@/components/achievements/XpLeaderboard";
import { Container } from "@/components/shared/Container";
import { SafeImage } from "@/components/shared/SafeImage";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getPublicAchievements } from "@/lib/services/achievements";
import { getStudentXpLeaderboard } from "@/lib/services/leaderboard";

export const metadata: Metadata = {
  title: "Achievements & Milestones",
  description: "Recognitions, national hackathon podium finishes, and community milestones of GDG on Campus SECE.",
};

export default async function AchievementsPage() {
  const [achievements, leaderboard] = await Promise.all([
    getPublicAchievements(),
    getStudentXpLeaderboard(25).catch(() => []),
  ]);

  return (
    <div className="py-12 md:py-20">
      <Container className="flex flex-col gap-16">
        {/* XP Leaderboard Section */}
        <div className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Student XP Leaderboard"
            title="Top Builders & Contributors"
            description="Students earn XP for every GDG SECE event and live session they register for and attend."
            accent="blue"
          />
          <XpLeaderboard entries={leaderboard} />
        </div>

        {/* Community Accolades Section */}
        <div className="flex flex-col gap-10 border-t border-border pt-12">
          <SectionHeading
            eyebrow="Community Accolades"
            title="Achievements & Wins"
            description="Celebrating hackathon victories, open-source recognitions, and community excellence by our members."
            accent="yellow"
          />

        {achievements.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface shadow-soft transition-all duration-300 hover:border-google-yellow/40 hover:-translate-y-1"
              >
                {item.image_url ? (
                  <div className="relative aspect-video w-full overflow-hidden bg-surface-elevated">
                    <SafeImage
                      src={item.image_url}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    {item.rank_or_award ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-google-yellow/30 bg-google-yellow/10 px-2.5 py-0.5 font-mono text-[0.65rem] font-bold text-google-yellow-dark dark:text-google-yellow mb-2">
                        <Award className="size-3" />
                        {item.rank_or_award}
                      </span>
                    ) : null}

                    <h3 className="font-display font-bold text-lg text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-foreground-muted leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-foreground-subtle">
                    <span>{item.recipient_name ?? "SECE Team"}</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3 text-google-yellow" />
                      {item.date_awarded}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center text-sm text-foreground-muted">
            No achievements published yet.
          </div>
        )}
        </div>
      </Container>
    </div>
  );
}
