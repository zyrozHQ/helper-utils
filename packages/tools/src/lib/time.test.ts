import { describe, expect, it } from "vitest";
import { timeFromNow, utcTime } from "./time.js";

describe("times", () => {
  it.each([
    [0, "now"],
    [999, "now"],
    [1000, "in 1 second"],
    [-119_000, "1 minute ago"],
    [7_200_000, "in 2 hours"],
    [-86_400_000 * 3, "3 days ago"],
    [86_400_000 * 400, "in 1 year"],
  ])("says how far off %d ms is", (offset, text) => {
    expect(timeFromNow(5_000_000 + offset, 5_000_000)).toBe(text);
  });

  it("writes a time in UTC", () => {
    expect(utcTime(1767225600000)).toBe("2026-01-01 00:00:00 UTC");
    expect(utcTime(1767225600120)).toBe("2026-01-01 00:00:00.120 UTC");
    expect(utcTime(9e15)).toBeUndefined();
  });
});
