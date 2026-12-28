import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { SYSTEM_RULE } from "../prompts";
import { shorten } from "../text";
import { keepTrying } from "./retry";
import {
  FAST_MODEL,
  type Model,
  type Question,
  type SearchResult,
} from "./types";
import { searchWeb } from "./web-search";

const SEARCH_RULE =
  "Call WebSearch exactly once with the query you are given, word for word. Then reply with the word done.";

const BASE_ARGS = [
  "-p",
  "--output-format",
  "stream-json",
  "--verbose",
  "--strict-mcp-config",
  "--no-session-persistence",
  "--setting-sources",
  "",
];

type OutputLine = {
  type: string;
  result?: string;
  is_error?: boolean;
  structured_output?: unknown;
  message?: { content?: { type: string; content?: unknown }[] };
};

function parseLines(output: string): OutputLine[] {
  const lines: OutputLine[] = [];
  for (const line of output.split("\n")) {
    try {
      lines.push(JSON.parse(line));
    } catch {
      continue;
    }
  }
  return lines;
}

function runClaude(
  args: string[],
  input: string,
  timeout: number,
  signal?: AbortSignal,
): Promise<OutputLine[]> {
  const cwd = join(tmpdir(), "jinx-model");
  mkdirSync(cwd, { recursive: true });
  const command = process.platform === "win32" ? "claude.exe" : "claude";

  return new Promise((resolve, reject) => {
    const child = spawn(command, [...BASE_ARGS, ...args], {
      cwd,
      signal,
      timeout,
      windowsHide: true,
    });
    let output = "";
    let errors = "";
    child.stdout.setEncoding("utf8").on("data", (text) => (output += text));
    child.stderr.setEncoding("utf8").on("data", (text) => (errors += text));
    child.stdin.on("error", () => undefined);
    child.on("error", reject);
    child.on("close", () => {
      const lines = parseLines(output);
      if (lines.some((line) => line.type === "result")) resolve(lines);
      else reject(new Error(shorten(errors || "claude gave no answer", 200)));
    });
    child.stdin.end(input);
  });
}

export class LocalModel implements Model {
  ask<Schema extends z.ZodType>(
    question: Question<Schema>,
  ): Promise<z.infer<Schema>> {
    return keepTrying(() => this.askOnce(question), question.signal);
  }

  search(query: string, signal?: AbortSignal): Promise<SearchResult[]> {
    const hasSearchKey = Boolean(process.env.TAVILY_API_KEY);
    return keepTrying(
      () =>
        hasSearchKey
          ? searchWeb(query, signal)
          : this.searchOnce(query, signal),
      signal,
    );
  }

  private async askOnce<Schema extends z.ZodType>({
    prompt,
    schema,
    model = FAST_MODEL,
    effort = "low",
    signal,
  }: Question<Schema>): Promise<z.infer<Schema>> {
    const { $schema: _, ...jsonSchema } = z.toJSONSchema(schema);
    const args = [
      "--model",
      model,
      "--effort",
      effort,
      "--tools",
      "",
      "--system-prompt",
      SYSTEM_RULE,
      "--json-schema",
      JSON.stringify(jsonSchema),
    ];
    const lines = await runClaude(args, prompt, 120_000, signal);
    const answer = lines.find((line) => line.type === "result");
    if (!answer || answer.is_error || answer.structured_output == null) {
      throw new Error(shorten(answer?.result ?? "No usable answer", 200));
    }
    return schema.parse(answer.structured_output);
  }

  private async searchOnce(
    query: string,
    signal?: AbortSignal,
  ): Promise<SearchResult[]> {
    const args = [
      "--model",
      FAST_MODEL,
      "--effort",
      "low",
      "--tools",
      "WebSearch",
      "--allowedTools",
      "WebSearch",
      "--system-prompt",
      SEARCH_RULE,
    ];
    const lines = await runClaude(args, query, 60_000, signal);
    const output = lines
      .filter((line) => line.type === "user")
      .flatMap((line) => line.message?.content ?? [])
      .filter((block) => block.type === "tool_result")
      .map((block) =>
        typeof block.content === "string"
          ? block.content
          : JSON.stringify(block.content),
      )
      .join("\n");

    const results: SearchResult[] = [];
    for (const [, links] of output.matchAll(/Links:\s*(\[\{.*?\}\])/gs)) {
      try {
        results.push(...JSON.parse(links ?? "[]"));
      } catch {
        continue;
      }
    }
    return results;
  }
}
