import { ChapterHighlightsSection } from "@/components/home/ChapterHighlightsSection";
import { GdgTickerStrip } from "@/components/home/GdgTickerStrip";
import { HeroSection } from "@/components/home/HeroSection";
import { OrganicWhyCarousel } from "@/components/home/OrganicWhyCarousel";
import { OrganizersSection } from "@/components/home/OrganizersSection";
import { WhatWhyGdgSection } from "@/components/home/WhatWhyGdgSection";

/**
 * Home page featuring the interactive 3D fuzzy critters hero section,
 * the GDG ticker strip, "What & Why GDG" stacking cards, the Ecosystem Bento grid,
 * the Events & Programs organic card carousel, and the Organizers showcase.
 */
export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <HeroSection />
      <GdgTickerStrip />
      <WhatWhyGdgSection />
      <ChapterHighlightsSection />
      <OrganicWhyCarousel />
      <OrganizersSection />
    </div>
  );
}
