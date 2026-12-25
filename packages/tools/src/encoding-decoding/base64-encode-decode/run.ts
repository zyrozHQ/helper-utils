import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { base64ToBytes, bytesToBase64, bytesToText } from "../../lib/bytes.js";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

function decode(input: string): ToolResult<string> {
  const wrong = /[^A-Za-z0-9+/_=\s-]/u.exec(input);
  if (wrong) {
    return { ok: false, error: `This isn't Base64: it can't contain the character ${wrong[0]}.` };
  }
  if (/=\s*[^=\s]/.test(input)) {
    return { ok: false, error: "This isn't Base64: = can only be at the end." };
  }
  const bytes = base64ToBytes(input);
  if (!bytes) {
    return {
      ok: false,
      error: "This Base64 is incomplete: at least one character is missing.",
    };
  }
  const output = bytesToText(bytes);
  if (output === undefined) {
    return {
      ok: false,
      error: "This is valid Base64, but it holds binary data such as an image, not text.",
    };
  }
  return { ok: true, output, note: `${plural(bytes.length, "byte")} of text` };
}

export default defineTool({
  manifest,
  run: (input, { mode }) => {
    if (mode === "decode") return input.trim() === "" ? { ok: true, output: "" } : decode(input);
    if (input === "") return { ok: true, output: "" };
    const bytes = new TextEncoder().encode(input);
    let output = bytesToBase64(bytes);
    if (mode === "encode-url") {
      output = output.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    return {
      ok: true,
      output,
      note: `${plural(bytes.length, "byte")} in, ${plural(output.length, "character")} out`,
    };
  },
});
