import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";

const METHOD = "aes-256-gcm";

function sealingKey(): Buffer {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is missing");
  return Buffer.from(hkdfSync("sha256", secret, "", "jinx ai keys", 32));
}

export function seal(text: string, owner: string): string {
  const nonce = randomBytes(12);
  const cipher = createCipheriv(METHOD, sealingKey(), nonce);
  cipher.setAAD(Buffer.from(owner));
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return [nonce, cipher.getAuthTag(), body]
    .map((part) => part.toString("base64url"))
    .join(".");
}

export function unseal(sealed: string, owner: string): string {
  const [nonce, tag, body] = sealed
    .split(".")
    .map((part) => Buffer.from(part, "base64url"));
  if (!nonce || !body || tag?.length !== 16) {
    throw new Error("That key can't be read");
  }
  const decipher = createDecipheriv(METHOD, sealingKey(), nonce);
  decipher.setAAD(Buffer.from(owner));
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString();
}
