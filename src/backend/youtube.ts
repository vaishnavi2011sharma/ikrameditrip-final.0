import { site } from "../data/site";

export type YtVideo = { id: string; title: string };

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");

/** Reads video ids + titles from the channel's public Atom feed. Only well-formed 11-character ids are kept. */
export function parseFeed(xml: string, limit = 8): YtVideo[] {
  const out: YtVideo[] = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = /<yt:videoId>([\w-]{11})<\/yt:videoId>/.exec(m[1]!)?.[1];
    const title = /<title>([\s\S]*?)<\/title>/.exec(m[1]!)?.[1];
    if (id && title) out.push({ id, title: decode(title).trim().slice(0, 140) });
    if (out.length >= limit) break;
  }
  return out;
}

let cache: { at: number; videos: YtVideo[] } | null = null;
const TTL = 60 * 60 * 1000;

/** Latest channel videos, cached for an hour. On any failure returns the last good list, else [] (the page then shows only the channel link; nothing is faked). */
export async function channelVideos(fetchImpl: typeof fetch = fetch): Promise<YtVideo[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.videos;
  try {
    const res = await fetchImpl(`https://www.youtube.com/feeds/videos.xml?channel_id=${site.youtubeChannelId}`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(String(res.status));
    const videos = parseFeed(await res.text());
    if (videos.length) cache = { at: Date.now(), videos };
    return videos.length ? videos : (cache?.videos ?? []);
  } catch {
    return cache?.videos ?? [];
  }
}
export const _resetYoutubeCache = () => { cache = null; };
