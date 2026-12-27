export function squash(value: unknown): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

export function safe(value: unknown): string {
  return squash(value).replace(/[<>]/g, " ");
}

export function shorten(value: string, max = 48): string {
  const text = squash(value);
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

export function withoutDashes(value: string): string {
  return squash(value).replace(/\s*[—–]\s*/g, ", ");
}

function normalise(value: string): string {
  return squash(value)
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-");
}

export function pageContains(page: string, quote: string): boolean {
  const needle = normalise(quote).replace(/^["'.… ]+|["'.… ]+$/g, "");
  return needle.length >= 8 && normalise(page).includes(needle);
}
