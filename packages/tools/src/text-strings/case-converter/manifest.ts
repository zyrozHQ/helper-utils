import type { ToolManifest } from "@helperutils/core";

export const manifest: ToolManifest = {
  id: "case-converter",
  name: "Case converter",
  description: "Change text or names to camelCase, snake_case, Title Case and more.",
  category: "text-strings",
  aliases: ["camelcase", "snake case", "kebab case", "pascal case", "uppercase", "lowercase"],
  runtime: "local",
  options: [
    {
      id: "case",
      label: "Case",
      choices: [
        { value: "camel", label: "camelCase" },
        { value: "pascal", label: "PascalCase" },
        { value: "snake", label: "snake_case" },
        { value: "constant", label: "CONSTANT_CASE" },
        { value: "kebab", label: "kebab-case" },
        { value: "title", label: "Title Case" },
        { value: "sentence", label: "Sentence case" },
        { value: "lower", label: "lowercase" },
        { value: "upper", label: "UPPERCASE" },
      ],
      default: "camel",
    },
  ],
  sample: "customer billing address\nparseXMLHttpRequest\nMAX_RETRY_COUNT",
  help: [
    {
      heading: "One name per line",
      text: "Each line is converted on its own, so you can paste a whole list. Words are found at spaces, symbols and capital letters.",
    },
    {
      heading: "Names and sentences",
      text: "The code styles, such as camelCase, remove spaces and punctuation. Title, sentence, lower and upper case keep them.",
    },
  ],
};
