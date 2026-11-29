"use client";

import { useState } from "react";
import { Check, Loader2, Send } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { submitJoinRequestAction } from "@/lib/actions/join-actions";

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

interface JoinApplicationFormProps {
  defaultFullName: string;
  verifiedEmail: string;
  defaultDepartment?: string | null;
  defaultYear?: number | null;
}

export function JoinApplicationForm({
  defaultFullName,
  verifiedEmail,
  defaultDepartment,
  defaultYear,
}: JoinApplicationFormProps) {
  const [fullName, setFullName] = useState(defaultFullName);
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState(
    defaultDepartment && DEPARTMENTS.includes(defaultDepartment)
      ? defaultDepartment
      : DEPARTMENTS[0] ?? ""
  );
  const [yearOfStudy, setYearOfStudy] = useState(defaultYear ?? 2);
  const [registerNumber, setRegisterNumber] = useState("");
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [skills, setSkills] = useState("");
  const [portfolioOrGithub, setPortfolioOrGithub] = useState("");
  const [motivation, setMotivation] = useState("");

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleDomain = (d: string) => {
    setSelectedDomains((prev) =>
      prev.includes(d) ? prev.filter((item) => item !== d) : [...prev, d]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await submitJoinRequestAction({
        full_name: fullName.trim(),
        email: verifiedEmail,
        phone: phone || null,
        department,
        year_of_study: yearOfStudy,
        register_number: registerNumber.trim(),
        domains_of_interest: selectedDomains,
        skills: skills || null,
        portfolio_or_github: portfolioOrGithub || null,
        motivation: motivation.trim(),
      });
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Submission failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 md:py-20">
      <Container size="narrow">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-5 shadow-elevated sm:p-8">
          <SectionHeading
            as="h1"
            size="md"
            eyebrow="Student Membership"
            title="Join GDG on Campus SECE"
            description="Submit your application to become an active community member, participate in internal projects, and join our domain study jams."
            accent="green"
          />

          {submitted ? (
            <div className="mt-8 flex flex-col items-center rounded-xl border border-google-green/40 bg-google-green/10 p-8 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-google-green text-white mb-3">
                <Check className="size-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground">
                Application Received!
              </h3>
              <p className="mt-2 text-xs text-foreground-muted leading-relaxed max-w-md">
                Thank you for applying to GDG on Campus SECE. Our core organizing team will review your application and contact you at <strong>{verifiedEmail}</strong>.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
              {error ? (
                <div className="rounded-lg border border-google-red/40 bg-google-red/10 p-3 text-xs text-google-red dark:text-google-red-light">
                  {error}
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-foreground-muted mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Kungumapriyaa M"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-foreground focus:border-google-green focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-foreground-muted mb-1">
                    Verified College Email *
                  </label>
                  <input
                    type="email"
                    disabled
                    value={verifiedEmail}
                    className="w-full rounded-xl border border-border bg-surface-elevated/60 px-3.5 py-2 text-sm text-foreground-muted cursor-not-allowed"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-foreground-muted mb-1">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-foreground focus:border-google-green focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono text-foreground-muted mb-1">
                    Register No. *
                  </label>
                  <input
                    type="text"
                    required
                    value={registerNumber}
                    onChange={(e) => setRegisterNumber(e.target.value)}
                    placeholder="718124104001"
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-foreground focus:border-google-green focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-foreground-muted mb-1">
                    Department *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-foreground focus:border-google-green focus:outline-none transition-colors"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-foreground-muted mb-1">
                    Year of Study *
                  </label>
                  <select
                    value={yearOfStudy}
                    onChange={(e) => setYearOfStudy(Number(e.target.value))}
                    className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-foreground focus:border-google-green focus:outline-none transition-colors"
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-foreground-muted mb-1.5">
                  Domains of Interest
                </label>
                <div className="flex flex-wrap gap-2">
                  {DOMAINS_LIST.map((domain) => {
                    const sel = selectedDomains.includes(domain);
                    return (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => toggleDomain(domain)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          sel
                            ? "bg-google-green text-white shadow-soft"
                            : "border border-border bg-surface-elevated text-foreground-muted hover:border-foreground-subtle"
                        }`}
                      >
                        {domain}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-foreground-muted mb-1">
                  Technical Skills & Technologies
                </label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="React, Python, Docker, Flutter..."
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-foreground focus:border-google-green focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-foreground-muted mb-1">
                  Portfolio / GitHub Profile URL
                </label>
                <input
                  type="url"
                  value={portfolioOrGithub}
                  onChange={(e) => setPortfolioOrGithub(e.target.value)}
                  placeholder="https://github.com/yourhandle"
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-foreground focus:border-google-green focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-foreground-muted mb-1">
                  Why do you want to join GDG on Campus SECE? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  placeholder="Tell us what you hope to learn, build, or contribute to the community..."
                  className="w-full rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-sm text-foreground focus:border-google-green focus:outline-none transition-colors"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                fullWidth
                disabled={loading}
                className="mt-2 bg-google-green hover:bg-google-green-dark"
                rightIcon={loading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              >
                {loading ? "Submitting Application..." : "Submit Join Request"}
              </Button>
            </form>
          )}
        </div>
      </Container>
    </div>
  );
}
