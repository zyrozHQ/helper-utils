import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "http-status-code-reference",
  name: "HTTP status code reference",
  description: "Look up what an HTTP status code means, by number or by word.",
  category: "web-http",
  aliases: ["http codes", "404", "500", "response code", "status codes"],
  runtime: "local",
  fields: [{ label: "Search", kind: "line" }],
  help: [
    {
      heading: "The five groups",
      text: "1xx: the request is still going. 2xx: it worked. 3xx: look somewhere else. 4xx: the request has a problem. 5xx: the server has a problem.",
    },
    {
      heading: "Which codes are here",
      text: "All codes in the official IANA registry that are in use, and a few well-known ones that some servers added themselves. Those say so.",
    },
  ],
};
