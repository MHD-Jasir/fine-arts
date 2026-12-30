import { POSITION_LABEL } from "./format.ts";

export type Position = 1 | 2 | 3;

export function groupByPosition<T extends { position: Position }>(
  items: T[],
  includeEmpty = false,
) {
  const groups = ([1, 2, 3] as const).map((position) => ({
    position,
    label: POSITION_LABEL[position],
    winners: items.filter((item) => item.position === position),
  }));
  return includeEmpty ? groups : groups.filter((group) => group.winners.length > 0);
}
