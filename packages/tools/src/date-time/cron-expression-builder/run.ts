import { defineTool } from "@helperutils/core";
import { timeFromNow } from "../../lib/time.js";
import { CronError, nextRuns, parseCron } from "./cron.js";
import { describeCron } from "./describe.js";
import { manifest } from "./manifest.js";

const RUNS = 5;

export default defineTool({
  manifest,
  run: (input, { zone }) => {
    if (input.trim() === "") return { ok: true, output: "" };
    const useUtc = zone === "utc";
    try {
      const cron = parseCron(input);
      const now = Date.now();
      const runs = nextRuns(cron, RUNS, now, useUtc);
      const [first] = runs;
      if (first === undefined) {
        return { ok: false, error: "This never runs, because no month in it has that day." };
      }
      const format = new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        ...(useUtc && { timeZone: "UTC" }),
      });
      const place = useUtc ? "UTC" : format.resolvedOptions().timeZone;
      return {
        ok: true,
        output: `${describeCron(cron)}\n\nNext runs (${place})\n${runs.map((run) => format.format(run)).join("\n")}`,
        note: `Runs next ${timeFromNow(first, now)}`,
      };
    } catch (error) {
      if (error instanceof CronError) return { ok: false, error: error.message };
      throw error;
    }
  },
});
