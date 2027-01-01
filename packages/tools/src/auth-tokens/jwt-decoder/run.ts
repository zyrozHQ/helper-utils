import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { base64ToBytes, bytesToText } from "../../lib/bytes.js";
import { readJson } from "../../lib/json-parse.js";
import type { JsonNode } from "../../lib/json-parse.js";
import { printJson } from "../../lib/json-print.js";
import { timeFromNow, utcTime } from "../../lib/time.js";
import { manifest } from "./manifest.js";

const TIMES = [
  ["iat", "Issued"],
  ["nbf", "Valid from"],
  ["exp", "Expires"],
] as const;

/** The value of `key`, as written in the JSON. */
function field(node: JsonNode, key: string): string | undefined {
  if (node.kind !== "object") return undefined;
  const value = node.members.findLast((member) => member.key === JSON.stringify(key))?.value;
  return value?.kind === "scalar" ? value.text : undefined;
}

/** A time in a token is a number of seconds since 1970. */
function time(node: JsonNode, key: string): number | undefined {
  const text = field(node, key);
  return text !== undefined && /^-?\d/.test(text) ? Number(text) * 1000 : undefined;
}

function readPart(part: string, name: string): { node: JsonNode } | { error: string } {
  const bytes = base64ToBytes(part);
  const text = bytes && bytesToText(bytes);
  if (text === undefined) {
    return {
      error: `The ${name} of this token isn't valid Base64. Check that all of it was copied.`,
    };
  }
  const json = readJson(text);
  if (!json.ok || json.node.kind !== "object") {
    return { error: `The ${name} of this token isn't a JSON object, so this isn't a JWT.` };
  }
  return json;
}

function decode(input: string, show: string | undefined): ToolResult<string> {
  const token = input
    .trim()
    .replace(/^(?:authorization:\s*)?bearer\s+/i, "")
    .replace(/^(["'])([^]*)\1$/, "$2")
    .replace(/\s+/g, "");
  if (token === "") return { ok: true, output: "" };
  const parts = token.split(".");
  if (parts.length === 5) {
    return {
      ok: false,
      error: "This token is encrypted (a JWE), so it can't be read without its key.",
    };
  }
  if (parts.length !== 3) {
    return {
      ok: false,
      error: `A JWT has three parts with a dot between them, but this has ${parts.length}.`,
    };
  }
  const [head = "", body = "", signature] = parts;
  const header = readPart(head, "header");
  if ("error" in header) return { ok: false, error: header.error };
  const payload = readPart(body, "payload");
  if ("error" in payload) return { ok: false, error: payload.error };

  const now = Date.now();
  const expires = time(payload.node, "exp");
  const starts = time(payload.node, "nbf");
  let expiry = "No expiry date";
  if (expires !== undefined) {
    expiry = `${expires <= now ? "Expired" : "Expires"} ${timeFromNow(expires, now)}`;
  }
  if (starts !== undefined && starts > now) expiry = `Not valid yet. ${expiry}`;
  const note = `${expiry}. ${signature ? "Signature not checked" : "This token has no signature"}`;

  const headerText = printJson(header.node, "format");
  const payloadText = printJson(payload.node, "format");
  if (show === "header") return { ok: true, output: headerText, note };
  if (show === "payload") return { ok: true, output: payloadText, note };

  const times = TIMES.flatMap(([key, label]) => {
    const at = time(payload.node, key);
    const text = at !== undefined && utcTime(at);
    return text ? [`${`${label}:`.padEnd(12)}${text} (${timeFromNow(at, now)})`] : [];
  });
  const sections = [`Header\n${headerText}`, `Payload\n${payloadText}`];
  if (times.length > 0) sections.push(`Times\n${times.join("\n")}`);
  return { ok: true, output: sections.join("\n\n"), note };
}

export default defineTool({ manifest, run: (input, { show }) => decode(input, show) });
