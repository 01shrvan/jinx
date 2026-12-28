type Visit = { path: string; scheme: string | null };

export function findSecureAddress(
  { path, scheme }: Visit,
  siteUrl: string | undefined,
): string | null {
  if (!siteUrl?.startsWith("https://") || scheme !== "http") return null;
  const site = new URL(siteUrl);
  const target = new URL(site.origin + path);
  return target.origin === site.origin ? target.href : null;
}
