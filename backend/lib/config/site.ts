import type { NavItem, SocialLink } from "@/types";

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
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  socials: [] as SocialLink[],
  contactEmail: null as string | null,
} as const;

export const mainNav: NavItem[] = [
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
