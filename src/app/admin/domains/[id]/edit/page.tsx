import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DomainForm } from "@/components/admin/DomainForm";
import type { DomainRow } from "@/lib/services/domains";

export const metadata: Metadata = {
  title: "Edit Domain Track | Admin",
};

interface EditDomainPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditDomainPage({ params }: EditDomainPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: domain } = await supabase
    .from("domains")
    .select("*")
    .eq("id", id)
    .single();

  if (!domain) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Edit Domain Track: {domain.name}
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Update curriculum scope, accent color, and publication status.
        </p>
      </div>

      <DomainForm initialData={domain as DomainRow} />
    </div>
  );
}
