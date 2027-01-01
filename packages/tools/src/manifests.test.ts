import { ToolRegistry, defaultOptions, isValidToolId } from "@helperutils/core";
import { describe, expect, it } from "vitest";
import { loadTool, manifests } from "./index.js";

describe("tool manifests", () => {
  it("build a registry without duplicate ids", () => {
    expect(() => new ToolRegistry(manifests)).not.toThrow();
  });

  it("use kebab-case ids and non-empty names and descriptions", () => {
    for (const manifest of manifests) {
      expect(isValidToolId(manifest.id), manifest.id).toBe(true);
      expect(manifest.name.trim(), manifest.id).not.toBe("");
      expect(manifest.description.trim(), manifest.id).not.toBe("");
    }
  });

  it.each(manifests)("$id loads, and its sample gives a result", async (manifest) => {
    const tool = await loadTool(manifest.id);
    expect(tool.manifest).toBe(manifest);
    const result = await tool.run(manifest.sample ?? "", defaultOptions(manifest));
    expect(result).toMatchObject({ ok: true });
  });

  it("mark the tools that handle secrets", () => {
    const secret = manifests.filter((manifest) => manifest.secret).map(({ id }) => id);
    expect(secret).toEqual(["jwt-decoder", "password-generator"]);
  });

  it("refuses an id that no tool has", async () => {
    await expect(loadTool("no-such-tool")).rejects.toThrow(/No tool/);
  });
});
