import type { Browser } from "playwright-core";
import { z } from "zod";
import type { Complaint, Match, Need, Proof, SiteState } from "../db/schema";
import { homepage, parseAddress, type Address } from "./address";
import { openBrowser, readOutboundLinks, readPage } from "./browser";
import { compareWithIdea, findGap } from "./compare";
import { findPosts, findRepos, type Launch } from "./launches";
import { createLimit } from "./limit";
import { findComments } from "./comments";
import { CAREFUL_MODEL, type Model, type SearchResult } from "./model";
import {
  comparePrompt,
  complaintsPrompt,
  pickLaunchesPrompt,
  pickLinksPrompt,
  planPrompt,
  sortResultsPrompt,
  verdictPrompt,
} from "./prompts";
import { findOwnWebsite, mentionsProduct } from "./stores";
import { pageContains, shorten, squash, withoutDashes } from "./text";

const MAX_SITES = 30;
const SPARE_SLOTS = 6;
const MAX_LISTS = 5;
const OPEN_TABS = 6;
const PAGES_PER_COMPARISON = 6;

export type Site = {
  position: number;
  key: string;
  host: string;
  url: string;
  name: string;
  source: string;
  state: SiteState;
  note?: string;
  screenshot?: string;
  text?: string;
  match?: Match;
  why?: string;
  proofs: Proof[];
};

export type AgentName = "scout" | "digger" | "opener" | "judge" | "listener";

export type CheckEvent =
  | {
      type: "step";
      agent: AgentName;
      id: string;
      text: string;
      done?: boolean;
      failed?: boolean;
      count?: number;
    }
  | { type: "plan"; job: string; needs: Need[] }
  | { type: "site"; site: Omit<Site, "text"> }
  | { type: "complaints"; complaints: Complaint[] }
  | { type: "verdict"; verdict: string; gap: string | null; seconds: number };

export type CheckResult = {
  needs: Need[];
  sites: Site[];
  verdict: string;
  gap: string | null;
  complaints: Complaint[];
  seconds: number;
};

type CheckOptions = {
  model: Model;
  onEvent: (event: CheckEvent) => Promise<void> | void;
  saveScreenshot?: (image: Buffer) => Promise<string>;
  hiddenHosts?: string[];
  signal?: AbortSignal;
};

const planSchema = z.object({
  job: z.string(),
  needs: z.array(z.object({ text: z.string(), core: z.boolean() })),
  web: z.array(z.string()),
  code: z.array(z.string()),
  posts: z.array(z.string()),
});

const pickSchema = z.object({ index: z.number(), name: z.string() });
const picksSchema = z.object({ picks: z.array(pickSchema) });
const sortedSchema = z.object({
  products: z.array(pickSchema),
  lists: z.array(z.number()),
});

const comparisonSchema = z.object({
  pages: z.array(
    z.object({
      page: z.number(),
      does: z.string(),
      rival: z.boolean(),
      proofs: z.array(z.object({ need: z.number(), quote: z.string() })),
    }),
  ),
});

const verdictSchema = z.object({ verdict: z.string() });

const complaintsSchema = z.object({
  complaints: z.array(z.object({ index: z.number(), quote: z.string() })),
});

type Link = SearchResult & { address: Address };

class IdeaCheck {
  private sites: Site[] = [];
  private seen: Set<string>;
  private listsRead = new Set<string>();
  private listings = new Map<string, Address>();
  private visits: Promise<void>[] = [];
  private inTab = createLimit(OPEN_TABS);
  private job = "";
  private needs: Need[] = [];

  constructor(
    private idea: string,
    private browser: Browser,
    private options: CheckOptions,
  ) {
    this.seen = new Set(options.hiddenHosts);
  }

