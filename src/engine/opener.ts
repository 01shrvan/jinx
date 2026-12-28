import { isSharedHost, parseAddress, type Address } from "./address";
import { findAppOfSite } from "./apps";
import { readOutboundLinks, readPage, readTextOf } from "./browser";
import { createLimit } from "./limit";
import { brandOf, findHome, tidyName } from "./names";
import { findOwnWebsite, mentionsProduct } from "./stores";
import type { CheckOptions, Run, Site } from "./types";

const MAX_SITES = 32;
const OPEN_TABS = 6;
const EXTRA_PAGES = 2;

type NewSite = {
  name: string;
  address: Address | null;
  source: string;
  slotsToKeep?: number;
  role?: Site["role"];
  isGuess?: boolean;
};

export class Opener {
  readonly sites: Site[] = [];
  private seen: Set<string>;
  private brands = new Set<string>();
  private listings = new Map<string, Address>();
  private morePages = new Map<string, string[]>();
  private visits = new Map<string, Promise<void>>();
  private inTab = createLimit(OPEN_TABS);
  private isClosed = false;
  onOpen: (site: Site) => void = () => undefined;

  constructor(
    private run: Run,
    private options: CheckOptions,
  ) {
    this.seen = new Set(options.hiddenHosts);
  }

  async markSubject(site: Site) {
    site.role = "subject";
    await this.send(site);
  }

  hasSeen(address: Address): boolean {
    return this.seen.has(address.key);
  }

  readLinks(url: string) {
    return this.inTab(() => readOutboundLinks(this.run.browser, url));
  }

  async waitFor(site: Site) {
    await this.visits.get(site.key);
  }

  async waitForAll() {
    await Promise.all(this.visits.values());
  }

  stopTaking() {
    this.isClosed = true;
  }

  async giveUpOnSlow() {
    for (const site of this.sites) {
      if (site.state !== "opening") continue;
      site.state = "shut";
      site.note = "Took too long to open";
      await this.send(site);
    }
  }

  private hasRoom(slotsToKeep: number): boolean {
    if (this.isClosed) return false;
    return this.sites.length < MAX_SITES - slotsToKeep;
  }

  async add({
    name: givenName,
    address,
    source,
    slotsToKeep = 0,
    role,
    isGuess = false,
  }: NewSite): Promise<Site | null> {
    if (!address || this.hasSeen(address)) return null;
    if (!this.hasRoom(slotsToKeep)) return null;
    this.seen.add(address.key);

    const name = tidyName(givenName, address.host);
    const website = await findOwnWebsite(address);
    const home =
      website ?? (await findHome(name, address, (url) => this.readLinks(url)));
    if (home.key !== address.key && this.hasSeen(home)) return null;

    const brand = brandOf(name);
    if (this.brands.has(brand) || !this.hasRoom(slotsToKeep)) return null;
    this.brands.add(brand);
    this.seen.add(home.key);
    if (website) this.listings.set(home.key, address);

    const site: Site = {
      ...home,
      position: this.sites.length,
      name,
      source,
      role,
      state: "opening",
      proofs: [],
      pages: [],
    };
    this.sites.push(site);
    this.visits.set(site.key, this.visit(site, isGuess));
    await this.send(site);
    return site;
  }

  send({ pages: _pages, ...site }: Site) {
    return this.run.send({ type: "site", site });
  }

  private open(url: string, isLaunchLink = false) {
    return this.inTab(() => readPage(this.run.browser, url, isLaunchLink));
  }

  private followRedirect(site: Site, url: string): string | null {
    const landed = parseAddress(url, true);
    const isSame = !landed || landed.key === site.key;
    if (isSame || isSharedHost(site.host) || isSharedHost(landed.host)) {
      return null;
    }
    if (this.hasSeen(landed)) return `Leads to ${landed.host}`;
    this.seen.add(landed.key);
    site.host = landed.host;
    site.url = landed.url;
    return null;
  }

  private findProblem(
    site: Site,
    page: { url: string; text: string },
    isGuess: boolean,
  ): string | null {
    if (isGuess && !mentionsProduct(page.text, site.name)) {
      return "This address belongs to someone else";
    }
    return this.followRedirect(site, page.url);
  }

  private async visit(site: Site, isGuess: boolean) {
    let result = await this.open(site.url, site.source.startsWith("Launched"));
    let readAt = site.url;

    const listing = this.listings.get(site.key);
    const isRightSite =
      result.state === "open" && mentionsProduct(result.text, site.name);
    if (listing && !isRightSite) {
      site.url = listing.url;
      site.host = listing.host;
      readAt = listing.url;
      result = await this.open(listing.url);
    } else if (result.state === "shut" && !isSharedHost(site.host)) {
      const app = await findAppOfSite(site.name, site.host, this.run.signal);
      const storePage = app ? await this.open(app.url) : null;
      if (app && storePage?.state === "open") {
        result = storePage;
        readAt = app.url;
        site.readAt = app.url;
      }
    }

    if (result.state === "open") {
      const problem = this.findProblem(site, result, isGuess);
      if (problem) result = { state: "shut", note: problem };
    }
    if (site.state !== "opening") return;
    site.state = result.state;
    if (result.state === "open") {
      site.pages.push({ url: readAt, text: result.text });
      this.morePages.set(site.key, result.more);
      if (result.screenshot) {
        site.screenshot = await this.options
          .saveScreenshot?.(result.screenshot)
          .catch(() => undefined);
      }
    } else {
      site.note = result.note;
    }
    await this.send(site);
    if (site.state === "open") this.onOpen(site);
  }

  async readMore(site: Site): Promise<boolean> {
    const urls = (this.morePages.get(site.key) ?? []).slice(0, EXTRA_PAGES);
    const texts = await Promise.all(
      urls.map((url) => this.inTab(() => readTextOf(this.run.browser, url))),
    );
    texts.forEach((text, index) => {
      const url = urls[index];
      if (text && url) site.pages.push({ url, text });
    });
    return texts.some(Boolean);
  }
}
