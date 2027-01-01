import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "base64-encode-decode",
  name: "Base64 encode / decode",
  description: "Turn text into Base64 and back, including the URL-safe kind.",
  category: "encoding-decoding",
  aliases: ["base64url", "atob", "btoa", "b64"],
  runtime: "local",
  options: [
    {
      id: "mode",
      label: "Mode",
      choices: [
        { value: "encode", label: "Encode" },
        { value: "encode-url", label: "Encode for URLs" },
        { value: "decode", label: "Decode", sample: "SGVsbG8gZnJvbSBIZWxwZXJVdGlscw==" },
      ],
      default: "encode",
    },
  ],
  sample: "Hello from HelperUtils",
  help: [
    {
      heading: "What it does",
      text: "Base64 writes any data with 64 plain characters, so it can travel through systems that only accept text. Encode for URLs uses - and _ instead of + and /, and leaves out the = at the end.",
    },
    {
      heading: "Every language works",
      text: "Text is read as UTF-8, so accents, other scripts and emoji come back exactly as they were.",
    },
    {
      heading: "Base64 is not encryption",
      text: "Anyone can decode it. Don't use it to hide a password or a key.",
    },
  ],
};