  async run(startedAt: number): Promise<CheckResult> {
    const plan = await this.plan();

    const searches = plan.web
      .slice(0, 6)
      .map((query, index) =>
        this.searchWeb(`web-${index}`, query, "Web search", SPARE_SLOTS),
      );
    const [found] = await Promise.all([
      Promise.all(searches),
      this.addLaunches("posts", "old launches on Hacker News", 4, () =>
        findPosts(plan.posts, this.options.signal),
      ),
      this.addLaunches("code", "projects on GitHub", 3, () =>
        findRepos(plan.code, this.options.signal),
      ),
    ]);

    await Promise.all(
      mostMentioned(found).map((name, index) =>
        this.searchWeb(
          `near-${index}`,
          `${name} alternatives`,
          `Listed next to ${shorten(name, 24)}`,
          0,
        ),
      ),
    );
    await Promise.all(this.visits);
    await this.compareSites();
    const complaints = await this.listen();
    return this.finish(startedAt, complaints);
  }

  private step(
    agent: AgentName,
    id: string,
    text: string,
    more: { done?: boolean; failed?: boolean; count?: number } = {},
  ) {
    return this.options.onEvent({
      type: "step",
      agent,
      id,
      text: withoutDashes(text),
      ...more,
    });
  }

  private async plan() {
    const { model, onEvent, signal } = this.options;
    await this.step("scout", "plan", "Working out what to look for");
    const plan = await model.ask({
      prompt: planPrompt(this.idea),
      schema: planSchema,
      signal,
    });

    this.job = withoutDashes(plan.job);
    this.needs = plan.needs.slice(0, 4).map((need, index) => ({
      id: index + 1,
      text: withoutDashes(need.text),
      core: need.core,
    }));
    const [firstNeed] = this.needs;
    if (firstNeed && !this.needs.some((need) => need.core)) {
      firstNeed.core = true;
    }

    await onEvent({ type: "plan", job: this.job, needs: this.needs });
    await this.step("scout", "plan", this.job, { done: true });
    return plan;
  }

  private async searchWeb(
    id: string,
    query: string,
    source: string,
    slotsToKeep: number,
  ): Promise<string[]> {
    const { model, signal } = this.options;
    await this.step("scout", id, `Searching: ${squash(query)}`);
    try {
      const results = this.unseenLinks(await model.search(query, signal));
      if (results.length === 0) {
        await this.step("scout", id, query, { done: true, count: 0 });
        return [];
      }

      const sorted = await model.ask({
        prompt: sortResultsPrompt(
          this.job,
          results.map((link) => `${link.title} | ${link.url}`),
        ),
        schema: sortedSchema,
        signal,
      });

      const names: string[] = [];
      for (const { index, name } of sorted.products) {
        const link = results[index];
        if (!link) continue;
        await this.addSite(name, homepage(link.address), source, slotsToKeep);
        names.push(squash(name));
      }
      await this.step("scout", id, query, { done: true, count: names.length });

      const lists = sorted.lists.flatMap((index) => results[index]?.url ?? []);
      await Promise.all(
        lists
          .slice(0, 2)
          .map((url, index) => this.readList(`${id}-list-${index}`, url)),
      );
      return names;
    } catch {
      await this.step("scout", id, query, { done: true, failed: true });
      return [];
    }
  }

  private async readList(id: string, url: string) {
    if (this.listsRead.has(url) || this.listsRead.size >= MAX_LISTS) return;
    this.listsRead.add(url);

    const { model, signal } = this.options;
    const host = new URL(url).hostname.replace(/^www\./, "");
    await this.step("digger", id, `Reading a list on ${host}`);
    try {
      const outbound = await this.inTab(() =>
        readOutboundLinks(this.browser, url),
      );
      const links = this.unseenLinks(
        outbound.map((link) => ({ title: link.text, url: link.url })),
      ).slice(0, 70);
      const { picks } =
        links.length > 0
          ? await model.ask({
              prompt: pickLinksPrompt(
                this.job,
                links.map((link) => `${link.title} | ${link.address.host}`),
              ),
              schema: picksSchema,
              signal,
            })
          : { picks: [] };

      for (const { index, name } of picks) {
        const link = links[index];
        if (!link) continue;
        await this.addSite(name, homepage(link.address), `Named on ${host}`, 4);
      }
      await this.step("digger", id, `Read a list on ${host}`, {
        done: true,
        count: picks.length,
      });
    } catch {
      await this.step("digger", id, `List on ${host}`, {
        done: true,
        failed: true,
      });
    }
  }

