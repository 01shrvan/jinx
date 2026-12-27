export type Launch = { name: string; url: string; source: string };

type Post = { title: string; url?: string; created_at: string };
type Repo = {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
};

async function getJson<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T | null> {
  const timeout = AbortSignal.timeout(10_000);
  const response = await fetch(url, {
    headers: { "user-agent": "jinx" },
    signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
  });
  return response.ok ? ((await response.json()) as T) : null;
}

function uniqueByUrl(launches: Launch[]): Launch[] {
  return [...new Map(launches.map((item) => [item.url, item])).values()];
}

export async function findPosts(
  queries: string[],
  signal?: AbortSignal,
): Promise<Launch[]> {
  const pages = await Promise.all(
    queries.slice(0, 3).map((query) => {
      const params = new URLSearchParams({
        tags: "show_hn",
        hitsPerPage: "14",
        query,
      });
      return getJson<{ hits: Post[] }>(
        `https://hn.algolia.com/api/v1/search?${params}`,
        signal,
      );
    }),
  );

  const launches = pages
    .flatMap((page) => page?.hits ?? [])
    .flatMap((post) => {
      if (!post.url) return [];
      const year = post.created_at.slice(0, 4);
      return [
        {
          name: post.title.replace(/^Show HN:\s*/i, ""),
          url: post.url,
          source: `Launched on Hacker News in ${year}`,
        },
      ];
    });
  return uniqueByUrl(launches).slice(0, 36);
}

export async function findRepos(
  queries: string[],
  signal?: AbortSignal,
): Promise<Launch[]> {
  const pages = await Promise.all(
    queries.slice(0, 2).map((query) => {
      const params = new URLSearchParams({
        per_page: "10",
        sort: "stars",
        q: query,
      });
      return getJson<{ items: Repo[] }>(
        `https://api.github.com/search/repositories?${params}`,
        signal,
      );
    }),
  );

  const launches = pages
    .flatMap((page) => page?.items ?? [])
    .filter((repo) => repo.stargazers_count >= 5)
    .map((repo) => ({
      name: `${repo.name}: ${(repo.description ?? "").slice(0, 140)}`,
      url: repo.html_url,
      source: `${repo.stargazers_count.toLocaleString("en")} stars on GitHub`,
    }));
  return uniqueByUrl(launches);
}
