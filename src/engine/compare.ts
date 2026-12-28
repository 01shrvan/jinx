import type { Match, Need, Proof } from "../db/schema";
import { pageContains, squash } from "./text";

type Page = { url: string; text: string };

export function checkProofs(
  needs: Need[],
  pages: Page[],
  claims: Proof[],
): Proof[] {
  const seen = new Set<string>();
  return claims.flatMap(({ need, quote }) => {
    const key = `${need} ${quote}`;
    const isKnown = needs.some(({ id }) => id === need);
    const page = pages.find(({ text }) => pageContains(text, quote));
    if (!isKnown || !page || seen.has(key)) return [];
    seen.add(key);
    return [{ need, quote: squash(quote), url: page.url }];
  });
}

export function pickBest(proofs: Proof[]): Proof[] {
  const best = new Map<number, Proof>();
  for (const proof of proofs) {
    if (!best.has(proof.need)) best.set(proof.need, proof);
  }
  return [...best.values()].sort((a, b) => a.need - b.need);
}

export function compareWithIdea(
  needs: Need[],
  proofs: Proof[],
  isRival: boolean,
): Match {
  if (!isRival || proofs.length === 0) return "other";
  const hasEveryCoreNeed = needs
    .filter((need) => need.core)
    .every((need) => proofs.some((proof) => proof.need === need.id));
  return hasEveryCoreNeed ? "same" : "part";
}

export function findGap(needs: Need[], proofs: Proof[]): string | null {
  const missing = needs.filter(
    (need) => !proofs.some((proof) => proof.need === need.id),
  );
  if (missing.length === 0) return null;
  return missing.map((need) => need.text).join(", and ");
}
