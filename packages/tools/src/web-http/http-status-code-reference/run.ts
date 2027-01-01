import { defineTool } from "@helperutils/core";
import { plural } from "../../lib/text.js";
import { codes } from "./codes.js";
import { manifest } from "./manifest.js";

export default defineTool({
  manifest,
  run: (input) => {
    const query = input.trim().toLowerCase();
    // "4", "40" and "4xx" all mean codes that start that way.
    const start = /^([1-9]\d{0,2})x{0,2}$/.exec(query)?.[1];
    const words = query.split(/\s+/);
    const found = codes.filter(([code, name, meaning]) =>
      start
        ? String(code).startsWith(start)
        : words.every((word) => `${code} ${name} ${meaning}`.toLowerCase().includes(word)),
    );
    if (found.length === 0) {
      return {
        ok: false,
        error: /^\d+$/.test(query)
          ? `${query} isn't a status code in common use.`
          : "No status code matches that. Try a number, or a word such as redirect or timeout.",
      };
    }
    return {
      ok: true,
      output: found.map(([code, name, meaning]) => `${code} ${name}\n${meaning}`).join("\n\n"),
      note: plural(found.length, "status code"),
    };
  },
});
