export const HOME = "/new";
export const CONFIRM_LINK = "/api/auth/verify-email";

export function newCheckPath(idea: string): string {
  const query = new URLSearchParams({ idea, key: "true" });
  return `${HOME}?${query.toString().replaceAll("*", "%2A")}`;
}

export function safeNextPath(value: string | string[] | undefined): string {
  if (typeof value !== "string") return HOME;
  const isLocal = /^\/[\w\-/?=&#.%+]*$/.test(value);
  const isOdd = /\/\/|\/\./.test(value);
  return isLocal && !isOdd ? value : HOME;
}
