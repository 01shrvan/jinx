export const HOME = "/new";

export function safeNextPath(value: string | string[] | undefined): string {
  if (typeof value !== "string") return HOME;
  const isLocal = /^\/[\w\-/?=&#.]*$/.test(value);
  const isOdd = /\/\/|\/\./.test(value);
  return isLocal && !isOdd ? value : HOME;
}
