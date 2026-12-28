import { z } from "zod";
import { findGap } from "./compare";
import { CAREFUL_MODEL } from "./model";
import { verdictPrompt } from "./prompts";
import { rankSites } from "./rank";
import { withoutDashes } from "./text";
import { limitedTo } from "./time";
import type { Run, Site } from "./types";

const DENIES = /\b(nobody|no one|none|nothing|did ?n[o']t find|not found)\b/i;
const CLAIMS_ALL =
  /\balready (do|does|did|offer|offers|cover|covers) (this|it|that|exactly|all|everything)|\bvery taken\b/i;
const NEVER_TRUE =
  /\b(nobody|no one) (has|does|is|else)\b|does ?n[o']t exist|\bthe first\b/i;

const verdictSchema = z.object({ verdict: z.string() });

export type Findings = { same: string[]; part: string[]; opened: number };

function join(names: string[]): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export function isFair(verdict: string, { same, part }: Findings): boolean {
  if (NEVER_TRUE.test(verdict)) return false;
  const mentions = (names: string[]) =>
    names.some((name) => verdict.toLowerCase().includes(name.toLowerCase()));
  if (same.length > 0) return !DENIES.test(verdict) && mentions(same);
  if (CLAIMS_ALL.test(verdict)) return false;
  return part.length === 0 || mentions(part);
}

export function plainVerdict({ same, part, opened }: Findings): string {
  if (same.length > 0) {
    const does = same.length === 1 ? "does" : "do";
    return `${join(same.slice(0, 3))} already ${does} this.`;
  }
  if (part.length > 0) {
    const does = part.length === 1 ? "does" : "do";
    return `We didn't find all of it in one place. ${join(part.slice(0, 3))} ${does} part of it.`;
  }
  const sites = opened === 1 ? "1 site" : `${opened} sites`;
  return `We opened ${sites} and didn't find one that does this. Someone may still have.`;
}

export async function decideVerdict(
  run: Run,
  sites: Site[],
): Promise<{ verdict: string; gap: string | null }> {
  const others = rankSites(sites).filter(({ role }) => role !== "subject");
  const opened = others.filter(({ state }) => state === "open").length;
  if (opened === 0) {
    return {
      verdict: "We couldn't open a single rival, so this can't be judged.",
      gap: null,
    };
  }

  const same = others.filter(({ match }) => match === "same");
  const part = others.filter(({ match }) => match === "part");
  const proofs = [...same, ...part].flatMap((site) => site.proofs);
  const gap = proofs.length > 0 ? findGap(run.needs, proofs) : null;
  const names = (list: Site[]) => list.map(({ name }) => name);
  const findings = { same: names(same), part: names(part), opened };

  if (proofs.length === 0) return { verdict: plainVerdict(findings), gap };

  try {
    const { verdict } = await run.model.ask({
      prompt: verdictPrompt({
        idea: run.subject ? run.job : run.idea,
        subject: run.subject,
        typed: names(others.filter(({ role }) => role === "named")),
        ...findings,
        gap,
      }),
      schema: verdictSchema,
      model: CAREFUL_MODEL,
      signal: limitedTo(30_000, run.signal),
    });
    const isUsable = isFair(verdict, findings);
    return {
      verdict: isUsable ? withoutDashes(verdict) : plainVerdict(findings),
      gap,
    };
  } catch {
    return { verdict: plainVerdict(findings), gap };
  }
}
