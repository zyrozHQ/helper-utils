import { largeNumber } from "./text.js";

/**
 * A small JSON parser that keeps every number, string and key exactly as written, and every
 * duplicate key. `JSON.parse` would round large numbers and drop duplicates, and its error
 * messages differ between browsers.
 */
export type JsonNode =
  /** A string, number, true, false or null, as its original text. */
  | { kind: "scalar"; text: string }
  | { kind: "array"; items: JsonNode[] }
  /** `key` is the original text, with its quotes. */
  | { kind: "object"; members: { key: string; value: JsonNode }[] };

/** A mistake in the JSON: a plain sentence, and where it is in the text. */
export class JsonError extends Error {
  constructor(
    message: string,
    readonly position: number,
  ) {
    super(message);
  }
}

/** The JSON may be valid, but it is nested too deep to handle. */
export class JsonTooDeepError extends JsonError {}

export const MAX_DEPTH = 1000;

const BYTE_ORDER_MARK = "\ufeff";
const NON_BREAKING_SPACE = "\u00a0";
const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const NUMBER_LIKE = /[-+.\w]+/y;
const WORD = /[\p{L}_$][\p{L}\p{N}_$]*/uy;

/** Words from other languages, and what JSON uses instead. */
const REPLACEMENTS = new Map([
  ["True", "true"],
  ["TRUE", "true"],
  ["False", "false"],
  ["FALSE", "false"],
  ["Null", "null"],
  ["NULL", "null"],
  ["None", "null"],
  ["nil", "null"],
  ["undefined", "null"],
  ["NaN", "null"],
  ["-NaN", "null"],
  ["Infinity", "null"],
  ["-Infinity", "null"],
  ["+Infinity", "null"],
]);

type Bracket = { open: "{" | "["; close: "}" | "]"; at: number };

/** The most characters to accept, so a huge paste can't crash the page. */
const MAX_INPUT = 20_000_000;

/** Parses JSON, or gives the sentence to show the user. */
export function readJson(
  input: string,
  maxInput = MAX_INPUT,
): { ok: true; node: JsonNode } | { ok: false; error: string } {
  if (input.length > maxInput) {
    return {
      ok: false,
      error: `This input is longer than ${largeNumber(maxInput)} characters, which is too much to format here.`,
    };
  }
  try {
    return { ok: true, node: parseJson(input) };
  } catch (error) {
    if (error instanceof JsonTooDeepError) return { ok: false, error: error.message };
    if (error instanceof JsonError) {
      const { line, column } = positionToLineColumn(input, error.position);
      return { ok: false, error: `Line ${line}, column ${column}: ${error.message}` };
    }
    throw error;
  }
}

