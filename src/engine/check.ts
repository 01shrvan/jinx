import { openBrowser } from "./browser";
import { Digger } from "./digger";
import { Judge } from "./judge";
import { listen } from "./listener";
import { Opener } from "./opener";
import { replyWithoutSearch, replyWithoutSite } from "./replies";
import { Scout, type Plan } from "./scout";
import { withoutDashes } from "./text";
import { within } from "./time";
import { planFor } from "./typed";
import type { CheckOptions, CheckResult, Run } from "./types";
import { decideVerdict } from "./verdict";

export type {
  AgentName,
  CheckEvent,
  CheckOptions,
  CheckResult,
  Site,
} from "./types";

const SEARCH_TIME = 105_000;
const SEARCH_UNTIL = 145_000;
const LAST_PAGES_TIME = 30_000;

type Answer = Pick<CheckResult, "verdict" | "gap" | "complaints">;

function answerWith(verdict: string): Answer {
  return { verdict, gap: null, complaints: [] };
}

function describeTrouble({ searches }: Run): string | null {
  const isBad = searches.asked > 0 && searches.failed * 2 >= searches.asked;
  return isBad
    ? "Many of our searches failed, so check again later in case we missed someone."
    : null;
}

async function findRivals(
  run: Run,
  plan: Plan,
  scout: Scout,
  digger: Digger,
  opener: Opener,
) {
  const named = run.subject ? [] : plan.named.slice(0, 3);
  const searching = Promise.all([
    ...named.map((name) => scout.addNamed(name)),
    scout.addKnown(plan),
    scout.searchEverywhere(plan),
    digger.searchLaunches(plan.short, plan.posts),
  ]);
  const left = SEARCH_UNTIL - (Date.now() - run.startedAt);
  const time = Math.max(25_000, Math.min(SEARCH_TIME, left));
  await within(time, searching).catch(() => undefined);
  opener.stopTaking();
  await within(LAST_PAGES_TIME, opener.waitForAll()).catch(() => undefined);
  await opener.giveUpOnSlow();
}

async function answer(run: Run, options: CheckOptions): Promise<Answer> {
  const opener = new Opener(run, options);
  const digger = new Digger(run, opener);
  const scout = new Scout(run, opener, digger);
  const judge = new Judge(run, opener);
  run.sites = opener.sites;

  const plan = await planFor(run, scout, opener);
  if (!plan) return answerWith(replyWithoutSite(run.idea, run.notice));
  const reply = replyWithoutSearch(plan);
  if (reply) return answerWith(reply);

  await scout.settle(plan);
  opener.onOpen = (site) => judge.take(site);
  await findRivals(run, plan, scout, digger, opener);
  run.signal?.throwIfAborted();

  await judge.compareAll();
  const [complaints, decision] = await Promise.all([
    listen(run, opener),
    decideVerdict(run, opener.sites),
  ]);
  const verdict = [run.notice, decision.verdict, describeTrouble(run)]
    .filter(Boolean)
    .join(" ");
  return { ...decision, verdict, complaints };
}

export async function checkIdea(
  idea: string,
  options: CheckOptions,
): Promise<CheckResult> {
  const startedAt = Date.now();
  const { signal, model, onEvent } = options;
  const { browser, close } = await openBrowser();
  signal?.addEventListener("abort", () => void close(), { once: true });

  const run: Run = {
    startedAt,
    idea,
    job: "",
    needs: [],
    sites: [],
    browser,
    model,
    signal,
    searches: { asked: 0, failed: 0 },
    send: onEvent,
    step: (agent, id, text, more) =>
      onEvent({ type: "step", agent, id, text: withoutDashes(text), ...more }),
  };

  try {
    const result = await answer(run, options);
    const { verdict, gap } = result;
    const seconds = Math.round((Date.now() - startedAt) / 1000);
    await run.send({ type: "verdict", verdict, gap, seconds });
    return { ...result, needs: run.needs, sites: run.sites, seconds };
  } finally {
    await close();
  }
}
