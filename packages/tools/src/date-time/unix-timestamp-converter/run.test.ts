import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import tool from "./run.js";

const run = (input: string, unit = "auto", zone = "utc") => tool.run(input, { unit, zone });
const iso = (input: string, unit?: string, zone?: string) =>
  /ISO 8601 +(\S+)/.exec((run(input, unit, zone) as { output: string }).output)?.[1];

describe("Unix timestamp converter", () => {
  beforeEach(() => vi.useFakeTimers({ now: Date.UTC(2026, 0, 3) }));
  afterEach(() => vi.useRealTimers());

  it("shows a timestamp in every form", () => {
    const { output, note } = run("1767225600") as { output: string; note: string };
    const lines = output.split("\n");
    expect(lines.filter((line) => !line.startsWith("Your time"))).toEqual([
      "UTC           2026-01-01 00:00:00",
      "ISO 8601      2026-01-01T00:00:00Z",
      "From now      2 days ago",
      "Seconds       1767225600",
      "Milliseconds  1767225600000",
    ]);
    // "sv" writes dates as 2026-01-01 00:00:00, in the zone of the machine that runs the tests.
    expect(lines[1]).toContain(new Date(1767225600000).toLocaleString("sv"));
    expect(note).toBe("Read as seconds");
  });

  it.each([
    ["1767225600123", "2026-01-01T00:00:00.123Z"],
    ["1767225600123456", "2026-01-01T00:00:00.123Z"],
    ["1767225600123456789", "2026-01-01T00:00:00.123Z"],
    ["1767225600.5", "2026-01-01T00:00:00.500Z"],
    ["-1", "1969-12-31T23:59:59Z"],
    ["0", "1970-01-01T00:00:00Z"],
  ])("detects the unit of %s", (input, expected) => {
    expect(iso(input)).toBe(expected);
  });

  it("uses the chosen unit", () => {
    expect(iso("1000", "milliseconds")).toBe("1970-01-01T00:00:01Z");
  });

  it.each([
    ["2026-01-01", "2026-01-01T00:00:00Z"],
    ["2026-01-01 9:30", "2026-01-01T09:30:00Z"],
    ["2026-01-01T09:30:15.25+05:30", "2026-01-01T04:00:15.250Z"],
    ["2026-01-01 00:00 UTC", "2026-01-01T00:00:00Z"],
    ["Thu, 01 Jan 2026 00:00:00 GMT", "2026-01-01T00:00:00Z"],
    ["1 January 2026", "2026-01-01T00:00:00Z"],
    ["0099-02-03", "0099-02-03T00:00:00Z"],
    ["now", "2026-01-03T00:00:00Z"],
  ])("reads the date %s", (input, expected) => {
    expect(iso(input)).toBe(expected);
  });

  it("reads a date without a zone in the time of this device", () => {
    expect(iso("2026-07-01 12:00", "auto", "local")).toBe(
      new Date(2026, 6, 1, 12).toISOString().replace(".000Z", "Z"),
    );
  });

  it.each([
    ["2026-02-30", /doesn't exist/],
    ["2026-01-01 25:00", /doesn't exist/],
    ["tomorrow", /isn't a timestamp or a date/],
    ["99999999999999999999999999", /too large/],
  ])("explains %s", (input, error) => {
    expect(run(input)).toEqual({ ok: false, error: expect.stringMatching(error) });
  });

  it("shows nothing for empty input", () => {
    expect(run(" ")).toEqual({ ok: true, output: "" });
  });
});
