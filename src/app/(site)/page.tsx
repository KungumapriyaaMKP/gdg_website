import { ArrowRight } from "lucide-react";

import { WhatWhyGdgSection } from "@/components/home/WhatWhyGdgSection";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { CloudShader } from "@/components/ui/cloud-shader";
import { siteConfig } from "@/lib/config/site";

/**
 * Home page featuring the WebGL CloudShader hero with drifting clouds in the 4 Google brand colors,
 * followed by the "What & Why GDG" section.
 */
export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="relative flex min-h-[calc(100dvh-var(--spacing-nav))] items-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-100 dark:opacity-75">
          <CloudShader
            className="h-full w-full"
            count={6}
            speed={1}
            googleColors={["#4285F4", "#EA4335", "#FBBC04", "#34A853"]}
            colorIntensity={0.82}
            skyTopColor="#070b19"
            skyBottomColor="#111a36"
            lightSkyTopColor="#ffffff"
            lightSkyBottomColor="#ffffff"
          />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial-fade opacity-50" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-b from-background/40 via-background/30 to-background dark:block"
        />
        <Container className="relative z-10 flex flex-col items-center gap-8 py-section text-center">
          <p className="animate-fade-in font-mono text-eyebrow uppercase text-foreground-muted">
            Google Developer Groups on Campus
          </p>
          <h1 className="animate-fade-up font-display text-display-2xl font-semibold">
            GDG on Campus <span className="text-gradient-google">SECE</span>
          </h1>
          <p className="max-w-2xl animate-fade-up text-body-lg text-foreground-muted [animation-delay:120ms]">
            {siteConfig.institution}
          </p>
          <div className="flex animate-fade-up flex-wrap justify-center gap-3 [animation-delay:200ms]">
            <Button href="/events" size="lg" rightIcon={<ArrowRight className="size-4" />}>
              Explore events
            </Button>
            <Button href="/join" size="lg" variant="outline">
              Join the community
            </Button>
          </div>
        </Container>
      </section>

      <WhatWhyGdgSection />
    </div>
  );
}
