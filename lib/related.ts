import "server-only";
import { getAreas, getAttractionsPage, getCollection, getEditorialPages } from "./content";

// Internal links between hotels, attractions, areas and itineraries, built
// only from relations already in the content files (areaSlug, stop names).

/**
 * The area itself first, then the areas linked to it by `partOf` in
 * areas.json (the district it belongs to, or the areas inside it).
 */
function areaFamily(areaSlug: string, withParent = true): string[] {
  const areas = getAreas();
  const parent = areas.find((a) => a.slug === areaSlug)?.partOf;
  const children = areas.filter((a) => a.partOf === areaSlug).map((a) => a.slug);
  return [areaSlug, ...children, ...(parent && withParent ? [parent] : [])];
}

function byArea<T extends { areaSlug?: string | null }>(items: T[], areaSlug: string, withParent = true): T[] {
  return areaFamily(areaSlug, withParent).flatMap((slug) => items.filter((i) => i.areaSlug === slug));
}

/** Attractions with a page of their own in the area (then its district / sub-areas). */
export function attractionsInArea(areaSlug: string | null | undefined, exceptHref?: string, withParent = true) {
  if (!areaSlug) return [];
  return byArea(getAttractionsPage().items, areaSlug, withParent).filter((a) => a.href && a.href !== exceptHref);
}

/** Hotels with a page of their own in the area (then its district / sub-areas). */
export function hotelsInArea(areaSlug: string | null | undefined) {
  if (!areaSlug) return [];
  return byArea(getCollection("hotels").items, areaSlug).filter((h) => h.url);
}

/**
 * Names a stop may use for an attraction: the full name, and the part before
 * " ו" when that is two words or more ("פארק ההר ושדרת השהידים" → "פארק ההר").
 */
function stopKeys(name: string) {
  const short = name.split(" ו")[0];
  return short !== name && short.split(" ").length >= 2 ? [name, short] : [name];
}

/** Itinerary pages that have a stop named after the attraction. Shortest first. */
export function itinerariesWith(name: string) {
  const keys = stopKeys(name);
  return getEditorialPages()
    .filter((p) => p.url.startsWith("/itineraries/"))
    .filter((p) => p.blocks.some((b) => b.type === "stops" && b.items.some((s) => keys.some((k) => s.name.includes(k)))))
    .sort((a, b) => a.url.localeCompare(b.url, "en", { numeric: true }));
}

/** The attraction page for a stop name, when an attraction's name appears in it. */
export function attractionForStop(stopName: string) {
  // A full-name match beats a short-name match ("הפוניקולר לפארק ההר" is the
  // funicular, not Highland Park); among equals, the longest name wins.
  let best: { item: ReturnType<typeof getAttractionsPage>["items"][number]; score: number } | undefined;
  for (const item of getAttractionsPage().items) {
    if (!item.href) continue;
    const score = stopName.includes(item.name)
      ? 1000 + item.name.length
      : stopKeys(item.name).some((k) => stopName.includes(k))
        ? item.name.length
        : 0;
    if (score && (!best || score > best.score)) best = { item, score };
  }
  return best?.item;
}
