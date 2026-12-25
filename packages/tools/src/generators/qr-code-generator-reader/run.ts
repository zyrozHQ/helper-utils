import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import jsqr from "jsqr";
import qrcode from "qrcode-generator";
import { utf8Length } from "../../lib/bytes.js";
import { isPixels, readPixels } from "../../lib/pixels.js";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

/** The empty edge a QR code needs to be found, in squares. */
const EDGE = 4;

// The types of this package describe an ES module, but Node gets its function directly.
const findCode = (typeof jsqr === "function" ? jsqr : jsqr.default) as typeof jsqr.default;

qrcode.stringToBytes = (text) => [...new TextEncoder().encode(text)];

type Correction = "L" | "M" | "Q" | "H";

/** The most bytes a QR code holds, by how much of it can be repaired. */
const MOST_BYTES: Record<Correction, number> = { L: 2953, M: 2331, Q: 1663, H: 1273 };

function make(text: string, correction: Correction): ToolResult<string> {
  const bytes = utf8Length(text);
  const most = MOST_BYTES[correction];
  if (bytes > most) {
    return {
      ok: false,
      error: `This is ${plural(bytes, "byte")}, and a QR code with this much repair holds ${plural(most, "byte")}. Shorten the text${correction === "L" ? "" : " or choose less repair"}.`,
    };
  }
  const code = qrcode(0, correction);
  code.addData(text, "Byte");
  code.make();
  const count = code.getModuleCount();
  let path = "";
  for (let row = 0; row < count; row++) {
    for (let column = 0; column < count; column++) {
      if (!code.isDark(row, column)) continue;
      const start = column;
      while (column + 1 < count && code.isDark(row, column + 1)) column++;
      path += `M${start + EDGE} ${row + EDGE}h${column - start + 1}v1H${start + EDGE}z`;
    }
  }
  const size = count + 2 * EDGE;
  return {
    ok: true,
    output: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size * 8}" height="${size * 8}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path d="${path}"/></svg>`,
    note: `${plural(bytes, "byte")}, ${count} × ${count} squares`,
  };
}

function read(input: string): ToolResult<string> {
  const pixels = readPixels(input);
  if (!pixels) return { ok: false, error: "This picture is damaged. Choose it again." };
  const { width, height, gray } = pixels;
  const colors = new Uint8ClampedArray(gray.length * 4);
  gray.forEach((value, i) => colors.fill(value, i * 4, i * 4 + 4));
  const found = findCode(colors, width, height);
  if (!found) {
    return {
      ok: false,
      error: "No QR code was found. Try a sharper picture, or crop it closer to the code.",
    };
  }
  if (found.data === "") {
    return { ok: false, error: "There is a QR code, but it holds no text." };
  }
  return { ok: true, output: found.data, note: "Read from the picture" };
}

export default defineTool({
  manifest,
  run: (input, { correction }) => {
    if (input === "") return { ok: true, output: "" };
    if (isPixels(input)) return read(input);
    return make(input, correction && correction in MOST_BYTES ? (correction as Correction) : "M");
  },
});
