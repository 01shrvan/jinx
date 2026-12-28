import { homepage, isSharedHost, parseAddress, type Address } from "./address";
import { shorten, squash } from "./text";

const TYPED_ADDRESS =
  /(?:https?:\/\/)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}(?:\/[^\s,;]*)?/gi;
const HELP_PAGES =
  /(^|\.)(canny\.io|zendesk\.com|featurebase\.app|frill\.co|statuspage\.io|gitbook\.io|readme\.io|helpscoutdocs\.com|intercom\.help|freshdesk\.com|substack\.com|medium\.com)$/;
const HEADLINE = /^(i|we|show|introducing|a|an|my|the)\s/i;

function letters(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function mainPart(name: string): string {
  return squash(name).split(/\s[-–—|]\s|[:(|]/)[0] ?? name;
}

export function brandOf(name: string): string {
  return letters(mainPart(name)) || letters(name);
}

export function findTypedAddresses(text: string): Address[] {
  const found = new Map<string, Address>();
  for (const [match] of text.matchAll(TYPED_ADDRESS)) {
    const url = /^https?:/i.test(match) ? match : `https://${match}`;
    const address = parseAddress(url.replace(/[.)]+$/, ""), true);
    if (address) found.set(address.key, homepage(address));
  }
  return [...found.values()].slice(0, 3);
}

function looksLikeHome(name: string, host: string): boolean {
  const brand = brandOf(name);
  const words = name.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  const joined = letters(host);
  return joined.includes(brand) || words.some((word) => joined.includes(word));
}

export function isHomeOf(name: string, host: string): boolean {
  const brand = brandOf(name);
  if (brand.length < 3 || HELP_PAGES.test(host)) return false;
  const labels = host.split(".");
  return (
    letters(host) === brand ||
    labels.slice(0, -1).some((label) => {
      const part = letters(label);
      return part === brand || (brand.length > 3 && part.startsWith(brand));
    })
  );
}

function withoutSubdomain(name: string, address: Address): Address {
  const brand = brandOf(name);
  const labels = address.host.split(".");
  const start = labels.findIndex((label) => letters(label) === brand);
  if (start < 1 || start === labels.length - 1) return address;
  const host = labels.slice(start).join(".");
  return { url: `https://${host}/`, host, key: host };
}

export async function findHome(
  name: string,
  address: Address,
  readLinks: (url: string) => Promise<{ url: string }[]>,
): Promise<Address> {
  if (isSharedHost(address.host)) return address;
  if (looksLikeHome(name, address.host)) return withoutSubdomain(name, address);

  for (const link of await readLinks(address.url)) {
    const target = parseAddress(link.url);
    if (!target || isSharedHost(target.host)) continue;
    if (isHomeOf(name, target.host)) {
      return withoutSubdomain(name, homepage(target));
    }
  }
  return address;
}

export function nameFromHost(host: string): string {
  const label = host.split(".")[0] ?? host;
  return label.replace(/[-_]+/g, " ");
}

export function tidyName(name: string, host: string): string {
  const text = shorten(mainPart(name), 40);
  const isHeadline = HEADLINE.test(text) && text.split(" ").length > 3;
  if (text && !isHeadline && !text.endsWith("…")) return text;
  if (isSharedHost(host)) return shorten(name, 40);
  const label = host.split(".")[0] ?? host;
  return label.charAt(0).toUpperCase() + label.slice(1);
}
