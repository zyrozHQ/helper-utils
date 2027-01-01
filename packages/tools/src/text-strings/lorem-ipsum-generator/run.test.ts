import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (unit: string, count: string, start = "classic") =>
  tool.run("", { unit, count, start }) as { output: string; note: string };

describe("Lorem ipsum generator", () => {
  it("makes the asked number of paragraphs, sentences or words", () => {
    for (let round = 0; round < 30; round++) {
      const paragraphs = run("paragraphs", "3").output.split("\n\n");
      expect(paragraphs).toHaveLength(3);
      expect(paragraphs[0]).toMatch(/^Lorem ipsum dolor sit amet, consectetur adipiscing elit/);
      expect(run("sentences", "20").output.match(/[A-Z][a-z, ]+\./g)).toHaveLength(20);
      expect(run("words", "50").output.split(" ")).toHaveLength(50);
    }
  });

  it("counts what it made, and can stop within the classic start", () => {
    expect(run("words", "2")).toMatchObject({
      output: "lorem ipsum",
      note: "2 words, 11 characters",
    });
  });

  it("doesn't repeat a word straight away", () => {
    for (let round = 0; round < 30; round++) {
      expect(run("words", "100", "random").output).not.toMatch(/\b(\w+) \1\b/);
    }
  });

  it("refuses options it can't use", () => {
    expect(run("words", "0")).toEqual({ ok: false, error: "Choose a number from 1 to 100." });
    expect(run("pages", "1")).toEqual({
      ok: false,
      error: "Choose paragraphs, sentences or words.",
    });
  });
});
