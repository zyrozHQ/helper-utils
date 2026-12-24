import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "json-to-typescript",
  name: "JSON → TypeScript",
  description: "Turn a JSON example into TypeScript types.",
  category: "code-generation",
  aliases: ["json to ts", "json to typescript interface", "json types", "quicktype"],
  runtime: "local",
  options: [
    {
      id: "style",
      label: "Style",
      choices: [
        { value: "interface", label: "interface" },
        { value: "type", label: "type" },
      ],
      default: "interface",
    },
  ],
  sample:
    '{"id":17,"title":"Ship v1","tags":["release"],"owner":{"name":"Asha","active":true},"steps":[{"name":"build"},{"name":"test","retries":2}]}',
  help: [
    {
      heading: "How lists are read",
      text: "All items of a list are compared. A key that some items don't have becomes optional, and a key with different kinds of values becomes a union.",
    },
    {
      heading: "Check the result",
      text: "The types describe the example you paste. A value that is null in the example, or an empty list, says too little to know its real type.",
    },
  ],
};
