import { describe, expect, it } from "vitest";
import { matchesSearch, searchTools } from "./search.js";
import type { ToolManifest } from "./tool.js";

const tool = (name: string, ...aliases: string[]): ToolManifest => ({
  id: name.toLowerCase().replace(/\W+/g, "-"),
  name,
  description: "",
  category: "test",
  aliases,
  runtime: "local",
});
const tools = [
  tool("cURL to JSON", "converter"),
  tool("JSON formatter", "pretty print"),
  tool("Pretty dates"),
  tool("Epoch", "json"),
];
const names = (query: string) => searchTools(tools, query).map(({ name }) => name);

describe("tool search", () => {
  it("puts exact names and aliases first, then names that start with the text", () => {
    expect(names("json")).toEqual(["Epoch", "JSON formatter", "cURL to JSON"]);
    expect(names("Pretty")).toEqual(["Pretty dates", "JSON formatter"]);
  });

  it("finds words in any order, across the name and aliases", () => {
    expect(names("print json")).toEqual(["JSON formatter"]);
    expect(matchesSearch("a c", ["abc"])).toBe(true);
  });

  it("gives every tool for no text, and none for no match", () => {
    expect(names(" ")).toEqual(tools.map(({ name }) => name));
    expect(names("zzz")).toEqual([]);
  });
});
