import { joinInputs } from "@helperutils/core";
import type { ToolManifest } from "@helperutils/core";

const onOff = (off: string, on: string, flag: string) => [
  { value: "", label: off },
  { value: flag, label: on },
];

export const manifest: ToolManifest = {
  id: "regex-tester",
  name: "Regex tester",
  description: "Try a JavaScript regular expression on your text and see every match.",
  category: "regex-diff-search",
  aliases: ["regular expression", "regexp", "pattern matcher"],
  runtime: "local",
  canHang: true,
  fields: [
    { label: "Pattern", kind: "line" },
    { label: "Text", kind: "text" },
  ],
  options: [
    { id: "i", label: "Letters", choices: onOff("Match case", "Ignore case", "i"), default: "" },
    { id: "m", label: "^ and $", choices: onOff("Whole text", "Each line", "m"), default: "" },
    { id: "s", label: "Dot", choices: onOff("Same line", "Any character", "s"), default: "" },
  ],
  sample: joinInputs([
    String.raw`(?<user>[\w.]+)@(?<domain>[\w.]+\.\w+)`,
    "Write to asha@example.com or support@helperutils.example.",
  ]),
  help: [
    {
      heading: "How to write the pattern",
      text: "Type the pattern on its own, or paste it with slashes and flags, such as /cat|dog/i. All matches are found, so the g flag is not needed.",
    },
    {
      heading: "Which kind of regex",
      text: "This uses JavaScript's rules. Other languages differ in small ways, such as how named groups are written in Python.",
    },
    {
      heading: "If it says it was stopped",
      text: "Some patterns, such as (a+)+$, can take years on a short text. The test is stopped after two seconds. On a server, the same pattern could block everyone, so it is worth rewriting.",
    },
  ],
};
