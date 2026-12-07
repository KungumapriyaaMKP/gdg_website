import Image, { type ImageProps } from "next/image";

/**
 * Checks whether a URL is safe for `next/image` optimization under `next.config.ts`.
 * Any other `http(s)://` URL falls back to a plain `<img>` so dynamic database
 * records (or OAuth provider avatars) never crash SSR with an unconfigured host error.
 */
function isNextImageOptimizable(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const parsed = new URL(src);
    if (parsed.protocol !== "https:") return false;
    if (parsed.hostname === "images.unsplash.com") return true;
    if (
      parsed.hostname.endsWith(".supabase.co") &&
      parsed.pathname.startsWith("/storage/v1/object/public/")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export interface SafeImageProps extends Omit<ImageProps, "src"> {
  src: string | null | undefined;
}

export function SafeImage({
  src,
  alt,
  fill,
  sizes,
  priority,
  loading,
  quality,
  className,
  ...rest
}: SafeImageProps) {
  const cleanSrc = typeof src === "string" ? src.trim() : "";
  if (!cleanSrc) return null;

  if (isNextImageOptimizable(cleanSrc)) {
    return (
      <Image
        src={cleanSrc}
        alt={alt}
        fill={fill}
        sizes={sizes}
        priority={priority}
        loading={loading}
        quality={quality}
        className={className}
        {...rest}
      />
    );
  }

  // Only render external http(s) URLs via plain <img>
  if (!cleanSrc.startsWith("http://") && !cleanSrc.startsWith("https://")) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cleanSrc}
      alt={alt}
      loading={priority ? "eager" : (loading ?? "lazy")}
      decoding="async"
      className={fill ? `absolute inset-0 h-full w-full ${className ?? ""}` : className}
    />
  );
}
