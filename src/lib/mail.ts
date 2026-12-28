export type Mail = { to: string; subject: string; text: string; key?: string };

const OUTBOX = ".data/outbox";

export function canSendMail(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.ALERT_FROM);
}

export function savesMailLocally(): boolean {
  return !canSendMail() && process.env.NODE_ENV !== "production";
}

function localPath(to: string): string {
  return `${OUTBOX}/${to.replace(/[^\w@.-]/g, "_")}.txt`;
}

async function saveLocally({ to, subject, text }: Mail) {
  const { mkdir, writeFile } = await import("node:fs/promises");
  await mkdir(OUTBOX, { recursive: true });
  await writeFile(localPath(to), `To: ${to}\nSubject: ${subject}\n\n${text}\n`);
}

export async function findLocalLink(to: string): Promise<string | null> {
  if (!savesMailLocally()) return null;
  const { readFile } = await import("node:fs/promises");
  const text = await readFile(localPath(to), "utf8").catch(() => "");
  return /https?:\S+/.exec(text)?.[0] ?? null;
}

export async function sendMail(mail: Mail) {
  if (savesMailLocally()) return saveLocally(mail);
  if (!canSendMail()) throw new Error("Email isn't set up yet");

  const { to, subject, text, key } = mail;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "content-type": "application/json",
      ...(key && { "idempotency-key": key.slice(0, 256) }),
    },
    body: JSON.stringify({ from: process.env.ALERT_FROM, to, subject, text }),
  });
  if (!response.ok) throw new Error(`Email failed with ${response.status}`);
}
