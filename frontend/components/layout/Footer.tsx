import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";

import { GdgMark } from "@/components/layout/Logo";
import { Container } from "@/components/shared/Container";
import { footerNav, siteConfig } from "@/lib/config/site";
import type { SocialPlatform } from "@/types";

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case "instagram":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case "linkedin":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-4"
        >
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case "discord":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-4"
        >
          <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-4"
        >
          <path d="M12.03 2a9.94 9.94 0 0 0-8.6 14.92L2 22l5.2-1.36A9.95 9.95 0 1 0 12.03 2Zm5.78 14.08c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.64-1.23-3.13s.78-2.22 1.06-2.52c.28-.3.61-.38.81-.38h.58c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.77.84 2.07.99.3.15.5.22.58.35.08.12.08.73-.16 1.41Z" />
        </svg>
      );
    default:
      return <ArrowUpRight className="size-4" aria-hidden="true" />;
  }
}

const SOCIAL_HOVER_ACCENT: Partial<Record<SocialPlatform, string>> = {
  instagram: "hover:border-google-red/45 hover:text-google-red",
  linkedin: "hover:border-google-blue/45 hover:text-google-blue",
  discord: "hover:border-[#5865F2]/50 hover:text-[#5865F2]",
  whatsapp: "hover:border-google-green/45 hover:text-google-green",
};

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface/50 text-foreground">
      {/* Animated 4-Color Google Brand Hairline Accent */}
      <div
        aria-hidden="true"
        className="relative h-[3px] w-full overflow-hidden"
      >
        <div
          className="h-full w-[200%] motion-safe:animate-[gdg-marquee_6s_linear_infinite]"
          style={{
            backgroundImage:
              "linear-gradient(90deg, #4285F4 0%, #EA4335 12.5%, #FBBC04 25%, #34A853 37.5%, #4285F4 50%, #EA4335 62.5%, #FBBC04 75%, #34A853 87.5%, #4285F4 100%)",
          }}
        />
      </div>

      {/* Subtle Ambient Corner Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 35% 45% at 8% 100%, rgb(66 133 244 / 0.08), transparent 70%), " +
            "radial-gradient(ellipse 35% 45% at 92% 0%, rgb(52 168 83 / 0.07), transparent 70%)",
        }}
      />

      <Container className="py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: Brand Lockup & Chapter Info */}
          <div className="flex flex-col justify-center gap-4 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface shadow-xs">
                <GdgMark className="h-5 w-auto" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-lg font-bold tracking-tight text-foreground">
                  {siteConfig.name}
                </span>
                <span className="mt-1 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-foreground-subtle">
                  Connect · Learn · Grow
                </span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-relaxed text-foreground-muted">
              Student-led developer community at {siteConfig.institution}.
            </p>

            <p className="inline-flex items-center gap-1.5 font-mono text-xs text-foreground-subtle">
              <MapPin className="size-3.5 text-google-blue" aria-hidden="true" />
              <span>Coimbatore, Tamil Nadu, India</span>
            </p>
          </div>

          {/* Right: Structured Navigation Columns */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-8"
          >
            {footerNav.map((group) => (
              <div key={group.title}>
                <p className="mb-4 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-foreground-subtle">
                  {group.title}
                </p>
                <ul className="space-y-3 text-sm">
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-foreground-muted transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Social Handles Column with Icons */}
            {siteConfig.socials.length > 0 ? (
              <div>
                <p className="mb-4 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-foreground-subtle">
                  Connect
                </p>
                <ul className="space-y-3 text-sm">
                  {siteConfig.socials.map((social) => (
                    <li key={social.platform}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group inline-flex items-center gap-2.5 text-foreground-muted transition-colors ${
                          SOCIAL_HOVER_ACCENT[social.platform] ?? "hover:text-foreground"
                        }`}
                      >
                        <SocialIcon platform={social.platform} />
                        <span>{social.label}</span>
                        <ArrowUpRight
                          className="size-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </nav>
        </div>

        {/* Bottom Copyright & Chapter Status Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-foreground-muted sm:flex-row">
          <span>
            © {year} {siteConfig.name}. All rights reserved.
          </span>

          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[0.68rem] text-foreground-muted">
            <span
              aria-hidden="true"
              className="motion-safe:animate-pulse-dot size-1.5 rounded-full bg-google-green"
            />
            <span>2026–27 Tenure · SECE Chapter</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
