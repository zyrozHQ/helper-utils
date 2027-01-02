import type { ToolOptionValues } from "@helperutils/core";
import { base64ToBytes, bytesToText } from "./lib/bytes.js";
import { readJson } from "./lib/json-parse.js";

export interface Detection {
  /** What the text looks like, such as "a JWT". */
  kind: string;
  /** Tools for it, best first. */
  tools: readonly { id: string; options?: ToolOptionValues }[];
}

/** Longer text is only judged by how it starts, so that a huge paste stays fast. */
const LONG = 1_000_000;

const HEX_COLOR = /^#(?:[0-9a-f]{3,4}){1,2}$/i;
const IP = String.raw`(?:25[0-5]|2[0-4]\d|1?\d?\d)`;
const NETWORK = new RegExp(String.raw`^${IP}(?:\.${IP}){3}(?:/\d{1,2})?$`);
const CRON_FIELD = String.raw`(?:\*|[\d,-]+|[A-Za-z]{3}(?:-[A-Za-z]{3})?)(?:/\d+)?`;
const CRON = new RegExp(`^${CRON_FIELD}(?: +${CRON_FIELD}){4}$`);

function isBase64Text(text: string): boolean {
  if (text.length < 8 || !/^[\w+/-]+={0,2}$/.test(text)) return false;
  if (text.length % 4 !== 0 && text.includes("=")) return false;
  const bytes = base64ToBytes(text);
  const decoded = bytes && bytesToText(bytes);
  // Ordinary words can be valid Base64 too, but what they decode to isn't readable.
  return decoded !== undefined && !/\p{Cc}/u.test(decoded.replace(/[\r\n\t]/g, ""));
}

const json: Detection["tools"] = [
  { id: "json-formatter" },
  { id: "json-to-typescript" },
  { id: "json-to-yaml", options: { mode: "json-to-yaml" } },
];

/** The first rule that fits wins, so exact forms come before loose ones. */
const RULES: readonly [test: (text: string, isCut: boolean) => boolean, Detection][] = [
  [
    (text) => /^(?:bearer\s+)?ey[\w-]+\.[\w-]+\.[\w-]*$/i.test(text),
    { kind: "a JWT", tools: [{ id: "jwt-decoder" }] },
  ],
  [
    (text) => /^(?:\$\s*)?curl\s[^]*(?:\w\.\w|:\/\/|localhost|\s-)/.test(text),
    { kind: "a cURL command", tools: [{ id: "curl-to-fetch" }] },
  ],
  [
    (text) => /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(text),
    { kind: "a UUID", tools: [{ id: "uuid-v4-generator" }] },
  ],
  [
    (text, isCut) => /^(?:\{\s*["}]|\[)/.test(text) && (isCut || readJson(text).ok),
    { kind: "JSON", tools: json },
  ],
  [
    (text) => /^(?:\{\s*["}]|\[\s*[\]{["\d])/.test(text),
    { kind: "JSON with a mistake in it", tools: json },
  ],
  [
    (text) =>
      /^(?:\d{10}|\d{13}|\d{16}|\d{19})$/.test(text) ||
      /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}[\d:.]*\s*(?:Z|UTC|[+-]\d{2}:?\d{2})?)?$/i.test(text),
    { kind: "a date or timestamp", tools: [{ id: "unix-timestamp-converter" }] },
  ],
  [
    (text) => HEX_COLOR.test(text) || /^(?:rgb|hsl|oklch)a?\([^()]+\)$/i.test(text),
    { kind: "a color", tools: [{ id: "color-converter" }] },
  ],
  [
    (text) => NETWORK.test(text),
    { kind: "an IP address or network", tools: [{ id: "ip-cidr-subnet-calculator" }] },
  ],
  [
    (text) => /^[1-5]\d\d$/.test(text),
    {
      kind: "an HTTP status code",
      tools: [{ id: "http-status-code-reference" }, { id: "number-base-converter" }],
    },
  ],
  [
    (text) => /^0(?:x[\da-f]+|b[01]+|o[0-7]+)$/i.test(text),
    { kind: "a number in another base", tools: [{ id: "number-base-converter" }] },
  ],
  [
    (text) => CRON.test(text),
    { kind: "a cron schedule", tools: [{ id: "cron-expression-builder" }] },
  ],
  [
    (text) => /%[\da-f]{2}/i.test(text) && !/\s/.test(text) && !/%(?![\da-f]{2})/i.test(text),
    {
      kind: "URL-encoded text",
      tools: [{ id: "url-encode-decode", options: { mode: "decode" } }],
    },
  ],
  [
    (text) =>
      /^(?:select|insert\s+into|update|delete\s+from|create\s+(?:table|view|index)|alter\s+table|with)\s[^]*\b(?:from|values|set|table|view|index|as)\b/i.test(
        text,
      ),
    { kind: "SQL", tools: [{ id: "sql-formatter" }] },
  ],
  [
    isBase64Text,
    {
      kind: "Base64",
      tools: [{ id: "base64-encode-decode", options: { mode: "decode" } }],
    },
  ],
  [
    (text) => /&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]+);/i.test(text),
    {
      kind: "text with HTML entities",
      tools: [{ id: "html-entity-encode-decode", options: { mode: "decode" } }],
    },
  ],
  [
    (text) => /^#{1,6} \S|^```|\]\(https?:/m.test(text),
    { kind: "Markdown", tools: [{ id: "markdown-editor-live-preview" }] },
  ],
  [
    (text) => /^(?:---\n)?[\w-]+:(?: \S.*)?\n(?:\s*(?:- )?[\w-]+:|\s*- )/.test(text),
    { kind: "YAML", tools: [{ id: "json-to-yaml", options: { mode: "yaml-to-json" } }] },
  ],
];

/** Recognizes what a pasted text is. Runs on the device, like the tools. */
export function detect(input: string): Detection | undefined {
  const text = input.trim();
  if (text === "") return undefined;
  const isCut = text.length > LONG;
  const start = isCut ? text.slice(0, 1000) : text;
  return RULES.find(([test]) => test(start, isCut))?.[1];
}
