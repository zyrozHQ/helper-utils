import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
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
    const bytes = utf8Length(output);
    return {
      ok: true,
      output,
      note: `Valid JSON, ${bytes.toLocaleString("en-US")} ${bytes === 1 ? "byte" : "bytes"}`,
    };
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

/** Size of the text in UTF-8. (`TextEncoder` is a Web API, which this package can't use.) */
function utf8Length(text: string): number {
  let bytes = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.codePointAt(i) ?? 0;
    if (code > 0xffff) i++; // This character takes two places in the string.
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

export default defineTool({
  manifest,
  run: (input, options) => formatJson(input, options.mode as JsonMode),
});
