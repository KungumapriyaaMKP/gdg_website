import type { NavItem, SocialLink } from "@/types";

function resolveSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL?.trim(),
    process.env.VERCEL_URL?.trim(),
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const normalized =
      raw.startsWith("http://") || raw.startsWith("https://")
        ? raw.replace(/\/+$/, "")
        : `https://${raw.replace(/\/+$/, "")}`;
    try {
      new URL(normalized);
      return normalized;
    } catch {
      // Ignore malformed env value and fall through
    }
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
  communityUrl:
    "https://gdg.community.dev/gdg-on-campus-sri-eshwar-college-of-engineering-coimbatore-india/",
  socials: [
    {
      platform: "instagram",
      label: "Instagram",
      href: "https://instagram.com/gdg_sece",
    },
    {
      platform: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/gdg-on-campus-sece/",
    },
    {
      platform: "discord",
      label: "Discord",
      href: "https://discord.gg/JgwNRMQkU",
    },
  ] as SocialLink[],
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

export const joinNavItem: NavItem = {
  label: "Join Chapter",
  href: "https://gdg.community.dev/gdg-on-campus-sri-eshwar-college-of-engineering-coimbatore-india/",
};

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
      { label: "Core Team", href: "/team" },
      { label: "Achievements", href: "/achievements" },
      { label: "Join", href: "/join" },
    ],
  },
];
