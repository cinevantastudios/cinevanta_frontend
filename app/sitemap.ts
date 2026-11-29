import type { MetadataRoute } from "next";
import { getEvents } from "@/lib/api-client";
import { routes, site } from "@/lib/site";

/** Revalidate sitemap hourly to keep search engines updated without per-request SSR load. */
export const revalidate = 3600;

/** Canonical indexable App Router paths (never hash fragments like `/#about`, which search engines ignore in sitemaps). */
const CANONICAL_STATIC_ROUTES: ReadonlyArray<{
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
}> = [
  { path: routes.home, changeFrequency: "weekly", priority: 1.0 },
  { path: routes.work, changeFrequency: "weekly", priority: 0.9 },
  { path: routes.services, changeFrequency: "monthly", priority: 0.85 },
  { path: routes.about, changeFrequency: "monthly", priority: 0.85 },
  { path: routes.contact, changeFrequency: "monthly", priority: 0.8 },
  { path: routes.events, changeFrequency: "weekly", priority: 0.7 },
  { path: routes.privacy, changeFrequency: "yearly", priority: 0.3 },
  { path: routes.terms, changeFrequency: "yearly", priority: 0.3 },
];

/**
 * Generates clean, canonical sitemap.xml entries for all multi-page routes with zero hash-fragment URLs.
 * Guards against malformed event dates so invalid records never break sitemap generation.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = site.url.replace(/\/+$/, "");
  const now = new Date();

  const events = await getEvents();
  const latestEventDate = events.reduce<Date>((latest, event) => {
    const parsed = new Date(event.date);
    if (!Number.isNaN(parsed.getTime()) && parsed > latest) {
      return parsed;
    }
    return latest;
  }, now);

  return CANONICAL_STATIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: path === "/" ? `${baseUrl}/` : `${baseUrl}${path}`,
    lastModified: path === routes.events ? latestEventDate : now,
    changeFrequency,
    priority,
  }));
}
