import type { ReactNode } from "react";
import { BANNER_FALLBACK, BANNER_SIZE, bannerSrc } from "@/data/ui-config";

/**
 * Treatment category banner. The image asset is 1600 x 400 px (/public/treatments/banners/<category-slug>.webp, falling back to
 * default.webp); it is shown at a controlled height (never taller than 400 px) with object-cover, so it is never stretched.
 * Title, breadcrumbs and short description sit on the light left side of the artwork.
 */
export function CategoryBanner({ slug, children, compact = false }: { slug: string; children: ReactNode; compact?: boolean }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-accent/40">
      <img
        src={bannerSrc(slug)}
        alt=""
        aria-hidden
        width={BANNER_SIZE.w}
        height={BANNER_SIZE.h}
        fetchPriority="high"
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.src.endsWith(BANNER_FALLBACK)) img.src = BANNER_FALLBACK;
        }}
        className="absolute inset-0 -z-10 h-full w-full object-cover object-right"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background/95 via-background/80 to-background/10 sm:via-background/60" aria-hidden />
      <div className={`mx-auto max-w-6xl px-4 ${compact ? "py-6" : "py-8 sm:py-10"} sm:min-h-[160px] lg:min-h-[200px]`}>{children}</div>
    </section>
  );
}

/** Small thumbnail from the same banner artwork for listing cards (cropped, never stretched). */
export function CategoryThumb({ slug, className = "" }: { slug: string; className?: string }) {
  return (
    <img
      src={bannerSrc(slug)}
      alt=""
      aria-hidden
      loading="lazy"
      width={BANNER_SIZE.w}
      height={BANNER_SIZE.h}
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.src.endsWith(BANNER_FALLBACK)) img.src = BANNER_FALLBACK;
      }}
      className={`w-full object-cover object-right ${className}`}
    />
  );
}
