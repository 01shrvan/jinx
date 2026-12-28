type Limits<T> = { most: number; room: number; size: (item: T) => number };

export function takeGroup<T>(items: T[], { most, room, size }: Limits<T>): T[] {
  const group: T[] = [];
  let used = 0;
  while (items[0] !== undefined && group.length < most) {
    used += size(items[0]);
    if (group.length > 0 && used > room) break;
    group.push(items.shift()!);
  }
  return group;
}
