import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "json-formatter",
  name: "JSON formatter",
  description: "Format, minify or sort JSON, and find the exact spot of a mistake.",
  category: "json",
  aliases: ["json beautifier", "json pretty print", "json minifier", "json validator"],
  runtime: "local",
  options: [
    {
      id: "mode",
      label: "Mode",
      choices: [
        { value: "format", label: "Format" },
        { value: "minify", label: "Minify" },
        { value: "sort-keys", label: "Sort keys" },
      ],
      default: "format",
    },
  ],
  sample:
    '{"service":"billing","retries":3,"regions":["ap-south-1","eu-west-1"],"limits":{"rps":250,"burst":null},"active":true}',
  help: [
    {
      heading: "What it does",
      text: "Paste JSON and it is laid out with a 2-space indent. Choose Minify to remove every space that isn't needed, or Sort keys to put the keys of each object in alphabetical order.",
    },
    {
      heading: "Nothing is changed by accident",
      text: "Numbers, text and keys stay exactly as you wrote them. Very large numbers are not rounded, and duplicate keys are kept.",
    },
    {
      heading: "When the JSON has a mistake",
      text: "You see the line and column of the mistake and how to fix it: a comma too many, single quotes, a missing bracket and more.",
    },
    {
      heading: "Your data stays on your device",
      text: "The formatter runs in your browser. What you paste is never sent anywhere.",
    },
  ],
};
