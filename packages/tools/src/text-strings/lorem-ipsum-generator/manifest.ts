import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "lorem-ipsum-generator",
  name: "Lorem ipsum generator",
  description: "Make placeholder text by the paragraph, sentence or word.",
  category: "text-strings",
  aliases: ["placeholder text", "dummy text", "filler"],
  runtime: "local",
  layout: "generator",
  varies: true,
  options: [
    {
      id: "unit",
      label: "Unit",
      choices: [
        { value: "paragraphs", label: "Paragraphs" },
        { value: "sentences", label: "Sentences" },
        { value: "words", label: "Words" },
      ],
      default: "paragraphs",
    },
    {
      id: "count",
      label: "How many",
      choices: ["1", "2", "3", "5", "10", "20", "50", "100"].map((value) => ({
        value,
        label: value,
      })),
      default: "3",
    },
    {
      id: "start",
      label: "Start",
      choices: [
        { value: "classic", label: "Lorem ipsum…" },
        { value: "random", label: "Any words" },
      ],
      default: "classic",
    },
  ],
  help: [
    {
      heading: "What it is for",
      text: "Placeholder text shows how a design looks with text in it before the real text is written. The words are Latin, but the sentences mean nothing.",
    },
  ],
};
