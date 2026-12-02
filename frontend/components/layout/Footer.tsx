import { LazyFuzzyCritterFooter } from "@/components/layout/LazyFuzzyCritterFooter";
import { GdgMark } from "@/components/layout/Logo";
import type { FooterColumn } from "@/components/ui/fuzzy-critter-footer";
// import { GDG_CRITTERS } from "@/components/ui/fuzzy-critter-stage";
import { footerNav, siteConfig } from "@/lib/config/site";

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
    <LazyFuzzyCritterFooter
      // wordmark="GDG SECE"
      logo={<GdgMark className="h-9 w-auto shrink-0" />}
      name={siteConfig.name}
      tagline={siteConfig.fullName}
      columns={columns}
      // critters={GDG_CRITTERS}
      // density={0.65}
      copyright={`© ${year} ${siteConfig.name}.`}
      legal={[]}
      dropLabel=""
    />
  );
}
