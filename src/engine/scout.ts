import { z } from "zod";
import { homepage, isIgnoredHost, parseAddress, type Address } from "./address";
import type { Digger } from "./digger";
import { isDeadAddress } from "./guard";
import { CAREFUL_MODEL } from "./model";
import { brandOf, findTypedAddresses, isHomeOf, nameFromHost } from "./names";
import type { Opener } from "./opener";
import { pickHomePrompt, planPrompt, sortResultsPrompt } from "./prompts";
import { shorten, squash, withoutDashes } from "./text";
import type { Run, Site } from "./types";

const SPARE_SLOTS = 8;

const planSchema = z.object({
  kind: z.enum(["idea", "product", "question", "unclear", "harmful"]),
  tryInstead: z.string(),
  needsReading: z.boolean(),
  named: z.array(z.string()),
  known: z.array(z.object({ name: z.string(), site: z.string() })),
  job: z.string(),
  needs: z.array(z.object({ text: z.string(), core: z.boolean() })),
  web: z.array(z.string()),
  short: z.array(z.string()),
  posts: z.array(z.string()),
});

const sortedSchema = z.object({
  products: z.array(z.object({ index: z.number(), name: z.string() })),
  lists: z.array(z.number()),
});

const homeSchema = z.object({ index: z.number() });

export type Plan = z.infer<typeof planSchema>;

function namesFromMostMentioned(searches: string[][]): string[] {
  const scores = new Map<string, { name: string; points: number }>();
  for (const names of searches) {
    names.forEach((name, rank) => {
      const brand = brandOf(name);
      const points = (scores.get(brand)?.points ?? 0) + 10 - rank;
      scores.set(brand, { name, points });
    });
  }
  return [...scores.values()]
    .sort((a, b) => b.points - a.points)
    .map(({ name }) => name);
}

export class Scout {
  constructor(
    private run: Run,
    private opener: Opener,
    private digger: Digger,
  ) {}

  async plan(about?: string): Promise<Plan> {
    const { run } = this;
    await run.step("scout", "plan", "Working out what to look for");
    return run.model.ask({
      prompt: planPrompt(run.idea, about),
      schema: planSchema,
      model: CAREFUL_MODEL,
      signal: run.signal,
    });
  }

  async settle(plan: Plan) {
    const { run } = this;
    run.job = withoutDashes(plan.job);
    run.needs = plan.needs.slice(0, 4).map((need, index) => ({
      id: index + 1,
      text: withoutDashes(need.text),
      core: need.core,
    }));
    const [firstNeed] = run.needs;
    if (firstNeed && !run.needs.some((need) => need.core)) {
      firstNeed.core = true;
    }
    await run.send({ type: "plan", job: run.job, needs: run.needs });
    await run.step("scout", "plan", run.job, { done: true });
  }

  async typedAddresses(): Promise<Address[]> {
    const addresses = findTypedAddresses(this.run.idea);
    const isDead = await Promise.all(
      addresses.map((address) => isDeadAddress(address.url)),
    );
    return addresses.filter((_, index) => !isDead[index]);
  }

  addTyped(address: Address) {
    const words = nameFromHost(address.host);
    const name = words.charAt(0).toUpperCase() + words.slice(1);
    return this.opener.add({
      name,
      address,
      source: "Typed by you",
      role: "named",
    });
  }

  async addNamed(name: string): Promise<Site | null> {
    const { run } = this;
    const id = `named-${brandOf(name)}`;
    const title = shorten(name, 30);
    await run.step("scout", id, `Looking for the site of ${title}`);
    try {
      const address = await this.findSiteOf(name);
      const site = await this.opener.add({
        name,
        address,
        source: "Named by you",
        role: "named",
      });
      const found = address ? `${title} is ${address.host}` : null;
      await run.step("scout", id, found ?? `Found no site for ${title}`, {
        done: true,
        count: site ? 1 : 0,
      });
      return site;
    } catch {
      await run.step("scout", id, title, { done: true, failed: true });
      return null;
    }
  }

