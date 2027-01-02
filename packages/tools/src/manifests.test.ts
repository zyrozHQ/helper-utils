import { ToolRegistry, defaultOptions, isValidToolId, sampleFor } from "@helperutils/core";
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

  const choiceSamples = manifests.flatMap((manifest) =>
    (manifest.options ?? []).flatMap((option) =>
      option.choices
        .filter((choice) => choice.sample !== undefined)
        .map((choice) => ({ manifest, option: option.id, choice })),
    ),
  );

  it("include samples for the directions that need other input", () => {
    const where = choiceSamples.map(({ manifest, choice }) => `${manifest.id}:${choice.value}`);
    expect(where.sort()).toEqual([
      "base64-encode-decode:decode",
      "html-entity-encode-decode:decode",
      "json-to-yaml:yaml-to-json",
      "url-encode-decode:decode",
    ]);
  });

  it.each(choiceSamples)(
    "$manifest.id: the sample of $choice.value gives a result with that choice",
    async ({ manifest, option, choice }) => {
      const tool = await loadTool(manifest.id);
      const options = { ...defaultOptions(manifest), [option]: choice.value };
      expect(sampleFor(manifest, options)).toBe(choice.sample);
      const result = await tool.run(choice.sample ?? "", options);
      expect(result).toMatchObject({ ok: true });
    },
  );

  it("decode their samples back to the encode sample", async () => {
    for (const id of ["base64-encode-decode", "url-encode-decode", "html-entity-encode-decode"]) {
      const tool = await loadTool(id);
      const options = { ...defaultOptions(tool.manifest), mode: "decode" };
      const result = await tool.run(sampleFor(tool.manifest, options) ?? "", options);
      expect(result).toMatchObject({ ok: true, output: tool.manifest.sample });
    }
  });

  it("mark the tools that handle secrets", () => {
    const secret = manifests.filter((manifest) => manifest.secret).map(({ id }) => id);
    expect(secret).toEqual(["jwt-decoder", "password-generator"]);
  });

  it("refuses an id that no tool has", async () => {
    await expect(loadTool("no-such-tool")).rejects.toThrow(/No tool/);
  });
});
