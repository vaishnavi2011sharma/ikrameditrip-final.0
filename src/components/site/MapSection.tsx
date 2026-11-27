import { MapPin } from "lucide-react";
import { site } from "@/data/site";

/** Live Google Map, a separate full-width section placed directly above the footer (not part of the footer). */
export function MapSection() {
  return (
    <section aria-labelledby="map-h" className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="map-h" className="text-2xl font-semibold tracking-tight text-foreground">Find us</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 text-secondary" aria-hidden /> Ikra Meditrip, {site.map.label}
            </p>
          </div>
          <a href={site.map.href} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary hover:underline">
            Open in Google Maps →
          </a>
        </div>
        <div className="mt-5 overflow-hidden rounded-2xl border border-border shadow-card">
          <iframe
            title={`Google Map: ${site.map.label}`}
            src={site.map.embed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-72 w-full border-0 sm:h-80 lg:h-96"
          />
        </div>
      </div>
    </section>
  );
}
