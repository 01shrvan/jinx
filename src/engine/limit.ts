export function createLimit(max: number) {
  const waiting: (() => void)[] = [];
  let active = 0;

  return async function limit<T>(work: () => Promise<T>): Promise<T> {
    if (active >= max) {
      await new Promise<void>((resolve) => waiting.push(resolve));
    }
    active += 1;
    try {
      return await work();
    } finally {
      active -= 1;
      waiting.shift()?.();
    }
  };
}
