import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { characterNumber, plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

const BROKEN_CODE = /%(?![0-9a-fA-F]{2})/;

function decode(input: string): ToolResult<string> {
  const broken = BROKEN_CODE.exec(input);
  if (broken) {
    return {
      ok: false,
      error: `Character ${characterNumber(input, broken.index)}: % must be followed by two of 0-9 and A-F. Write a plain % as %25.`,
    };
  }
  try {
    const codes = input.match(/%/g)?.length ?? 0;
    return {
      ok: true,
      output: decodeURIComponent(input.replace(/\+/g, " ")),
      note: `Decoded ${plural(codes, "% code")}`,
    };
  } catch {
    return { ok: false, error: "The % codes here don't stand for UTF-8 text." };
  }
}

function encode(input: string, wholeAddress: boolean): ToolResult<string> {
  try {
    const output = wholeAddress
      ? // Codes that are already there stay as they are.
        input.replace(/%[0-9a-fA-F]{2}|[^%]+|%/g, (part) =>
          /^%[0-9a-fA-F]{2}$/.test(part) ? part : encodeURI(part),
        )
      : encodeURIComponent(input);
    return { ok: true, output, note: plural(output.length, "character") };
  } catch {
    return {
      ok: false,
      error: "This text holds half of a character, such as part of an emoji. Remove it.",
    };
  }
}

export default defineTool({
  manifest,
  run: (input, { mode }) => {
    if (input === "") return { ok: true, output: "" };
    return mode === "decode" ? decode(input) : encode(input, mode === "encode-address");
  },
});
