const IGNORED_SITES = new Set([
  "youtube.com",
  "youtu.be",
  "reddit.com",
  "medium.com",
  "wikipedia.org",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "facebook.com",
  "instagram.com",
  "tiktok.com",
  "pinterest.com",
  "producthunt.com",
  "ycombinator.com",
  "g2.com",
  "capterra.com",
  "getapp.com",
  "quora.com",
  "substack.com",
  "google.com",
  "bing.com",
  "arxiv.org",
  "dev.to",
  "trustpilot.com",
  "crunchbase.com",
  "scribd.com",
  "slideshare.net",
  "gravatar.com",
  "bit.ly",
  "t.co",
  "amazon.com",
  "stackoverflow.com",
  "intercom.help",
]);

const DIRECTORIES = new Set([
  "alternativeto",
  "appsumo",
  "capterra",
  "crozdesk",
  "fitgap",
  "futurepedia",
  "getapp",
  "libhunt",
  "saashub",
  "serchen",
  "slashdot",
  "softwareadvice",
  "sugggest",
  "theresanaiforthat",
  "toolify",
  "webcatalog",
]);

const SHARED_HOSTS = new Set([
  "github.com",
  "gitlab.com",
  "apps.apple.com",
  "play.google.com",
  "chromewebstore.google.com",
  "addons.mozilla.org",
  "apify.com",
  "huggingface.co",
  "marketplace.visualstudio.com",
  "sourceforge.net",
  "npmjs.com",
  "pypi.org",
  "devpost.com",
]);

const HELP_SUBDOMAIN = /^(help|support|docs|guide|blog|learn|kb)\.(?=.+\.)/;
const PRIVATE_NAME = /\.(local|internal|localhost|lan|home|arpa)$/;

export type Address = { url: string; host: string; key: string };

export function isIgnoredHost(host: string): boolean {
  const parts = host.split(".");
  return parts.some(
    (part, index) =>
      DIRECTORIES.has(part) || IGNORED_SITES.has(parts.slice(index).join(".")),
  );
}

export function isSharedHost(host: string): boolean {
  return SHARED_HOSTS.has(host);
}

function sharedHostAddress(url: URL, host: string): Address | null {
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 2) return null;

  if (host === "github.com" || host === "gitlab.com") {
    const repo = parts.slice(0, 2).join("/");
    return {
      url: `https://${host}/${repo}`,
      host,
      key: `${host}/${repo.toLowerCase()}`,
    };
  }

  if (host === "play.google.com") {
    const id = url.searchParams.get("id");
    return id ? { url: url.href, host, key: `${host}/${id}` } : null;
  }

  const appleId = url.pathname.match(/id\d+/)?.[0];
  const path = appleId ?? parts.join("/").toLowerCase();
  return { url: url.href, host, key: `${host}/${path}` };
}

export function parseAddress(raw: string, isTyped = false): Address | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password || url.port) return null;

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const isNumeric = /^[\d.]+$/.test(host) || host.includes(":");
  if (!host.includes(".") || isNumeric || PRIVATE_NAME.test(host)) return null;

  url.hash = "";
  if (isSharedHost(host)) return sharedHostAddress(url, host);
  if (!isTyped && isIgnoredHost(host)) return null;
  return { url: url.href, host, key: host };
}

export function homepage(address: Address): Address {
  if (address.key !== address.host) return address;
  const host = address.host.replace(HELP_SUBDOMAIN, "");
  return { url: `https://${host}/`, host, key: host };
}
