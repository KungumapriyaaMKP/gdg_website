import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Student Management",
};

export default async function AdminStudentsPage() {
  const auth = await getAuthContext();
  if (!auth.isStaff) {
    redirect(auth.user ? "/dashboard" : "/login");
  }
  const supabase = await createClient();

  const { data: students } = await supabase
    .from("profiles")
    .select("*, registrations:session_registrations(count)")
    .eq("role", "student")
    .order("created_at", { ascending: false });

  const studentList = students ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Student Management
          </h1>
          <p className="text-xs text-foreground-muted mt-1">
            Registered chapter members, academic departments, and workshop participation history.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 font-mono text-xs text-foreground">
          <GraduationCap className="size-4 text-google-blue" />
          <span>Total Registered: {studentList.length}</span>
        </div>
      </div>

      {/* Students Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-elevated font-mono uppercase text-foreground-muted">
              <tr>
                <th className="px-6 py-3.5">Student Name</th>
                <th className="px-6 py-3.5">Email</th>
                <th className="px-6 py-3.5">Department</th>
                <th className="px-6 py-3.5">Year</th>
                <th className="px-6 py-3.5">Registered RSVPs</th>
                <th className="px-6 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {studentList.length > 0 ? (
                studentList.map((stu) => (
                  <tr key={stu.id} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="px-6 py-4 font-semibold text-foreground">
                      {stu.full_name}
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted">
                      {stu.email}
                    </td>
                    <td className="px-6 py-4 text-foreground-muted">
                      {stu.department ?? "General"}
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground-muted">
                      {stu.academic_year ? `Year ${stu.academic_year}` : "N/A"}
                    </td>
                    <td className="px-6 py-4 font-mono text-google-blue">
                      {stu.registrations?.[0]?.count ?? 0} sessions
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] uppercase ${
                          stu.is_active
                            ? "bg-google-green/10 text-google-green border border-google-green/30"
                            : "bg-google-red/10 text-google-red border border-google-red/30"
                        }`}
                      >
                        {stu.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-foreground-muted">
                    No registered students found yet. Students sign up at /register with their @sece.ac.in email.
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
