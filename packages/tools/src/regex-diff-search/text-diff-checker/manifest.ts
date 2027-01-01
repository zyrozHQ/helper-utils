import { joinInputs } from "@helperutils/core";
import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "text-diff-checker",
  name: "Text diff checker",
  description: "Compare two texts line by line and see what was added and removed.",
  category: "regex-diff-search",
  aliases: ["compare text", "diff", "difference", "file compare"],
  runtime: "local",
  fields: [
    { label: "Original", kind: "text" },
    { label: "Changed", kind: "text" },
  ],
  options: [
    {
      id: "show",
      label: "Show",
      choices: [
        { value: "all", label: "All lines" },
        { value: "changes", label: "Only changes" },
      ],
      default: "all",
    },
    {
      id: "spaces",
      label: "Spaces",
      choices: [
        { value: "exact", label: "Compare" },
        { value: "ignore", label: "Ignore" },
      ],
      default: "exact",
    },
  ],
  sample: joinInputs([
    "name: billing\nreplicas: 2\nregion: ap-south-1\ndebug: true\n",
    "name: billing\nreplicas: 3\nregion: ap-south-1\ntimeout: 30\n",
  ]),
  help: [
    {
      heading: "How to read it",
      text: "A line with - is only in the original, and a line with + is only in the changed text. A line that was edited shows as both.",
    },
    {
      heading: "Ignoring spaces",
      text: "Choose Ignore to skip changes in indentation and other spaces, for example after code was formatted.",
    },
  ],
};
