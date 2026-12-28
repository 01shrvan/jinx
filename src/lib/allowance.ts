export type Allowance = { left: number; note: string };

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

function describeWait(milliseconds: number): string {
  const minutes = Math.max(1, Math.ceil(milliseconds / MINUTE));
  if (minutes === 1) return "in a minute";
  if (minutes < 60) return `in ${minutes} minutes`;
  const hours = Math.round(minutes / 60);
  return hours === 1 ? "in about an hour" : `in about ${hours} hours`;
}

export function workOutAllowance(
  used: Date[],
  perDay: number,
  now = new Date(),
): Allowance {
  const left = Math.max(0, perDay - used.length);
  if (left > 0) {
    return { left, note: `${left} of ${perDay} free checks left` };
  }
  const nextToExpire = [...used]
    .sort((a, b) => a.getTime() - b.getTime())
    .at(-perDay);
  const wait = (nextToExpire?.getTime() ?? 0) + DAY - now.getTime();
  return {
    left,
    note: `You've used your ${perDay} free checks. The next one is ready ${describeWait(wait)}.`,
  };
}
