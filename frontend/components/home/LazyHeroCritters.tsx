"use client";

import dynamic from "next/dynamic";
import type { FuzzyCritterStageProps } from "@/components/ui/fuzzy-critter-stage";

const FuzzyCritterStageClient = dynamic(
  () =>
    import("@/components/ui/fuzzy-critter-stage").then(
      (mod) => mod.FuzzyCritterStage,
    ),
  { ssr: false },
);

/**
 * Dynamically loads the interactive Three.js fuzzy critters background stage
 * on the client so server-rendered hero text and CTAs paint immediately.
 */
export function LazyHeroCritters(props: FuzzyCritterStageProps) {
  return <FuzzyCritterStageClient {...props} />;
}
