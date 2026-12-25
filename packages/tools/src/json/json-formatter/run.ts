import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { utf8Length } from "../../lib/bytes.js";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";
import { JsonError, JsonTooDeepError, parseJson, positionToLineColumn } from "./parse.js";
import { OutputTooLongError, printJson } from "./print.js";
import type { JsonMode } from "./print.js";

/** The most characters to accept and to produce, so a huge paste can't crash the page. */
const LIMITS = { input: 20_000_000, output: 50_000_000 };

export function formatJson(input: string, mode: JsonMode, limits = LIMITS): ToolResult<string> {
  if (input.length > limits.input) {
    return {
      ok: false,
      error: `This input is longer than ${count(limits.input)} characters, which is too much to format here.`,
    };
  }
  if (input.trim() === "") return { ok: true, output: "" };
  try {
    const output = printJson(parseJson(input), mode, limits.output);
    return { ok: true, output, note: `Valid JSON, ${plural(utf8Length(output), "byte")}` };
  } catch (error) {
    if (error instanceof JsonTooDeepError) return { ok: false, error: error.message };
    if (error instanceof JsonError) {
      const { line, column } = positionToLineColumn(input, error.position);
      return { ok: false, error: `Line ${line}, column ${column}: ${error.message}` };
    }
    if (error instanceof OutputTooLongError) {
      return {
        ok: false,
        error: `The formatted result would be longer than ${count(limits.output)} characters, which is too much to show here. Try Minify.`,
      };
    }
    throw error;
  }
}

function count(characters: number): string {
  return characters >= 1_000_000 ? `${characters / 1_000_000} million` : String(characters);
}

export default defineTool({
  manifest,
  run: (input, options) => formatJson(input, options.mode as JsonMode),
});
