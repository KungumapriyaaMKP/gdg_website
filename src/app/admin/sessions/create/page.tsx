import type { Metadata } from "next";
import { getAdminDomains } from "@/lib/services/domains";
import { SessionForm } from "@/components/admin/SessionForm";

export const metadata: Metadata = {
  title: "Create Session | Admin",
};

export default async function CreateSessionPage() {
  const domains = await getAdminDomains().catch(() => []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Schedule Technical Session
        </h1>
        <p className="text-xs text-foreground-muted mt-1">
          Configure virtual masterclass, speaker bio, and protected Google Meet link.
        </p>
      </div>

      <SessionForm domains={domains} />
    </div>
  );
}
