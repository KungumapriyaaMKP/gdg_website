import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Admin Console", template: "%s | Admin Console" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const profile = await getCurrentProfile();
  const role = profile?.role;
  const isStaff = role === "super_admin" || role === "admin" || role === "editor";

  if (!isStaff) {
    redirect("/dashboard");
  }

  return (
    <AdminShell userEmail={user.email ?? "admin@sece.ac.in"} userRole={role ?? "staff"}>
      {children}
    </AdminShell>
  );
}
