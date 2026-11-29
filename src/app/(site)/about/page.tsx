import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, Compass, Globe2, Rocket, Sparkles, Users, Video } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getPublicSiteSetting } from "@/lib/services/site-settings";

export const metadata: Metadata = {
  title: "About GDG on Campus SECE",
  description:
    "Learn about the mission, values, and community charter of Google Developer Groups at Sri Eshwar College of Engineering.",
};

const PILLARS = [
  {
    title: "Connect",
    description:
      "Meet fellow student developers, designers, and mentors across departments at SECE and collaborate on real ideas.",
    icon: Users,
    accent: "border-google-blue/30 bg-google-blue/10 text-google-blue",
    bar: "bg-google-blue",
  },
  {
    title: "Learn",
    description:
      "Master Google Cloud, Gemini AI, Android, Flutter, Web, and Cybersecurity through guided study jams and live sessions.",
    icon: Code2,
    accent: "border-google-red/30 bg-google-red/10 text-google-red",
    bar: "bg-google-red",
  },
  {
    title: "Grow",
    description:
      "Turn classroom concepts into deployed projects, open-source contributions, and hackathon-winning solutions.",
    icon: Rocket,
    accent: "border-google-green/30 bg-google-green/10 text-google-green",
    bar: "bg-google-green",
  },
];

const PROGRAMS = [
  {
    title: "Hands-On Workshops & Study Jams",
    detail:
      "Interactive labs and peer-led study jams covering Google Cloud, AI/ML, Web & App Development, and Competitive Programming.",
    icon: Compass,
  },
  {
    title: "Live Technical Sessions",
    detail:
      "Virtual masterclasses and tech talks with Google Developer Experts (GDEs), alumni engineers, and domain leads.",
    icon: Video,
  },
  {
    title: "Hackathons & Solution Challenge",
    detail:
      "Cross-functional team building to solve real-world community problems for the Google Solution Challenge and national hackathons.",
    icon: Globe2,
  },
  {
    title: "XP & Community Recognition",
    detail:
      "Earn XP for every event and session you attend, level up your developer profile, and climb the SECE chapter leaderboard.",
    icon: Sparkles,
  },
];

export default async function AboutPage() {
  const generalSettings = await getPublicSiteSetting<{
    name?: string;
    tagline?: string;
    contact_email?: string;
    institution?: string;
  }>("general");

  return (
    <div className="py-12 md:py-20">
      <Container className="flex flex-col gap-16">
        {/* Mission Overview */}
        <div className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Community Mission"
            title="About GDG on Campus – SECE"
            description={generalSettings?.tagline ?? "Connect. Learn. Grow."}
            accent="blue"
          />

          <div className="rounded-3xl border border-border bg-surface p-8 sm:p-10 shadow-soft text-foreground-muted text-sm sm:text-base leading-relaxed space-y-4">
            <p>
              <strong className="text-foreground">
                Google Developer Groups on Campus (GDG on Campus)
              </strong>{" "}
              at {generalSettings?.institution ?? "Sri Eshwar College of Engineering"} is a
              student-led developer community backed by Google Developers.
            </p>
            <p>
              Our core mission is to bridge the gap between academic theory and practical
              software engineering. By offering hands-on workshops, cloud study jams,
              collaborative hackathons, and technical webinars, we empower student developers to
              build impactful solutions for local and global problems.
            </p>
            <div className="border-t border-border pt-4 mt-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="font-mono text-xs text-foreground-subtle block">
                  Official Chapter Contact
                </span>
                <span className="font-semibold text-foreground text-sm">
                  {generalSettings?.contact_email ?? "gdg@sece.ac.in"}
                </span>
              </div>
              <Link
                href="/domains"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-google-blue hover:underline"
              >
                <span>Explore 8 Learning Domains</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Core Pillars */}
        <section className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Our Philosophy"
            title="Connect · Learn · Grow"
            description="Three pillars that guide every workshop, hackathon, and community initiative at SECE."
            accent="green"
            size="md"
          />

          <div className="grid gap-6 md:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-soft transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className={`absolute inset-x-0 top-0 h-1 ${pillar.bar}`} />
                  <div
                    className={`mb-4 inline-flex size-11 items-center justify-center rounded-xl border ${pillar.accent}`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* What We Run */}
        <section className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Chapter Programs"
            title="What We Build Together"
            description="From weekly live sessions to campus-wide hackathons, there is a track for every builder."
            accent="yellow"
            size="md"
          />

          <div className="grid gap-6 sm:grid-cols-2">
            {PROGRAMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 rounded-2xl border border-border bg-surface p-6 shadow-soft"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-google-blue">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Links */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-surface-elevated/70 p-6 sm:p-8">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              Ready to get involved?
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-foreground-muted">
              Browse upcoming events, join a live session, or check the XP leaderboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/events"
              className="rounded-xl bg-google-blue px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-google-blue/90 transition-colors"
            >
              Browse Events
            </Link>
            <Link
              href="/sessions"
              className="rounded-xl border border-border bg-surface px-4 py-2 font-mono text-xs font-semibold text-foreground hover:bg-surface-elevated transition-colors"
            >
              Live Sessions
            </Link>
            <Link
              href="/achievements"
              className="rounded-xl border border-border bg-surface px-4 py-2 font-mono text-xs font-semibold text-foreground hover:bg-surface-elevated transition-colors"
            >
              XP Leaderboard
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
