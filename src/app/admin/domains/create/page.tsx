import type { Metadata } from "next";
import { DomainForm } from "@/components/admin/DomainForm";

export const metadata: Metadata = {
  title: "Create Domain Track | Admin",
};

export default function CreateDomainPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Create New Domain Track
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Establish a technical track with designated curriculum and community projects.
        </p>
      </div>

      <DomainForm />
    </div>
  );
}
