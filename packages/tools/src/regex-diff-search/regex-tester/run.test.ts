import { joinInputs } from "@helperutils/core";
import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (pattern: string, text: string, options = {}) =>
  tool.run(joinInputs([pattern, text]), options);

describe("Regex tester", () => {
  it("lists every match with its position and groups", () => {
    expect(run(String.raw`(?<key>\w+)=(\d+)?`, "a=1, bc=")).toEqual({
      ok: true,
      output: `Match 1, at 0: "a=1"
  Group 1 (key): "a"
  Group 2: "1"

Match 2, at 5: "bc="
  Group 1 (key): "bc"
  Group 2: not used`,
      note: "2 matches",
    });
  });

  it("uses the options, and flags after slashes", () => {
    expect(run("A", "a")).toMatchObject({ output: "No match" });
    expect(run("A", "a", { i: "i" })).toMatchObject({ note: "1 match" });
    expect(run("/A/gi", "a")).toMatchObject({ note: "1 match" });
    expect(run("^b$", "a\nb", { m: "m" })).toMatchObject({ note: "1 match" });
    expect(run("a.b", "a\nb", { s: "s" })).toMatchObject({ note: "1 match" });
    expect(run(String.raw`/^\p{L}+$/u`, "தமிழ்".normalize())).toMatchObject({ ok: true });
  });

  it("handles matches of nothing, and very many matches", () => {
    expect(run("x*", "ab")).toMatchObject({ note: "3 matches" });
    expect(run("a", "a".repeat(5000))).toMatchObject({
      note: "5,000 matches, showing the first 1,000",
    });
  });

  it("explains a pattern that isn't valid, or is missing", () => {
    expect(run("(", "a")).toEqual({
      ok: false,
      error: "This pattern isn't valid: Unterminated group.",
    });
    expect(run("/a/zz", "a")).toMatchObject({ ok: false, error: expect.stringContaining("flags") });
    expect(run("", "a")).toEqual({
      ok: false,
      error: "Type a pattern to look for in the text.",
    });
    expect(run("", "")).toEqual({ ok: true, output: "" });
  });
});
