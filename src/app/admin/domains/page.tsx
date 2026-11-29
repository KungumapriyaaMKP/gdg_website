import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { SyncOfficialDomainsButton } from "@/components/admin/SyncOfficialDomainsButton";
import {
  getAdminDomains,
  resolveDomainCategory,
  resolveDomainTags,
} from "@/lib/services/domains";

export const metadata: Metadata = {
  title: "Domains Management",
};

export default async function AdminDomainsPage() {
  const domains = await getAdminDomains().catch(() => []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Chapter Domains
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Curate Technical and Non-Technical tracks, descriptions, topic tags, and visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SyncOfficialDomainsButton />
          <Link
            href="/admin/domains/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-google-blue px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-google-blue/90 shadow-soft transition-colors"
          >
            <Plus className="size-4" />
            <span>New Domain</span>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {domains.length > 0 ? (
          domains.map((dom) => {
            const category = resolveDomainCategory(dom);
            const tags = resolveDomainTags(dom);
            return (
              <div
                key={dom.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-soft"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[0.65rem] uppercase text-google-blue">
                        #{dom.display_order}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[0.65rem] uppercase ${
                          category === "technical"
                            ? "bg-google-blue/10 text-google-blue border border-google-blue/30"
                            : "bg-google-yellow/10 text-google-yellow-dark dark:text-google-yellow border border-google-yellow/30"
                        }`}
                      >
                        {category === "technical" ? "Technical" : "Non-Technical"}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[0.65rem] uppercase ${
                        dom.status === "published"
                          ? "bg-google-green/10 text-google-green border border-google-green/30"
                          : "bg-surface-elevated text-foreground-muted border border-border"
                      }`}
                    >
                      {dom.status}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-foreground">
                    {dom.name}
                  </h3>
                  <p className="text-xs text-foreground-muted mt-1.5 line-clamp-2">
                    {dom.short_description}
                  </p>
                  {tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[0.65rem] text-foreground-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-mono">
                  <span className="text-foreground-subtle">/{dom.slug}</span>
                  <Link
                    href={`/admin/domains/${dom.id}/edit`}
                    className="text-google-blue hover:underline"
                  >
                    Edit Track &rarr;
                  </Link>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full rounded-2xl border border-dashed border-border py-12 text-center text-xs text-foreground-muted">
            No domains stored in the database table yet. Click &quot;Sync 8 Official Domains&quot; above to populate all 5 Technical and 3 Non-Technical domains immediately.
          </div>
        )}
      </div>
    </div>
  );
}
