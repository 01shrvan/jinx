import { z } from "zod";
import { checkProofs, compareWithIdea, pickBest } from "./compare";
import { takeGroup } from "./groups";
import { CAREFUL_MODEL } from "./model";
import type { Opener } from "./opener";
import { comparePrompt, doubleCheckPrompt } from "./prompts";
import type { Proof } from "../db/schema";
import { countOf } from "../lib/count-of";
import { rankSites } from "./rank";
import { withoutDashes } from "./text";
import { limitedTo } from "./time";
import type { Run, Site } from "./types";

const RUNNING_LATE = 180_000;
const COMPARE_UNTIL = 230_000;
const SHORTEST_COMPARE = 15_000;
const PAGES_AT_ONCE = 5;
const QUESTION_LETTERS = 3_000;
const CLOSE_ONES = 9;
const LOOK_AGAIN_TIME = 45_000;
const DOUBLE_CHECK_TIME = 45_000;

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

const weakSchema = z.object({ weak: z.array(z.number()) });

export class Judge {
  private rivals = new Set<Site>();
  private taken = new Set<Site>();
  private waiting: Site[] = [];
  private groups: Promise<void>[] = [];
  private compared = 0;
  private enough = new AbortController();
  private claims = new Map<Site, Proof[]>();

  constructor(
    private run: Run,
    private opener: Opener,
  ) {}

  take(site: Site) {
    if (this.run.needs.length === 0 || this.taken.has(site)) return;
    this.taken.add(site);
    this.waiting.push(site);
    const letters = this.waiting.reduce(
      (sum, waiting) => sum + this.readText(waiting).length,
      0,
    );
    const isFull = this.waiting.length >= PAGES_AT_ONCE || letters > this.room;
    if (isFull) this.startGroup();
  }

  private get stopSignal(): AbortSignal {
    const { signal } = this.run;
    const enough = this.enough.signal;
    return signal ? AbortSignal.any([signal, enough]) : enough;
  }

  private get room(): number {
    return (this.run.model.longestPrompt ?? Infinity) - QUESTION_LETTERS;
  }

  private readText(site: Site, onlyNewPages = false): string {
    const pages = site.pages.slice(onlyNewPages ? 1 : 0);
    const text = pages.map((page) => page.text).join("\n");
    return text.slice(0, this.room);
  }

  private nextGroup(sites: Site[], onlyNewPages = false): Site[] {
    return takeGroup(sites, {
      most: PAGES_AT_ONCE,
      room: this.room,
      size: (site) => this.readText(site, onlyNewPages).length,
    });
  }

  private startGroup() {
    this.groups.push(this.compareSafely(this.nextGroup(this.waiting)));
  }

  async compareAll() {
    const { run, opener } = this;
    const opened = opener.sites.filter((site) => site.state === "open");
    await run.step(
      "judge",
      "compare",
      `Comparing ${countOf(opened.length, "site")} with your idea`,
    );
    for (const site of opened) this.take(site);
    while (this.waiting.length > 0) this.startGroup();
    const left = COMPARE_UNTIL - (Date.now() - run.startedAt);
    const alarm = setTimeout(
      () => this.enough.abort(),
      Math.max(SHORTEST_COMPARE, left),
    );
    await Promise.all(this.groups);
    clearTimeout(alarm);
    if (opened.length > 0 && this.compared === 0) {
      throw new Error("No site could be compared");
    }

    const isLate = () => Date.now() - run.startedAt > RUNNING_LATE;
    if (!isLate()) await this.lookAgain().catch(() => undefined);
    if (!isLate()) await this.doubleCheck().catch(() => undefined);
    await run.step(
      "judge",
      "compare",
      `Compared ${countOf(this.compared, "site")}`,
      {
        done: true,
      },
    );
  }

  private async compareSafely(group: Site[]) {
    try {
      await this.compareGroup(group);
      this.compared += group.length;
    } catch {
      if (this.run.signal?.aborted) return;
      await Promise.all(group.map((site) => this.compareAlone(site)));
    }
  }

  private async compareAlone(site: Site) {
    try {
      await this.compareGroup([site]);
      this.compared += 1;
    } catch {
      site.note = "We opened it but couldn't compare it";
      await this.opener.send(site);
    }
  }

  private async compareGroup(
    group: Site[],
    onlyNewPages = false,
    signal = this.stopSignal,
  ) {
    const { run } = this;
    const { pages } = await run.model.ask({
      prompt: comparePrompt(
        run.subject ? run.job : run.idea,
        run.needs,
        group.map((site) => ({
          id: site.position,
          name: site.name,
          text: this.readText(site, onlyNewPages),
        })),
      ),
      schema: comparisonSchema,
      model: CAREFUL_MODEL,
      effort: "medium",
      signal,
    });

    for (const { page, does, rival, proofs } of pages) {
      const site = group.find((item) => item.position === page);
      if (!site) continue;
      if (rival) this.rivals.add(site);
      if (!onlyNewPages) site.why = withoutDashes(does);
      const known = this.claims.get(site) ?? [];
      this.claims.set(
        site,
        checkProofs(run.needs, site.pages, [...known, ...proofs]),
      );
      await this.decide(site);
    }
  }

  private async decide(site: Site) {
    if (site.role === "subject") {
      await this.opener.send(site);
      return;
    }
    site.proofs = pickBest(this.claims.get(site) ?? []);
    site.match = compareWithIdea(
      this.run.needs,
      site.proofs,
      this.rivals.has(site),
    );
    await this.opener.send(site);
  }

  private async lookAgain() {
    const { run, opener } = this;
    const unsure = rankSites([...this.rivals])
      .filter((site) => site.proofs.length < run.needs.length)
      .slice(0, CLOSE_ONES);
    if (unsure.length === 0) return;

    await run.step(
      "judge",
      "compare",
      `Reading more pages of ${unsure.length} close ones`,
    );
    const hasMore = await Promise.all(
      unsure.map((site) => opener.readMore(site)),
    );
    const signal = limitedTo(LOOK_AGAIN_TIME, run.signal);
    const ready = unsure.filter((_, index) => hasMore[index]);
    const groups: Site[][] = [];
    while (ready.length > 0) groups.push(this.nextGroup(ready, true));
    await Promise.allSettled(
      groups.map((group) => this.compareGroup(group, true, signal)),
    );
  }

  private async doubleCheck() {
    const { run } = this;
    const claims = [...this.rivals].flatMap((site) =>
      (this.claims.get(site) ?? []).map((proof) => ({ site, proof })),
    );
    if (claims.length === 0) return;

    await run.step(
      "judge",
      "compare",
      `Checking ${countOf(claims.length, "line")} twice`,
    );
    try {
      const { weak } = await run.model.ask({
        prompt: doubleCheckPrompt(
          claims.map(({ proof }) => ({
            quote: proof.quote,
            need: run.needs.find(({ id }) => id === proof.need)?.text ?? "",
          })),
        ),
        schema: weakSchema,
        model: CAREFUL_MODEL,
        effort: "medium",
        signal: limitedTo(DOUBLE_CHECK_TIME, run.signal),
      });
      const changed = new Set<Site>();
      for (const index of weak) {
        const claim = claims[index];
        if (!claim) continue;
        const { site, proof } = claim;
        const left = this.claims.get(site)?.filter((other) => other !== proof);
        this.claims.set(site, left ?? []);
        changed.add(site);
      }
      for (const site of changed) await this.decide(site);
    } catch {
      return;
    }
  }
}
