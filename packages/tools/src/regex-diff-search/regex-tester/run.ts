import { defineTool, splitInputs } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

const MOST_SHOWN = 1000;

/** Splits "/cat/i" into its pattern and flags. Any other text is all pattern. */
function readPattern(text: string): { source: string; flags: string } {
  const match = /^\/([^]+)\/([a-z]*)$/.exec(text.trim());
  return match ? { source: match[1] ?? "", flags: match[2] ?? "" } : { source: text, flags: "" };
}

function test(input: string, chosen: string): ToolResult<string> {
  const [pattern = "", text = ""] = splitInputs(input, 2);
  if (pattern === "") {
    return text === ""
      ? { ok: true, output: "" }
      : { ok: false, error: "Type a pattern to look for in the text." };
  }
  const { source, flags } = readPattern(pattern);
  let regex: RegExp;
  try {
    regex = new RegExp(source, [...new Set(`dg${flags}${chosen}`)].join(""));
  } catch (error) {
    // "Invalid regular expression: /(/: Unterminated group" ends with the reason.
    const reason = error instanceof Error ? error.message.split(": ").at(-1) : "";
    return { ok: false, error: `This pattern isn't valid: ${reason}.` };
  }

  const matches: string[] = [];
  let total = 0;
  for (const match of text.matchAll(regex)) {
    total++;
    if (total > MOST_SHOWN) continue;
    const names = Object.entries(match.indices?.groups ?? {});
    const lines = [`Match ${total}, at ${match.index}: ${JSON.stringify(match[0])}`];
    match.slice(1).forEach((group: string | undefined, i) => {
      // Two groups can hold the same text, so the position tells which name belongs to which.
      const range = match.indices?.[i + 1];
      const name = names.find(([, at]) => range && at?.[0] === range[0] && at[1] === range[1])?.[0];
      const label = name ? `${i + 1} (${name})` : String(i + 1);
      lines.push(`  Group ${label}: ${group === undefined ? "not used" : JSON.stringify(group)}`);
    });
    matches.push(lines.join("\n"));
  }
  if (total === 0)
    return { ok: true, output: "No match", note: "The pattern works, but finds nothing" };
  const more =
    total > MOST_SHOWN ? `, showing the first ${MOST_SHOWN.toLocaleString("en-US")}` : "";
  return {
    ok: true,
    output: matches.join("\n\n"),
    note: plural(total, "match", "matches") + more,
  };
}

export default defineTool({
  manifest,
  run: (input, { i = "", m = "", s = "" }) => test(input, i + m + s),
});
