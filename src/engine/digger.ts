import { z } from "zod";
import { homepage, parseAddress } from "./address";
import { findApps } from "./apps";
import { findPosts, findRepos, type Launch } from "./launches";
import type { Opener } from "./opener";
import { pickLaunchesPrompt, pickLinksPrompt } from "./prompts";
import type { Run } from "./types";

const MAX_LISTS = 6;
const MAX_LINKS = 80;

const picksSchema = z.object({
  picks: z.array(z.object({ index: z.number(), name: z.string() })),
});

type Place = {
  id: string;
  label: string;
  limit: number;
  find: () => Promise<Launch[]>;
};

export class Digger {
  private listsRead = new Set<string>();

  constructor(
    private run: Run,
    private opener: Opener,
  ) {}

  private async pick(prompt: string, choices: unknown[]) {
    if (choices.length === 0) return [];
    const { model, signal } = this.run;
    const answer = await model.ask({ prompt, schema: picksSchema, signal });
    return answer.picks;
  }

  async searchLaunches(short: string[], posts: string[]) {
    const { signal } = this.run;
    const places: Place[] = [
      {
        id: "apps",
        label: "apps on the App Store",
        limit: 6,
        find: () => findApps(short, signal),
      },
      {
        id: "posts",
        label: "old launches on Hacker News",
        limit: 4,
        find: () => findPosts(posts, signal),
      },
      {
        id: "code",
        label: "projects on GitHub",
        limit: 2,
        find: () => findRepos(short, signal),
      },
    ];
    await Promise.all(places.map((place) => this.search(place)));
  }

  private async search({ id, label, limit, find }: Place) {
    const { run } = this;
    await run.step("digger", id, `Looking through ${label}`);
    try {
      const launches = await find();
      const picks = await this.pick(
        pickLaunchesPrompt(
          run.job,
          launches.map((launch) => launch.name),
          limit,
        ),
        launches,
      );
      const added = await Promise.all(
        picks.slice(0, limit).map(({ index, name }) => {
          const launch = launches[index];
          return launch
            ? this.opener.add({
                name,
                address: parseAddress(launch.url),
                source: launch.source,
                slotsToKeep: 4,
              })
            : null;
        }),
      );
      await run.step("digger", id, `Read ${launches.length} ${label}`, {
        done: true,
        count: added.filter(Boolean).length,
      });
    } catch {
      await run.step("digger", id, `Looking through ${label}`, {
        done: true,
        failed: true,
      });
    }
  }

  async readList(id: string, url: string) {
    if (this.listsRead.has(url) || this.listsRead.size >= MAX_LISTS) return;
    this.listsRead.add(url);

    const { run } = this;
    const host = new URL(url).hostname.replace(/^www\./, "");
    await run.step("digger", id, `Reading a list on ${host}`);
    try {
      const outbound = await this.opener.readLinks(url);
      const links = outbound
        .flatMap((link) => {
          const address = parseAddress(link.url);
          const isNew = address !== null && !this.opener.hasSeen(address);
          return isNew ? [{ text: link.text, address }] : [];
        })
        .slice(0, MAX_LINKS);
      const picks = await this.pick(
        pickLinksPrompt(
          run.job,
          links.map((link) => `${link.text} | ${link.address.host}`),
        ),
        links,
      );
      const added = await Promise.all(
        picks.map(({ index, name }) => {
          const link = links[index];
          return link
            ? this.opener.add({
                name,
                address: homepage(link.address),
                source: `Named on ${host}`,
                slotsToKeep: 4,
              })
            : null;
        }),
      );
      await run.step("digger", id, `Read a list on ${host}`, {
        done: true,
        count: added.filter(Boolean).length,
      });
    } catch {
      await run.step("digger", id, `List on ${host}`, {
        done: true,
        failed: true,
      });
    }
  }
}
