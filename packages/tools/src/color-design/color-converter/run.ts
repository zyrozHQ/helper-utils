import { defineTool } from "@helperutils/core";
import { parseColor, writeColor } from "./color.js";
import { manifest } from "./manifest.js";

export default defineTool({
  manifest,
  run: (input, { to = "all" }) => {
    if (input.trim() === "") return { ok: true, output: "" };
    const color = parseColor(input);
    if (!color) {
      return {
        ok: false,
        error: "This isn't a color. Try #93abff, rgb(147 171 255), oklch(0.75 0.12 274) or tomato.",
      };
    }
    const all = writeColor(color);
    const output =
      to in all
        ? all[to as keyof typeof all]
        : Object.entries(all)
            .map(([name, value]) => `${name.toUpperCase().padEnd(7)}${value}`)
            .join("\n");
    return {
      ok: true,
      output,
      note: color.isExact
        ? "Valid color"
        : "Many screens can't show this color. This is a close one with less chroma",
    };
  },
});
