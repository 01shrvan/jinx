export type Allowance = {
  left: number;
  perDay: number;
  nextBack: string | null;
  note: string;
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

export function closedAllowance(note: string): Allowance {
  return { left: 0, perDay: 0, nextBack: null, note };
}

export function workOutAllowance(
  used: Date[],
  perDay: number,
  now = new Date(),
): Allowance {
  const left = Math.max(0, perDay - used.length);
  const sorted = [...used].sort((a, b) => a.getTime() - b.getTime());
  const nextToExpire = sorted[Math.max(0, used.length - perDay)];
  const nextBack = nextToExpire
    ? describeWait(nextToExpire.getTime() + DAY - now.getTime())
    : null;
  const note =
    left > 0
      ? `${left} of ${perDay} free checks left`
      : `You've used your ${perDay} free checks. The next one is ready ${nextBack}.`;
  return { left, perDay, nextBack, note };
}
