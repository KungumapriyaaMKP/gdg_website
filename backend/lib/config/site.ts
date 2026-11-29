import type { NavItem, SocialLink } from "@/types";

function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.startsWith("http://") || configured.startsWith("https://")
      ? configured.replace(/\/+$/, "")
      : `https://${configured.replace(/\/+$/, "")}`;
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/\/+$/, "")}`;
  }
  return "http://localhost:3000";
}

/**
 * Central site configuration.
 */
export const siteConfig = {
  name: "GDG on Campus SECE",
  shortName: "GDG SECE",
  fullName: "Google Developer Groups on Campus – Sri Eshwar College of Engineering",
  institution: "Sri Eshwar College of Engineering",
  description:
    "The official website of Google Developer Groups on Campus at Sri Eshwar College of Engineering.",
  url: resolveSiteUrl(),
  socials: [] as SocialLink[],
  contactEmail: null as string | null,
} as const;

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Events", href: "/events" },
  { label: "Live Sessions", href: "/sessions" },
  { label: "Domains", href: "/domains" },
  { label: "Achievements", href: "/achievements" },
];

export const joinNavItem: NavItem = { label: "Join the community", href: "/join" };

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Explore",
    items: [
      { label: "About", href: "/about" },
      { label: "Events", href: "/events" },
      { label: "Live Sessions", href: "/sessions" },
      { label: "Domains", href: "/domains" },
    ],
  },
  {
    title: "Community",
    items: [
      { label: "Achievements", href: "/achievements" },
      { label: "Join", href: "/join" },
    ],
  },
];
