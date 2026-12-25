import { defineTool } from "@helperutils/core";
import { bytesToBase64 } from "../../lib/bytes.js";
import { readJson } from "../../lib/json-parse.js";
import type { JsonNode } from "../../lib/json-parse.js";
import { printJson } from "../../lib/json-print.js";
import { manifest } from "./manifest.js";
import { CommandError, splitCommand } from "./shell.js";

/** Short options that take a value, and the long name of each option that is converted. */
const SHORT_WITH_VALUE = "AbCcDdEeFHhKmoPQrTtUuwXxYyz";
const LONG_NAMES: Record<string, string> = {
  "-A": "--user-agent",
  "-b": "--cookie",
  "-d": "--data",
  "-e": "--referer",
  "-F": "--form",
  "-G": "--get",
  "-H": "--header",
  "-I": "--head",
  "-u": "--user",
  "-X": "--request",
};
/** Options that only change what curl prints or how it connects, so nothing is lost. */
const HARMLESS = new Set(
  "-s -S -L -v -i -f -g -N -# --silent --show-error --location --verbose --include --fail --globoff --no-buffer --compressed --progress-bar --http1.1 --http2".split(
    " ",
  ),
);
const HARMLESS_WITH_VALUE = new Set(
  "-o -w -m --output --write-out --max-time --connect-timeout".split(" "),
);
const LONG_WITH_VALUE = new Set(
  "--proxy --cert --key --cacert --cert-type --resolve --interface --limit-rate --cookie-jar --range --retry --upload-file --config --ciphers --proxy-user --dump-header".split(
    " ",
  ),
);

interface Request {
  url?: string;
  method?: string;
  headers: [name: string, value: string][];
  data: string[];
  form: [name: string, value: string][];
  inAddress: boolean;
  leftOut: string[];
}

function readCommand(command: string): Request {
  const words = splitCommand(command.replace(/^\s*\$\s+/, ""));
  if (!/^curl(?:\.exe)?$/.test(words.shift() ?? "")) {
    throw new CommandError("This isn't a cURL command. It should start with curl.");
  }
  const request: Request = { headers: [], data: [], form: [], inAddress: false, leftOut: [] };

  function setUrl(url: string) {
    if (request.url !== undefined) {
      throw new CommandError("This command has more than one address. Convert one at a time.");
    }
    request.url = /^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `http://${url}`;
  }

  while (words.length > 0) {
    let option = words.shift() ?? "";
    if (!option.startsWith("-") || option === "-") {
      setUrl(option);
      continue;
    }
    // "-sSXPOST" is the same as "-s -S -X POST".
    if (/^-[^-]./.test(option)) {
      const rest = option.slice(2);
      option = option.slice(0, 2);
      words.unshift(SHORT_WITH_VALUE.includes(option.charAt(1)) ? rest : `-${rest}`);
    }
    const typed = option;
    const value = () => {
      const next = words.shift();
      if (next === undefined) throw new CommandError(`${typed} needs a value after it.`);
      return next;
    };
    const content = () => {
      const text = value();
      if (!text.startsWith("@")) return text;
      const file = text.slice(1);
      throw new CommandError(
        `This command sends the file ${file}. Paste its content after ${typed} instead of @${file}.`,
      );
    };

    switch (LONG_NAMES[option] ?? option) {
      case "--url":
        setUrl(value());
        break;
      case "--request":
        request.method = value().toUpperCase();
        break;
      case "--head":
        request.method ??= "HEAD";
        break;
      case "--get":
        request.inAddress = true;
        break;
      case "--header": {
        const [, name = "", text = ""] = /^([^:;]*)[:;]?\s*([^]*)$/.exec(value()) ?? [];
        request.headers.push([name.trim(), text.trim()]);
        break;
      }
      case "--data":
      case "--data-ascii":
      case "--data-binary":
        request.data.push(content());
        break;
      case "--data-raw":
        request.data.push(value());
        break;
      case "--data-urlencode": {
        const [, name = "", text = ""] = /^(?:([^=]*)=)?([^]*)$/.exec(content()) ?? [];
        request.data.push((name && `${name}=`) + encodeURIComponent(text));
        break;
      }
      case "--json":
        request.data.push(content());
        addDefault(request, "Content-Type", "application/json");
        addDefault(request, "Accept", "application/json");
        break;
      case "--form":
      case "--form-string": {
        const [, name = "", text = ""] = /^([^=]*)=?([^]*)$/.exec(value()) ?? [];
        request.form.push([name, text]);
        break;
      }
      case "--user":
        request.headers.push([
          "Authorization",
          `Basic ${bytesToBase64(new TextEncoder().encode(value()))}`,
        ]);
        break;
      case "--cookie":
        request.headers.push(["Cookie", value()]);
        break;
      case "--user-agent":
        request.headers.push(["User-Agent", value()]);
        break;
      case "--referer":
        request.headers.push(["Referer", value()]);
        break;
      default:
        if (HARMLESS.has(option)) break;
        if (HARMLESS_WITH_VALUE.has(option)) {
          value();
          break;
        }
        request.leftOut.push(option);
        if (
          LONG_WITH_VALUE.has(option) ||
          (/^-[^-]$/.test(option) && SHORT_WITH_VALUE.includes(option.charAt(1)))
        ) {
          value();
        }
    }
  }
  return request;
}

