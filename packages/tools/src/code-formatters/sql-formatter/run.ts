import { defineTool } from "@helperutils/core";
import { format } from "sql-formatter";
import type { KeywordCase, SqlLanguage } from "sql-formatter";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

const dialects = manifest.options?.find(({ id }) => id === "dialect")?.choices ?? [];

export default defineTool({
  manifest,
  run: (input, { dialect, keywords }) => {
    if (input.trim() === "") return { ok: true, output: "" };
    try {
      const output = format(input, {
        language: dialect as SqlLanguage,
        keywordCase: keywords as KeywordCase,
        dataTypeCase: keywords as KeywordCase,
        functionCase: "preserve",
      });
      // Statements are separated by an empty line.
      return { ok: true, output, note: plural(output.split(/\n{2,}/).length, "statement") };
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const at = /line (\d+) column (\d+)/.exec(message);
      const name = dialects.find(({ value }) => value === dialect)?.label ?? "SQL";
      const isAtEnd = /EOF|end of input/i.test(message);
      if (isAtEnd) {
        return {
          ok: false,
          error: "The SQL ends too early. Check that every bracket is closed.",
        };
      }
      return {
        ok: false,
        error: `${at ? `Line ${at[1]}, column ${at[2]}: ` : ""}This can't be read as ${name}. Check it, or choose another dialect.`,
      };
    }
  },
});
