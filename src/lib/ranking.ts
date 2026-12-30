export type Ranked<T> = T & { rank: number };

export function assignRanks<T>(
  items: T[],
  score: (item: T) => number,
  tieBreak: (a: T, b: T) => number,
): Ranked<T>[] {
  const sorted = [...items].sort((a, b) => {
    const diff = score(b) - score(a);
    return diff !== 0 ? diff : tieBreak(a, b);
  });
  let lastScore: number | null = null;
  let lastRank = 0;
  return sorted.map((item, index) => {
    const value = score(item);
    const rank = value === lastScore ? lastRank : index + 1;
    lastScore = value;
    lastRank = rank;
    return { ...item, rank };
  });
}
