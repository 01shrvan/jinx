export async function getJson<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T | null> {
  const timeout = AbortSignal.timeout(10_000);
  try {
    const response = await fetch(url, {
      headers: { "user-agent": "jinx" },
      signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
    });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}
