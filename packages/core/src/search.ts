import type { ToolManifest } from "./tool.js";

/** True if every word of `query` is somewhere in `texts`. */
export function matchesSearch(query: string, texts: readonly string[]): boolean {
  const all = texts.join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => all.includes(word));
}

/** The tools whose name or aliases match `query`, best first. An empty query gives them all. */
export function searchTools(manifests: readonly ToolManifest[], query: string): ToolManifest[] {
  const text = query.trim().toLowerCase();
  const rank = ({ name, aliases = [] }: ToolManifest): number => {
    const title = name.toLowerCase();
    const names = aliases.map((alias) => alias.toLowerCase());
    if (title === text || names.includes(text)) return 0;
    if (title.startsWith(text)) return 1;
    if (title.includes(` ${text}`)) return 2;
    return names.some((alias) => alias.startsWith(text)) ? 3 : 4;
  };
  return manifests
    .filter(({ name, aliases = [] }) => matchesSearch(text, [name, ...aliases]))
    .sort((a, b) => rank(a) - rank(b));
}
