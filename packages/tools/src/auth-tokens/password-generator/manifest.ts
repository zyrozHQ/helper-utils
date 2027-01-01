import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "password-generator",
  name: "Password generator",
  description: "Make strong random passwords that never leave your device.",
  category: "auth-tokens",
  aliases: ["random password", "secret", "passphrase"],
  runtime: "local",
  secret: true,
  layout: "generator",
  varies: true,
  options: [
    {
      id: "characters",
      label: "Characters",
      choices: [
        { value: "all", label: "With symbols" },
        { value: "alphanumeric", label: "Letters and digits" },
        { value: "clear", label: "No look-alikes" },
      ],
      default: "all",
    },
    {
      id: "length",
      label: "Length",
      choices: ["8", "12", "16", "20", "24", "32", "64"].map((value) => ({ value, label: value })),
      default: "20",
    },
    {
      id: "count",
      label: "How many",
      choices: ["1", "5", "10"].map((value) => ({ value, label: value })),
      default: "1",
    },
  ],
  help: [
    {
      heading: "How strong is it?",
      text: "The status line shows the strength in bits. Each extra bit doubles the number of guesses needed. 80 bits or more is out of reach for guessing, and more length helps more than more symbols.",
    },
    {
      heading: "What each choice holds",
      text: "Every password has a lowercase letter, an uppercase letter and a digit, plus a symbol if you choose them. No look-alikes leaves out characters that are easy to mix up, such as l, 1, I, O and 0.",
    },
    {
      heading: "Private",
      text: "Passwords come from your browser's secure random generator. They are not saved or sent anywhere.",
    },
  ],
};
