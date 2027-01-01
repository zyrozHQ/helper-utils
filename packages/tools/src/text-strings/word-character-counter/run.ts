import { defineTool } from "@helperutils/core";
import { utf8Length } from "../../lib/bytes.js";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

const WORDS_PER_MINUTE = 200;

const segmenter = (granularity: "grapheme" | "word" | "sentence") =>
  new Intl.Segmenter("en", { granularity });

function count(text: string, by: Intl.Segmenter, accept: (part: Intl.SegmentData) => boolean) {
  let total = 0;
  for (const part of by.segment(text)) if (accept(part)) total++;
  return total;
}

export default defineTool({
  manifest,
  run: (input) => {
    if (input === "") return { ok: true, output: "" };
    const words = count(input, segmenter("word"), (part) => part.isWordLike === true);
    const characters = count(input, segmenter("grapheme"), () => true);
    const visible = count(input, segmenter("grapheme"), ({ segment }) => /\S/.test(segment));
    const minutes = words / WORDS_PER_MINUTE;
    const rows: [string, string | number][] = [
      ["Words", words],
      ["Characters", characters],
      ["Without spaces", visible],
      [
        "Sentences",
        count(input, segmenter("sentence"), ({ segment }) => /[\p{L}\p{N}]/u.test(segment)),
      ],
      ["Paragraphs", input.split(/\n\s*\n/).filter((part) => part.trim() !== "").length],
      ["Lines", input.split(/\r\n|\r|\n/).length],
      ["Bytes (UTF-8)", utf8Length(input)],
      ["Reading time", minutes < 1 ? "under 1 min" : `${Math.round(minutes)} min`],
    ];
    return {
      ok: true,
      output: rows
        .map(([name, value]) => `${name.padEnd(16)}${value.toLocaleString("en-US")}`)
        .join("\n"),
      note: `${plural(words, "word")}, ${plural(characters, "character")}`,
    };
  },
});
