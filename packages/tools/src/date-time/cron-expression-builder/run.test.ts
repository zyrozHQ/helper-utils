import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextRuns, parseCron } from "./cron.js";
import { describeCron } from "./describe.js";
import tool from "./run.js";

const run = (input: string, zone = "utc") => tool.run(input, { zone });
const NOW = Date.UTC(2026, 0, 1, 9, 7); // A Thursday.
const next = (text: string, count = 3) =>
  nextRuns(parseCron(text), count, NOW, true).map((t) => new Date(t).toISOString().slice(0, 16));

describe("Cron expression builder", () => {
  beforeEach(() => vi.useFakeTimers({ now: NOW }));
  afterEach(() => vi.useRealTimers());

  it("describes a schedule and lists the next runs", () => {
    expect(run("30 9 * * 1-5")).toEqual({
      ok: true,
      output: `At 09:30, on Monday to Friday

Next runs (UTC)
Thu, 01 Jan 2026, 09:30
Fri, 02 Jan 2026, 09:30
Mon, 05 Jan 2026, 09:30
Tue, 06 Jan 2026, 09:30
Wed, 07 Jan 2026, 09:30`,
      note: "Runs next in 23 minutes",
    });
  });

  it.each([
    ["* * * * *", "Every minute"],
    ["*/15 * * * *", "Every 15 minutes"],
    ["0 * * * *", "At minute 0 of every hour"],
    ["0,30 * * * *", "At minutes 0 and 30 of every hour"],
    ["*/15 9-17 * * 1-5", "Every 15 minutes, from 09:00 to 17:59, on Monday to Friday"],
    ["0 */6 * * *", "At minute 0, every 6 hours"],
    ["0 0 * * *", "At 00:00, every day"],
    ["0 9,17 1 */3 *", "At 09:00 and 17:00, on day 1 of the month, every 3 months"],
    ["0 9 1 * MON", "At 09:00, on day 1 of the month or on Monday"],
    ["0 9 */2 * MON", "At 09:00, every 2 days of the month if also on Monday"],
    [
      "5-10/2 0 * JAN,jul FRI-SUN",
      "Every 2 minutes from minute 5 to minute 10, from 00:00 to 00:59, on Friday to Sunday, in January and July",
    ],
    ["@weekly", "At 00:00, on Sunday"],
  ])("describes %s", (text, sentence) => {
    expect(describeCron(parseCron(text))).toBe(sentence);
  });

  it.each([
    ["*/20 * * * *", ["2026-01-01T09:20", "2026-01-01T09:40", "2026-01-01T10:00"]],
    ["7 9 * * *", ["2026-01-02T09:07", "2026-01-03T09:07", "2026-01-04T09:07"]],
    // Day and weekday: either one, unless one starts with *.
    ["0 0 13 * 5", ["2026-01-02T00:00", "2026-01-09T00:00", "2026-01-13T00:00"]],
    ["0 0 */7 * 4", ["2026-01-08T00:00", "2026-01-15T00:00", "2026-01-22T00:00"]],
    ["0 0 29 2 *", ["2028-02-29T00:00", "2032-02-29T00:00", "2036-02-29T00:00"]],
    ["0 0 * * 7", ["2026-01-04T00:00", "2026-01-11T00:00", "2026-01-18T00:00"]],
    ["50/5 23 31 12 *", ["2026-12-31T23:50", "2026-12-31T23:55", "2027-12-31T23:50"]],
  ])("finds the next runs of %s", (text, runs) => {
    expect(next(text)).toEqual(runs);
  });

  it("uses the time of this device when asked", () => {
    const [first] = nextRuns(parseCron("30 12 * * *"), 1, NOW, false);
    expect(new Date(first ?? 0).getHours()).toBe(12);
    expect(run("30 12 * * *", "local")).toMatchObject({ ok: true });
  });

  it.each([
    ["60 * * * *", /^The minute can't be 60\. Use 0 to 59/],
    ["* * 0 * *", /^The day of the month can't be 0\. Use 1 to 31/],
    ["* * * FOO *", /^The month can't be FOO/],
    ["*/0 * * * *", /^The minute can't be \*\/0/],
    ["* 17-9 * * *", /goes backwards.*17-23,0-9/],
    ["1,,2 * * * *", /^The minute can't be 1,,2/],
    ["* * * *", /has 5 fields.*This has 4\.$/],
    ["0 0 9 * * 1", /This has 6\. Leave out the seconds/],
    ["0 0 30 2 *", /never runs/],
    ["@reboot", /when the machine starts/],
    ["@often", /isn't a cron shortcut/],
  ])("explains %s", (text, error) => {
    expect(run(text)).toEqual({ ok: false, error: expect.stringMatching(error) });
  });

  it("shows nothing for empty input", () => {
    expect(run(" ")).toEqual({ ok: true, output: "" });
  });
});
