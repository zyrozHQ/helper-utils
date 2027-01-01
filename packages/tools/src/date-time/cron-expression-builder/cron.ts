/** A problem to show to the user as it is. */
export class CronError extends Error {}

/** One part of a list: a value, a range, or a range with a step. */
export interface CronItem {
  from: number;
  to: number;
  step: number;
  /** Written with *. */
  isAll: boolean;
}

export interface CronField {
  items: readonly CronItem[];
  values: ReadonlySet<number>;
  /** Starts with *. Cron then leaves this field out when it decides between day and weekday. */
  startsWithStar: boolean;
}

export interface Cron {
  minute: CronField;
  hour: CronField;
  day: CronField;
  month: CronField;
  weekday: CronField;
}

const MONTHS = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" ");
const WEEKDAYS = "SUN MON TUE WED THU FRI SAT".split(" ");

const FIELDS = [
  { key: "minute", name: "minute", min: 0, max: 59, names: [] },
  { key: "hour", name: "hour", min: 0, max: 23, names: [] },
  { key: "day", name: "day of the month", min: 1, max: 31, names: [] },
  { key: "month", name: "month", min: 1, max: 12, names: MONTHS },
  { key: "weekday", name: "weekday", min: 0, max: 7, names: WEEKDAYS },
] as const;

const SHORTCUTS: Record<string, string> = {
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
  "@monthly": "0 0 1 * *",
  "@weekly": "0 0 * * 0",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@hourly": "0 * * * *",
};

function readField(text: string, { name, min, max, names }: (typeof FIELDS)[number]): CronField {
  const fail = (): never => {
    throw new CronError(
      `The ${name} can't be ${text}. Use ${min} to ${max}, or *, a range like ${min + 1}-${min + 3}, a list like ${min + 1},${min + 3} or a step like */2.`,
    );
  };
  const readValue = (value: string): number => {
    const index = (names as readonly string[]).indexOf(value.toUpperCase());
    if (index >= 0) return index + (name === "month" ? 1 : 0);
    const number = /^\d{1,2}$/.test(value) ? Number(value) : -1;
    return number >= min && number <= max ? number : fail();
  };
  // Weekday 7 is Sunday too, but * has to cover each day once.
  const last = name === "weekday" ? 6 : max;

  const items = text.split(",").map((part): CronItem => {
    const match = /^(\*|[^-/]+)(?:-([^-/]+))?(?:\/(\d{1,2}))?$/.exec(part) ?? fail();
    const [, start = "", end, stepText] = match;
    const isAll = start === "*";
    if (isAll && end !== undefined) fail();
    const step = stepText === undefined ? 1 : Number(stepText);
    if (step === 0) fail();
    const from = isAll ? min : readValue(start);
    // "5/10" means from 5 to the end.
    let to = isAll || (end === undefined && stepText !== undefined) ? last : from;
    if (end !== undefined) to = readValue(end);
    if (name === "weekday" && to === 0 && from > 0) to = 7; // FRI-SUN
    if (to < from) {
      throw new CronError(
        `The ${name} range ${start}-${end} goes backwards. Write it as two parts, such as ${start}-${last},${min}-${end}.`,
      );
    }
    return { from, to, step, isAll };
  });

  const values = new Set<number>();
  for (const { from, to, step } of items) {
    for (let value = from; value <= to; value += step) {
      values.add(name === "weekday" ? value % 7 : value);
    }
  }
  return { items, values, startsWithStar: text.startsWith("*") };
}

export function parseCron(input: string): Cron {
  const text = input.trim();
  const shortcut = SHORTCUTS[text.toLowerCase()];
  if (text.startsWith("@") && !shortcut) {
    const known = Object.keys(SHORTCUTS).join(", ");
    throw new CronError(
      text.toLowerCase() === "@reboot"
        ? "@reboot runs once when the machine starts, so it has no schedule to show."
        : `${text} isn't a cron shortcut. These are: ${known}.`,
    );
  }
  const parts = (shortcut ?? text).split(/\s+/);
  if (parts.length !== FIELDS.length) {
    const extra =
      parts.length === 6
        ? " Leave out the seconds or the year, which standard cron doesn't have."
        : "";
    throw new CronError(
      `A cron expression has 5 fields: minute, hour, day, month and weekday. This has ${parts.length}.${extra}`,
    );
  }
  const [minute, hour, day, month, weekday] = FIELDS.map((field, i) =>
    readField(parts[i] ?? "", field),
  ) as [CronField, CronField, CronField, CronField, CronField];
  return { minute, hour, day, month, weekday };
}

function dayMatches({ day, month, weekday }: Cron, date: Date): boolean {
  if (!month.values.has(date.getUTCMonth() + 1)) return false;
  const byDay = day.values.has(date.getUTCDate());
  const byWeekday = weekday.values.has(date.getUTCDay());
  return day.startsWithStar || weekday.startsWithStar ? byDay && byWeekday : byDay || byWeekday;
}

/** The next times this runs after `after`, in milliseconds. Empty if it never runs. */
export function nextRuns(cron: Cron, count: number, after: number, useUtc: boolean): number[] {
  const start = new Date(after);
  const today = useUtc
    ? Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())
    : Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const hours = [...cron.hour.values].sort((a, b) => a - b);
  const minutes = [...cron.minute.values].sort((a, b) => a - b);
  const runs: number[] = [];
  // 29 February can be 8 years away, and on a given weekday 40 years.
  for (let offset = 0; offset < 366 * 41 && runs.length < count; offset++) {
    // `day` only carries a calendar date, so it is always read as UTC.
    const day = new Date(today + offset * 86_400_000);
    if (!dayMatches(cron, day)) continue;
    const date = [day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()] as const;
    for (const hour of hours) {
      for (const minute of minutes) {
        const run = useUtc ? Date.UTC(...date, hour, minute) : +new Date(...date, hour, minute);
        // When clocks go forward, some local times don't exist that day.
        if (!useUtc && new Date(run).getHours() !== hour) continue;
        if (run > after && runs.length < count) runs.push(run);
      }
    }
  }
  return runs;
}
