import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AchievementForm } from "@/components/admin/AchievementForm";
import type { AchievementRow } from "@/lib/services/achievements";

export const metadata: Metadata = {
  title: "Edit Achievement | Admin",
};

interface EditAchievementPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAchievementPage({ params }: EditAchievementPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: achievement } = await supabase
    .from("achievements")
    .select("*")
    .eq("id", id)
    .single();

  if (!achievement) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Edit Achievement: {achievement.title}
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Modify award title, certificate image, rank, and visibility status.
        </p>
      </div>

      <AchievementForm initialData={achievement as AchievementRow} />
    </div>
  );
}
