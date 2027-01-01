import { defineTool } from "@helperutils/core";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

/** Runs of capitals (XML), words with or without a capital, and numbers. Digits stay with a word. */
const WORD = /\p{Lu}+(?!\p{Ll})\p{N}*|\p{Lu}?[\p{Ll}\p{Lt}\p{Lm}\p{Lo}\p{M}]+\p{N}*|\p{N}+/gu;

const wordsOf = (text: string) =>
  (text.normalize("NFC").replace(/['’]/g, "").match(WORD) ?? []).map((word) => word.toLowerCase());

const capital = (word: string) => word.replace(/^./u, (first) => first.toUpperCase());

/** "customerId" becomes "customer id"; a line that has spaces is already text. */
const asText = (line: string) =>
  /\s/.test(line.trim()) ? line.toLowerCase() : wordsOf(line).join(" ");

const CASES: Record<string, (line: string) => string> = {
  camel: (line) =>
    wordsOf(line)
      .map((word, i) => (i === 0 ? word : capital(word)))
      .join(""),
  pascal: (line) => wordsOf(line).map(capital).join(""),
  snake: (line) => wordsOf(line).join("_"),
  constant: (line) => wordsOf(line).join("_").toUpperCase(),
  kebab: (line) => wordsOf(line).join("-"),
  title: (line) =>
    asText(line).replace(
      /(^|[\s([{"“‘/-])(\p{L})/gu,
      (_, before, first) => before + first.toUpperCase(),
    ),
  sentence: (line) =>
    asText(line).replace(
      /(^|[.!?]\s+)(\P{L}*?)(\p{L})/gu,
      (_, end, between, first) => `${end}${between}${first.toUpperCase()}`,
    ),
  lower: (line) => line.toLowerCase(),
  upper: (line) => line.toUpperCase(),
};

export default defineTool({
  manifest,
  run: (input, options) => {
    if (input.trim() === "") return { ok: true, output: "" };
    const convert = CASES[options.case ?? ""];
    if (!convert) return { ok: false, error: "Choose one of the cases." };
    if (!/[\p{L}\p{N}]/u.test(input)) {
      return { ok: false, error: "There are no letters or digits here to convert." };
    }
    const lines = input.split(/\r?\n/);
    const count = lines.filter((line) => line.trim() !== "").length;
    return { ok: true, output: lines.map(convert).join("\n"), note: plural(count, "line") };
  },
});
