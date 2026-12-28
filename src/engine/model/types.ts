import type { z } from "zod";

export const FAST_MODEL = "claude-haiku-5-5";
export const CAREFUL_MODEL = "claude-sonnet-5-6";

export type SearchResult = { title: string; url: string };

export type Question<Schema extends z.ZodType> = {
  prompt: string;
  schema: Schema;
  model?: string;
  effort?: "low" | "medium" | "high";
  signal?: AbortSignal;
};

export interface Model {
  readonly longestPrompt?: number;
  ask<Schema extends z.ZodType>(
    question: Question<Schema>,
  ): Promise<z.infer<Schema>>;
  search(query: string, signal?: AbortSignal): Promise<SearchResult[]>;
}
