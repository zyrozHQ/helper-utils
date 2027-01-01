import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import tool from "./run.js";

const toYaml = (input: string) => tool.run(input, { mode: "json-to-yaml" });
const toJson = (input: string) => tool.run(input, { mode: "yaml-to-json" });

describe("JSON to YAML", () => {
  it("converts nested values", () => {
    const json =
      '{"a":[1,{"b":null,"c":[]},[true,[2]],{}],"d":{"e":"text"},"f":{},"long key":"https://a.b/c?d#e"}';
    expect(toYaml(json)).toEqual({
      ok: true,
      output: `a:
  - 1
  - b: null
    c: []
  -
    - true
    -
      - 2
  - {}
d:
  e: text
f: {}
long key: https://a.b/c?d#e
`,
      note: "Valid JSON, converted to 13 lines of YAML",
    });
  });

  it("keeps numbers as written", () => {
    expect(toYaml("[12345678901234567890,1.0]")).toMatchObject({
      output: "- 12345678901234567890\n- 1.0\n",
    });
  });

  it("gives YAML that reads back as the same data", () => {
    const strings = [
      "",
      " a",
      "a ",
      "no",
      "Yes",
      "null",
      "~",
      "1",
      "1.0",
      "0x1F",
      "2026-01-01",
      "a: b",
      "a:",
      "a #b",
    ];
    strings.push(
      "- a",
      "? a",
      "*a",
      "&a",
      "!a",
      "%a",
      "@a",
      "`a",
      "{a}",
      "[a]",
      "a\nb",
      "a\tb",
      '"a"',
      "'a'",
      "தமிழ்",
    );
    strings.push(
      "😀",
      "=",
      "<<",
      ".inf",
      "a,b",
      "\u0085",
      "\u2028",
      "---",
      "y",
      "|",
      ">",
      "\\",
      "é\\n",
      "\ufeff",
      "true",
    );
    const data = { strings, map: Object.fromEntries(strings.map((s, i) => [s, { [s]: i }])) };
    const { output } = toYaml(JSON.stringify(data)) as { output: string };
    expect(parse(output)).toEqual(data);
    expect(parse(output, { version: "1.1" })).toEqual(data);
    expect(toJson(output)).toMatchObject({ output: JSON.stringify(data, null, 2) });
  });

  it("explains a mistake, and duplicate keys", () => {
    expect(toYaml('{"a":1,}')).toEqual({
      ok: false,
      error: "Line 1, column 7: Remove the comma before the closing }.",
    });
    expect(toYaml('{"a":1,"a":2}')).toEqual({
      ok: false,
      error: 'The key "a" is there twice in the same object, which YAML doesn\'t allow.',
    });
  });

  it("shows nothing for empty input", () => {
    expect(toYaml(" ")).toEqual({ ok: true, output: "" });
  });
});

describe("YAML to JSON", () => {
  it("converts, with anchors and merge keys filled in", () => {
    const yaml = `# comment
base: &base
  image: node
  tags: [a, "b"]
web:
  <<: *base
  port: 8080
10: ten
2: two
big: 12345678901234567890
text: |
  one
  two
`;
    expect(toJson(yaml)).toMatchObject({
      ok: true,
      output: `{
  "base": {
    "image": "node",
    "tags": [
      "a",
      "b"
    ]
  },
  "web": {
    "image": "node",
    "tags": [
      "a",
      "b"
    ],
    "port": 8080
  },
  "10": "ten",
  "2": "two",
  "big": 12345678901234567890,
  "text": "one\\ntwo\\n"
}`,
    });
  });

  it.each([
    ["a: 1\n b: 2", /^Line \d, column \d: .*indent/i],
    ["a: 1\na: 2", /^Line 2, column 1: This key is already there/],
    ["a: [1, 2", /^Line 1, column \d+: A closing/],
    ["\ta: 1", /^Line 1, column 1: .*tab/],
    ["a: *nope", /^Line 1, column 4: .*anchor/],
    ["a: 1\n---\nb: 2", /has several documents/],
    ["a: .inf", /^JSON can't hold/],
    ["? [1, 2]\n: x", /^JSON can't hold/],
  ])("explains %j", (yaml, message) => {
    const result = toJson(yaml);
    expect(result).toMatchObject({ ok: false, error: expect.stringMatching(message) });
  });

  it("refuses aliases that would grow without end", () => {
    let yaml = "a0: &a0 [x, x, x, x, x, x, x, x, x, x]\n";
    for (let i = 1; i < 9; i++)
      yaml += `a${i}: &a${i} [${Array(10)
        .fill(`*a${i - 1}`)
        .join(", ")}]\n`;
    expect(toJson(yaml)).toEqual({
      ok: false,
      error: "The aliases in this YAML repeat too much data to convert it safely.",
    });
  });
});
