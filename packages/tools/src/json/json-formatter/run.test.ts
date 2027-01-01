import { describe, expect, it } from "vitest";
import { parseJson } from "../../lib/json-parse.js";
import { printJson } from "../../lib/json-print.js";
import tool, { formatJson } from "./run.js";

const run = (input: string, mode = "format") => tool.run(input, { mode });

// AC-5: typical and invalid input
describe("JSON formatter", () => {
  // AC-7
  it("formats with a 2-space indent and keeps empty brackets on one line", () => {
    expect(run('{"a":[1,{"b":null}],"c":{},"d":[ ]}')).toEqual({
      ok: true,
      output: `{
  "a": [
    1,
    {
      "b": null
    }
  ],
  "c": {},
  "d": []
}`,
      note: "Valid JSON, 73 bytes",
    });
  });

  // AC-7
  it("minifies", () => {
    expect(run('{ "a" : [ 1 , "b c" ] }\n', "minify")).toEqual({
      ok: true,
      output: '{"a":[1,"b c"]}',
      note: "Valid JSON, 15 bytes",
    });
  });

  // AC-7
  it("sorts keys at every level and leaves arrays alone", () => {
    expect(run('{"b":[{"d":1,"c":2},3,1],"a":0}', "sort-keys")).toMatchObject({
      output: `{
  "a": 0,
  "b": [
    {
      "c": 2,
      "d": 1
    },
    3,
    1
  ]
}`,
    });
    // Compares what the keys say, not how they are written.
    expect(run('{"b":1,"\\u0061":2}', "sort-keys")).toMatchObject({
      output: '{\n  "\\u0061": 2,\n  "b": 1\n}',
    });
  });

  it.each([
    ['{"a":"é"}', "Valid JSON, 10 bytes"],
    ["1", "Valid JSON, 1 byte"],
    ['"😀"', "Valid JSON, 6 bytes"],
    ['"\ud800"', "Valid JSON, 5 bytes"],
    ['"€"', "Valid JSON, 5 bytes"],
  ])("counts the bytes of %s", (input, note) => {
    expect(run(input, "minify")).toMatchObject({ note });
  });

  // EC-1
  it.each(["12345678901234567890", "1.0", "1e400", "-0"])("keeps %s as written", (number) => {
    for (const mode of ["format", "minify", "sort-keys"]) {
      expect(run(number, mode)).toMatchObject({ output: number });
    }
  });

  // EC-2
  it("keeps duplicate keys in order, and __proto__ as a key", () => {
    expect(run('{"b":1,"a":2,"a":3}', "minify")).toMatchObject({ output: '{"b":1,"a":2,"a":3}' });
    expect(run('{"b":1,"a":2,"a":3}')).toMatchObject({
      output: '{\n  "b": 1,\n  "a": 2,\n  "a": 3\n}',
    });
    expect(run('{"b":1,"a":2,"a":3}', "sort-keys")).toMatchObject({
      output: '{\n  "a": 2,\n  "a": 3,\n  "b": 1\n}',
    });
    expect(run('{"__proto__":{"x":1}}', "minify")).toMatchObject({
      output: '{"__proto__":{"x":1}}',
    });
  });

  // EC-3
  it("shows neither a result nor an error for empty input", () => {
    expect(run("")).toEqual({ ok: true, output: "" });
    expect(run(" \n")).toEqual({ ok: true, output: "" });
  });

  // AC-4
  it("explains invalid JSON with its line and column", () => {
    expect(run('{\n  "a": 1,\n}')).toEqual({
      ok: false,
      error: "Line 2, column 9: Remove the comma before the closing }.",
    });
  });

  // EC-4, T-2: deep nesting must not crash the tool
  it("explains nesting that is too deep, without a position", () => {
    expect(run("[".repeat(100_000))).toEqual({
      ok: false,
      error: "This JSON is nested more than 1,000 levels deep, which is too deep to format.",
    });
  });

  // T-2: input and output have limits
  it("refuses input and output that are too long", () => {
    expect(formatJson("[1,2,3]", "format", { input: 5, output: 100 })).toEqual({
      ok: false,
      error: "This input is longer than 5 characters, which is too much to format here.",
    });
    expect(formatJson("[1,2,3]", "format", { input: 100, output: 10 })).toEqual({
      ok: false,
      error:
        "The formatted result would be longer than 10 characters, which is too much to show here. Try Minify.",
    });
    expect(printJson(parseJson("[1,2]"), "minify", 5)).toBe("[1,2]");
  });
});
