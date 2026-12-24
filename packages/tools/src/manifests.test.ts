import { ToolRegistry, isValidToolId } from "@helperutils/core";
import { describe, expect, it } from "vitest";
import { manifests } from "./index.js";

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
});
