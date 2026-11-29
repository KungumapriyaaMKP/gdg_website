import FuzzyCritterFooter, { type Critter, type FooterColumn } from "@/components/ui/fuzzy-critter-footer";
import { footerNav, siteConfig } from "@/lib/config/site";

const GDG_CRITTERS: Critter[] = [
  { shape: "cloud", colors: ["#4285F4", "#8AB4F8"], eyes: "dashes", size: 1.08 },
  { shape: "flower", colors: ["#EA4335", "#F28B82"], eyes: "short", size: 0.92 },
  { shape: "cube", colors: ["#FBBC04", "#FDD663"], eyes: "pills", size: 1.15 },
  { shape: "triangle", colors: ["#34A853", "#81C995"], eyes: "short", size: 1.05 },
  { shape: "bean", colors: ["#4285F4", "#AECBFA"], eyes: "big", size: 0.96 },
  { shape: "puff", colors: ["#EA4335", "#FAD2CF"], eyes: "pills", size: 0.95 },
];

export function Footer() {
  const year = new Date().getFullYear();

  const columns: FooterColumn[] = [
    ...footerNav.map((group) => ({
      title: group.title,
      links: group.items.map((item) => ({ label: item.label, href: item.href })),
    })),
    ...(siteConfig.socials.length > 0
      ? [
          {
            title: "Connect",
            links: siteConfig.socials.map((s) => ({ label: s.label, href: s.href })),
          },
        ]
      : []),
  ];

  return (
    <FuzzyCritterFooter
      wordmark="GDG SECE"
      name={siteConfig.name}
      tagline={siteConfig.fullName}
      columns={columns}
      critters={GDG_CRITTERS}
      copyright={`© ${year} ${siteConfig.name}. Google and the Google logo are trademarks of Google LLC.`}
      legal={[]}
      dropLabel="Drop them again"
    />
  );
}