  private async findSiteOf(name: string): Promise<Address | null> {
    const { run } = this;
    const results = await run.model.search(
      `${name} official website`,
      run.signal,
    );
    const links = results.flatMap(({ title, url }) => {
      const address = parseAddress(url, true);
      if (!address) return [];
      const isHome = isHomeOf(name, address.host);
      if (!isHome && isIgnoredHost(address.host)) return [];
      return [{ title, isHome, address: homepage(address) }];
    });
    const homes = links.filter((link) => link.isHome);
    const choices = homes.length > 0 ? homes : links;
    if (choices.length === 0) return null;

    const { index } = await run.model.ask({
      prompt: pickHomePrompt(
        name,
        run.idea,
        choices.map((link) => `${link.title} | ${link.address.url}`),
      ),
      schema: homeSchema,
      signal: run.signal,
    });
    return choices[index]?.address ?? null;
  }

  async addKnown(plan: Plan) {
    const { run } = this;
    const id = "known";
    await run.step("scout", id, "Listing the ones every cat knows");
    const added = await Promise.all(
      plan.known.slice(0, 10).map(async ({ name, site }) => {
        const url = /^https?:/i.test(site) ? site : `https://${site}`;
        const address = parseAddress(url);
        if (!address || (await isDeadAddress(address.url))) return null;
        return this.opener.add({
          name,
          address: homepage(address),
          source: "Well known",
          isGuess: true,
        });
      }),
    );
    await run.step("scout", id, "Listed the ones every cat knows", {
      done: true,
      count: added.filter(Boolean).length,
    });
  }

  async searchEverywhere(plan: Plan) {
    const queries = plan.web.slice(0, 6);
    const found = await Promise.all(
      queries.map((query, index) =>
        this.search(`web-${index}`, query, "Web search", SPARE_SLOTS),
      ),
    );

    const asked = queries.join(" ").toLowerCase();
    const nearby = namesFromMostMentioned(found)
      .filter((name) => !asked.includes(`${name.toLowerCase()} alternatives`))
      .slice(0, 3);
    await Promise.all(
      nearby.map((name, index) =>
        this.search(
          `near-${index}`,
          `${name} alternatives`,
          `Listed next to ${shorten(name, 24)}`,
          2,
        ),
      ),
    );
  }

  private async search(
    id: string,
    query: string,
    source: string,
    slotsToKeep: number,
  ): Promise<string[]> {
    const { run } = this;
    await run.step("scout", id, `Searching: ${squash(query)}`);
    run.searches.asked += 1;
    try {
      const results = await run.model.search(query, run.signal);
      const links = results.flatMap(({ title, url }) => {
        const address = parseAddress(url);
        const isNew = address !== null && !this.opener.hasSeen(address);
        return isNew ? [{ title, url, address }] : [];
      });
      if (links.length === 0) {
        await run.step("scout", id, query, { done: true, count: 0 });
        return [];
      }

      const sorted = await run.model.ask({
        prompt: sortResultsPrompt(
          run.job,
          links.map((link) => `${link.title} | ${link.url}`),
        ),
        schema: sortedSchema,
        signal: run.signal,
      });
      const products = sorted.products.flatMap(({ index, name }) => {
        const link = links[index];
        return link ? [{ name, address: homepage(link.address) }] : [];
      });
      const added = await Promise.all(
        products.map((product) =>
          this.opener.add({ ...product, source, slotsToKeep }),
        ),
      );
      await run.step("scout", id, query, {
        done: true,
        count: added.filter(Boolean).length,
      });

      const lists = sorted.lists.flatMap((index) => links[index]?.url ?? []);
      await Promise.all(
        lists
          .slice(0, 2)
          .map((url, index) =>
            this.digger.readList(`${id}-list-${index}`, url),
          ),
      );
      return products.map(({ name }) => squash(name));
    } catch {
      run.searches.failed += 1;
      await run.step("scout", id, query, { done: true, failed: true });
      return [];
    }
  }
}
