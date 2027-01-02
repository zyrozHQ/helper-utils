import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { LineCounter, parseDocument, visit } from "yaml";
import type { ErrorCode } from "yaml";
import { readJson } from "../../lib/json-parse.js";
import type { JsonNode } from "../../lib/json-parse.js";
import { printJson } from "../../lib/json-print.js";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

/** A problem to show to the user as it is. */
class ConversionError extends Error {}

/** Words that some YAML versions read as true, false or null. */
const RESERVED = /^(?:true|false|null|yes|no|on|off|y|n)$/i;
/** Text that every YAML version reads as text without quotes. */
const PLAIN = /^[\p{L}/](?:[\p{L}\p{M}\p{N} _./()@+=~#%&?!;:-]*[\p{L}\p{M}\p{N}_/()+=~#%&?!;-])?$/u;

function yamlText(text: string): string {
  const plain = PLAIN.test(text) && !RESERVED.test(text) && !/: | #/.test(text);
  if (plain) return text;
  // Some characters that JSON allows as they are have to be escaped in YAML.
  return JSON.stringify(text).replace(
    /[\u007f-\u009f\u2028\u2029\ufeff]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

function yamlScalar(text: string): string {
  return text.startsWith('"') ? yamlText(JSON.parse(text) as string) : text;
}

function toYaml(root: JsonNode): string {
  const lines: string[] = [];

  const isEmpty = (node: JsonNode) =>
    (node.kind === "array" && node.items.length === 0) ||
    (node.kind === "object" && node.members.length === 0);

  /** Writes a value after `start`, which is "- ", "key:" or nothing. */
  function write(node: JsonNode, start: string, indent: string): void {
    const space = start === "" || start.endsWith(" ") ? "" : " ";
    if (node.kind === "scalar") {
      lines.push(start + space + yamlScalar(node.text));
    } else if (isEmpty(node)) {
      lines.push(start + space + (node.kind === "array" ? "[]" : "{}"));
    } else if (node.kind === "array") {
      if (start !== "") lines.push(start.trimEnd());
      for (const item of node.items) write(item, `${indent}- `, `${indent}  `);
    } else {
      const seen = new Set<string>();
      // The first key of an object in a list goes on the line of its dash.
      let first = start.endsWith("- ") ? start : undefined;
      if (start !== "" && first === undefined) lines.push(start);
      for (const { key, value } of node.members) {
        const name = JSON.parse(key) as string;
        if (seen.has(name)) {
          throw new ConversionError(
            `The key ${key} is there twice in the same object, which YAML doesn't allow.`,
          );
        }
        seen.add(name);
        write(value, `${first ?? indent}${yamlText(name)}:`, `${indent}  `);
        first = undefined;
      }
    }
  }

  write(root, "", "");
  return lines.join("\n") + "\n";
}

/** What the YAML package reports, in plain words. */
const MESSAGES: Partial<Record<ErrorCode, string>> = {
  BAD_ALIAS: "This alias has no matching anchor before it.",
  BAD_DQ_ESCAPE: "This isn't a valid escape in double quotes.",
  BAD_INDENT: "The indent here doesn't match the lines around it.",
  BAD_SCALAR_START: "Text can't start with this character. Put it in quotes.",
  BLOCK_AS_IMPLICIT_KEY: "This line doesn't fit here. Check the indent and the colons.",
  DUPLICATE_KEY: "This key is already there. Each key can be used once.",
  MISSING_CHAR: "Something is missing here, such as a colon, a comma or a closing quote.",
  MULTILINE_IMPLICIT_KEY: "A key has to be on one line. Check the indent and the colons.",
  TAB_AS_INDENT: "YAML can't be indented with a tab. Use spaces.",
  UNEXPECTED_TOKEN: "This isn't expected here.",
};

function fromYaml(value: unknown): JsonNode {
  if (value instanceof Map) {
    const members = [...(value as Map<unknown, unknown>)].map(([key, child]) => {
      if (typeof key === "object" && key !== null) {
        throw new ConversionError("JSON can't hold a list or an object as a key.");
      }
      return { key: JSON.stringify(String(key)), value: fromYaml(child) };
    });
    return { kind: "object", members };
  }
  if (Array.isArray(value)) return { kind: "array", items: value.map(fromYaml) };
  if (typeof value === "bigint") return { kind: "scalar", text: String(value) };
  if (typeof value === "number" && !Number.isFinite(value)) {
    throw new ConversionError("JSON can't hold .inf or .nan. Use a number, text or null.");
  }
  return { kind: "scalar", text: JSON.stringify(value ?? null) };
}

function toJson(input: string): string {
  const lineCounter = new LineCounter();
  const document = parseDocument(input, { intAsBigInt: true, merge: true, lineCounter });
  const [error] = document.errors;
  if (error) {
    if (error.code === "MULTIPLE_DOCS") {
      throw new ConversionError("This YAML has several documents. Convert one at a time.");
    }
    const [at] = error.linePos ?? [];
    let message = MESSAGES[error.code] ?? "This isn't valid YAML.";
    if (/flow (?:map|sequence).*end|must end with/i.test(error.message)) {
      message = "A closing ] or } is missing.";
    }
    throw new ConversionError(at ? `Line ${at.line}, column ${at.col}: ${message}` : message);
  }
  let value: unknown;
  try {
    value = document.toJS({ mapAsMap: true, maxAliasCount: 100 });
  } catch (cause) {
    if (cause instanceof ReferenceError && /alias count/i.test(cause.message)) {
      throw new ConversionError(
        "The aliases in this YAML repeat too much data to convert it safely.",
      );
    }
    let position: number | undefined;
    visit(document, {
      Alias(_key, alias) {
        if (alias.resolve(document)) return undefined;
        position = alias.range?.[0];
        return visit.BREAK;
      },
    });
    if (position === undefined) throw cause;
    const { line, col } = lineCounter.linePos(position);
    throw new ConversionError(`Line ${line}, column ${col}: ${MESSAGES.BAD_ALIAS}`);
  }
  return printJson(fromYaml(value), "format");
}

function convert(input: string, mode: string | undefined): ToolResult<string> {
  if (input.trim() === "") return { ok: true, output: "" };
  try {
    if (mode === "yaml-to-json") {
      const output = toJson(input);
      return { ok: true, output, note: "Valid YAML, converted to JSON" };
    }
    const json = readJson(input);
    if (!json.ok) return json;
    const output = toYaml(json.node);
    const lines = output.split("\n").length - 1;
    return {
      ok: true,
      output,
      note: `Valid JSON, converted to ${plural(lines, "line")} of YAML`,
    };
  } catch (error) {
    if (error instanceof ConversionError) return { ok: false, error: error.message };
    throw error;
  }
}

export default defineTool({ manifest, run: (input, { mode }) => convert(input, mode) });
