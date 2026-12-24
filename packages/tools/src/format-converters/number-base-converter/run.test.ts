import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (input: string, from = "auto", to = "all") => tool.run(input, { from, to });

describe("Number base converter", () => {
  it("shows a number in every base", () => {
    expect(run("0xFF")).toEqual({
      ok: true,
      output: "Decimal      255\nHexadecimal  FF\nBinary       11111111\nOctal        377",
      note: "Read as hexadecimal, 8 bits",
    });
  });

  it.each([
    ["255", "auto", "16", "FF"],
    ["ff", "auto", "10", "255"],
    ["0b1010", "auto", "10", "10"],
    ["0o17", "auto", "10", "15"],
    ["101", "2", "10", "5"],
    ["0b1", "16", "10", "177"],
    ["-255", "10", "16", "-FF"],
    ["+7", "auto", "2", "111"],
    ["1111_0000 1111", "2", "16", "F0F"],
    ["1,000,000", "auto", "10", "1000000"],
    ["0", "auto", "2", "0"],
    ["340282366920938463463374607431768211455", "auto", "16", "F".repeat(32)],
  ])("converts %s from %s to %s", (input, from, to, output) => {
    expect(run(input, from, to)).toMatchObject({ ok: true, output });
  });

  it.each([
    ["12", "2", "This isn't a binary number. Its digits can only be 0 and 1."],
    ["hello", "auto", "This isn't a decimal number. Its digits can only be 0 to 9."],
    ["0x", "auto", "This isn't a hexadecimal number. Its digits can only be 0 to 9 and A to F."],
    ["1.5", "auto", "Only whole numbers can be converted. Remove the decimal part."],
    ["1,5", "auto", "Only whole numbers can be converted. Remove the decimal part."],
    [
      "1".repeat(20_001),
      "10",
      "This number has more than 20,000 digits, which is too many to convert here.",
    ],
  ])("explains %.10s from %s", (input, from, error) => {
    expect(run(input, from)).toEqual({ ok: false, error });
  });

  it("shows nothing for empty input", () => {
    expect(run(" ")).toEqual({ ok: true, output: "" });
  });
});
