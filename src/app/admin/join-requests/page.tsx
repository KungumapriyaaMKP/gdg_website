import type { Metadata } from "next";
import { UserCheck } from "lucide-react";
import { getAdminJoinRequests } from "@/lib/services/join-requests";

export const metadata: Metadata = {
  title: "Join Requests",
};

export default async function AdminJoinRequestsPage() {
  const requests = await getAdminJoinRequests().catch(() => []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Community Join Requests
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Review incoming student applications, evaluate technical interests, and update status.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 font-mono text-xs text-foreground">
          <UserCheck className="size-4 text-google-red" />
          <span>Applications: {requests.length}</span>
        </div>
      </div>

      {/* Requests Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-elevated font-mono uppercase text-foreground-muted">
              <tr>
                <th className="px-6 py-3.5">Applicant</th>
                <th className="px-6 py-3.5">Department & Year</th>
                <th className="px-6 py-3.5">Register No.</th>
                <th className="px-6 py-3.5">Domains of Interest</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Applied Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {requests.length > 0 ? (
                requests.map((req) => (
                  <tr key={req.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">{req.full_name}</div>
                      <div className="font-mono text-[0.7rem] text-foreground-muted">{req.email}</div>
                    </td>
                    <td className="px-6 py-4 text-foreground-muted">
                      {req.department} (Yr {req.year_of_study})
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted">
                      {req.register_number}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {req.domains_of_interest.map((d) => (
                          <span
                            key={d}
                            className="rounded-full bg-surface-elevated border border-border px-2 py-0.5 font-mono text-[0.65rem] text-foreground-subtle"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] uppercase ${
                          req.status === "accepted"
                            ? "bg-google-green/10 text-google-green border border-google-green/30"
                            : req.status === "pending"
                            ? "bg-google-yellow/10 text-google-yellow border border-google-yellow/30"
                            : "bg-surface-elevated text-foreground-muted border border-border"
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-foreground-muted whitespace-nowrap">
                      {new Date(req.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-foreground-muted">
                    No join requests submitted yet. Prospective students apply at /join.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
