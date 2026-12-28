import { setTimeout as pause } from "node:timers/promises";
import { z } from "zod";
import { SYSTEM_RULE } from "../prompts";
import { shorten } from "../text";
import { limitedTo } from "../time";
import { Budget } from "./budget";
import { KeyProblem } from "./key-problem";
import { keepTrying } from "./retry";
import {
  CAREFUL_MODEL,
  type Model,
  type Question,
  type SearchResult,
} from "./types";
import { searchWeb } from "./web-search";

const ANSWER_TIME = 120_000;
const PATIENCE = 40_000;
const SLOW_REST = 60_000;
const LONGEST_CLOSED = 100_000;
const BUSY_TRIES = 5;
const OVERLOADED_REST = 15_000;
const LETTERS_PER_TOKEN = 3.5;
const ANSWER_TOKENS = 1_200;

type Settings = {
  address: string;
  key?: string;
  models: string[];
  fastModels: string[];
  tokensPerMinute?: number;
  owner?: string;
  takesEffort?: boolean;
  patience?: number;
};
type Reply = {
  choices?: { message?: { content?: string } }[];
  usage?: { total_tokens?: number };
};

const readList = (value = "") =>
  value
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

export function readSettings(
  env: Record<string, string | undefined> = process.env,
): Settings | null {
  const { AI_URL, AI_KEY, AI_MODEL, AI_FAST_MODEL, AI_TOKENS_PER_MINUTE } = env;
  const models = readList(AI_MODEL);
  if (!AI_URL || models.length === 0) return null;
  const fastModels = readList(AI_FAST_MODEL);
  return {
    address: `${AI_URL.replace(/\/+$/, "")}/chat/completions`,
    key: AI_KEY || undefined,
    models,
    fastModels: fastModels.length > 0 ? fastModels : models,
    tokensPerMinute: Number(AI_TOKENS_PER_MINUTE) || undefined,
  };
}

export function readJson(text: string): unknown {
  const answer = text.replace(/<think>[\s\S]*?<\/think>/g, "");
  const start = answer.indexOf("{");
  const end = answer.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("The answer had no JSON");
  return JSON.parse(answer.slice(start, end + 1));
}

function readWait(response: Response, text: string): number {
  const written = /retry(?:Delay"?:\s*"?|\s+in\s+)([\d.]+)s/i.exec(text)?.[1];
  const seconds = Number(response.headers.get("retry-after") ?? written ?? 5);
  return (Number.isFinite(seconds) ? seconds : 5) * 1_000;
}

function findKeyProblem(status: number, text: string, owner?: string) {
  if (!owner) return null;
  if (status === 402 || /insufficient_quota|billing_hard_limit/.test(text)) {
    return new KeyProblem("empty", owner);
  }
  const isRefused =
    status === 401 ||
    status === 403 ||
    (status === 400 && /api key/i.test(text));
  return isRefused ? new KeyProblem("refused", owner) : null;
}

export class OpenModel implements Model {
  readonly longestPrompt?: number;
  private budgets = new Map<string, Budget>();
  private withoutSchemas = new Set<string>();

  constructor(private settings: Settings) {
    const { tokensPerMinute } = settings;
    this.longestPrompt = tokensPerMinute && tokensPerMinute * 2;
  }

  ask<Schema extends z.ZodType>(
    question: Question<Schema>,
  ): Promise<z.infer<Schema>> {
    return keepTrying(() => this.askOnce(question), question.signal);
  }

  search(query: string, signal?: AbortSignal): Promise<SearchResult[]> {
    return keepTrying(() => searchWeb(query, signal), signal);
  }

  private budgetOf(model: string): Budget {
    const known = this.budgets.get(model);
    if (known) return known;
    const budget = new Budget(this.settings.tokensPerMinute);
    this.budgets.set(model, budget);
    return budget;
  }

