import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";
import type { Match } from "../src/db/schema";
import { openBrowser, readPage } from "../src/engine/browser";
import { Digger } from "../src/engine/digger";
import { Judge } from "../src/engine/judge";
import { createModel } from "../src/engine/model";
import type { Opener } from "../src/engine/opener";
import { complaintsPrompt } from "../src/engine/prompts";
import { Scout } from "../src/engine/scout";
import type { Run, Site } from "../src/engine/types";
import { watchModel } from "./watch-model";
import { JUDGE_EXAM, LISTENER_EXAM, SCOUT_EXAM } from "./exams";

const PAGES = ".data/eval/pages.json";
const calls: string[] = [];
const model = watchModel(createModel(), (line) => calls.push(line));

type Marks = { right: number; total: number; wrong: string[] };

function newRun(idea: string): Run {
  return {
    startedAt: Date.now(),
    idea,
    job: idea,
    needs: [],
    browser: null as never,
    sites: [],
    searches: { asked: 0, failed: 0 },
    model,
    send: () => undefined,
    step: () => undefined,
  };
}

function mark(answers: { label: string; isRight: boolean }[]): Marks {
  return {
    right: answers.filter((answer) => answer.isRight).length,
    total: answers.length,
    wrong: answers.filter((answer) => !answer.isRight).map((a) => a.label),
  };
}

async function examineScout(): Promise<Marks> {
  const letters = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const answers = await Promise.all(
    SCOUT_EXAM.map(async ({ text, kind, named }) => {
      const run = newRun(text);
      const opener = {} as Opener;
      const plan = await new Scout(run, opener, new Digger(run, opener)).plan();
      const got = plan.named.map(letters);
      const isAnswered = kind === "idea" || kind === "product";
      const hasNames =
        !isAnswered ||
        (got.length === named.length &&
          named.every((name) =>
            got.some((item) => item.startsWith(letters(name))),
          ));
      return {
        label: `${text}: ${plan.kind} not ${kind}, named ${plan.named.join(", ") || "none"}`,
        isRight: plan.kind === kind && hasNames,
      };
    }),
  );
  return mark(answers);
}

async function readExamPages(): Promise<Record<string, string>> {
  const texts: Record<string, string> = existsSync(PAGES)
    ? JSON.parse(readFileSync(PAGES, "utf8"))
    : {};
  const pages = JUDGE_EXAM.flatMap((question) => question.pages);
  for (const { url, text } of pages) if (text) texts[url] = text;
  const urls = pages.map(({ url }) => url);
  const missing = [...new Set(urls)].filter((url) => !texts[url]);
  if (missing.length === 0) return texts;

  const { browser, close } = await openBrowser();
  for (let i = 0; i < missing.length; i += 6) {
    await Promise.all(
      missing.slice(i, i + 6).map(async (url) => {
        const page = await readPage(browser, url, false);
        if (page.state === "open") texts[url] = page.text;
      }),
    );
  }
  await close();
  mkdirSync(".data/eval", { recursive: true });
  writeFileSync(PAGES, JSON.stringify(texts, null, 2));
  return texts;
}

async function examineJudge(): Promise<Marks> {
  const texts = await readExamPages();
  const answers = await Promise.all(
    JUDGE_EXAM.map(async ({ idea, needs, pages }) => {
      const readable = pages.filter(({ url }) => texts[url]);
      const sites = readable.map(({ name, url }, position): Site => ({
        position,
        key: url,
        host: new URL(url).hostname,
        url,
        name,
        source: "Exam",
        state: "open",
        proofs: [],
        pages: [{ url, text: texts[url] ?? "" }],
      }));
      const opener = {
        sites,
        send: () => undefined,
        readMore: async () => false,
      } as unknown as Opener;
      const run = { ...newRun(idea), needs };
      await new Judge(run, opener).compareAll();
      return readable.map(({ name, allowed }, index) => {
        const said = sites[index]?.match as Match;
        const lines = sites[index]?.proofs.map((proof) => proof.need) ?? [];
        return {
          label: `${name} said ${said}, wanted ${allowed.join(" or ")}, needs ${lines.join(",") || "none"}`,
          isRight: allowed.includes(said),
        };
      });
    }),
  );
  return mark(answers.flat());
}

async function examineListener(): Promise<Marks> {
  const { job, comments } = LISTENER_EXAM;
  const { complaints } = await model.ask({
    prompt: complaintsPrompt(
      job,
      comments.map(({ text }) => text),
    ),
    schema: z.object({
      complaints: z.array(z.object({ index: z.number(), quote: z.string() })),
    }),
  });
  const picked = new Set(complaints.map(({ index }) => index));
  return mark(
    comments.map(({ text, isComplaint }, index) => ({
      label: `${picked.has(index) ? "picked" : "missed"}: ${text}`,
      isRight: picked.has(index) === isComplaint,
    })),
  );
}

const exams = {
  scout: examineScout,
  judge: examineJudge,
  listener: examineListener,
};
const only = process.argv[2];

await Promise.all(
  Object.entries(exams)
    .filter(([name]) => !only || name === only)
    .map(async ([name, examine]) => {
      const startedAt = Date.now();
      const { right, total, wrong } = await examine();
      const seconds = Math.round((Date.now() - startedAt) / 1000);
      console.log(`${name}: ${right} of ${total} right in ${seconds}s`);
      for (const answer of wrong) console.log(`  wrong: ${answer}`);
    }),
);
writeFileSync(".data/eval/calls.txt", calls.join("\n"));
process.exit(0);
