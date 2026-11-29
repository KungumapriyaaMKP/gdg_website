import Image from "next/image";

/**
 * Background banner component that displays `banner_img.png`
 * overlaid with theme-aware gradient masks to ensure high readability
 * in both Dark and Light modes.
 */
export function BannerBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Background Banner Image */}
      <div className="absolute inset-0">
        <Image
          src="/images/banner_img.png"
          alt=""
          fill
          loading="lazy"
          quality={50}
          sizes="100vw"
          className="object-cover object-center opacity-30 dark:opacity-20 transition-opacity duration-500 scale-105"
        />
      </div>

      {/* Theme gradient wash: subtle developer grid + soft radial vignette */}
      <div className="absolute inset-0 bg-grid mask-radial-fade opacity-40 dark:opacity-50" />

      {/* Theme backdrop layer - smooth blend with page colors */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/85 to-background transition-colors duration-300" />
    </div>
  );
}
