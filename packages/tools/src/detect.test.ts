import { describe, expect, it } from "vitest";
import { detect } from "./detect.js";
import { loadTool, manifests } from "./index.js";

const EXAMPLES: [text: string, id: string][] = [
  ["eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2ln", "jwt-decoder"],
  ["Bearer eyJhbGciOiJub25lIn0.e30.", "jwt-decoder"],
  ['{"a": [1, 2]}', "json-formatter"],
  ["[]", "json-formatter"],
  ['{"a": 1,}', "json-formatter"],
  ["SGVsbG8gd29ybGQ=", "base64-encode-decode"],
  ["4K6k4K6u4K6/4K604K+N", "base64-encode-decode"],
  ["1767225600", "unix-timestamp-converter"],
  ["1767225600000", "unix-timestamp-converter"],
  ["2026-01-01T09:30:00Z", "unix-timestamp-converter"],
  ["https%3A%2F%2Fa.example%2F%3Fq%3D1", "url-encode-decode"],
  ["https://a.example/?q=a%20b", "url-encode-decode"],
  ["3f2504e0-4f89-41d3-9a0c-0305e82c3301", "uuid-v4-generator"],
  ["curl https://a.example", "curl-to-fetch"],
  ["#93abff", "color-converter"],
  ["rgb(1 2 3)", "color-converter"],
  ["10.0.0.0/8", "ip-cidr-subnet-calculator"],
  ["404", "http-status-code-reference"],
  ["0xff", "number-base-converter"],
  ["*/5 * * * *", "cron-expression-builder"],
  ["select a from b", "sql-formatter"],
  ["Tom &amp; Zo&#235;", "html-entity-encode-decode"],
  ["# Title\n\ntext", "markdown-editor-live-preview"],
  ["name: x\nitems:\n  - a", "json-to-yaml"],
];

describe("paste detection", () => {
  it.each(EXAMPLES)("%j opens %s", async (text, id) => {
    const found = detect(` ${text}\n`)?.tools[0];
    expect(found?.id).toBe(id);
    // The chosen options exist, and the tool really understands the text.
    const { manifest, run } = await loadTool(id);
    for (const [option, value] of Object.entries(found?.options ?? {})) {
      const choices = manifest.options?.find((o) => o.id === option)?.choices ?? [];
      expect(choices.map((choice) => choice.value)).toContain(value);
    }
    const options = Object.fromEntries((manifest.options ?? []).map((o) => [o.id, o.default]));
    const result = await run(text, { ...options, ...found?.options });
    expect(result.ok).toBe(text !== '{"a": 1,}');
  });

  it.each([
    "",
    "json",
    "base64",
    "password",
    "formatter",
    "hello world",
    "timestamp",
    "uuid",
    "sql",
    "selection from",
    "12",
    "a-b",
    "50% off",
    "markdown",
    "lorem ipsum",
  ])("leaves %j to the search", (text) => {
    expect(detect(text)).toBeUndefined();
  });

  it("doesn't mistake a tool's name or alias for data", () => {
    const data = new Set(["404", "500"]); // Status codes are aliases on purpose.
    for (const { name, aliases = [] } of manifests) {
      for (const text of [name, ...aliases])
        if (!data.has(text)) expect(detect(text), text).toBeUndefined();
    }
  });

  it("stays fast for a huge paste", () => {
    const start = Date.now();
    expect(detect(`[${"1,".repeat(3_000_000)}1]`)?.kind).toBe("JSON");
    expect(detect("a".repeat(6_000_000))).toBeUndefined();
    expect(Date.now() - start).toBeLessThan(1000);
  });
});
