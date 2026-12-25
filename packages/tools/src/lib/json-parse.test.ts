import { describe, expect, it } from "vitest";
import { JsonError, parseJson, positionToLineColumn } from "./json-parse.js";

/** "line:column message" of the mistake, or "valid". */
function mistake(text: string): string {
  try {
    parseJson(text);
    return "valid";
  } catch (error) {
    if (!(error instanceof JsonError)) throw error;
    const { line, column } = positionToLineColumn(text, error.position);
    return `${line}:${column} ${error.message}`;
  }
}

// AC-4, EC-5
describe("parseJson: common mistakes", () => {
  const NUMBER = "This number isn't written the way JSON needs.";
  const STRING = "This text is never closed. Add a double quote at the end.";
  const COMMENT = "JSON can't contain comments. Remove it.";
  it.each([
    ['{"a": 1,}', "1:8 Remove the comma before the closing }."],
    ["[1,\n 2,\n]", "2:3 Remove the comma before the closing ]."],
    ["{'a': 1}", "1:2 Use double quotes instead of single quotes."],
    ["['a']", "1:2 Use double quotes instead of single quotes."],
    ["{a: 1}", "1:2 Put the key in double quotes."],
    ["{1: 1}", "1:2 Put the key in double quotes."],
    ["// hi\n1", `1:1 ${COMMENT}`],
    ["[1, /* hi */ 2]", `1:5 ${COMMENT}`],
    ['{"a": 1', "1:1 This { is never closed. Add } at the end."],
    ['{"a": [1, 2', "1:7 This [ is never closed. Add ] at the end."],
    ["{", "1:1 This { is never closed. Add } at the end."],
    ['{"a', `1:2 ${STRING}`],
    ['["a\\', `1:2 ${STRING}`],
    ["1 2", "1:3 There is extra text after the end of the JSON. Remove it."],
    ["{}}", "1:3 There is extra text after the end of the JSON. Remove it."],
    ["[1 2]", "1:4 Add a comma between the items."],
    ['{"a": 1\n "b": 2}', "2:2 Add a comma between the items."],
    ['{"a" 1}', "1:6 Add a colon after the key."],
    ['{"a"}', "1:5 Add a colon after the key."],
    ['{"a": }', "1:7 A value is missing here."],
    ["[1,,2]", "1:4 A value is missing here."],
    ["[,1]", "1:2 A value is missing here."],
    ["[True]", "1:2 True isn't valid in JSON. Use true."],
    ["None", "1:1 None isn't valid in JSON. Use null."],
    ["undefined", "1:1 undefined isn't valid in JSON. Use null."],
    ["NaN", "1:1 NaN isn't valid in JSON. Use null."],
    ["-Infinity", "1:1 -Infinity isn't valid in JSON. Use null."],
    ["01", `1:1 ${NUMBER}`],
    ["[1.]", `1:2 ${NUMBER}`],
    [".5", `1:1 ${NUMBER}`],
    ["+1", `1:1 ${NUMBER}`],
    ["1e", `1:1 ${NUMBER}`],
    ["-", `1:1 ${NUMBER}`],
    ['"\\x41"', "1:2 \\x isn't a valid escape in JSON."],
    ['"\\u12G4"', "1:2 \\u12G4 isn't a valid escape in JSON."],
    ['"a\tb"', "1:3 Text can't contain a tab here. Write it as \\t."],
    ['"a\nb"', "1:3 Text can't contain a line break here. Write it as \\n."],
    ['"a\u0001b"', "1:3 Text can't contain a control character here. Write it as \\u0001."],
    ['{\n"a": [1}', "2:8 This should be ] to close the [ on line 2."],
    ['{"a": 1]', "1:8 This should be } to close the { on line 1."],
    ["[\u00a01]", "1:2 This is a non-breaking space, not a normal space. Replace it."],
    ["[1\u00a0]", "1:3 This is a non-breaking space, not a normal space. Replace it."],
    ["hello", "1:1 This isn't valid JSON."],
    ["[1, @]", "1:5 This isn't valid JSON."],
  ])("%j", (text, expected) => {
    expect(mistake(text)).toBe(expected);
  });

  it("counts CRLF, CR and LF as one line break, and an emoji as one character", () => {
    expect(mistake("[\r\n\r\n x]")).toMatch(/^3:2 /);
    expect(mistake("[\r\r x]")).toMatch(/^3:2 /);
    expect(mistake("[\n\n x]")).toMatch(/^3:2 /);
    expect(mistake('["😀" x]')).toMatch(/^1:6 /);
  });

  it("skips a byte order mark at the start", () => {
    expect(mistake("\ufeff{}")).toBe("valid");
    expect(mistake("\ufeffx")).toMatch(/^1:1 /);
  });
});

// EC-4, T-2
describe("parseJson: nesting", () => {
  it("accepts 1,000 levels and refuses more in plain words", () => {
    expect(mistake("[".repeat(1000) + "]".repeat(1000))).toBe("valid");
    const message = "This JSON is nested more than 1,000 levels deep, which is too deep to format.";
    expect(mistake("[".repeat(1001))).toContain(message);
    expect(mistake("[".repeat(100_000))).toContain(message);
    expect(mistake('{"a":'.repeat(100_000))).toContain(message);
  });
});

describe("parseJson: compared with JSON.parse", () => {
  it("accepts and refuses the same texts", () => {
    // A small seeded generator, so a failure can be repeated.
    let seed = 20261224;
    const next = (max: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return Math.floor((seed / 2147483648) * max);
    };
    const bases = [
      '{"a":[1,-2.5e+3,true,false,null],"b":{"c":"x\\n\\u00e9"},"":""}',
      '[0,-0,0.1,1E5,"\\"","\\\\/",[],{},[[]]]',
      ' { "k" : [ 1 , 2 ] } \r\n',
    ];
    const alphabet = "{}[]:,\"\\ \t\n0123456789.-+eEtrufalsn/'xu\u00a0\u0001é";
    for (let i = 0; i < 2000; i++) {
      let text = bases[next(bases.length)] ?? "";
      for (let edits = next(3); edits >= 0; edits--) {
        const at = next(text.length + 1);
        const letter = alphabet[next(alphabet.length)] ?? "";
        text = text.slice(0, at) + (next(3) === 0 ? "" : letter) + text.slice(at + next(2));
      }
      let valid = true;
      try {
        JSON.parse(text);
      } catch {
        valid = false;
      }
      expect(mistake(text) === "valid", JSON.stringify(text)).toBe(valid);
    }
  });
});
