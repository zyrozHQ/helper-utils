import { joinInputs } from "@helperutils/core";
import { describe, expect, it } from "vitest";
import { diffLines } from "./diff.js";
import tool from "./run.js";

const run = (before: string, after: string, show = "all", spaces = "exact") =>
  tool.run(joinInputs([before, after]), { show, spaces });

/** Applies a diff, to prove that it leads from one text to the other. */
function rebuild(before: string[], after: string[], mostEdits?: number) {
  const { changes } = diffLines(before, after, mostEdits);
  return {
    before: changes.filter((c) => c.kind !== "added").map((c) => before[c.index]),
    after: changes
      .filter((c) => c.kind !== "removed")
      .map((c) => (c.kind === "added" ? after : before)[c.index]),
    edits: changes.filter((c) => c.kind !== "same").length,
  };
}

describe("Text diff checker", () => {
  it("shows added and removed lines", () => {
    expect(run("a\nb\nc", "a\nB\nc\nd")).toEqual({
      ok: true,
      output: "  a\n- b\n+ B\n  c\n+ d",
      note: "2 lines added, 1 line removed",
    });
    expect(run("a\nb", "a\nc", "changes")).toMatchObject({ output: "- b\n+ c" });
  });

  it("says when nothing differs", () => {
    expect(run("a\nb", "a\nb")).toMatchObject({ note: "No differences" });
    expect(run("a\r\nb", "a\nb")).toMatchObject({ note: "Only spaces or line endings differ" });
    expect(run("if (a) {", "  if(a)  {")).toMatchObject({
      note: "1 line added, 1 line removed",
    });
    expect(run("if (a) {", "  if(a)  {", "all", "ignore")).toMatchObject({
      output: "The two texts are the same.",
    });
  });

  it("compares with an empty text, and shows nothing when both are empty", () => {
    expect(run("", "a\nb")).toMatchObject({ output: "+ a\n+ b" });
    expect(run("a", "")).toMatchObject({ output: "- a" });
    expect(run("", "")).toEqual({ ok: true, output: "" });
  });

  it("finds the fewest edits, checked against a simple slow method", () => {
    let seed = 7;
    const next = (max: number) => (seed = (seed * 48271) % 2147483647) % max;
    for (let round = 0; round < 500; round++) {
      const make = () => Array.from({ length: next(12) }, () => "abc".charAt(next(3)));
      const [before, after] = [make(), make()];
      const table = Array.from({ length: before.length + 1 }, () =>
        Array<number>(after.length + 1).fill(0),
      );
      for (let i = before.length - 1; i >= 0; i--) {
        for (let j = after.length - 1; j >= 0; j--) {
          table[i]![j] =
            before[i] === after[j]
              ? table[i + 1]![j + 1]! + 1
              : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
        }
      }
      const edits = before.length + after.length - 2 * table[0]![0]!;
      expect(rebuild(before, after)).toEqual({ before, after, edits });
    }
  });

  it("falls back to replacing the middle when the texts are too different", () => {
    const before = ["x", "1", "2", "3", "y"];
    const after = ["x", "4", "5", "6", "y"];
    expect(rebuild(before, after, 2)).toEqual({ before, after, edits: 6 });
    const many = (letter: string) => Array.from({ length: 4000 }, (_, i) => letter + i).join("\n");
    expect(run(many("a"), many("b"))).toMatchObject({
      note: expect.stringContaining("rough comparison"),
    });
  });
});
