"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, Send } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { createClient } from "@/lib/supabase/client";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (resetErr) {
        setError(resetErr.message);
      } else {
        setSuccess(true);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to initiate password reset.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 md:py-20">
      <Container size="narrow">
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface/90 p-5 shadow-elevated backdrop-blur-md sm:p-8">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-foreground-muted hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to sign in</span>
          </Link>

          <SectionHeading
            as="h1"
            size="md"
            eyebrow="Account Recovery"
            title="Reset your password"
            description="Enter your registered email address and we'll send you a secure password reset link."
          />

          {error ? (
            <div className="mt-6 rounded-lg border border-google-red/30 bg-google-red/10 p-3.5 text-xs text-google-red dark:text-google-red-light">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="mt-6 rounded-xl border border-google-green/30 bg-google-green/10 p-5 text-sm text-google-green dark:text-google-green-light flex items-start gap-3">
              <CheckCircle2 className="size-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Reset Link Dispatched</p>
                <p className="mt-1 text-xs">
                  If an account exists with <span className="font-mono font-medium">{email}</span>, a password reset link has been sent. Please check your inbox and spam folder.
                </p>
                <div className="mt-4">
                  <Link
                    href="/login"
                    className="font-mono text-xs font-semibold text-google-blue hover:underline"
                  >
                    Return to Login &rarr;
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block font-mono text-xs text-foreground-muted">
                  Account Email Address *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-foreground-subtle" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@sece.ac.in"
                    className="w-full rounded-xl border border-border bg-surface-elevated py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-google-blue focus:outline-none focus:ring-1 focus:ring-google-blue transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full justify-center"
                  rightIcon={<Send className="size-4" />}
                >
                  {loading ? "Sending Link..." : "Send Reset Link"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </Container>
    </div>
  );
}
