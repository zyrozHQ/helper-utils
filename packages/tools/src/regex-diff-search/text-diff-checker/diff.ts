export interface Change {
  kind: "same" | "added" | "removed";
  /** Index of the line in the old text, or in the new text when it was added. */
  index: number;
}

/** Above this many added and removed lines the smallest diff costs too much time and memory. */
const MOST_EDITS = 3000;

/**
 * The smallest set of added and removed lines that turns `before` into `after` (Myers' method).
 * `isExact` is false when the texts differ so much that the middle is shown as replaced.
 */
export function diffLines(
  before: readonly string[],
  after: readonly string[],
  mostEdits = MOST_EDITS,
): { changes: Change[]; isExact: boolean } {
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start++;
  let end = 0;
  while (
    end < before.length - start &&
    end < after.length - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  ) {
    end++;
  }
  const same = (from: number, to: number): Change[] =>
    Array.from({ length: to - from }, (_, i) => ({ kind: "same", index: from + i }));

  const oldEnd = before.length - end;
  const newEnd = after.length - end;
  const middle = shortest(before, after, start, oldEnd, newEnd, mostEdits);
  const replaced = (): Change[] => [
    ...Array.from({ length: oldEnd - start }, (_, i) => ({
      kind: "removed" as const,
      index: start + i,
    })),
    ...Array.from({ length: newEnd - start }, (_, i) => ({
      kind: "added" as const,
      index: start + i,
    })),
  ];
  return {
    changes: [...same(0, start), ...(middle ?? replaced()), ...same(oldEnd, before.length)],
    isExact: middle !== undefined,
  };
}

function shortest(
  before: readonly string[],
  after: readonly string[],
  start: number,
  oldEnd: number,
  newEnd: number,
  mostEdits: number,
): Change[] | undefined {
  const oldSize = oldEnd - start;
  const newSize = newEnd - start;
  const limit = Math.min(oldSize + newSize, mostEdits);
  // furthest[k + offset] is how far into the old text a path on diagonal k can get.
  const offset = limit + 1;
  const furthest = new Int32Array(2 * limit + 3);
  const history: Int32Array[] = [];

  for (let edits = 0; edits <= limit; edits++) {
    history.push(furthest.slice(offset - edits - 1, offset + edits + 2));
    for (let k = -edits; k <= edits; k += 2) {
      const left = furthest[offset + k - 1] ?? 0;
      const right = furthest[offset + k + 1] ?? 0;
      let x = k === -edits || (k !== edits && left < right) ? right : left + 1;
      while (x < oldSize && x - k < newSize && before[start + x] === after[start + x - k]) {
        x++;
      }
      furthest[offset + k] = x;
      if (x >= oldSize && x - k >= newSize) return walkBack(history, start, oldSize, newSize);
    }
  }
  return undefined;
}

/** Follows the saved steps from the end to the start. */
function walkBack(
  history: readonly Int32Array[],
  start: number,
  oldSize: number,
  newSize: number,
): Change[] {
  const changes: Change[] = [];
  let x = oldSize;
  let y = newSize;
  for (let edits = history.length - 1; edits >= 0; edits--) {
    const row = history[edits];
    const at = (k: number) => row?.[k + edits + 1] ?? 0;
    const k = x - y;
    const isAdded = k === -edits || (k !== edits && at(k - 1) < at(k + 1));
    const previousK = isAdded ? k + 1 : k - 1;
    const previousX = edits === 0 ? 0 : at(previousK);
    const previousY = edits === 0 ? 0 : previousX - previousK;
    while (x > previousX && y > previousY) {
      x--;
      y--;
      changes.push({ kind: "same", index: start + x });
    }
    if (edits === 0) break;
    if (isAdded) changes.push({ kind: "added", index: start + --y });
    else changes.push({ kind: "removed", index: start + --x });
  }
  return changes.reverse();
}
