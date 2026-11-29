"use client";

import { useRouter } from "next/navigation";
import { InteractiveTravelCard } from "@/components/ui/3d-card";
import type { DomainRow } from "@/lib/services/domains";

function resolveDomainImage(domain: DomainRow): string {
  const key = `${domain.slug} ${domain.name}`.toLowerCase();
  if (key.includes("ai") || key.includes("machine")) {
    return "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=720&q=75";
  }
  if (key.includes("web") || key.includes("app")) {
    return "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=720&q=75";
  }
  if (key.includes("cloud") || key.includes("devops")) {
    return "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=720&q=75";
  }
  if (key.includes("competitive") || key.includes("algorithm")) {
    return "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=720&q=75";
  }
  if (key.includes("cyber") || key.includes("security")) {
    return "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=720&q=75";
  }
  if (key.includes("photo") || key.includes("design")) {
    return "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=720&q=75";
  }
  if (key.includes("outreach") || key.includes("marketing")) {
    return "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=720&q=75";
  }
  if (key.includes("event") || key.includes("content")) {
    return "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=720&q=75";
  }
  return "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=720&q=75";
}

export function DomainCard3D({
  domain,
  categoryLabel,
}: {
  domain: DomainRow;
  categoryLabel: string;
}) {
  const router = useRouter();

  return (
    <div style={{ perspective: "1000px" }} className="w-full">
      <InteractiveTravelCard
        title={domain.name}
        subtitle={domain.short_description || categoryLabel}
        imageUrl={resolveDomainImage(domain)}
        actionText="Join This Domain"
        href="/join"
        onActionClick={() => router.push("/join")}
      />
    </div>
  );
}
