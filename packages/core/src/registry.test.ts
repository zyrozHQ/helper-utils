import { describe, expect, it } from "vitest";
import { ToolRegistry } from "./registry.js";
import { defineTool, isValidToolId } from "./tool.js";
import type { ToolManifest } from "./tool.js";

const manifest = (id: string, category = "text"): ToolManifest => ({
  id,
  name: id,
  description: `${id} tool`,
  category,
  runtime: "local",
});

describe("isValidToolId", () => {
  it("accepts kebab-case ids", () => {
    expect(isValidToolId("json-formatter")).toBe(true);
    expect(isValidToolId("sha256")).toBe(true);
  });

  it("rejects other formats", () => {
    expect(isValidToolId("JSON Formatter")).toBe(false);
    expect(isValidToolId("json_formatter")).toBe(false);
    expect(isValidToolId("-json")).toBe(false);
  });
});

describe("defineTool", () => {
  it("returns a tool whose run function works", async () => {
    const echo = defineTool({
      manifest: manifest("echo"),
      run: (input) => ({ ok: true, output: input }),
    });
    expect(await echo.run("hello", {})).toEqual({ ok: true, output: "hello" });
  });

  it("throws on an invalid id", () => {
    expect(() =>
      defineTool({ manifest: manifest("Bad Id"), run: () => ({ ok: false, error: "x" }) }),
    ).toThrow(/Invalid tool id/);
  });
});

describe("ToolRegistry", () => {
  it("looks tools up by id and category", () => {
    const registry = new ToolRegistry([
      manifest("a", "json"),
      manifest("b", "text"),
      manifest("c", "json"),
    ]);
    expect(registry.size).toBe(3);
    expect(registry.get("b")?.category).toBe("text");
    expect(registry.byCategory("json").map((m) => m.id)).toEqual(["a", "c"]);
  });

  it("rejects duplicate ids", () => {
    expect(() => new ToolRegistry([manifest("a"), manifest("a")])).toThrow(/Duplicate tool id/);
  });
});