  private async addLaunches(
    id: string,
    label: string,
    limit: number,
    find: () => Promise<Launch[]>,
  ) {
    const { model, signal } = this.options;
    await this.step("digger", id, `Looking through ${label}`);
    try {
      const launches = await find();
      const { picks } =
        launches.length > 0
          ? await model.ask({
              prompt: pickLaunchesPrompt(
                this.job,
                launches.map((launch) => launch.name),
                limit,
              ),
              schema: picksSchema,
              signal,
            })
          : { picks: [] };

      for (const { index, name } of picks) {
        const launch = launches[index];
        if (!launch) continue;
        await this.addSite(name, parseAddress(launch.url), launch.source, 4);
      }
      await this.step("digger", id, `Read ${launches.length} ${label}`, {
        done: true,
        count: picks.length,
      });
    } catch {
      await this.step("digger", id, `Looking through ${label}`, {
        done: true,
        failed: true,
      });
    }
  }

  private unseenLinks(results: SearchResult[]): Link[] {
    const links = new Map<string, Link>();
    for (const result of results) {
      const address = parseAddress(result.url);
      if (!address || this.seen.has(address.key)) continue;
      if (!links.has(result.url)) links.set(result.url, { ...result, address });
    }
    return [...links.values()];
  }

  private async addSite(
    name: string,
    address: Address | null,
    source: string,
    slotsToKeep: number,
  ) {
    if (!address || this.seen.has(address.key)) return;
    if (this.sites.length >= MAX_SITES - slotsToKeep) return;
    this.seen.add(address.key);

    const website = await findOwnWebsite(address);
    if (website && this.seen.has(website.key)) return;
    if (this.sites.length >= MAX_SITES - slotsToKeep) return;
    if (website) {
      this.seen.add(website.key);
      this.listings.set(website.key, address);
    }

    const site: Site = {
      ...(website ?? address),
      position: this.sites.length,
      name: shorten(name) || address.host,
      source,
      state: "opening",
      proofs: [],
    };
    this.sites.push(site);
    this.visits.push(this.visit(site));
    await this.sendSite(site);
  }

  private async visit(site: Site) {
    const isLaunchLink = site.source.startsWith("Launched");
    let result = await this.inTab(() =>
      readPage(this.browser, site.url, isLaunchLink),
    );

    const listing = this.listings.get(site.key);
    const isRightSite =
      result.state === "open" && mentionsProduct(result.text, site.name);
    if (listing && !isRightSite) {
      site.url = listing.url;
      site.host = listing.host;
      result = await this.inTab(() =>
        readPage(this.browser, listing.url, isLaunchLink),
      );
    }

    site.state = result.state;
    if (result.state === "open") {
      site.text = result.text;
      site.screenshot = await this.options.saveScreenshot?.(result.screenshot);
    } else {
      site.note = result.note;
    }
    await this.sendSite(site);
  }

  private sendSite({ text: _text, ...site }: Site) {
    return this.options.onEvent({ type: "site", site });
  }

  private async compareSites() {
    const opened = this.sites.filter((site) => site.state === "open");
    await this.step(
      "judge",
      "compare",
      `Comparing ${opened.length} sites with your idea`,
    );

    const groups: Site[][] = [];
    for (let i = 0; i < opened.length; i += PAGES_PER_COMPARISON) {
      groups.push(opened.slice(i, i + PAGES_PER_COMPARISON));
    }
    await Promise.all(groups.map((group) => this.compareGroup(group)));
    await this.step("judge", "compare", `Compared ${opened.length} sites`, {
      done: true,
    });
  }

