import { mkdirSync, writeFileSync } from "node:fs";
import { checkIdea } from "../src/engine/check";
import { createModel } from "../src/engine/model";
import { KNOWN_IDEAS } from "./ideas";
import { score } from "./score";

const AT_ONCE = 2;
const [label = "latest", only] = process.argv.slice(2);
const ideas = KNOWN_IDEAS.filter(
  ({ text }) => !only || only.split("|").some((part) => text.includes(part)),
);
const model = createModel();
const scores: ReturnType<typeof score>[] = [];
const report: unknown[] = [];

function save() {
  mkdirSync(".data/eval", { recursive: true });
  writeFileSync(`.data/eval/${label}.json`, JSON.stringify(report, null, 2));
}

async function work() {
  for (let idea = ideas.shift(); idea; idea = ideas.shift()) {
    try {
      const startedAt = Date.now();
      const times: Record<string, [number, number]> = {};
      const result = await checkIdea(idea.text, {
        model,
        onEvent: (event) => {
          if (event.type !== "step") return;
          const second = Math.round((Date.now() - startedAt) / 1000);
          const key = `${event.agent} ${event.id.replace(/-.*/, "")}`;
          times[key] = [times[key]?.[0] ?? second, second];
        },
      });
      const marks = score(result, idea.rivals);
      scores.push(marks);
      report.push({
        idea: idea.text,
        ...marks,
        times,
        verdict: result.verdict,
        sites: result.sites.map(({ pages: _pages, ...site }) => site),
      });
      console.log(idea.text, "\n  ", JSON.stringify(marks), result.verdict);
      console.log("  ", JSON.stringify(times));
    } catch (error) {
      report.push({ idea: idea.text, error: String(error) });
      console.log(idea.text, "\n   failed:", String(error).slice(0, 200));
    }
    save();
  }
}

await Promise.all(Array.from({ length: AT_ONCE }, work));

const total = (key: "found" | "expected" | "twice" | "wrongSite" | "proofs") =>
  scores.reduce((sum, marks) => sum + marks[key], 0);
const seconds = scores.reduce((sum, marks) => sum + marks.seconds, 0);
console.log(
  `\n${label}: found ${total("found")} of ${total("expected")} known rivals, ` +
    `${total("wrongSite")} on the wrong site, ${total("twice")} listed twice, ` +
    `${total("proofs")} quotes, ${Math.round(seconds / scores.length)}s each`,
);
process.exit(0);
