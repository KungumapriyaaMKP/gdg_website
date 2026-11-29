import type { Metadata } from "next";
import { AchievementForm } from "@/components/admin/AchievementForm";

export const metadata: Metadata = {
  title: "Add Achievement | Admin",
};

export default function CreateAchievementPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Log Chapter Achievement
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Record hackathon victories, student accolades, and national milestones.
        </p>
      </div>

      <AchievementForm />
    </div>
  );
}
