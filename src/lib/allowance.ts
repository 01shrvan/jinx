export type Allowance = {
  left: number;
  perDay: number;
  nextBack: string | null;
  note: string;
  closed?: Closed;
};

export type Closed = "join" | "wait" | "key";

const CLOSED_NOTES: Record<Closed, string> = {
  join: "Open to a few testers for now. Make an account to ask for a spot.",
  wait: "You're not in yet. Jinx is open to a few testers for now.",
  key: "Add your own AI key to run checks.",
};

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

function describeWait(milliseconds: number): string {
  const minutes = Math.max(1, Math.ceil(milliseconds / MINUTE));
  if (minutes === 1) return "in a minute";
  if (minutes < 60) return `in ${minutes} minutes`;
  const hours = Math.round(minutes / 60);
  return hours === 1 ? "in about an hour" : `in about ${hours} hours`;
}

export function closedAllowance(closed: Closed): Allowance {
  const note = CLOSED_NOTES[closed];
  return { left: 0, perDay: 0, nextBack: null, note, closed };
}

export function workOutAllowance(
  used: Date[],
  perDay: number,
  now = new Date(),
  owner?: string,
): Allowance {
  const left = Math.max(0, perDay - used.length);
  const sorted = [...used].sort((a, b) => a.getTime() - b.getTime());
  const nextToExpire = sorted[Math.max(0, used.length - perDay)];
  const nextBack = nextToExpire
    ? describeWait(nextToExpire.getTime() + DAY - now.getTime())
    : null;
  const kind = owner ? "checks" : "free checks";
  const note =
    left > 0
      ? `${left} of ${perDay} ${kind} left${owner ? ` on your ${owner} key` : ""}`
      : `You've used your ${perDay} ${kind}. The next one is ready ${nextBack}.`;
  return { left, perDay, nextBack, note };
}
