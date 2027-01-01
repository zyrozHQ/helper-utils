import { describe, expect, it } from "vitest";
import { parseColor, writeColor } from "./color.js";
import tool from "./run.js";

const run = (input: string, to = "all") => tool.run(input, { to });

describe("Color converter", () => {
  it("writes a color in every format", () => {
    expect(run("#f00")).toEqual({
      ok: true,
      output: `HEX    #ff0000
RGB    rgb(255 0 0)
HSL    hsl(0 100% 50%)
OKLCH  oklch(0.628 0.2577 29.23)`,
      note: "Valid color",
    });
  });

  it.each([
    ["#93ABFF", "#93abff"],
    ["93abff80", "#93abff80"],
    ["#abcd", "#aabbccdd"],
    ["RebeccaPurple", "#663399"],
    ["transparent", "#00000000"],
    ["rgb(147, 171, 255)", "#93abff"],
    ["rgba(147,171,255,.5)", "#93abff80"],
    ["rgb(100% 0% 50% / 50%)", "#ff008080"],
    ["147, 171, 255", "#93abff"],
    ["rgb(300 -5 0)", "#ff0000"],
    ["hsl(120deg 100% 25%);", "#008000"],
    ["hsl(-240, 100%, 25%)", "#008000"],
    ["hsl(0.5turn 100% 50%)", "#00ffff"],
    // From Chromium's own conversion.
    ["hsl(95.5 40% 30%)", "#476b2e"],
    ["oklch(0.75 0.12 274)", "#96a8fa"],
    ["oklch(62.8% 0.2577 29.23)", "#ff0000"],
    ["oklch(1 none none)", "#ffffff"],
  ])("reads %s", (input, hex) => {
    expect(run(input, "hex")).toMatchObject({ ok: true, output: hex });
  });

  it("gets every color back from every format", () => {
    for (let i = 0; i < 0xffffff; i += 99_991) {
      const hex = `#${i.toString(16).padStart(6, "0")}`;
      const color = parseColor(hex);
      if (!color) throw new Error(hex);
      for (const text of Object.values(writeColor(color))) {
        const again = parseColor(text);
        expect(again && writeColor(again).hex, text).toBe(hex);
      }
    }
  });

  it("says when a color had to change to be shown", () => {
    expect(run("oklch(0.7 0.4 150)")).toMatchObject({
      ok: true,
      note: expect.stringContaining("less chroma"),
    });
  });

  it.each(["#12", "#12345", "blurple", "rgb(1 2)", "rgb(a b c)", "cmyk(1 2 3 4)", "1 2 3)"])(
    "explains %s",
    (input) => {
      expect(run(input)).toMatchObject({
        ok: false,
        error: expect.stringMatching(/isn't a color/),
      });
    },
  );

  it("shows nothing for empty input", () => {
    expect(run(" ")).toEqual({ ok: true, output: "" });
  });
});
