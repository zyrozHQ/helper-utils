import { defineTool } from "@helperutils/core";
import { pick, randomBelow } from "../../lib/random.js";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

const CLASSIC = "lorem ipsum dolor sit amet consectetur adipiscing elit".split(" ");
const WORDS = [
  ...CLASSIC,
  ..."sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(
    " ",
  ),
];
const MAX = 100;

const between = (low: number, high: number) => low + randomBelow(high - low + 1);

/** `count` words, without the same word twice in a row. */
function words(count: number, start: readonly string[]): string[] {
  const list = start.slice(0, count);
  while (list.length < count) {
    const word = pick(WORDS);
    if (word !== list.at(-1)) list.push(word);
  }
  return list;
}

function sentence(start: readonly string[]): string {
  const list = words(between(Math.max(6, start.length), 14), start);
  let comma = list.length > 8 ? between(2, list.length - 4) : -1;
  if (start.length > 0) comma = 4; // "Lorem ipsum dolor sit amet, consectetur"
  const text = list.map((word, i) => (i === comma ? `${word},` : word)).join(" ");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

function sentences(count: number, start: readonly string[]): string {
  return Array.from({ length: count }, (_, i) => sentence(i === 0 ? start : [])).join(" ");
}

export default defineTool({
  manifest,
  run: (_input, options) => {
    const count = Number(options.count);
    if (!Number.isInteger(count) || count < 1 || count > MAX) {
      return { ok: false, error: "Choose a number from 1 to 100." };
    }
    const start = options.start === "classic" ? CLASSIC : [];
    let output: string;
    if (options.unit === "words") output = words(count, start).join(" ");
    else if (options.unit === "sentences") output = sentences(count, start);
    else if (options.unit === "paragraphs") {
      output = Array.from({ length: count }, (_, i) =>
        sentences(between(4, 7), i === 0 ? start : []),
      ).join("\n\n");
    } else return { ok: false, error: "Choose paragraphs, sentences or words." };
    return {
      ok: true,
      output,
      note: `${plural(output.split(/\s+/).length, "word")}, ${plural(output.length, "character")}`,
    };
  },
});