  private async compareGroup(group: Site[]) {
    const { model, signal } = this.options;
    const { pages } = await model.ask({
      prompt: comparePrompt(
        this.idea,
        this.needs,
        group.map((site) => ({
          id: site.position,
          name: site.name,
          text: site.text ?? "",
        })),
      ),
      schema: comparisonSchema,
      model: CAREFUL_MODEL,
      signal,
    });

    for (const page of pages) {
      const site = group.find((item) => item.position === page.page);
      if (!site) continue;
      const comparison = compareWithIdea(
        this.needs,
        site.text ?? "",
        page.proofs,
        page.rival,
      );
      site.match = comparison.match;
      site.proofs = comparison.proofs;
      site.why = withoutDashes(page.does);
      await this.sendSite(site);
    }
  }

  private async finish(
    startedAt: number,
    complaints: Complaint[],
  ): Promise<CheckResult> {
    const same = this.sites.filter((site) => site.match === "same");
    const part = this.sites.filter((site) => site.match === "part");
    const rivals = [...same, ...part];
    const gap =
      rivals.length > 0
        ? findGap(
            this.needs,
            rivals.flatMap((site) => site.proofs),
          )
        : null;

    const verdict = await this.writeVerdict(same, part, gap);
    const seconds = Math.round((Date.now() - startedAt) / 1000);
    await this.options.onEvent({ type: "verdict", verdict, gap, seconds });
    return {
      needs: this.needs,
      sites: this.sites,
      verdict,
      gap,
      complaints,
      seconds,
    };
  }

  private async listen(): Promise<Complaint[]> {
    const { model, onEvent, signal } = this.options;
    const rivals = [
      ...this.sites.filter((site) => site.match === "same"),
      ...this.sites.filter((site) => site.match === "part"),
    ].slice(0, 4);
    if (rivals.length === 0) return [];

    await this.step("listener", "listen", "Reading what people say about them");
    try {
      const comments = await findComments(rivals, signal);
      const answer =
        comments.length > 0
          ? await model.ask({
              prompt: complaintsPrompt(
                this.job,
                comments.map((comment) => `${comment.rival}: ${comment.text}`),
              ),
              schema: complaintsSchema,
              signal,
            })
          : { complaints: [] };

      const complaints = answer.complaints.flatMap(({ index, quote }) => {
        const comment = comments[index];
        if (!comment || !pageContains(comment.text, quote)) return [];
        const { rival, source, url } = comment;
        return [{ rival, source, url, quote: squash(quote) }];
      });
      await onEvent({ type: "complaints", complaints });
      await this.step(
        "listener",
        "listen",
        `Read ${comments.length} public comments and reviews`,
        { done: true, count: complaints.length },
      );
      return complaints;
    } catch {
      await this.step("listener", "listen", "Reading public comments", {
        done: true,
        failed: true,
      });
      return [];
    }
  }

  private async writeVerdict(same: Site[], part: Site[], gap: string | null) {
    if (!this.sites.some((site) => site.state === "open")) {
      return "We couldn't open a single rival, so this one can't be judged.";
    }
    const { model, signal } = this.options;
    try {
      const names = (sites: Site[]) => sites.map((site) => site.name);
      const answer = await model.ask({
        prompt: verdictPrompt(this.idea, names(same), names(part), gap),
        schema: verdictSchema,
        signal,
      });
      return withoutDashes(answer.verdict);
    } catch {
      if (same[0]) return `${same[0].name} already does this.`;
      return "We didn't find anyone doing all of this.";
    }
  }
}

function mostMentioned(searches: string[][]): string[] {
  const scores = new Map<string, number>();
  for (const names of searches) {
    names.forEach((name, rank) => {
      scores.set(name, (scores.get(name) ?? 0) + 10 - rank);
    });
  }
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([name]) => name);
}

export async function checkIdea(
  idea: string,
  options: CheckOptions,
): Promise<CheckResult> {
  const startedAt = Date.now();
  const { browser, close } = await openBrowser();
  options.signal?.addEventListener("abort", () => void close(), { once: true });
  try {
    return await new IdeaCheck(idea, browser, options).run(startedAt);
  } finally {
    await close();
  }
}
