import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { parseAddress } from "../src/engine/address";
import { openBrowser, readPage } from "../src/engine/browser";
import { pageContains } from "../src/engine/text";
import { KNOWN_IDEAS } from "./ideas";

const answerSchema = z.object({
  products: z.array(
    z.object({ name: z.string(), website: z.string(), quote: z.string() }),
  ),
});
type Products = z.infer<typeof answerSchema>["products"];

function askPlainClaude(idea: string): Promise<Products> {
  const { $schema: _, ...schema } = z.toJSONSchema(answerSchema);
  const prompt = `I want to build this: ${idea}

Search the web and find who already built it. List every product you find with its website and one exact line copied from that website that proves it does this.`;
  const cwd = join(tmpdir(), "jinx-model");
  mkdirSync(cwd, { recursive: true });
  const child = spawn(
    process.platform === "win32" ? "claude.exe" : "claude",
    [
      "-p",
      "--output-format",
      "json",
      "--strict-mcp-config",
      "--no-session-persistence",
      "--setting-sources",
      "",
      "--model",
      "claude-opus-5-6",
      "--tools",
      "WebSearch,WebFetch",
      "--allowedTools",
      "WebSearch,WebFetch",
      "--json-schema",
      JSON.stringify(schema),
    ],
    { cwd, windowsHide: true, timeout: 280_000 },
  );
  let output = "";
  child.stdout.setEncoding("utf8").on("data", (text) => (output += text));
  child.stdin.end(prompt);
  return new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("close", () => {
      try {
        const answer = JSON.parse(output);
        resolve(answerSchema.parse(answer.structured_output).products);
      } catch (error) {
        reject(error);
      }
    });
  });
}

async function checkProducts(products: Products) {
  const { browser, close } = await openBrowser();
  const checked: { name: string; opens: boolean; isReal: boolean }[] = [];
  const queue = [...products];
  async function work() {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const address = parseAddress(
        /^https?:/i.test(item.website)
          ? item.website
          : `https://${item.website}`,
        true,
      );
      const page = address ? await readPage(browser, address.url, false) : null;
      const opens = page?.state === "open";
      checked.push({
        name: item.name,
        opens,
        isReal: opens && pageContains(page.text, item.quote),
      });
    }
  }
  await Promise.all(Array.from({ length: 4 }, work));
  await close();
  return checked;
}

const only = process.argv[2];
const ideas = KNOWN_IDEAS.filter(
  ({ text }) => !only || only.split("|").some((part) => text.includes(part)),
);
const report = await Promise.all(
  ideas.map(async ({ text, rivals }) => {
    const startedAt = Date.now();
    const products = await askPlainClaude(text).catch(() => null);
    const seconds = Math.round((Date.now() - startedAt) / 1000);
    if (!products) return { text, failed: true, seconds };
    const checked = await checkProducts(products);
    const hosts = products.map(({ website }) => website.toLowerCase());
    return {
      text,
      seconds,
      listed: products.length,
      opens: checked.filter(({ opens }) => opens).length,
      realQuotes: checked.filter(({ isReal }) => isReal).length,
      found: rivals.filter((rival) =>
        hosts.some((host) => host.includes(rival)),
      ).length,
      expected: rivals.length,
      notReal: checked.filter(({ isReal }) => !isReal).map(({ name }) => name),
    };
  }),
);
for (const row of report) console.log(JSON.stringify(row));
mkdirSync(".data/eval", { recursive: true });
writeFileSync(".data/eval/versus.json", JSON.stringify(report, null, 2));
process.exit(0);
