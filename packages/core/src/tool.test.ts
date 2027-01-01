import { describe, expect, it } from "vitest";
import {
  defaultOptions,
  defineTool,
  isSample,
  joinInputs,
  sampleFor,
  splitInputs,
} from "./tool.js";
import type { ToolManifest, ToolOption } from "./tool.js";

const size: ToolOption = {
  id: "size",
  label: "Size",
  choices: [
    { value: "small", label: "Small" },
    { value: "big", label: "Big" },
  ],
  default: "big",
};

const manifest: ToolManifest = {
  id: "shout",
  name: "Shout",
  description: "Makes text loud.",
  category: "text",
  runtime: "local",
  options: [size],
  sample: "hello",
};

// AC-1
describe("a tool with options and a sample", () => {
  const shout = defineTool({
    manifest,
    run: (input, options) =>
      input === ""
        ? { ok: false, error: "Type some text first." }
        : {
            ok: true,
            output: options.size === "big" ? input.toUpperCase() : input,
            note: `${input.length} letters`,
          },
  });

  it("returns a result with a status note", async () => {
    expect(await shout.run(manifest.sample ?? "", defaultOptions(manifest))).toEqual({
      ok: true,
      output: "HELLO",
      note: "5 letters",
    });
    expect(await shout.run("hello", { size: "small" })).toMatchObject({ output: "hello" });
  });

  it("returns a plain-word error", async () => {
    expect(await shout.run("", {})).toEqual({ ok: false, error: "Type some text first." });
  });
});

describe("defaultOptions", () => {
  it("gives the default of each option", () => {
    expect(defaultOptions(manifest)).toEqual({ size: "big" });
    expect(defaultOptions({ ...manifest, options: undefined })).toEqual({});
  });
});

describe("defineTool", () => {
  const define = (options: ToolOption[]) => () =>
    defineTool({ manifest: { ...manifest, options }, run: () => ({ ok: true, output: "" }) });

  it("rejects options that can't work", () => {
    expect(define([{ ...size, choices: [] }])).toThrow(/No choices/);
    expect(define([{ ...size, default: "huge" }])).toThrow(/not one of its choices/);
    expect(define([size, size])).toThrow(/Duplicate option/);
  });
});

describe("several input boxes", () => {
  it("travel as one string and come back", () => {
    for (const texts of [
      ["a", ""],
      ["", '["x"]\n'],
      ["é😀", "\\"],
    ]) {
      expect(splitInputs(joinInputs(texts), 2)).toEqual(texts);
    }
    expect(joinInputs(["", ""])).toBe("");
    expect(splitInputs("", 2)).toEqual(["", ""]);
  });

  it("put any other text in the first box", () => {
    for (const text of ["plain", "[1,2]", '["one"]', "{}"]) {
      expect(splitInputs(text, 2)).toEqual([text, ""]);
    }
  });
});

describe("sampleFor and isSample", () => {
  const direction: ToolOption = {
    id: "mode",
    label: "Direction",
    choices: [
      { value: "to-yaml", label: "JSON to YAML" },
      { value: "to-json", label: "YAML to JSON", sample: "a: 1\n" },
    ],
    default: "to-yaml",
  };
  const converter: ToolManifest = {
    id: "converter",
    name: "Converter",
    description: "Converts",
    category: "format-converters",
    runtime: "local",
    options: [size, direction],
    sample: '{"a":1}',
  };

  it("gives the tool's sample when the chosen choices have none", () => {
    expect(sampleFor(converter, defaultOptions(converter))).toBe('{"a":1}');
    expect(sampleFor(converter, {})).toBe('{"a":1}');
  });

  it("gives the sample of the chosen choice", () => {
    expect(sampleFor(converter, { size: "small", mode: "to-json" })).toBe("a: 1\n");
  });

  it("gives nothing for a tool without samples", () => {
    const bare: ToolManifest = { ...converter, sample: undefined, options: [size] };
    expect(sampleFor(bare, defaultOptions(bare))).toBeUndefined();
  });

  it("knows every sample of the tool, and nothing else", () => {
    expect(isSample(converter, '{"a":1}')).toBe(true);
    expect(isSample(converter, "a: 1\n")).toBe(true);
    expect(isSample(converter, "a: 2\n")).toBe(false);
    expect(isSample(converter, "")).toBe(false);
  });
});
