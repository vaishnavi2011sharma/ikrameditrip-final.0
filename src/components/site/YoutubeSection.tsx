import { useEffect, useState } from "react";
import { Play, Youtube } from "lucide-react";
import { site } from "@/data/site";
import { getYoutubeVideos } from "@/lib/data-fns";

type Video = { id: string; title: string };

/**
 * "Watch on YouTube": latest videos from the Ikra Meditrip channel (real thumbnails and titles from the channel's public feed).
 * Cards are plain links: they open the video on YouTube in a new tab; nothing is played or embedded here.
 * If the feed cannot be read, no video is invented: only the channel link is shown.
 */
export function YoutubeSection() {
  const [videos, setVideos] = useState<Video[]>([]);
  useEffect(() => {
    let off = false;
    getYoutubeVideos().then((v) => { if (!off && Array.isArray(v)) setVideos(v); }).catch(() => undefined);
    return () => { off = true; };
  }, []);
  return (
    <section aria-labelledby="yt-h" className="border-t border-border bg-accent/30">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Ikra Meditrip on YouTube</p>
            <h2 id="yt-h" className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Watch our latest videos</h2>
          </div>
          <a
            href={site.socials.youtube} target="_blank" rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-lg gradient-brand px-4 text-sm font-semibold text-primary-foreground shadow-card transition hover:brightness-110"
          >
            <Youtube className="h-4 w-4" aria-hidden /> Visit Our YouTube Channel
          </a>
        </div>
        {videos.length ? (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {videos.slice(0, 8).map((v) => (
              <li key={v.id}>
                <a
                  href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer"
                  className="group flex h-full gap-3 rounded-2xl border border-border bg-card p-2.5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift sm:flex-col sm:gap-0 sm:p-0 sm:overflow-hidden"
                >
                  <span className="relative block w-40 shrink-0 overflow-hidden rounded-xl bg-muted sm:w-full sm:rounded-none">
                    <img
                      src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy"
                      className="aspect-video w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-black/10 transition group-hover:bg-black/25">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-primary shadow-card"><Play className="h-4 w-4" /></span>
                    </span>
                  </span>
                  <span className="line-clamp-3 self-center sm:self-start text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary sm:p-4 sm:line-clamp-2">
                    {v.title}
                    <span className="sr-only"> (opens on YouTube)</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
