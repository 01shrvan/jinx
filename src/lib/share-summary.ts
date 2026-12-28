type Found = { match?: string | null };

export function countMatches(sites: Found[]) {
  const count = (match: string) =>
    sites.filter((site) => site.match === match).length;
  return { same: count("same"), part: count("part") };
}

export function summarise(sites: Found[]): string {
  const { same, part } = countMatches(sites);
  if (same === 0 && part === 0) return "Nobody doing this turned up.";
  if (same === 0) {
    return `Nobody we found does all of it, ${part} ${part === 1 ? "comes" : "come"} close.`;
  }
  const already = `${same} already ${same === 1 ? "does" : "do"} this`;
  if (part === 0) return `${already}.`;
  return `${already} and ${part} ${part === 1 ? "comes" : "come"} close.`;
}

export function shorten(text: string, limit: number): string {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= limit) return line;
  const cut = line.slice(0, limit - 3);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > limit / 2 ? lastSpace : undefined)}...`;
}
