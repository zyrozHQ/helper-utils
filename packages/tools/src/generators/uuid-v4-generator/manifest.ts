import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "uuid-v4-generator",
  name: "UUID v4 generator",
  description: "Make random version 4 UUIDs, one or up to a thousand at a time.",
  category: "generators",
  aliases: ["guid", "unique id", "random id"],
  runtime: "local",
  layout: "generator",
  varies: true,
  options: [
    {
      id: "count",
      label: "How many",
      choices: ["1", "5", "10", "50", "100", "1000"].map((value) => ({ value, label: value })),
      default: "5",
    },
    {
      id: "style",
      label: "Style",
      choices: [
        { value: "lower", label: "lowercase" },
        { value: "upper", label: "UPPERCASE" },
        { value: "plain", label: "No hyphens" },
      ],
      default: "lower",
    },
  ],
  help: [
    {
      heading: "Can two be the same?",
      text: "Not in practice. Each has 122 random bits, from your browser's secure random generator.",
    },
    {
      heading: "Not a secret",
      text: "UUIDs are made to be unique, and often end up in addresses and logs. Use a password or a token to protect something.",
    },
  ],
};
