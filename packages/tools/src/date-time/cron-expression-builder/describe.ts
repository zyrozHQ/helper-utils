import type { Cron, CronField, CronItem } from "./cron.js";

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );
const WEEKDAYS = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
/** More exact times than this are described by their hours and minutes instead. */
const MOST_TIMES = 6;

const two = (value: number) => String(value).padStart(2, "0");

function list(parts: readonly string[]): string {
  return parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}

/** "every 2 months", "1 to 5", "every 3rd…": one item of a field, with `show` writing a value. */
function item({ from, to, step, isAll }: CronItem, unit: string, show: (value: number) => string) {
  if (step === 1) return from === to ? show(from) : `${show(from)} to ${show(to)}`;
  const every = `every ${step} ${unit}s`;
  return isAll ? every : `${every} from ${show(from)} to ${show(to)}`;
}

const isEvery = ({ items }: CronField) => items.some(({ isAll, step }) => isAll && step === 1);
const isExact = ({ items }: CronField) => items.every(({ from, to }) => from === to);

function describeTime({ minute, hour }: Cron): string {
  if (isExact(minute) && isExact(hour)) {
    const times = [...hour.values].flatMap((h) =>
      [...minute.values].map((m) => `${two(h)}:${two(m)}`),
    );
    if (times.length <= MOST_TIMES) return `At ${list(times.sort())}`;
  }
  let text: string;
  if (isEvery(minute)) text = "Every minute";
  else if (minute.items.every(({ step }) => step === 1)) {
    const single = minute.values.size === 1;
    text = `At minute${single ? "" : "s"} ${list(minute.items.map((i) => item(i, "minute", String)))}`;
  } else {
    text = list(minute.items.map((i) => item(i, "minute", (m) => `minute ${m}`)));
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }
  if (isEvery(hour)) return text.startsWith("At") ? `${text} of every hour` : text;
  const hours = hour.items.map((i) =>
    i.step === 1
      ? `from ${two(i.from)}:00 to ${two(i.to)}:59`
      : item(i, "hour", (h) => `${two(h)}:00`),
  );
  return `${text}, ${list(hours)}`;
}

function describeDays({ day, weekday, month }: Cron): string {
  const parts: string[] = [];
  const steps = (field: CronField) => field.items.some(({ step }) => step > 1);
  if (!isEvery(day)) {
    const days = list(day.items.map((i) => item(i, "day", (d) => `day ${d}`)));
    parts.push(steps(day) ? `${days} of the month` : `on ${days} of the month`);
  }
  if (!isEvery(weekday)) {
    const days = list(weekday.items.map((i) => item(i, "weekday", (d) => WEEKDAYS[d % 7] ?? "")));
    parts.push(steps(weekday) ? days : `on ${days}`);
  }
  // Cron runs on either day when both are set, unless one of them starts with *.
  const either = !day.startsWithStar && !weekday.startsWithStar;
  let text = parts.join(either ? " or " : " if also ");
  if (!isEvery(month)) {
    const months = list(month.items.map((i) => item(i, "month", (m) => MONTHS[m - 1] ?? "")));
    text += `${text && ", "}${steps(month) ? months : `in ${months}`}`;
  }
  return text;
}

/** The schedule as a sentence, such as "At 09:00, on Monday to Friday". */
export function describeCron(cron: Cron): string {
  const days = describeDays(cron);
  const time = describeTime(cron);
  if (days) return `${time}, ${days}`;
  return isExact(cron.minute) && isExact(cron.hour) ? `${time}, every day` : time;
}
