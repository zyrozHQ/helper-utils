import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "cron-expression-builder",
  name: "Cron expression builder",
  description: "Build a cron schedule, read it in plain words and see when it runs next.",
  category: "date-time",
  aliases: ["crontab", "cron schedule", "cron job", "cron parser"],
  runtime: "local",
  varies: true,
  fields: [{ label: "Cron expression", kind: "line" }],
  options: [
    {
      id: "zone",
      label: "Time zone",
      choices: [
        { value: "local", label: "Your time" },
        { value: "utc", label: "UTC" },
      ],
      default: "local",
    },
  ],
  sample: "*/15 9-17 * * 1-5",
  help: [
    {
      heading: "What you can write",
      text: "* means every value, */15 every 15th, 1-5 a range and 1,15 a list. Months and weekdays can also be names, such as JAN or MON. Sunday is 0 or 7. Shortcuts such as @daily work too.",
    },
    {
      heading: "Day and weekday together",
      text: "If you set both the day of the month and the weekday, cron runs when either one matches. This surprises many people: 0 9 1 * 1 runs on the 1st and also on every Monday.",
    },
    {
      heading: "Check the time zone",
      text: "Cron uses the time zone of the machine it runs on, and servers often use UTC. Choose UTC above to see those times.",
    },
  ],
};
