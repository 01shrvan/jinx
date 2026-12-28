import { checkIdea } from "../src/engine/check";
import type { Model, Question, SearchResult } from "../src/engine/model";
import type { z } from "zod";

type Broken = {
  name: string;
  breaks: (prompt: string) => boolean;
  search?: "fails" | "empty";
  expect: (outcome: Outcome) => boolean;
};
type Outcome = { verdict: string; same: number; states: string } | Error;

const PLAN = {
  kind: "idea",
  tryInstead: "",
  needsReading: false,
  named: [],
  known: [
    { name: "Calendly", site: "calendly.com" },
    { name: "SavvyCal", site: "savvycal.com" },
    { name: "Gone Co", site: "this-address-does-not-exist-9x.com" },
  ],
  job: "Lets people book a meeting",
  needs: [{ text: "Lets people book a meeting", core: true }],
  web: ["booking page tools", "calendly alternatives"],
  short: [],
  posts: [],
};

function answerTo(prompt: string): unknown {
  if (prompt.startsWith("Someone ")) return PLAN;
  if (prompt.startsWith("Compare each page")) {
    const pages = [...prompt.matchAll(/<data page="(\d+)"[^>]*>\n(.*)\n/g)];
    return {
      pages: pages.map(([, page, text = ""]) => ({
        page: Number(page),
        does: "Books meetings",
        rival: true,
        proofs: [{ need: 1, quote: text.slice(0, 60) }],
      })),
    };
  }
  if (prompt.startsWith("Each line pairs")) return { weak: [] };
  if (prompt.startsWith("Tell someone")) {
    return { verdict: "Nobody has built this, go for it." };
  }
  return { products: [], lists: [], picks: [], complaints: [], index: -1 };
}

function fakeModel({ breaks, search }: Broken): Model {
  return {
    async ask<Schema extends z.ZodType>({ prompt, schema }: Question<Schema>) {
      if (breaks(prompt)) throw new Error("The AI is down");
      return schema.parse(answerTo(prompt));
    },
    async search(): Promise<SearchResult[]> {
      if (search === "fails") throw new Error("Search is down");
      return [];
    },
  };
}

const isAnswer = (outcome: Outcome) => !(outcome instanceof Error);
const isHonest = (outcome: Outcome) =>
  !(outcome instanceof Error) &&
  outcome.same === 2 &&
  /calendly|savvycal/i.test(outcome.verdict) &&
  !/nobody/i.test(outcome.verdict);

const CASES: Broken[] = [
  {
    name: "the verdict lies, so the plain one is used",
    breaks: () => false,
    expect: isHonest,
  },
  {
    name: "every search fails, and it says so",
    breaks: () => false,
    search: "fails",
    expect: (outcome) =>
      isHonest(outcome) &&
      !(outcome instanceof Error) &&
      /searches failed/.test(outcome.verdict),
  },
  {
    name: "the verdict writer is down",
    breaks: (prompt) => prompt.startsWith("Tell someone"),
    expect: isHonest,
  },
  {
    name: "the second look at quotes is down",
    breaks: (prompt) => prompt.startsWith("Each line pairs"),
    expect: isHonest,
  },
  {
    name: "comparing fails for a group but works one by one",
    breaks: (prompt) =>
      prompt.startsWith("Compare") && prompt.split("<data page=").length > 2,
    expect: isHonest,
  },
  {
    name: "comparing never works, so it fails instead of guessing",
    breaks: (prompt) => prompt.startsWith("Compare"),
    expect: (outcome) => !isAnswer(outcome),
  },
];

async function tryCase(broken: Broken): Promise<boolean> {
  const startedAt = Date.now();
  const outcome = await checkIdea("a page to book a meeting with me", {
    model: fakeModel(broken),
    onEvent: () => undefined,
  }).then(
    ({ verdict, sites }) => ({
      verdict,
      same: sites.filter(({ match }) => match === "same").length,
      states: sites
        .map(({ name, state, note }) => `${name} ${note ?? state}`)
        .join(", "),
    }),
    (error: Error) => error,
  );
  const seconds = Math.round((Date.now() - startedAt) / 1000);
  const isRight = broken.expect(outcome);
  const said =
    outcome instanceof Error
      ? outcome.message
      : `${outcome.verdict} [${outcome.states}]`;
  console.log(`${isRight ? "right" : "WRONG"} ${seconds}s ${broken.name}`);
  console.log(`   ${said}`);
  return isRight;
}

const waiting = [...CASES];
const results: boolean[] = [];
async function work() {
  for (let next = waiting.shift(); next; next = waiting.shift()) {
    results.push(await tryCase(next));
  }
}
await Promise.all([work(), work()]);
console.log(`${results.filter(Boolean).length} of ${results.length} right`);
process.exit(results.every(Boolean) ? 0 : 1);
