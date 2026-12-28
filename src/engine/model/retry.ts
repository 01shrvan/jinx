export async function keepTrying<T>(
  work: () => Promise<T>,
  signal?: AbortSignal,
  tries = 2,
): Promise<T> {
  for (let left = tries - 1; ; left -= 1) {
    try {
      return await work();
    } catch (error) {
      if (left <= 0 || signal?.aborted) throw error;
    }
  }
}
