/** A problem to show to the user as it is. */
export class CommandError extends Error {}

const ESCAPES: Record<string, string> = { n: "\n", r: "\r", t: "\t", "0": "\0" };

/** Splits a shell command into its words, as bash would. */
export function splitCommand(command: string): string[] {
  const words: string[] = [];
  let word: string | undefined;
  let at = 0;

  function readQuoted(quote: string, start: string): string {
    let text = "";
    at += start.length;
    for (;;) {
      const char = command[at];
      if (char === undefined) {
        throw new CommandError(`A quote is opened but never closed: ${quote}`);
      }
      if (char === quote) {
        at++;
        return text;
      }
      if (char !== "\\" || start === "'") {
        text += char;
        at++;
      } else if (start === '"') {
        const next = command[at + 1] ?? "";
        if (next !== "\n") text += '"\\$`'.includes(next) ? next : `\\${next}`;
        at += 2;
      } else {
        const code = /^\\(?:x([0-9a-fA-F]{1,2})|u([0-9a-fA-F]{1,4}))/.exec(
          command.slice(at, at + 6),
        );
        if (code) {
          text += String.fromCharCode(parseInt(code[1] ?? code[2] ?? "", 16));
          at += code[0].length;
        } else {
          const next = command[at + 1] ?? "";
          text += ESCAPES[next] ?? next;
          at += 2;
        }
      }
    }
  }

  while (at < command.length) {
    const char = command[at] ?? "";
    if (/\s/.test(char)) {
      if (word !== undefined) words.push(word);
      word = undefined;
      at++;
    } else if (char === "\\") {
      const next = /^\\(\r?\n|[^])/.exec(command.slice(at, at + 3))?.[1] ?? "";
      if (!next.endsWith("\n")) word = (word ?? "") + next;
      at += 1 + next.length;
    } else if (char === "'" || char === '"') {
      word = (word ?? "") + readQuoted(char, char);
    } else if (char === "$" && command[at + 1] === "'") {
      word = (word ?? "") + readQuoted("'", "$'");
    } else if (char === "|" || char === ";" || char === ">" || char === "<") {
      throw new CommandError(`Remove everything after ${char} and convert only the cURL command.`);
    } else {
      word = (word ?? "") + char;
      at++;
    }
  }
  if (word !== undefined) words.push(word);
  return words;
}
