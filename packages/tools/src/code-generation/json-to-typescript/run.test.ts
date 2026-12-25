import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (input: string, style = "interface") => tool.run(input, { style });

describe("JSON → TypeScript", () => {
  it("makes an interface per object, with optional keys and unions", () => {
    expect(run(tool.manifest.sample ?? "")).toEqual({
      ok: true,
      output: `export interface Root {
  id: number;
  title: string;
  tags: string[];
  owner: Owner;
  steps: Step[];
}

export interface Owner {
  name: string;
  active: boolean;
}

export interface Step {
  name: string;
  retries?: number;
}
`,
      note: "3 types",
    });
  });

  it("writes type aliases when asked", () => {
    expect(run('{"a":{"b":1}}', "type")).toMatchObject({
      output: "export type Root = {\n  a: A;\n};\n\nexport type A = {\n  b: number;\n};\n",
    });
  });

  it("handles mixed lists, null, empty values and nested lists", () => {
    expect(run('{"a":[1,"x",null,{"b":1}],"c":[],"d":{},"e":[[1],["y"]],"f":null}')).toMatchObject({
      output: `export interface Root {
  a: (number | string | null | A)[];
  c: unknown[];
  d: Record<string, unknown>;
  e: (number | string)[][];
  f: null;
}

export interface A {
  b: number;
}
`,
    });
  });

  it("merges objects under the same key of a list, also next to null", () => {
    expect(run('[{"a":{"x":1}},{"a":{"y":2}},{"a":null}]')).toMatchObject({
      output: `export type Root = RootItem[];

export interface RootItem {
  a: A | null;
}

export interface A {
  x?: number;
  y?: number;
}
`,
    });
  });

  it("quotes keys that need it, and gives types safe and different names", () => {
    expect(
      run(
        '{"first-name":{"a":1},"first name":{"b":1},"1st":{"c":1},"string":{"d":1},"தமிழ்":{"e":1}}',
      ),
    ).toMatchObject({
      output: expect.stringContaining(`  "first-name": FirstName;
  "first name": FirstName2;
  "1st": Type1st;
  string: String2;
  "தமிழ்": Type;`),
    });
  });

  it("uses one type for objects of the same shape", () => {
    expect(run('{"home":{"city":"a"},"work":{"city":"b"}}')).toMatchObject({
      output: expect.stringContaining("  home: Home;\n  work: Home;"),
      note: "2 types",
    });
  });

  it("handles a value that isn't an object", () => {
    expect(run("[1,2]")).toMatchObject({ output: "export type Root = number[];\n" });
  });

  it("explains a mistake, and shows nothing for empty input", () => {
    expect(run("{a:1}")).toEqual({
      ok: false,
      error: "Line 1, column 2: Put the key in double quotes.",
    });
    expect(run("")).toEqual({ ok: true, output: "" });
  });
});
