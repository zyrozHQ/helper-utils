import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "html-entity-encode-decode",
  name: "HTML entity encode / decode",
  description: "Show HTML as text on a page, or turn entities such as &amp; back into characters.",
  category: "encoding-decoding",
  aliases: ["html escape", "html unescape", "amp", "nbsp"],
  runtime: "local",
  options: [
    {
      id: "mode",
      label: "Mode",
      choices: [
        { value: "encode", label: "Encode" },
        { value: "encode-all", label: "Encode all symbols" },
        {
          value: "decode",
          label: "Decode",
          sample:
            "&lt;a href=&quot;/caf&eacute;?x=1&amp;y=2&quot;&gt;Tom &amp; Zo&euml;&#39;s caf&eacute; &copy; 2026&lt;/a&gt;",
        },
      ],
      default: "encode",
    },
  ],
  sample: `<a href="/café?x=1&y=2">Tom & Zoë's café © 2026</a>`,
  help: [
    {
      heading: "Which one to choose",
      text: "Encode changes the five characters that have a meaning in HTML: <, >, &, \" and '. Encode all symbols also writes accents, other scripts and emoji as numbers, for systems that only handle plain English letters.",
    },
    {
      heading: "Decoding",
      text: "Decode knows every named entity in the HTML standard, and decimal and hexadecimal numbers.",
    },
  ],
};
