import { limitedTo } from "../time";
import type { SearchResult } from "./types";

const ADDRESS = "https://api.tavily.com/search";

export async function searchWeb(
  query: string,
  signal?: AbortSignal,
): Promise<SearchResult[]> {
  const key = process.env.TAVILY_API_KEY;
  const access: Record<string, string> = key
    ? { authorization: `Bearer ${key}` }
    : { "x-tavily-access-mode": "keyless" };

  const response = await fetch(ADDRESS, {
    method: "POST",
    headers: { "content-type": "application/json", ...access },
    body: JSON.stringify({ query, max_results: 10 }),
    signal: limitedTo(20_000, signal),
  });
  if (!response.ok) throw new Error(`Search failed with ${response.status}`);
  const { results = [] } = (await response.json()) as {
    results?: SearchResult[];
  };
  return results.map(({ title, url }) => ({ title, url }));
}
