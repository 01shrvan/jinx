export function isOpenTo(
  list: string | undefined,
  email: string | undefined,
): boolean {
  const allowed = (list ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.includes("everyone")) return true;
  return email !== undefined && allowed.includes(email.toLowerCase());
}

export function canStartChecks(email: string | undefined): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  return isOpenTo(process.env.CHECKS_OPEN_TO, email);
}

export function describeClosed(email: string | undefined): string {
  return email
    ? "Jinx is only open to a few people for now. Please come back soon."
    : "Jinx is only open to a few people for now. If you're one of them, sign in first.";
}
