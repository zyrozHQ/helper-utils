import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { timeFromNow, utcTime } from "../../lib/time.js";
import { manifest } from "./manifest.js";

const PER_MILLISECOND = {
  seconds: 0.001,
  milliseconds: 1,
  microseconds: 1000,
  nanoseconds: 1_000_000,
};
type Unit = keyof typeof PER_MILLISECOND;

const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const ZONE = String.raw`(z|utc|gmt|[+-]\d{2}:?\d{2})?`;
const TIME = String.raw`(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,9}))?)?\s*${ZONE}`;
const ISO_DATE = new RegExp(String.raw`^(\d{4})-(\d{1,2})-(\d{1,2})(?:(?:t|\s+)${TIME})?$`, "i");
const MAIL_DATE = new RegExp(
  String.raw`^(?:[a-z]{3},?\s+)?(\d{1,2})[\s-]([a-z]{3})[a-z]*[\s-](\d{4})(?:\s+${TIME})?$`,
  "i",
);

/** The size of today's time tells the unit: 10 digits in seconds, 13 in milliseconds, … */
function guessUnit(value: number): Unit {
  const size = Math.abs(value);
  if (size < 1e11) return "seconds";
  if (size < 1e14) return "milliseconds";
  return size < 1e17 ? "microseconds" : "nanoseconds";
}

/** Milliseconds since 1970, "invalid" for a date that doesn't exist, or undefined if not a date. */
function readDate(text: string, useUtc: boolean): number | "invalid" | undefined {
  let match = ISO_DATE.exec(text);
  let [year, month, day] = [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])];
  if (!match) {
    match = MAIL_DATE.exec(text);
    if (!match) return undefined;
    day = Number(match[1]);
    month = MONTHS.indexOf(match[2]?.toLowerCase() ?? "") + 1;
    year = Number(match[3]);
  }
  const [, , , , hour = "0", minute = "0", second = "0", fraction = "", zone] = match;
  const milliseconds = Number(fraction.slice(0, 3).padEnd(3, "0"));
  const parts = [Number(hour), Number(minute), Number(second), milliseconds] as const;

  const utc = new Date(0);
  utc.setUTCFullYear(year, month - 1, day);
  utc.setUTCHours(...parts);
  // JavaScript turns 30 February into 2 March. Here that is a mistake to report.
  const exists =
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day &&
    parts[0] < 24 &&
    parts[1] < 60 &&
    parts[2] < 60;
  if (!exists) return "invalid";

  const offset = /^([+-])(\d{2}):?(\d{2})$/.exec(zone ?? "");
  if (offset) {
    const minutes = Number(offset[2]) * 60 + Number(offset[3]);
    return utc.getTime() - (offset[1] === "-" ? -minutes : minutes) * 60_000;
  }
  if (zone || useUtc) return utc.getTime();
  const local = new Date(0);
  local.setFullYear(year, month - 1, day);
  local.setHours(...parts);
  return local.getTime();
}

function localTime(milliseconds: number): string {
  const date = new Date(milliseconds);
  const two = (value: number) => String(value).padStart(2, "0");
  const day = `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  const time = `${two(date.getHours())}:${two(date.getMinutes())}:${two(date.getSeconds())}`;
  return `${day} ${time} (${new Intl.DateTimeFormat("en").resolvedOptions().timeZone})`;
}

function convert(input: string, unit: string | undefined, useUtc: boolean): ToolResult<string> {
  const text = input.trim();
  if (text === "") return { ok: true, output: "" };

  const now = Date.now();
  let time: number;
  let note: string;
  if (/^[+-]?\d+(?:\.\d+)?$/.test(text)) {
    const value = Number(text);
    const used = unit && unit in PER_MILLISECOND ? (unit as Unit) : guessUnit(value);
    time = value / PER_MILLISECOND[used];
    note = `Read as ${used}`;
  } else if (/^now$/i.test(text)) {
    time = now;
    note = "The time when you typed this";
  } else {
    const date = readDate(text, useUtc);
    if (date === "invalid") {
      return { ok: false, error: "This date or time doesn't exist. Check the day and the hour." };
    }
    if (date === undefined) {
      return {
        ok: false,
        error: "This isn't a timestamp or a date. Try 1767225600 or 2026-01-01 09:30.",
      };
    }
    time = date;
    note = "Read as a date";
  }
  time = Math.floor(time);
  const utc = utcTime(time);
  if (!utc) {
    return { ok: false, error: "This number is too large to be a date. Check its unit." };
  }
  const rows = [
    ["UTC", utc.replace(/ UTC$/, "")],
    ["Your time", localTime(time)],
    ["ISO 8601", new Date(time).toISOString().replace(".000Z", "Z")],
    ["From now", timeFromNow(time, now)],
    ["Seconds", String(Math.floor(time / 1000))],
    ["Milliseconds", String(time)],
  ];
  return {
    ok: true,
    output: rows.map(([name = "", value = ""]) => name.padEnd(14) + value).join("\n"),
    note,
  };
}

export default defineTool({
  manifest,
  run: (input, { unit, zone }) => convert(input, unit, zone === "utc"),
});