  private async reserve(
    models: string[],
    tokens: number,
    signal?: AbortSignal,
  ): Promise<string> {
    const [first] = models
      .filter((model) => this.budgetOf(model).closedFor < LONGEST_CLOSED)
      .map((model) => ({ model, wait: this.budgetOf(model).waitFor(tokens) }))
      .sort((a, b) => a.wait - b.wait);
    if (!first) {
      const { owner } = this.settings;
      if (owner) throw new KeyProblem("busy", owner);
      throw new Error("The free AI has no questions left for now");
    }
    this.budgetOf(first.model).take(tokens);
    if (first.wait > 0) await pause(first.wait, null, { signal });
    return first.model;
  }

  private async askOnce<Schema extends z.ZodType>(
    question: Question<Schema>,
  ): Promise<z.infer<Schema>> {
    const { prompt, schema, signal } = question;
    const { models, fastModels, owner, takesEffort } = this.settings;
    const { $schema: _, ...shape } = z.toJSONSchema(schema);
    const rule = `${SYSTEM_RULE}\n\nAnswer with JSON only, in this shape:\n${JSON.stringify(shape)}`;
    const messages = [
      { role: "system", content: rule },
      { role: "user", content: prompt },
    ];
    const letters = rule.length + prompt.length;
    const tokens = Math.ceil(letters / LETTERS_PER_TOKEN) + ANSWER_TOKENS;
    const isCareful = question.model === CAREFUL_MODEL;
    const choices = isCareful ? models : fastModels;
    const effort = isCareful ? "medium" : "low";

    for (let left = BUSY_TRIES; ; left -= 1) {
      const model = await this.reserve(choices, tokens, signal);
      const isLoose = this.withoutSchemas.has(model);
      const body = {
        model,
        messages,
        ...((takesEffort || model.includes("gpt-oss")) && {
          reasoning_effort: effort,
        }),
        response_format: isLoose
          ? { type: "json_object" }
          : {
              type: "json_schema",
              json_schema: { name: "answer", schema: shape },
            },
      };
      const canMoveOn = choices.length > 1 && left > 1;
      const time = canMoveOn
        ? (this.settings.patience ?? PATIENCE)
        : ANSWER_TIME;
      const answer = await this.post(body, time, signal).catch((error) => {
        const isSlow = error instanceof Error && error.name === "TimeoutError";
        if (!isSlow || !canMoveOn || signal?.aborted) throw error;
        return null;
      });
      if (!answer) {
        this.budgetOf(model).close(SLOW_REST);
        continue;
      }
      const { response, text } = answer;
      if (response.ok) {
        const reply = JSON.parse(text) as Reply;
        const used = reply.usage?.total_tokens ?? tokens;
        this.budgetOf(model).take(used - tokens);
        const written = reply.choices?.[0]?.message?.content ?? "";
        return schema.parse(readJson(written));
      }

      const problem = findKeyProblem(response.status, text, owner);
      if (problem) throw problem;
      const reason = shorten(text, 160);
      const isBusy = response.status === 429 || response.status >= 500;
      if (response.status === 400 && !isLoose) this.withoutSchemas.add(model);
      else if (isBusy) {
        const isOverloaded = response.status >= 500 && choices.length > 1;
        const rest = isOverloaded ? OVERLOADED_REST : readWait(response, text);
        this.budgetOf(model).close(rest);
      } else left = 0;
      if (left <= 0) {
        if (owner && response.status === 429) {
          throw new KeyProblem("busy", owner);
        }
        throw new Error(`The AI answered ${response.status}: ${reason}`);
      }
    }
  }

  private async post(body: unknown, time: number, signal?: AbortSignal) {
    const { address, key } = this.settings;
    const response = await fetch(address, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(key && { authorization: `Bearer ${key}` }),
      },
      body: JSON.stringify(body),
      signal: limitedTo(time, signal),
    });
    return { response, text: await response.text() };
  }
}
