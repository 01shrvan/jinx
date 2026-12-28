import { KeyProblem } from "./key-problem";

export async function keepTrying<T>(
  work: () => Promise<T>,
  signal?: AbortSignal,
  tries = 2,
): Promise<T> {
  for (let left = tries - 1; ; left -= 1) {
    try {
      return await work();
    } catch (error) {
      const isFinal = error instanceof KeyProblem || signal?.aborted;
      if (left <= 0 || isFinal) throw error;
    }
  }
}
