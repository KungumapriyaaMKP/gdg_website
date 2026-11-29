import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BookOpen, GraduationCap, Mail, ShieldCheck, User } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "My Student Profile",
};

export const dynamic = "force-dynamic";

export default async function StudentProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/dashboard/profile");
  }

  const profile = await getCurrentProfile();

  return (
    <div className="py-10 md:py-16">
      <Container size="narrow" className="flex flex-col gap-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-medium text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>

        <SectionHeading
          as="h1"
          size="md"
          eyebrow="Student Identity"
          title="My Profile"
          description="Your verified Sri Eshwar College of Engineering GDG chapter membership profile."
          accent="green"
        />

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-full bg-google-blue/15 text-google-blue">
                <User className="size-7" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">
                  {profile?.full_name ?? user.email?.split("@")[0] ?? "Student"}
                </h2>
                <p className="font-mono text-xs text-foreground-muted">
                  {profile?.email ?? user.email}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-google-green/30 bg-google-green/10 px-3 py-1 font-mono text-xs font-semibold text-google-green">
              <ShieldCheck className="size-3.5" />
              Verified @sece.ac.in
            </span>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 size-4 text-google-blue shrink-0" />
              <div>
                <span className="block font-mono text-xs text-foreground-subtle">
                  College Email
                </span>
                <span className="font-medium text-foreground">
                  {profile?.email ?? user.email}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 size-4 text-google-red shrink-0" />
              <div>
                <span className="block font-mono text-xs text-foreground-subtle">
                  Department
                </span>
                <span className="font-medium text-foreground">
                  {profile?.department ?? "Not specified"}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <GraduationCap className="mt-0.5 size-4 text-google-yellow shrink-0" />
              <div>
                <span className="block font-mono text-xs text-foreground-subtle">
                  Academic Year
                </span>
                <span className="font-medium text-foreground">
                  {profile?.academic_year ? `Year ${profile.academic_year}` : "Undergraduate"}
                </span>
              </div>
            </div>
          </div>

          {profile?.areas_of_interest && profile.areas_of_interest.length > 0 ? (
            <div className="mt-6 border-t border-border pt-5">
              <span className="block font-mono text-xs text-foreground-subtle mb-2">
                Domains of Interest
              </span>
              <div className="flex flex-wrap gap-2">
                {profile.areas_of_interest.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full border border-border bg-surface-elevated px-3 py-1 font-mono text-xs text-foreground-muted"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
            <Link
              href="/forgot-password"
              className="font-mono text-xs text-google-blue hover:underline"
            >
              Reset password &rarr;
            </Link>
            <LogoutButton variant="button" />
          </div>
        </div>
      </Container>
    </div>
  );
}
