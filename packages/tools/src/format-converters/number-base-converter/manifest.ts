import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "number-base-converter",
  name: "Number base converter",
  description: "Convert whole numbers between decimal, hexadecimal, binary and octal.",
  category: "format-converters",
  aliases: ["hex to decimal", "decimal to binary", "binary to hex", "octal", "radix"],
  runtime: "local",
  options: [
    {
      id: "from",
      label: "From",
      choices: [
        { value: "auto", label: "Detect" },
        { value: "10", label: "Decimal" },
        { value: "16", label: "Hexadecimal" },
        { value: "2", label: "Binary" },
        { value: "8", label: "Octal" },
      ],
      default: "auto",
    },
    {
      id: "to",
      label: "To",
      choices: [
        { value: "all", label: "All of them" },
        { value: "10", label: "Decimal" },
        { value: "16", label: "Hexadecimal" },
        { value: "2", label: "Binary" },
        { value: "8", label: "Octal" },
      ],
      default: "all",
    },
  ],
  sample: "0xFF",
  help: [
    {
      heading: "How the base is detected",
      text: "0x means hexadecimal, 0b means binary and 0o means octal. Digits without a prefix are decimal, and hexadecimal if they include A to F. Choose the base yourself if that guess is wrong.",
    },
    {
      heading: "Any size",
      text: "Numbers with thousands of digits stay exact. Spaces and underscores between digits are ignored.",
    },
  ],
};
