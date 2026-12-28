import { isSharedHost } from "./address";
import { getJson } from "./get-json";

const STILL_NEW = 180 * 24 * 60 * 60_000;

type Domain = { events?: { eventAction: string; eventDate: string }[] };
type Listing = { results?: { releaseDate?: string }[] };
type Repo = { created_at?: string };

function readDate(value: string | undefined): Date | null {
  const date = new Date(value ?? "");
  return Number.isNaN(date.getTime()) ? null : date;
}

async function findRegistration(host: string): Promise<Date | null> {
  const labels = host.split(".");
  for (const size of [2, 3]) {
    if (labels.length < size) break;
    const name = labels.slice(-size).join(".");
    const domain = await getJson<Domain>(`https://rdap.org/domain/${name}`);
    const event = domain?.events?.find(
      ({ eventAction }) => eventAction === "registration",
    );
    if (event) return readDate(event.eventDate);
  }
  return null;
}

export function isNewSince(start: Date | null, savedAt: Date): boolean {
  return start !== null && start.getTime() > savedAt.getTime() - STILL_NEW;
}

export async function findStart(url: string): Promise<Date | null> {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, "");

  if (host === "apps.apple.com") {
    const id = /\/id(\d+)/.exec(pathname)?.[1];
    if (!id) return null;
    const page = await getJson<Listing>(
      `https://itunes.apple.com/lookup?id=${id}`,
    );
    return readDate(page?.results?.[0]?.releaseDate);
  }
  if (host === "github.com") {
    const [, owner, name] = pathname.split("/");
    if (!owner || !name) return null;
    const repo = await getJson<Repo>(
      `https://api.github.com/repos/${owner}/${name}`,
    );
    return readDate(repo?.created_at);
  }
  return isSharedHost(host) ? null : findRegistration(host);
}
