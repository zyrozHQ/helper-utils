/** A tool of the Mac catalog, with the address of its page if it is built for the web. */
export interface CatalogTool {
  name: string;
  group: string;
  /** Set only for a tool that is built, so it has a page of its own. */
  href?: string;
}

export interface ToolHit {
  tool: CatalogTool;
  /** Positions of the letters in the name that match, to show them in bold. */
  marks: ReadonlySet<number>;
}

interface WordMatch {
  score: number;
  marks: number[];
  spread?: number;
}

/** Edit distance that counts two swapped letters as one change, so "fromatter" finds "formatter". */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const row = d[i]!;
      const up = d[i - 1]!;
      row[j] = Math.min(up[j]! + 1, row[j - 1]! + 1, up[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j]!, d[i - 2]![j - 2]! + 1);
      }
    }
  }
  return d[a.length]![b.length]!;
}

const startsWord = (text: string, i: number) => i === 0 || !/[a-z0-9]/.test(text[i - 1]!);

function matchWord(word: string, name: string, group: string): WordMatch | undefined {
  let at = -1;
  for (let i = name.indexOf(word); i !== -1; i = name.indexOf(word, i + 1)) {
    if (at < 0) at = i;
    if (startsWord(name, i)) {
      at = i;
      break;
    }
  }
  if (at >= 0) {
    return {
      score: (startsWord(name, at) ? 100 : 60) - at * 0.3,
      marks: [...word].map((_, k) => at + k),
    };
  }
  if (group.split(/[^a-z0-9]+/).some((part) => part.startsWith(word)))
    return { score: 35, marks: [] };
  if (word.length >= 4) {
    const limit = word.length >= 7 ? 2 : 1;
    for (const part of name.matchAll(/[a-z0-9]+/g)) {
      const close = Math.min(
        distance(word, part[0]),
        distance(word, part[0].slice(0, word.length)),
      );
      if (close <= limit) return { score: 45, marks: [...part[0]].map((_, k) => part.index + k) };
    }
  }
  // The letters in order, from the start of a word, not too far apart: "jfmt" finds "JSON formatter".
  let best: WordMatch | undefined;
  for (let from = name.indexOf(word[0]!); from !== -1; from = name.indexOf(word[0]!, from + 1)) {
    if (!startsWord(name, from)) continue;
    const marks = [from];
    for (let k = 1; k < word.length; k++) {
      const i = name.indexOf(word[k]!, marks[k - 1]! + 1);
      if (i < 0) break;
      marks.push(i);
    }
    if (marks.length < word.length) continue;
    const spread = marks[marks.length - 1]! - from - word.length + 1;
    if (spread <= word.length * 3 && (!best || spread < best.spread!)) {
      best = { spread, score: 40 - spread, marks };
    }
  }
  return best;
}

const ALIAS: Record<string, string> = {
  ts: "typescript",
  js: "javascript",
  py: "python",
  rs: "rust",
  md: "markdown",
  yml: "yaml",
  b64: "base64",
  epoch: "timestamp",
  guid: "uuid",
  grep: "filter",
  colour: "color",
};

/** The five tools that best match what was typed, best first. */
export function findTools(tools: readonly CatalogTool[], query: string): ToolHit[] {
  const words = query
    .toLowerCase()
    .split(/[\s/→↔]+/)
    .filter(Boolean);
  if (words.length === 0) return [];
  const found = tools.flatMap((tool, order) => {
    const name = tool.name.toLowerCase();
    const group = tool.group.toLowerCase();
    let score = -name.length * 0.2;
    let weak = false;
    const marks = new Set<number>();
    for (const word of words) {
      const alias = ALIAS[word];
      const match = (alias && matchWord(alias, name, group)) || matchWord(word, name, group);
      if (!match) return [];
      if (match.spread !== undefined) weak = true;
      score += match.score;
      match.marks.forEach((i) => marks.add(i));
    }
    if (name.startsWith(query.toLowerCase())) score += 25;
    // Tools that are built come first, since only they open from here.
    if (tool.href) score += 15;
    return [{ tool, marks, score, order, weak }];
  });
  // Letters scattered through a name only count when nothing matches better.
  const strong = found.filter((hit) => !hit.weak);
  return (strong.length > 0 ? strong : found)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 5)
    .map(({ tool, marks }) => ({ tool, marks }));
}