export function parseJson(text: string): JsonNode {
  let at = text.startsWith(BYTE_ORDER_MARK) ? 1 : 0;

  function match(pattern: RegExp): string {
    pattern.lastIndex = at;
    return pattern.exec(text)?.[0] ?? "";
  }

  function skipSpace(): void {
    for (;;) {
      const char = text[at];
      if (char === " " || char === "\n" || char === "\r" || char === "\t") {
        at++;
      } else if (char === NON_BREAKING_SPACE) {
        throw new JsonError("This is a non-breaking space, not a normal space. Replace it.", at);
      } else if (char === "/" && (text[at + 1] === "/" || text[at + 1] === "*")) {
        throw new JsonError("JSON can't contain comments. Remove it.", at);
      } else {
        return;
      }
    }
  }

  function unclosed({ open, close, at: start }: Bracket): JsonError {
    return new JsonError(`This ${open} is never closed. Add ${close} at the end.`, start);
  }

  function parseString(): string {
    const start = at;
    at++;
    for (;;) {
      const code = text.charCodeAt(at);
      if (Number.isNaN(code)) {
        throw new JsonError("This text is never closed. Add a double quote at the end.", start);
      }
      if (code === 0x22) {
        at++;
        return text.slice(start, at);
      }
      if (code === 0x5c) {
        skipEscape();
      } else if (code < 0x20) {
        throw controlCharacter(code);
      } else {
        at++;
      }
    }
  }

  function skipEscape(): void {
    const letter = text[at + 1];
    if (letter === undefined) {
      at++; // The text ends here, so the caller reports that it is never closed.
    } else if (letter === "u") {
      const digits = text.slice(at + 2, at + 6);
      if (!/^[0-9a-fA-F]{4}$/.test(digits)) {
        const typed = /^[^"\\\p{Cc}]*/u.exec(digits)?.[0] ?? "";
        throw new JsonError(`\\u${typed} isn't a valid escape in JSON.`, at);
      }
      at += 6;
    } else if ('"\\/bfnrt'.includes(letter)) {
      at += 2;
    } else {
      const typed = letter < " " ? "" : String.fromCodePoint(text.codePointAt(at + 1) ?? 0);
      throw new JsonError(`\\${typed} isn't a valid escape in JSON.`, at);
    }
  }

  function controlCharacter(code: number): JsonError {
    const [name, escape] =
      code === 0x09
        ? ["a tab", "\\t"]
        : code === 0x0a
          ? ["a line break", "\\n"]
          : code === 0x0d
            ? ["a line break", "\\r"]
            : ["a control character", `\\u${code.toString(16).padStart(4, "0")}`];
    return new JsonError(`Text can't contain ${name} here. Write it as ${escape}.`, at);
  }

  function parseScalar(): JsonNode {
    const char = text[at] ?? "";
    if (char === '"') return { kind: "scalar", text: parseString() };
    if (char === "'") throw new JsonError("Use double quotes instead of single quotes.", at);

    const token = /[-+.\d]/.test(char) ? match(NUMBER_LIKE) : match(WORD);
    const replacement = REPLACEMENTS.get(token);
    if (replacement) {
      throw new JsonError(`${token} isn't valid in JSON. Use ${replacement}.`, at);
    }
    if (/[-+.\d]/.test(char)) {
      if (!NUMBER.test(token)) {
        throw new JsonError("This number isn't written the way JSON needs.", at);
      }
    } else if (token !== "true" && token !== "false" && token !== "null") {
      throw new JsonError("This isn't valid JSON.", at);
    }
    at += token.length;
    return { kind: "scalar", text: token };
  }

  function parseValue(depth: number): JsonNode {
    skipSpace();
    const char = text[at];
    if (char === undefined || char === "," || char === "}" || char === "]" || char === ":") {
      throw new JsonError("A value is missing here.", at);
    }
    if (char !== "{" && char !== "[") return parseScalar();
    if (depth >= MAX_DEPTH) {
      throw new JsonTooDeepError(
        "This JSON is nested more than 1,000 levels deep, which is too deep to format.",
        at,
      );
    }
    return char === "{" ? parseObject(depth + 1) : parseArray(depth + 1);
  }

  /** Reads what follows an item. Returns false when the bracket is closed. */
  function hasNextItem(bracket: Bracket): boolean {
    skipSpace();
    const char = text[at];
    if (char === undefined) throw unclosed(bracket);
    if (char === bracket.close) {
      at++;
      return false;
    }
    if (char === ",") {
      const comma = at;
      at++;
      skipSpace();
      if (text[at] === undefined) throw unclosed(bracket);
      if (text[at] === bracket.close) {
        throw new JsonError(`Remove the comma before the closing ${bracket.close}.`, comma);
      }
      return true;
    }
    if (char === "}" || char === "]") {
      const { line } = positionToLineColumn(text, bracket.at);
      throw new JsonError(
        `This should be ${bracket.close} to close the ${bracket.open} on line ${line}.`,
        at,
      );
    }
    if (/["'{[\-\p{L}\p{N}_$]/u.test(char)) {
      throw new JsonError("Add a comma between the items.", at);
    }
    throw new JsonError("This isn't valid JSON.", at);
  }

  /** Steps past the opening bracket. Returns true when there is nothing inside. */
  function openBracket(bracket: Bracket): boolean {
    at++;
    skipSpace();
    if (text[at] === undefined) throw unclosed(bracket);
    if (text[at] !== bracket.close) return false;
    at++;
    return true;
  }

  function parseArray(depth: number): JsonNode {
    const bracket: Bracket = { open: "[", close: "]", at };
    const items: JsonNode[] = [];
    if (openBracket(bracket)) return { kind: "array", items };
    do {
      items.push(parseValue(depth));
    } while (hasNextItem(bracket));
    return { kind: "array", items };
  }

  function parseObject(depth: number): JsonNode {
    const bracket: Bracket = { open: "{", close: "}", at };
    const members: { key: string; value: JsonNode }[] = [];
    if (openBracket(bracket)) return { kind: "object", members };
    do {
      const char = text[at] ?? "";
      if (char === "'") throw new JsonError("Use double quotes instead of single quotes.", at);
      if (/[\p{L}\p{N}_$-]/u.test(char)) throw new JsonError("Put the key in double quotes.", at);
      if (char !== '"') throw new JsonError("This isn't valid JSON.", at);
      const key = parseString();
      skipSpace();
      if (text[at] === undefined) throw unclosed(bracket);
      if (text[at] !== ":") throw new JsonError("Add a colon after the key.", at);
      at++;
      skipSpace();
      if (text[at] === undefined) throw unclosed(bracket);
      members.push({ key, value: parseValue(depth) });
    } while (hasNextItem(bracket));
    return { kind: "object", members };
  }

  const root = parseValue(0);
  skipSpace();
  if (at < text.length) {
    throw new JsonError("There is extra text after the end of the JSON. Remove it.", at);
  }
  return root;
}

/** Line and column of a position, from 1. A column counts characters, so an emoji is one. */
export function positionToLineColumn(
  text: string,
  position: number,
): { line: number; column: number } {
  const start = text.startsWith(BYTE_ORDER_MARK) ? 1 : 0;
  const lines = text.slice(start, position).split(/\r\n|\r|\n/);
  return { line: lines.length, column: [...(lines.at(-1) ?? "")].length + 1 };
}
