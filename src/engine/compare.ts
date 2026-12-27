import type { Match, Need, Proof } from "../db/schema";
import { pageContains, squash } from "./text";

export type Comparison = { match: Match; proofs: Proof[] };

export function checkProofs(
  needs: Need[],
  page: string,
  claims: Proof[],
): Proof[] {
  const proofs = new Map<number, Proof>();
  for (const claim of claims) {
    const isKnown = needs.some((need) => need.id === claim.need);
    if (!isKnown || proofs.has(claim.need)) continue;
    if (!pageContains(page, claim.quote)) continue;
    proofs.set(claim.need, { need: claim.need, quote: squash(claim.quote) });
  }
  return [...proofs.values()];
}

export function compareWithIdea(
  needs: Need[],
  page: string,
  claims: Proof[],
  isRival: boolean,
): Comparison {
  const proofs = checkProofs(needs, page, claims);
  if (!isRival || proofs.length === 0) return { match: "other", proofs };

  const coreNeeds = needs.filter((need) => need.core);
  const hasEveryCoreNeed = coreNeeds.every((need) =>
    proofs.some((proof) => proof.need === need.id),
  );
  return { match: hasEveryCoreNeed ? "same" : "part", proofs };
}

export function findGap(needs: Need[], proofs: Proof[]): string | null {
  const missing = needs.filter(
    (need) => !proofs.some((proof) => proof.need === need.id),
  );
  if (missing.length === 0) return null;
  return missing.map((need) => need.text).join(", and ");
}
