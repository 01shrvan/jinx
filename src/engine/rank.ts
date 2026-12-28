import type { Site } from "./check";

type Ranked = Pick<
  Site,
  "role" | "match" | "state" | "host" | "proofs" | "position"
>;

const CODE_HOST = /^(github|gitlab)\.com$/;

function group({ role, match, state }: Ranked): number {
  if (role === "subject") return 0;
  if (match === "same") return 1;
  if (match === "part") return 2;
  return state === "open" ? 3 : 4;
}

export function rankSites<T extends Ranked>(sites: T[]): T[] {
  return [...sites].sort(
    (a, b) =>
      group(a) - group(b) ||
      Number(CODE_HOST.test(a.host)) - Number(CODE_HOST.test(b.host)) ||
      b.proofs.length - a.proofs.length ||
      a.position - b.position,
  );
}
