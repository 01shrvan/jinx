export function safeNextPath(value: string | string[] | undefined): string {
  if (typeof value !== "string") return "/ideas";
  const isLocal = /^\/(?![/\\])[\w\-/?=&#.]*$/.test(value);
  return isLocal ? value : "/ideas";
}
