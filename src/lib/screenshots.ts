import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const folder =
  process.env.SHOTS_DIR || join(process.cwd(), ".data", "screenshots");
const VALID_ID = /^[0-9a-f-]{36}$/;

export async function saveScreenshot(image: Buffer): Promise<string> {
  await mkdir(folder, { recursive: true });
  const id = randomUUID();
  await writeFile(join(folder, `${id}.jpg`), image);
  return id;
}

export async function loadScreenshot(id: string): Promise<Buffer | null> {
  if (!VALID_ID.test(id)) return null;
  return readFile(join(folder, `${id}.jpg`)).catch(() => null);
}

export async function deleteScreenshots(ids: string[]) {
  const valid = ids.filter((id) => VALID_ID.test(id));
  await Promise.all(
    valid.map((id) => rm(join(folder, `${id}.jpg`), { force: true })),
  );
}
