import "server-only";

const PER_PERSON = 8;
const IN_TOTAL = 300;

const open = new Map<string, number>();
let total = 0;

export function takeStream(person: string): (() => void) | null {
  const current = open.get(person) ?? 0;
  if (current >= PER_PERSON || total >= IN_TOTAL) return null;
  open.set(person, current + 1);
  total += 1;

  let isReleased = false;
  return () => {
    if (isReleased) return;
    isReleased = true;
    total -= 1;
    const left = (open.get(person) ?? 1) - 1;
    if (left > 0) open.set(person, left);
    else open.delete(person);
  };
}