function addDefault(request: Request, name: string, value: string): void {
  if (!headerValue(request, name)) request.headers.push([name, value]);
}

function headerValue({ headers }: Request, name: string): string | undefined {
  return headers.find(([other]) => other.toLowerCase() === name.toLowerCase())?.[1];
}

/** True if JavaScript would hold exactly the same data as this JSON. */
function isSafeInJavaScript(node: JsonNode): boolean {
  if (node.kind === "array") return node.items.every(isSafeInJavaScript);
  if (node.kind === "object") {
    const keys = new Set(node.members.map(({ key }) => key));
    return (
      keys.size === node.members.length &&
      !keys.has('"__proto__"') &&
      node.members.every(({ value }) => isSafeInJavaScript(value))
    );
  }
  return !/^[-\d]/.test(node.text) || String(Number(node.text)) === node.text;
}

const indent = (text: string) => text.replace(/\n/g, "\n  ");

function writeBody(request: Request, data: string): string {
  if (/json/i.test(headerValue(request, "Content-Type") ?? "")) {
    const json = readJson(data);
    if (json.ok && isSafeInJavaScript(json.node)) {
      return `JSON.stringify(${printJson(json.node, "format")})`;
    }
  }
  return JSON.stringify(data);
}

function writeCode(request: Request): { code: string; method: string } {
  if (request.url === undefined) throw new CommandError("This command has no address.");
  let url = request.url;
  let before = "";
  const parts: string[] = [];
  const data = request.data.join("&");
  const hasData = request.data.length > 0;

  if (request.inAddress && hasData) url += (url.includes("?") ? "&" : "?") + data;
  const sendsBody = (hasData && !request.inAddress) || request.form.length > 0;
  const method = request.method ?? (sendsBody ? "POST" : "GET");
  if (method !== "GET") parts.push(`method: ${JSON.stringify(method)}`);

  if (hasData && !request.inAddress) {
    addDefault(request, "Content-Type", "application/x-www-form-urlencoded");
  }
  if (request.headers.length > 0) {
    const lines = request.headers.map(
      ([name, value]) => `  ${JSON.stringify(name)}: ${JSON.stringify(value)}`,
    );
    parts.push(`headers: {\n${lines.join(",\n")}\n}`);
  }
  if (request.form.length > 0) {
    before = "const form = new FormData();\n";
    for (const [name, value] of request.form) {
      const file = /^[@<]([^;]*)/.exec(value)?.[1];
      before +=
        file === undefined
          ? `form.append(${JSON.stringify(name)}, ${JSON.stringify(value)});\n`
          : `form.append(${JSON.stringify(name)}, file); // Read ${file.replace(/\s+/g, " ")} into \`file\` first.\n`;
    }
    before += "\n";
    parts.push("body: form");
  } else if (sendsBody) {
    parts.push(`body: ${writeBody(request, data)}`);
  }

  const options = parts.length > 0 ? `, {\n  ${parts.map(indent).join(",\n  ")}\n}` : "";
  return {
    code: `${before}const response = await fetch(${JSON.stringify(url)}${options});\n`,
    method,
  };
}

export default defineTool({
  manifest,
  run: (input) => {
    if (input.trim() === "") return { ok: true, output: "" };
    try {
      const request = readCommand(input);
      const { code, method } = writeCode(request);
      const leftOut = request.leftOut.join(", ");
      const extra = leftOut && `. Left out, because fetch has no match: ${leftOut}`;
      return { ok: true, output: code, note: `${method} request${extra}` };
    } catch (error) {
      if (error instanceof CommandError) return { ok: false, error: error.message };
      throw error;
    }
  },
});
