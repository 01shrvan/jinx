import { homepage, parseAddress, type Address } from "./address";

const LOOKUP_TIMEOUT = 6_000;

async function appStoreWebsite(listing: Address): Promise<string | null> {
  const id = listing.url.match(/\/id(\d+)/)?.[1];
  if (!id) return null;
  const response = await fetch(`https://itunes.apple.com/lookup?id=${id}`, {
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT),
  });
  const body = (await response.json()) as {
    results?: { sellerUrl?: string }[];
  };
  return body.results?.[0]?.sellerUrl ?? null;
}

async function playStoreWebsite(listing: Address): Promise<string | null> {
  const response = await fetch(listing.url, {
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT),
  });
  const html = await response.text();
  return html.match(/aria-label="Website (https?:\/\/[^"\s]+)/)?.[1] ?? null;
}

export async function findOwnWebsite(
  listing: Address,
): Promise<Address | null> {
  try {
    const url =
      listing.host === "apps.apple.com"
        ? await appStoreWebsite(listing)
        : listing.host === "play.google.com"
          ? await playStoreWebsite(listing)
          : null;
    const website = url ? parseAddress(url) : null;
    return website && website.key === website.host ? homepage(website) : null;
  } catch {
    return null;
  }
}

export function mentionsProduct(text: string, name: string): boolean {
  const firstWord = name.toLowerCase().match(/[a-z0-9]{3,}/)?.[0];
  return firstWord ? text.toLowerCase().includes(firstWord) : false;
}
