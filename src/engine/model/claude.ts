import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import { SYSTEM_RULE } from "../prompts";
import { KeyProblem } from "./key-problem";
import { keepTrying } from "./retry";
import {
  CAREFUL_MODEL,
  FAST_MODEL,
  type Model,
  type Question,
  type SearchResult,
} from "./types";
import { searchWeb } from "./web-search";

const NAME = "Claude";

export function openClaude(apiKey: string): Anthropic {
  return new Anthropic({
    apiKey,
    authToken: null,
    baseURL: "https://api.anthropic.com",
    maxRetries: 4,
    timeout: 120_000,
  });
}

function explain(error: unknown): unknown {
  if (
    error instanceof Anthropic.AuthenticationError ||
    error instanceof Anthropic.PermissionDeniedError
  ) {
    return new KeyProblem("refused", NAME);
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new KeyProblem("busy", NAME);
  }
  if (
    error instanceof Anthropic.APIError &&
    /credit balance|billing/i.test(error.message)
  ) {
    return new KeyProblem("empty", NAME);
  }
  return error;
}

export class ClaudeModel implements Model {
  private client: Anthropic;

  constructor(
    apiKey: string,
    private careful = CAREFUL_MODEL,
  ) {
    this.client = openClaude(apiKey);
  }

  ask<Schema extends z.ZodType>(
    question: Question<Schema>,
  ): Promise<z.infer<Schema>> {
    return keepTrying(() => this.askOnce(question), question.signal);
  }

  search(query: string, signal?: AbortSignal): Promise<SearchResult[]> {
    return keepTrying(() => searchWeb(query, signal), signal);
  }

  private async askOnce<Schema extends z.ZodType>({
    prompt,
    schema,
    model = FAST_MODEL,
    effort = "low",
    signal,
  }: Question<Schema>): Promise<z.infer<Schema>> {
    try {
      const answer = await this.client.messages.parse(
        {
          model: model === CAREFUL_MODEL ? this.careful : model,
          max_tokens: 16_000,
          system: SYSTEM_RULE,
          messages: [{ role: "user", content: prompt }],
          output_config: { effort, format: zodOutputFormat(schema) },
        },
        { signal },
      );
      if (answer.stop_reason !== "end_turn") {
        throw new Error(`Claude stopped early: ${answer.stop_reason}`);
      }
      return schema.parse(answer.parsed_output);
    } catch (error) {
      throw explain(error);
    }
  }
}
