import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "word-character-counter",
  name: "Word / character counter",
  description: "Count the words, characters, sentences and lines in a text.",
  category: "text-strings",
  aliases: ["word count", "character count", "letter count", "text length"],
  runtime: "local",
  sample:
    "HelperUtils runs on your device. Nothing you type here is sent anywhere.\n\nPaste your own text to count it.",
  help: [
    {
      heading: "What counts as a character",
      text: "What you see as one character counts once, so an emoji or a letter with an accent is 1. Bytes show the size in UTF-8, which is what many databases and APIs limit.",
    },
    {
      heading: "What counts as a word",
      text: "Words are found by the rules of Unicode, which also work for languages without spaces between words. Another program may give a slightly different number.",
    },
    {
      heading: "Reading time",
      text: "This assumes 200 words a minute, a common speed for reading on a screen.",
    },
  ],
};
