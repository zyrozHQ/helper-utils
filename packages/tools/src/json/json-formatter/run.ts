import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { utf8Length } from "../../lib/bytes.js";
import { readJson } from "../../lib/json-parse.js";
import { OutputTooLongError, printJson } from "../../lib/json-print.js";
import type { JsonMode } from "../../lib/json-print.js";
import { largeNumber, plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

const MAX_OUTPUT = 50_000_000;

export function formatJson(
  input: string,
  mode: JsonMode,
  limits: { input?: number; output?: number } = {},
): ToolResult<string> {
  if (input.trim() === "") return { ok: true, output: "" };
  const json = readJson(input, limits.input);
  if (!json.ok) return json;
  const maxOutput = limits.output ?? MAX_OUTPUT;
  try {
    const output = printJson(json.node, mode, maxOutput);
    return { ok: true, output, note: `Valid JSON, ${plural(utf8Length(output), "byte")}` };
  } catch (error) {
    if (!(error instanceof OutputTooLongError)) throw error;
    return {
      ok: false,
      error: `The formatted result would be longer than ${largeNumber(maxOutput)} characters, which is too much to show here. Try Minify.`,
    };
  }
}

export default defineTool({
  manifest,
  run: (input, options) => formatJson(input, options.mode as JsonMode),
});
