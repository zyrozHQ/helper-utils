import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "color-converter",
  name: "Color converter (HEX / RGB / HSL / OKLCH)",
  description: "Convert a color between HEX, RGB, HSL and OKLCH, and see it.",
  category: "color-design",
  aliases: ["hex to rgb", "rgb to hex", "hsl", "oklch", "css color", "colour"],
  runtime: "local",
  fields: [{ label: "Color", kind: "line" }],
  options: [
    {
      id: "to",
      label: "Show",
      choices: [
        { value: "all", label: "All formats" },
        { value: "hex", label: "HEX" },
        { value: "rgb", label: "RGB" },
        { value: "hsl", label: "HSL" },
        { value: "oklch", label: "OKLCH" },
      ],
      default: "all",
    },
  ],
  sample: "#93abff",
  help: [
    {
      heading: "What you can type",
      text: "Any of the four formats as in CSS, such as #93abff, rgb(147 171 255), hsl(227 100% 79%) or oklch(0.75 0.12 274), or a CSS color name such as tomato. Transparency works too.",
    },
    {
      heading: "Why OKLCH?",
      text: "Its numbers match what people see: two colors with the same lightness look equally light. That makes it good for building palettes. It can also describe colors that many screens can't show.",
    },
  ],
};
