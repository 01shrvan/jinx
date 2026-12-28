import type { Model, Question } from "./types";
import type { z } from "zod";

type Reason =
  "missing" | "refused" | "empty" | "busy" | "search" | "slow" | "browser";

const MESSAGES: Record<Reason, (name: string) => string> = {
  missing: () => "This check needs an AI key. Add yours and try again.",
  refused: (name) =>
    `${name} didn't accept your key. Add it again, then try once more.`,
  empty: (name) =>
    `Your ${name} account is out of credit. Top it up or add another key.`,
  search: () =>
    "Web search has run out for now. This check doesn't count, so try again later.",
  browser: () =>
    "Jinx can't open sites right now. This check doesn't count, so try again later.",
  slow: () =>
    "The AI was too slow this time, so we stopped. This check doesn't count, so try again in a few minutes.",
  busy: (name) =>
    `Your ${name} key has hit its limit for now. Try again later or add another key.`,
};

export class KeyProblem extends Error {
  constructor(reason: Reason, name = "") {
    super(MESSAGES[reason](name));
  }
}

export function reportProblems(
  model: Model,
  onProblem: (problem: KeyProblem) => void,
): Model {
  function watch<Answer>(answer: Promise<Answer>): Promise<Answer> {
    return answer.catch((error) => {
      if (error instanceof KeyProblem) onProblem(error);
      throw error;
    });
  }

  return {
    longestPrompt: model.longestPrompt,
    search: (query, signal) => watch(model.search(query, signal)),
    ask: <Schema extends z.ZodType>(question: Question<Schema>) =>
      watch(model.ask(question)),
  };
}
