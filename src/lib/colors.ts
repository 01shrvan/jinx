import { readFile } from "node:fs/promises";
import { join } from "node:path";

export type Colors = Record<string, string>;

export function parseColors(css: string): Colors {
  const found = css.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi);
  return Object.fromEntries([...found].map(([, name, value]) => [name, value]));
}

export async function readColors(): Promise<Colors> {
  const path = join(process.cwd(), "src", "app", "globals.css");
  return parseColors(await readFile(path, "utf8"));
}
