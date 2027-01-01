import { describe, expect, it } from "vitest";
import { codes } from "./codes.js";
import tool from "./run.js";

const run = (input: string) => tool.run(input, {});

describe("HTTP status code reference", () => {
  it("finds a code by its number", () => {
    expect(run("404")).toEqual({
      ok: true,
      output: "404 Not Found\nThe server has nothing at this address.",
      note: "1 status code",
    });
  });

  it("finds codes by group and by word", () => {
    expect(run("1xx")).toMatchObject({ note: "4 status codes" });
    expect(run("50")).toMatchObject({ note: "9 status codes" });
    expect(run("Gateway timeout")).toMatchObject({
      output: expect.stringMatching(/^504 Gateway Timeout\n.*$/),
    });
  });

  it("lists every code once and in order when nothing is typed", () => {
    expect(run(" ")).toMatchObject({ note: `${codes.length} status codes` });
    const numbers = codes.map(([code]) => code);
    expect(numbers).toEqual([...new Set(numbers)].sort((a, b) => a - b));
  });

  it("explains when nothing matches", () => {
    expect(run("999")).toEqual({
      ok: false,
      error: "999 isn't a status code in common use.",
    });
    expect(run("banana")).toMatchObject({ ok: false, error: expect.stringMatching(/^No status/) });
  });
});
