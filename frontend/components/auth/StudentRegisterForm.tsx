"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, Lock, Mail, User } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { registerStudentAction } from "@/lib/actions/auth-actions";
import { isValidSeceStudentEmail, normalizeEmail, sanitizeRedirectPath } from "@/lib/auth/validation";

const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Artificial Intelligence & Data Science",
  "Computer Science & Business Systems",
  "Electronics & Communication Engineering",
  "Electrical & Electronics Engineering",
  "Mechanical Engineering",
];

const DOMAINS_LIST = [
  "AI & Machine Learning",
  "Web & App Development",
  "Cloud & DevOps",
  "Competitive Programming",
  "Cybersecurity",
  "Photography & Design",
  "Outreach & Marketing",
  "Event Management & Content",
];

interface StudentRegisterFormProps {
  nextPath?: string;
}

export function StudentRegisterForm({ nextPath }: StudentRegisterFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [department, setDepartment] = useState(DEPARTMENTS[0] ?? "");
  const [academicYear, setAcademicYear] = useState<number>(2);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const safeNext = sanitizeRedirectPath(nextPath, "/dashboard");
  const loginHref = nextPath
    ? `/login?next=${encodeURIComponent(safeNext)}`
    : "/login";

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);

    const normalizedEmail = normalizeEmail(email);
    if (!isValidSeceStudentEmail(normalizedEmail)) {
      setError(
        "Only official Sri Eshwar College of Engineering email addresses (@sece.ac.in) are permitted to register."
      );
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password and Confirm Password do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await registerStudentAction({
        fullName: fullName.trim(),
        email: normalizedEmail,
        password,
        confirmPassword,
        department,
        academicYear,
        areasOfInterest: selectedInterests,
        nextPath: safeNext,
      });

      if (!result.success) {
        setError(result.error ?? "Registration failed. Please verify your details.");
      } else if (result.requiresEmailVerification) {
        setSuccessNotice(
          `Account created for ${normalizedEmail}! Please check your @sece.ac.in inbox to verify your email address before signing in.`
        );
      } else {
        router.push(result.redirectTo ?? safeNext);
        router.refresh();
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please check your network and credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative py-12 md:py-20">
      <Container size="narrow">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative mx-auto max-w-lg overflow-hidden rounded-2xl border border-border bg-surface/95 p-5 shadow-elevated backdrop-blur-md sm:rounded-3xl sm:p-8"
        >
          <div aria-hidden className="absolute inset-x-0 top-0 flex h-1">
            <span className="flex-1 bg-google-blue" />
            <span className="flex-1 bg-google-red" />
            <span className="flex-1 bg-google-yellow" />
            <span className="flex-1 bg-google-green" />
          </div>
          <SectionHeading
            as="h1"
            size="md"
            eyebrow="Join the Chapter"
            title="Create Student Profile"
            description="Register with your official @sece.ac.in college email to RSVP for events, live technical sessions, and community workshops."
          />

          {error ? (
            <div className="mt-6 rounded-lg border border-google-red/30 bg-google-red/10 p-3.5 text-xs text-google-red dark:text-google-red-light">
              {error}
            </div>
          ) : null}

          {successNotice ? (
            <div className="mt-6 rounded-xl border border-google-green/30 bg-google-green/10 p-4 text-sm text-google-green dark:text-google-green-light flex items-start gap-3">
              <CheckCircle2 className="size-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Verify Your College Email</p>
                <p className="mt-1 text-xs">{successNotice}</p>
                <div className="mt-4">
                  <Link
                    href={loginHref}
                    className="font-mono text-xs font-semibold text-google-blue hover:underline"
                  >
                    Go to Sign In &rarr;
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
              {/* Full Name */}
              <div>
                <label className="mb-1.5 block font-mono text-xs text-foreground-muted">
                  Student Name *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Kungumapriyaa M"
                    className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
                  />
                </div>
              </div>

              {/* Student Email */}
              <div>
                <label className="mb-1.5 block font-mono text-xs text-foreground-muted">
                  College Email (@sece.ac.in) *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
                  <input
                    type="email"
                    required
                    pattern="^[a-zA-Z0-9._%+\-]+@sece\.ac\.in$"
                    title="Please use your official @sece.ac.in college email address."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name.2024dept@sece.ac.in"
                    className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
                  />
                </div>
                <p className="mt-1 font-mono text-[0.65rem] text-foreground-subtle">
                  Must end with @sece.ac.in. Gmail, Yahoo, Outlook, and other external domains are rejected.
                </p>
              </div>

              {/* Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block font-mono text-xs text-foreground-muted">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-xs text-foreground-muted">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Department & Academic Year */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block font-mono text-xs text-foreground-muted">
                    Department *
                  </label>
                  <div className="relative">
                    <BookOpen className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-9 pr-3 text-sm text-foreground focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-xs text-foreground-muted">
                    Academic Year *
                  </label>
                  <div className="relative">
                    <GraduationCap className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
                    <select
                      value={academicYear}
                      onChange={(e) => setAcademicYear(Number(e.target.value))}
                      className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-9 pr-3 text-sm text-foreground focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
                    >
                      <option value={1}>1st Year</option>
                      <option value={2}>2nd Year</option>
                      <option value={3}>3rd Year</option>
                      <option value={4}>4th Year</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Technical Interests */}
              <div className="pt-2">
                <label className="mb-2 block font-mono text-xs text-foreground-muted">
                  Domains of Interest
                </label>
                <div className="flex flex-wrap gap-2">
                  {DOMAINS_LIST.map((interest) => {
                    const active = selectedInterests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`rounded-full px-3 py-1 font-mono text-xs transition-colors ${
                          active
                            ? "bg-google-blue text-white"
                            : "border border-border bg-surface-elevated text-foreground-muted hover:border-google-blue/40 hover:text-foreground"
                        }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit */}
              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full justify-center"
                  rightIcon={<ArrowRight className="size-4" />}
                >
                  {loading ? "Creating Student Profile..." : "Complete Registration"}
                </Button>
              </div>

              {/* Sign in redirect */}
              <p className="mt-4 text-center font-mono text-xs text-foreground-muted">
                Already have an account?{" "}
                <Link href={loginHref} className="text-google-blue hover:underline">
                  Sign in here
                </Link>
              </p>
            </form>
          )}
        </motion.div>
      </Container>
    </div>
  );
}
