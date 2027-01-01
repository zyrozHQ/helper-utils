import type { JsonNode } from "./json-parse.js";

export type JsonMode = "format" | "minify" | "sort-keys";

/** The output would be longer than allowed. */
export class OutputTooLongError extends Error {}

/** Writes the JSON back. Format and Sort keys use a 2-space indent. */
export function printJson(node: JsonNode, mode: JsonMode, maxLength = Infinity): string {
  const pretty = mode !== "minify";
  const colon = pretty ? ": " : ":";
  let output = "";

  function write(text: string): void {
    output += text;
    if (output.length > maxLength) throw new OutputTooLongError();
  }

  function newLine(depth: number): void {
    if (pretty) write("\n" + "  ".repeat(depth));
  }

  function writeAll<T>(
    brackets: string,
    items: readonly T[],
    depth: number,
    each: (item: T) => void,
  ) {
    write(brackets.charAt(0));
    items.forEach((item, index) => {
      if (index > 0) write(",");
      newLine(depth + 1);
      each(item);
    });
    if (items.length > 0) newLine(depth);
    write(brackets.charAt(1));
  }

  function print(value: JsonNode, depth: number): void {
    if (value.kind === "scalar") {
      write(value.text);
    } else if (value.kind === "array") {
      writeAll("[]", value.items, depth, (item) => print(item, depth + 1));
    } else {
      const members = mode === "sort-keys" ? sortByKey(value.members) : value.members;
      writeAll("{}", members, depth, (member) => {
        write(member.key + colon);
        print(member.value, depth + 1);
      });
    }
  }

  print(node, 0);
  return output;
}

/** Sorts by what the key says, not how it is escaped. Duplicate keys keep their order. */
function sortByKey<T extends { key: string }>(members: readonly T[]): T[] {
  return members
    .map((member) => ({ member, name: JSON.parse(member.key) as string }))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .map(({ member }) => member);
}
