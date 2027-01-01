import { describe, expect, it } from "vitest";
import { readPixels, writePixels } from "../../lib/pixels.js";
import tool from "./run.js";

const run = (input: string, correction = "M") => tool.run(input, { correction });

/** Draws the SVG of a code as a picture, with `scale` pixels per square. */
function draw(svg: string, scale = 4): string {
  const size = Number(/viewBox="0 0 (\d+)/.exec(svg)?.[1]);
  const width = size * scale;
  const gray = new Uint8Array(width * width).fill(255);
  for (const [, x, y, length] of svg.matchAll(/M(\d+) (\d+)h(\d+)v1H/g)) {
    for (let row = Number(y) * scale; row < (Number(y) + 1) * scale; row++) {
      gray.fill(
        0,
        row * width + Number(x) * scale,
        row * width + (Number(x) + Number(length)) * scale,
      );
    }
  }
  return writePixels({ width, height: width, gray });
}

describe("QR code generator & reader", () => {
  it.each([
    ["https://github.com/zyrozHQ/helper-utils", "M"],
    ["தமிழ் 😀 é", "H"],
    ["0123456789", "Q"],
    ['<svg/> & "quotes"\n', "L"],
    ["x".repeat(700), "L"],
  ])("reads back the code it made for %.20j with %s", (text, correction) => {
    const made = run(text, correction) as { output: string };
    expect(run(draw(made.output))).toEqual({
      ok: true,
      output: text,
      note: "Read from the picture",
    });
  });

  it("fits exactly as much as it says", () => {
    for (const [correction, most] of Object.entries({ L: 2953, M: 2331, Q: 1663, H: 1273 })) {
      expect(run("x".repeat(most), correction)).toMatchObject({ ok: true });
      expect(run("x".repeat(most + 1), correction)).toMatchObject({
        ok: false,
        error: expect.stringContaining(`holds ${most.toLocaleString("en-US")} bytes`),
      });
    }
  });

  it("explains a picture without a code, and a damaged one", () => {
    const blank = writePixels({ width: 60, height: 50, gray: new Uint8Array(3000).fill(200) });
    expect(run(blank)).toMatchObject({ ok: false, error: expect.stringMatching(/^No QR code/) });
    expect(run(blank.slice(0, -40))).toMatchObject({
      ok: false,
      error: expect.stringMatching(/damaged/),
    });
    expect(readPixels("hello")).toBeUndefined();
  });

  it("shows nothing for empty input", () => {
    expect(run("")).toEqual({ ok: true, output: "" });
  });
});
