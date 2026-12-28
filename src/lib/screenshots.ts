import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { del, get, put } from "@vercel/blob";

const folder =
  process.env.SHOTS_DIR || join(process.cwd(), ".data", "screenshots");
const VALID_ID = /^[0-9a-f-]{36}$/;
const isHosted = Boolean(process.env.VERCEL);
const access = "private";

export async function saveScreenshot(image: Buffer): Promise<string> {
  const id = randomUUID();
  if (isHosted) {
    await put(`${id}.jpg`, image, { access, contentType: "image/jpeg" });
    return id;
  }
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, `${id}.jpg`), image);
  return id;
}

export async function loadScreenshot(id: string): Promise<Buffer | null> {
  if (!VALID_ID.test(id)) return null;
  if (!isHosted) {
    return readFile(join(folder, `${id}.jpg`)).catch(() => null);
  }
  const found = await get(`${id}.jpg`, { access }).catch(() => null);
  if (found?.statusCode !== 200) return null;
  return Buffer.from(await new Response(found.stream).arrayBuffer());
}

export async function deleteScreenshots(ids: string[]) {
  const names = ids.filter((id) => VALID_ID.test(id)).map((id) => `${id}.jpg`);
  if (names.length === 0) return;
  if (isHosted) {
    await del(names).catch(() => undefined);
    return;
  }
  await Promise.all(
    names.map((name) => rm(join(folder, name), { force: true })),
  );
}
