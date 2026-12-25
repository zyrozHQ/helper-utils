import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { decodeHTMLStrict } from "entities/decode";
import { characterNumber, plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

const NAMES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function decode(input: string): ToolResult<string> {
  let count = 0;
  let wrong: { entity: string; at: number } | undefined;
  const output = input.replace(
    /&(?:#\d+|#[xX][0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);/g,
    (entity, at) => {
      const code = /^&#(x?)([0-9a-f]+);$/i.exec(entity);
      const character =
        code && parseInt(code[2] ?? "", code[1] ? 16 : 10) > 0x10ffff
          ? entity
          : decodeHTMLStrict(entity);
      if (character === entity) wrong ??= { entity, at };
      count++;
      return character;
    },
  );
  if (wrong) {
    return {
      ok: false,
      error: `Character ${characterNumber(input, wrong.at)}: ${wrong.entity} isn't an HTML entity. Write a plain & as &amp;.`,
    };
  }
  return { ok: true, output, note: `${plural(count, "entity", "entities")} decoded` };
}

export default defineTool({
  manifest,
  run: (input, { mode }) => {
    if (input === "") return { ok: true, output: "" };
    if (mode === "decode") return decode(input);
    let count = 0;
    const output = input.replace(
      mode === "encode-all" ? /[&<>"']|\P{ASCII}/gu : /[&<>"']/g,
      (c) => {
        count++;
        return NAMES[c] ?? `&#x${c.codePointAt(0)?.toString(16)};`;
      },
    );
    return { ok: true, output, note: `${plural(count, "character")} encoded` };
  },
});
