import { defineTool } from "@helperutils/core";
import type { ToolResult } from "@helperutils/core";
import { plural } from "../../lib/text.js";
import { manifest } from "./manifest.js";

const MAX_DIGITS = 20_000;

const BASES = [
  { base: 10, name: "Decimal", prefix: "", digits: /^[0-9]+$/, allowed: "0 to 9" },
  {
    base: 16,
    name: "Hexadecimal",
    prefix: "0x",
    digits: /^[0-9a-f]+$/,
    allowed: "0 to 9 and A to F",
  },
  { base: 2, name: "Binary", prefix: "0b", digits: /^[01]+$/, allowed: "0 and 1" },
  { base: 8, name: "Octal", prefix: "0o", digits: /^[0-7]+$/, allowed: "0 to 7" },
] as const;

function convert(
  input: string,
  from: string | undefined,
  to: string | undefined,
): ToolResult<string> {
  let text = input.trim().toLowerCase();
  // Commas only between groups of three digits, because "1,5" is one and a half to many people.
  if (/^[+-]?\d{1,3}(?:,\d{3})+$/.test(text)) text = text.replace(/,/g, "");
  text = text.replace(/[\s_]/g, "");
  if (text === "") return { ok: true, output: "" };
  if (text.length > MAX_DIGITS) {
    return {
      ok: false,
      error: `This number has more than ${MAX_DIGITS.toLocaleString("en-US")} digits, which is too many to convert here.`,
    };
  }
  const negative = text.startsWith("-");
  const unsigned = text.replace(/^[+-]/, "");

  const guess =
    BASES.find(({ prefix }) => prefix && unsigned.startsWith(prefix)) ??
    BASES.find(({ digits }) => digits.test(unsigned)) ??
    BASES[0];
  const source = BASES.find(({ base }) => String(base) === from) ?? guess;
  const digits =
    source.prefix && unsigned.startsWith(source.prefix)
      ? unsigned.slice(source.prefix.length)
      : unsigned;
  if (!source.digits.test(digits)) {
    if (/^[0-9a-f]+[.,][0-9a-f]+$/.test(digits)) {
      return { ok: false, error: "Only whole numbers can be converted. Remove the decimal part." };
    }
    return {
      ok: false,
      error: `This isn't a ${source.name.toLowerCase()} number. Its digits can only be ${source.allowed}.`,
    };
  }

  const value = BigInt(source.prefix + digits) * (negative ? -1n : 1n);
  const write = (base: number) => value.toString(base).toUpperCase();
  const target = BASES.find(({ base }) => String(base) === to);
  const size = value < 0n ? "" : `, ${plural(value.toString(2).length, "bit")}`;
  return {
    ok: true,
    output: target
      ? write(target.base)
      : BASES.map(({ name, base }) => `${name.padEnd(13)}${write(base)}`).join("\n"),
    note: `Read as ${source.name.toLowerCase()}${size}`,
  };
}

export default defineTool({ manifest, run: (input, { from, to }) => convert(input, from, to) });
