const PREFIX = "cat:";

export function catSeed(user: { id: string; image?: string | null }): string {
  return user.image?.startsWith(PREFIX) ? user.image : user.id;
}

export function newCatSeed(): string {
  return PREFIX + crypto.randomUUID().slice(0, 8);
}

export function isCatSeed(value: unknown): boolean {
  return typeof value === "string" && /^cat:[0-9a-f]{8}$/.test(value);
}
