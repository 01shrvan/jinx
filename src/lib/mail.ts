import { createHash } from "node:crypto";
import { BRAND } from "./brand";
import { readColors } from "./colors";
import { writeHtml, writeText, type Letter } from "./letter";

export type Mail = {
  to: string;
  subject: string;
  letter: Letter;
  key?: string;
};
type Problem = { code?: string; message?: string };

const OUTBOX = ".data/outbox";

export function canSendMail(): boolean {
  return Boolean(process.env.BREVO_API_KEY && process.env.MAIL_FROM);
}

export function savesMailLocally(): boolean {
  return !canSendMail() && process.env.NODE_ENV !== "production";
}

function localPath(to: string): string {
  return `${OUTBOX}/${to.replace(/[^\w@.-]/g, "_")}.txt`;
}

async function saveLocally({ to, subject, letter }: Mail) {
  const { mkdir, writeFile } = await import("node:fs/promises");
  await mkdir(OUTBOX, { recursive: true });
  const text = writeText(letter);
  await writeFile(localPath(to), `To: ${to}\nSubject: ${subject}\n\n${text}\n`);
}

export async function findLocalLink(to: string): Promise<string | null> {
  if (!savesMailLocally()) return null;
  const { readFile } = await import("node:fs/promises");
  const text = await readFile(localPath(to), "utf8").catch(() => "");
  return /https?:\S+/.exec(text)?.[0] ?? null;
}

function toUuid(key: string): string {
  const hash = createHash("sha256").update(key).digest("hex");
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `4${hash.slice(13, 16)}`,
    `8${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join("-");
}

export async function sendMail(mail: Mail) {
  if (savesMailLocally()) return saveLocally(mail);
  if (!canSendMail()) throw new Error("Email isn't set up yet");

  const { to, subject, letter, key } = mail;
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY ?? "",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: BRAND, email: process.env.MAIL_FROM },
      to: [{ email: to }],
      subject,
      textContent: writeText(letter),
      htmlContent: writeHtml(letter, await readColors()),
      ...(key && { headers: { idempotencyKey: toUuid(key) } }),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (response.ok) return;

  const problem = (await response.json().catch(() => null)) as Problem | null;
  if (key && problem?.code === "duplicate_parameter") return;
  throw new Error(
    `Email failed with ${response.status}: ${problem?.message ?? "no reason given"}`,
  );
}
