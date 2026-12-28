export function createTryLimit(most: number, period: number) {
  const tries = new Map<string, number[]>();

  return (who: string, now = Date.now()): boolean => {
    for (const [name, times] of tries) {
      const recent = times.filter((time) => now - time < period);
      if (recent.length > 0) tries.set(name, recent);
      else tries.delete(name);
    }
    const mine = tries.get(who) ?? [];
    if (mine.length >= most) return false;
    tries.set(who, [...mine, now]);
    return true;
  };
}
