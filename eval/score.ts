import type { CheckResult, Site } from "../src/engine/check";

const SHARED = /(^|\.)(github|gitlab|apple|google|sourceforge)\.com$/;

function letters(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function brand(site: Site): string {
  return letters(site.name.split(/\s[-–|:]\s|[:(|]/)[0] ?? site.name);
}

function isOnWrongSite(site: Site): boolean {
  if (SHARED.test(site.host)) return false;
  const host = letters(site.host);
  const words = site.name.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
  return !host.includes(brand(site)) && !words.some((w) => host.includes(w));
}

export function score(result: CheckResult, expected: string[]) {
  const { sites } = result;
  const brands = sites.map(brand);
  const open = sites.filter((site) => site.state === "open");
  const rivals = open.filter((site) => site.match !== "other");
  const rivalHosts = new Set(rivals.map((site) => site.host));
  const found = expected.filter((host) => rivalHosts.has(host));
  return {
    found: found.length,
    expected: expected.length,
    missing: expected.filter((host) => !found.includes(host)),
    sites: sites.length,
    open: open.length,
    rivals: rivals.length,
    same: rivals.filter((site) => site.match === "same").length,
    twice: brands.filter((name, i) => brands.indexOf(name) !== i).length,
    wrongSite: sites.filter(isOnWrongSite).length,
    proofs: rivals.reduce((sum, site) => sum + site.proofs.length, 0),
    seconds: result.seconds,
  };
}
