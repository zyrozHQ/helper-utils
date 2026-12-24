import { defineTool } from "@helperutils/core";
import { readJson } from "../../lib/json-parse.js";
import type { JsonNode } from "../../lib/json-parse.js";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

type ObjectNode = Extract<JsonNode, { kind: "object" }>;

/** Names that TypeScript or JavaScript already uses. */
const TAKEN =
  "Array Boolean Date Error Function Map Number Object Promise Record Set String Symbol".split(" ");

function typesOf(root: JsonNode, style: string | undefined): { code: string; count: number } {
  const declarations: string[] = [];
  const names = new Set<string>(TAKEN);
  /** Type name by the shape it describes, so equal shapes share a type. */
  const shapes = new Map<string, string>();

  function nameFor(key: string): string {
    const words = key.normalize("NFC").match(/[A-Za-z0-9]+/g) ?? [];
    let base = words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("");
    if (!/^[A-Z]/.test(base)) base = `Type${base}`;
    let name = base;
    for (let n = 2; names.has(name); n++) name = base + n;
    names.add(name);
    return name;
  }

  /** The types of a place in the JSON, from every value seen there. */
  function typesAt(values: readonly JsonNode[], key: string): string[] {
    const types = new Set<string>();
    const objects = values.filter((value) => value.kind === "object");
    const items = values.flatMap((value) => (value.kind === "array" ? value.items : []));
    for (const value of values) {
      if (value.kind === "object") types.add(objectType(objects, key));
      else if (value.kind === "array") types.add(arrayType(items, key));
      else types.add(scalarType(value.text));
    }
    return [...types];
  }

  const typeOf = (values: readonly JsonNode[], key: string) => typesAt(values, key).join(" | ");

  function arrayType(items: readonly JsonNode[], key: string): string {
    if (items.length === 0) return "unknown[]";
    const single = key === "Root" ? "RootItem" : key.replace(/(?<=[a-z]{2})s$/, "");
    const types = typesAt(items, single);
    return types.length > 1 ? `(${types.join(" | ")})[]` : `${types.join("")}[]`;
  }

  /** One type for all these objects: a key that some of them lack is optional. */
  function objectType(objects: readonly ObjectNode[], key: string): string {
    const keys = new Map<string, JsonNode[]>();
    const present = new Map<string, number>();
    for (const { members } of objects) {
      const last = new Map(members.map((member) => [member.key, member.value]));
      for (const [text, value] of last) {
        const name = JSON.parse(text) as string;
        keys.set(name, [...(keys.get(name) ?? []), value]);
        present.set(name, (present.get(name) ?? 0) + 1);
      }
    }
    if (keys.size === 0) return "Record<string, unknown>";

    const shape = JSON.stringify(objects.map(shapeOf).sort());
    const same = shapes.get(shape);
    if (same) return same;
    const name = nameFor(key);
    shapes.set(shape, name);

    const index = declarations.push("") - 1; // Outer types come before the types they use.
    const lines = [...keys].map(([property, values]) => {
      const label = /^[A-Za-z_$][\w$]*$/.test(property) ? property : JSON.stringify(property);
      const optional = (present.get(property) ?? 0) < objects.length ? "?" : "";
      return `  ${label}${optional}: ${typeOf(values, property)};`;
    });
    const body = `{\n${lines.join("\n")}\n}`;
    declarations[index] =
      style === "type" ? `export type ${name} = ${body};` : `export interface ${name} ${body}`;
    return name;
  }

  if (root.kind === "object" && root.members.length > 0) {
    objectType([root], "Root");
  } else {
    names.add("Root");
    const index = declarations.push("") - 1;
    declarations[index] = `export type Root = ${typeOf([root], "Root")};`;
  }
  return { code: declarations.join("\n\n") + "\n", count: declarations.length };
}

function scalarType(text: string): string {
  if (text.startsWith('"')) return "string";
  if (text === "null") return "null";
  return text === "true" || text === "false" ? "boolean" : "number";
}

/** A text that is the same for objects with the same keys and kinds of values. */
function shapeOf(node: JsonNode): string {
  if (node.kind === "scalar") return scalarType(node.text);
  if (node.kind === "array") return `[${[...new Set(node.items.map(shapeOf))].sort().join()}]`;
  return `{${node.members
    .map(({ key, value }) => `${key}:${shapeOf(value)}`)
    .sort()
    .join()}}`;
}

export default defineTool({
  manifest,
  run: (input, { style }) => {
    if (input.trim() === "") return { ok: true, output: "" };
    const json = readJson(input);
    if (!json.ok) return json;
    const { code, count } = typesOf(json.node, style);
    return { ok: true, output: code, note: plural(count, "type") };
  },
});
