import { squash } from "./text";

export type Comment = {
  rival: string;
  text: string;
  source: string;
  url: string;
};

type Rival = { name: string; host: string; key: string };

type HackerNewsComment = {
  objectID: string;
  comment_text: string | null;
};

type AppStoreApp = { trackId: number; trackName: string; trackViewUrl: string };

type AppStoreReview = {
  title: { label: string };
  content: { label: string };
  "im:rating"?: { label: string };
};

async function getJson<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T | null> {
  const timeout = AbortSignal.timeout(8_000);
  try {
    const response = await fetch(url, {
      signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
    });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

function plainText(html: string): string {
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&#x2F;/g, "/")
    .replace(/&gt;/g, " ")
    .replace(/&lt;/g, " ")
    .replace(/&amp;/g, "&");
  return squash(text);
}

function mentions(text: string, rival: Rival): boolean {
  const lower = text.toLowerCase();
  return lower.includes(rival.name.toLowerCase()) || lower.includes(rival.host);
}

async function hackerNewsComments(
  rival: Rival,
  signal?: AbortSignal,
): Promise<Comment[]> {
  const params = new URLSearchParams({
    tags: "comment",
    hitsPerPage: "15",
    query: `"${rival.name}"`,
  });
  const page = await getJson<{ hits: HackerNewsComment[] }>(
    `https://hn.algolia.com/api/v1/search?${params}`,
    signal,
  );
  return (page?.hits ?? []).flatMap((hit) => {
    const text = plainText(hit.comment_text ?? "").slice(0, 600);
    if (text.length < 40 || !mentions(text, rival)) return [];
    return [
      {
        rival: rival.name,
        text,
        source: "Hacker News",
        url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
      },
    ];
  });
}

async function findApp(
  rival: Rival,
  signal?: AbortSignal,
): Promise<AppStoreApp | null> {
  const params = new URLSearchParams({
    entity: "software",
    limit: "3",
    term: rival.name,
  });
  const page = await getJson<{ results: AppStoreApp[] }>(
    `https://itunes.apple.com/search?${params}`,
    signal,
  );
  const wanted = rival.name.toLowerCase();
  const matches = (page?.results ?? []).filter((app) => {
    const name = app.trackName.toLowerCase();
    return name === wanted || name.split(/[:\-–|]/)[0]?.trim() === wanted;
  });
  return matches[0] ?? null;
}

async function appStoreReviews(
  rival: Rival,
  signal?: AbortSignal,
): Promise<Comment[]> {
  const app = await findApp(rival, signal);
  if (!app) return [];

  const page = await getJson<{ feed: { entry?: AppStoreReview[] } }>(
    `https://itunes.apple.com/us/rss/customerreviews/id=${app.trackId}/sortBy=mostRecent/json`,
    signal,
  );
  const entries = page?.feed.entry;
  if (!Array.isArray(entries)) return [];
  return entries
    .filter((review) => Number(review["im:rating"]?.label ?? 5) <= 3)
    .slice(0, 12)
    .map((review) => ({
      rival: rival.name,
      text: squash(`${review.title.label}. ${review.content.label}`).slice(
        0,
        600,
      ),
      source: "App Store review",
      url: app.trackViewUrl,
    }));
}

export async function findComments(
  rivals: Rival[],
  signal?: AbortSignal,
): Promise<Comment[]> {
  const groups = await Promise.all(
    rivals.flatMap((rival) => [
      hackerNewsComments(rival, signal),
      appStoreReviews(rival, signal),
    ]),
  );
  return groups.flatMap((group) => group.slice(0, 12)).slice(0, 60);
}
