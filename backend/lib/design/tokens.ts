/**
 * JS-side design tokens.
 *
 * CSS tokens are the source of truth (src/app/globals.css). These mirrors exist
 * for animation libraries (Framer Motion, GSAP) that need numeric values.
 * Keep both in sync when changing motion values.
 */

import type { GoogleColor } from "@/types";

export const googleColors: Record<GoogleColor, string> = {
  blue: "#4285f4",
  red: "#ea4335",
  yellow: "#fbbc04",
  green: "#34a853",
};

/** Durations in seconds (Framer Motion / GSAP use seconds). */
export const duration = {
  fast: 0.15,
  base: 0.25,
  slow: 0.4,
  slower: 0.7,
} as const;

/** Cubic-bezier curves matching the CSS `--ease-*` tokens. */
export const easing = {
  standard: [0.2, 0, 0, 1],
  emphasized: [0.05, 0.7, 0.1, 1],
  exit: [0.3, 0, 0.8, 0.15],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/** GSAP accepts CSS-style easing strings via CustomEase; these are the named fallbacks. */
export const gsapEase = {
  standard: "power2.out",
  emphasized: "expo.out",
  exit: "power2.in",
} as const;

/** Tailwind default breakpoints, in px, for JS media queries. */
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;
