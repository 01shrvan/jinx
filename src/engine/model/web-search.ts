import { setTimeout as pause } from "node:timers/promises";
import { limitedTo } from "../time";
import { KeyProblem } from "./key-problem";
import type { SearchResult } from "./types";

const ADDRESS = "https://api.tavily.com/search";
const OUT_OF_SEARCHES = [401, 429, 432, 433];
const LONGEST_WAIT = 15;

export async function searchWeb(
  query: string,
  signal?: AbortSignal,
): Promise<SearchResult[]> {
  const key = process.env.TAVILY_API_KEY;
  const access: Record<string, string> = key
    ? { authorization: `Bearer ${key}` }
    : { "x-tavily-access-mode": "keyless" };

  const send = () =>
    fetch(ADDRESS, {
      method: "POST",
      headers: { "content-type": "application/json", ...access },
      body: JSON.stringify({ query, max_results: 10 }),
      signal: limitedTo(20_000, signal),
    });

  let response = await send();
  const wait = Number(response.headers.get("retry-after") ?? 5);
  if (response.status === 429 && wait <= LONGEST_WAIT) {
    await pause(wait * 1_000, null, { signal });
    response = await send();
  }
  if (OUT_OF_SEARCHES.includes(response.status)) {
    throw new KeyProblem("search");
  }
  if (!response.ok) throw new Error(`Search failed with ${response.status}`);
  const { results = [] } = (await response.json()) as {
    results?: SearchResult[];
  };
  return results.map(({ title, url }) => ({ title, url }));
}
