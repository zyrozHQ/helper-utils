import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "url-encode-decode",
  name: "URL encode / decode",
  description: "Make text safe to put in a web address, or read the % codes in one.",
  category: "encoding-decoding",
  aliases: ["percent encoding", "uri", "encodeuricomponent", "query string"],
  runtime: "local",
  options: [
    {
      id: "mode",
      label: "Mode",
      choices: [
        { value: "encode", label: "Encode" },
        { value: "encode-address", label: "Encode whole address" },
        { value: "decode", label: "Decode" },
      ],
      default: "encode",
    },
  ],
  sample: "https://example.com/search?q=json tools&lang=தமிழ்",
  help: [
    {
      heading: "Which one to choose",
      text: "Encode is for one value, such as a search term: it also encodes /, ? and &. Encode whole address keeps those, so the address still works, and fixes only what isn't allowed in it.",
    },
    {
      heading: "Decoding",
      text: "Decode turns the % codes back into text, and reads + as a space, as web forms do.",
    },
  ],
};
