import { parseAddress, type Address } from "./address";
import { getJson } from "./get-json";
import type { Launch } from "./launches";
import { brandOf } from "./names";

export type App = {
  trackId: number;
  trackName: string;
  trackViewUrl: string;
  sellerUrl?: string;
  description?: string;
  userRatingCount?: number;
};

export async function searchApps(
  term: string,
  limit: number,
  signal?: AbortSignal,
): Promise<App[]> {
  const params = new URLSearchParams({
    entity: "software",
    limit: String(limit),
    term,
  });
  const page = await getJson<{ results: App[] }>(
    `https://itunes.apple.com/search?${params}`,
    signal,
  );
  return page?.results ?? [];
}

export async function findApps(
  queries: string[],
  signal?: AbortSignal,
): Promise<Launch[]> {
  const pages = await Promise.all(
    queries.slice(0, 2).map((query) => searchApps(query, 12, signal)),
  );
  const apps = new Map(pages.flat().map((app) => [app.trackId, app]));
  return [...apps.values()].map((app) => ({
    name: `${app.trackName}: ${(app.description ?? "").slice(0, 160)}`,
    url: app.trackViewUrl,
    source: `${(app.userRatingCount ?? 0).toLocaleString("en")} ratings on the App Store`,
  }));
}

export async function findAppOfSite(
  name: string,
  host: string,
  signal?: AbortSignal,
): Promise<Address | null> {
  const apps = await searchApps(name, 15, signal);
  const own = apps.filter((app) => {
    const seller = app.sellerUrl ? parseAddress(app.sellerUrl)?.host : null;
    const isSameSite = seller === host || seller?.endsWith(`.${host}`);
    return isSameSite && brandOf(app.trackName).includes(brandOf(name));
  });
  const [main] = own.sort(
    (a, b) => (b.userRatingCount ?? 0) - (a.userRatingCount ?? 0),
  );
  return main ? parseAddress(main.trackViewUrl) : null;
}
