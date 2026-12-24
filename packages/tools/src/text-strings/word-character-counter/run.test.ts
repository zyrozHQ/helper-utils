import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (input: string) => tool.run(input, {});

describe("Word / character counter", () => {
  it("counts a text", () => {
    expect(run("Don't panic. It's 3 p.m.\n\nOK 👩‍👩‍👧 é!")).toEqual({
      ok: true,
      output: `Words           7
Characters      33
Without spaces  25
Sentences       3
Paragraphs      2
Lines           3
Bytes (UTF-8)   51
Reading time    under 1 min`,
      note: "7 words, 33 characters",
    });
  });

  it("counts words in languages without spaces", () => {
    expect(run("我们喜欢学习")).toMatchObject({ note: expect.stringMatching(/^3 words, 6 char/) });
  });

  it("gives a reading time for long text", () => {
    expect(run("word ".repeat(1000))).toMatchObject({
      output: expect.stringMatching(/Words +1,000\n[^]*Reading time +5 min$/),
    });
  });

  it("counts text without words, and shows nothing for empty input", () => {
    expect(run(" !\n")).toMatchObject({ note: "0 words, 3 characters" });
    expect(run("")).toEqual({ ok: true, output: "" });
  });
});
