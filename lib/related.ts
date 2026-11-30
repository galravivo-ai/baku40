import "server-only";
import { getAttractionsPage, getCollection, getEditorialPages } from "./content";

// Internal links between hotels, attractions, areas and itineraries, built
// only from relations already in the content files (areaSlug, stop names).

/** Attractions whose record has the given areaSlug and a page of their own. */
export function attractionsInArea(areaSlug: string | null | undefined, exceptHref?: string) {
  if (!areaSlug) return [];
  return getAttractionsPage().items.filter((a) => a.areaSlug === areaSlug && a.href && a.href !== exceptHref);
}

/** Hotels with a page of their own in the given area. */
export function hotelsInArea(areaSlug: string | null | undefined) {
  if (!areaSlug) return [];
  return getCollection("hotels").items.filter((h) => h.url && h.areaSlug === areaSlug);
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
  // Longest name first, so "מגדלי הלהבה" wins over a shorter overlapping name.
  return [...getAttractionsPage().items]
    .sort((a, b) => b.name.length - a.name.length)
    .find((a) => a.href && stopKeys(a.name).some((k) => stopName.includes(k)));
}
