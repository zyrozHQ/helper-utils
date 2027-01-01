import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "curl-to-fetch",
  name: "cURL → fetch",
  description: "Turn a cURL command into JavaScript that uses fetch.",
  category: "code-generation",
  aliases: ["curl to javascript", "curl converter", "copy as curl"],
  runtime: "local",
  sample: `curl -X POST https://api.example.com/v1/invoices \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer YOUR_TOKEN' \\
  -d '{"customer":"cus_42","total":120.5,"items":["plan","seat"]}'`,
  help: [
    {
      heading: "Where to get a cURL command",
      text: "API docs often show one. In your browser's developer tools, open Network, right-click a request and choose Copy as cURL (bash).",
    },
    {
      heading: "What can't be converted",
      text: "Options with no match in fetch, such as a proxy or a client certificate, are named in the status line. A file sent with @ has to be read by your own code.",
    },
    {
      heading: "Nothing is sent",
      text: "The command is only read, never run. Tokens in it stay in your browser.",
    },
  ],
};
