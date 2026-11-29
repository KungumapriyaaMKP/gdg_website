"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  ADMIN_PRIMARY_EMAIL,
  isAllowedLoginEmail,
  isValidSeceStudentEmail,
  normalizeEmail,
  sanitizeRedirectPath,
} from "@/lib/auth/validation";
import { createClient } from "@/lib/supabase/client";

interface StudentLoginFormProps {
  nextPath?: string;
  initialError?: string;
}

export function StudentLoginForm({ nextPath, initialError }: StudentLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const safeNext = sanitizeRedirectPath(nextPath, "/dashboard");
  const registerHref = nextPath
    ? `/register?next=${encodeURIComponent(safeNext)}`
    : "/register";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = normalizeEmail(email);

    if (!isAllowedLoginEmail(normalizedEmail)) {
      setError(
        "Access restricted: Please sign in with your official @sece.ac.in college email address."
      );
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (authErr) {
        if (authErr.message.includes("Database error querying schema")) {
          setError(
            "Database error querying schema: The auth record is missing required GoTrue string fields or identity. Run supabase/FIX_DATABASE_ERROR_QUERYING_SCHEMA.sql in your Supabase SQL Editor to resolve this."
          );
        } else if (authErr.message.toLowerCase().includes("email not confirmed")) {
          setError(
            "Email not confirmed. Please check your @sece.ac.in inbox (and spam folder) for the verification link before signing in."
          );
        } else if (authErr.message.toLowerCase().includes("invalid login credentials")) {
          setError(
            "Invalid login credentials. Please verify your email and password, or register if you haven't created an account yet."
          );
        } else {
          setError(authErr.message);
        }
        setLoading(false);
        return;
      }

      if (authData.user) {
        const { data: profile, error: profErr } = await supabase
          .from("profiles")
          .select("role, is_active")
          .eq("id", authData.user.id)
          .maybeSingle();

        if (profErr || !profile) {
          setError("Your user profile could not be found. Please contact support.");
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        if (!profile.is_active) {
          setError("Your account is currently inactive. Please contact the GDG SECE chapter organizers.");
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        const role = profile.role;
        const isAdminRole = role === "super_admin" || role === "admin" || role === "editor";

        if (normalizedEmail === ADMIN_PRIMARY_EMAIL) {
          if (isAdminRole) {
            const adminTarget = safeNext.startsWith("/admin") ? safeNext : "/admin/dashboard";
            router.push(adminTarget);
            router.refresh();
            return;
          } else {
            setError("Access restricted: This account does not possess authorized administrator privileges.");
            await supabase.auth.signOut();
            setLoading(false);
            return;
          }
        }

        if (isValidSeceStudentEmail(normalizedEmail)) {
          if (role === "student") {
            const studentTarget = safeNext.startsWith("/admin") ? "/dashboard" : safeNext;
            router.push(studentTarget);
            router.refresh();
            return;
          } else if (isAdminRole) {
            const staffTarget = nextPath ? safeNext : "/admin/dashboard";
            router.push(staffTarget);
            router.refresh();
            return;
          }
        }

        setError(
          "Access restricted: Unauthorized domain or unapproved account. Only @sece.ac.in student accounts and authorized administrators are permitted."
        );
        await supabase.auth.signOut();
      } else {
        setError("Unable to establish session. Please try again.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative py-12 md:py-20">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-border bg-surface/95 shadow-elevated backdrop-blur-md md:grid-cols-2"
        >
          <div aria-hidden className="absolute inset-x-0 top-0 z-10 flex h-1">
            <span className="flex-1 bg-google-blue" />
            <span className="flex-1 bg-google-red" />
            <span className="flex-1 bg-google-yellow" />
            <span className="flex-1 bg-google-green" />
          </div>

          {/* Left: GDG Logo & Brand Panel */}
          <div className="relative flex flex-col items-center justify-center border-b border-border bg-surface-elevated/70 p-8 text-center md:border-b-0 md:border-r md:p-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-lockup-gdg-horizontal_720.png"
              alt="Google Developer Groups on Campus"
              className="w-full max-w-[280px] object-contain"
            />
            <p className="mt-6 font-display text-lg font-bold text-foreground">
              Sri Eshwar College of Engineering
            </p>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-foreground-muted">
              Connect with student builders, attend hands-on workshops, and earn XP across GDG SECE events and live sessions.
            </p>
          </div>

          {/* Right: Login Form */}
          <div className="p-8 sm:p-10">
          <SectionHeading
            as="h1"
            size="md"
            eyebrow="Developer Portal"
            title="Sign in to your account"
            description="Sign in with your @sece.ac.in college email to register for events, live sessions, and community workshops."
          />

          {nextPath && safeNext !== "/dashboard" ? (
            <div className="mt-5 rounded-lg border border-google-blue/30 bg-google-blue/10 p-3 text-xs text-google-blue dark:text-google-blue-light">
              Please sign in with your <strong>@sece.ac.in</strong> account to continue. You will be returned to your previous page automatically.
            </div>
          ) : null}

          {error ? (
            <div className="mt-6 rounded-lg border border-google-red/30 bg-google-red/10 p-3.5 text-xs text-google-red dark:text-google-red-light">
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block font-mono text-xs text-foreground-muted">
                College Email Address *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name.2024dept@sece.ac.in"
                  className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="font-mono text-xs text-foreground-muted">
                  Password *
                </label>
                <Link
                  href="/login"
                  className="font-mono text-[0.7rem] text-google-blue hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={loading}
                className="w-full justify-center"
                rightIcon={<ArrowRight className="size-4" />}
              >
                {loading ? "Authenticating..." : "Sign in"}
              </Button>
            </div>

            <p className="mt-4 text-center font-mono text-xs text-foreground-muted">
              Don&apos;t have a student account?{" "}
              <Link href={registerHref} className="text-google-blue hover:underline">
                Create student profile
              </Link>
            </p>
          </form>
          </div>
        </motion.div>
      </Container>
    </div>
  );
}
