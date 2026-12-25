import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "unix-timestamp-converter",
  name: "Unix timestamp converter",
  description: "Turn a Unix timestamp into a date, or a date into a timestamp.",
  category: "date-time",
  aliases: ["epoch converter", "timestamp to date", "date to timestamp", "unix time"],
  runtime: "local",
  varies: true,
  fields: [{ label: "Timestamp or date", kind: "line" }],
  options: [
    {
      id: "unit",
      label: "Number is in",
      choices: [
        { value: "auto", label: "Detect" },
        { value: "seconds", label: "Seconds" },
        { value: "milliseconds", label: "Milliseconds" },
        { value: "microseconds", label: "Microseconds" },
        { value: "nanoseconds", label: "Nanoseconds" },
      ],
      default: "auto",
    },
    {
      id: "zone",
      label: "Dates without a zone",
      choices: [
        { value: "local", label: "Your time" },
        { value: "utc", label: "UTC" },
      ],
      default: "local",
    },
  ],
  sample: "1767225600",
  help: [
    {
      heading: "What you can type",
      text: "A number such as 1767225600, a date such as 2026-01-01 or 2026-01-01T09:30:00+05:30, or the word now. A date can also look like Thu, 01 Jan 2026 00:00:00 GMT, as in web headers and email.",
    },
    {
      heading: "Seconds or milliseconds?",
      text: "The unit is detected from the size of the number: today's time has 10 digits in seconds and 13 in milliseconds. Choose the unit yourself for dates far from today.",
    },
    {
      heading: "Dates without a time zone",
      text: "2026-01-01 09:30 is a different moment in each time zone. Your time uses the zone of this device.",
    },
  ],
};
