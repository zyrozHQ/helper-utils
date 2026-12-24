import { defineTool } from "@helperutils/core";
import { pick } from "../../lib/random.js";
import { manifest } from "./manifest.js";

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = LOWER.toUpperCase();
const DIGITS = "0123456789";

const GROUPS: Record<string, readonly string[]> = {
  all: [LOWER, UPPER, DIGITS, "!#$%&()*+,-./:;<=>?@[]^_{|}~"],
  alphanumeric: [LOWER, UPPER, DIGITS],
  clear: ["abcdefghijkmnpqrstuvwxyz", "ABCDEFGHJKLMNPQRSTUVWXYZ", "23456789"],
};

function password(groups: readonly string[], length: number): string {
  const characters = groups.join("");
  for (;;) {
    let text = "";
    while (text.length < length) text += pick(characters);
    // Drawing again until each group is there keeps every allowed password as likely.
    if (groups.every((group) => [...group].some((c) => text.includes(c)))) return text;
  }
}

export default defineTool({
  manifest,
  run: (_input, options) => {
    const groups = GROUPS[options.characters ?? ""];
    const length = Number(options.length);
    const count = Number(options.count);
    if (!groups) return { ok: false, error: "Choose which characters to use." };
    if (!Number.isInteger(length) || length < 8 || length > 64) {
      return { ok: false, error: "Choose a length from 8 to 64." };
    }
    if (!Number.isInteger(count) || count < 1 || count > 10) {
      return { ok: false, error: "Choose from 1 to 10 passwords." };
    }
    const bits = Math.floor(length * Math.log2(groups.join("").length));
    const strength = bits >= 80 ? "Strong" : bits >= 60 ? "Good" : "Weak, choose a longer one";
    return {
      ok: true,
      output: Array.from({ length: count }, () => password(groups, length)).join("\n"),
      note: `${strength}: about ${bits} bits`,
    };
  },
});
