import { ChapterHighlightsSection } from "@/components/home/ChapterHighlightsSection";
import { GdgTickerStrip } from "@/components/home/GdgTickerStrip";
import { HeroSection } from "@/components/home/HeroSection";
import { OrganicWhyCarousel } from "@/components/home/OrganicWhyCarousel";
import { OrganizersSection } from "@/components/home/OrganizersSection";
import {
  WhatIsGdgSection,
  WhyGdgSection,
} from "@/components/home/WhatWhyGdgSection";
import { getPublishedEvents, partitionEvents } from "@/lib/events/service";

/**
 * Home page order:
 * 1. HeroSection + GdgTickerStrip
 * 2. WhatIsGdgSection ("What is GDG on Campus?")
 * 3. ChapterHighlightsSection ("Ecosystem — Built for builders.")
 * 4. WhyGdgSection ("Why GDG on Campus – SECE?" stacking cards)
 * 5. OrganicWhyCarousel ("Upcoming Events" scrollable organic cards)
 * 6. OrganizersSection ("Meet Our Organizers")
 */
export default async function HomePage() {
  const publishedEvents = await getPublishedEvents();
  const { upcoming } = partitionEvents(publishedEvents);

  return (
    <div className="flex flex-1 flex-col">
      <HeroSection />
      <GdgTickerStrip />
      <WhatIsGdgSection />
      <ChapterHighlightsSection />
      <WhyGdgSection />
      <OrganicWhyCarousel upcomingEvents={upcoming} />
      <OrganizersSection />
    </div>
  );
}
