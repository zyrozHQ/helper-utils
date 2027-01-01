import { describe, expect, it } from "vitest";
import tool from "./run.js";

const html = (input: string) => (tool.run(input, {}) as { output: string }).output;

describe("Markdown editor & live preview", () => {
  it("turns Markdown into HTML", () => {
    expect(tool.run("# Hi *you*\n\n~~a~~ https://a.example", {})).toEqual({
      ok: true,
      output:
        '<h1>Hi <em>you</em></h1>\n<p><s>a</s> <a href="https://a.example">https://a.example</a></p>\n',
      note: "5 words",
    });
    expect(html("| a | b |\n|---|--:|\n| 1 | 2 |")).toContain(
      '<td style="text-align:right">2</td>',
    );
  });

  it("makes task lists", () => {
    const list = html("- [x] one\n- [ ] two\n- [link](x)\n\n[x] not in a list");
    expect(list).toContain(
      '<li><input type="checkbox" aria-label="Done" disabled checked> one</li>',
    );
    expect(list).toContain('<li><input type="checkbox" aria-label="Not done" disabled> two</li>');
    expect(list.match(/<input/g)).toHaveLength(2);
  });

  it.each([
    "<script>alert(1)</script>",
    "<img src=x onerror=alert(1)>",
    "[x](javascript:alert(1))",
    "[x](JaVaScRiPt:alert(1))",
    "[x](&#106;avascript:alert(1))",
    "[x](vbscript:x)",
    "[x](data:text/html;base64,PHNjcmlwdD4=)",
    "![x](javascript:alert(1))",
    '[x](https://a.example "\\" onmouseover=alert(1) \\"")',
    '```"><script>alert(1)</script>\n```',
    '<https://a.example/"onclick=alert(1)>',
  ])("lets no script through from %s", (input) => {
    const output = html(input);
    // Every tag that comes out, without the text between tags and inside quoted values.
    const tags = (output.match(/<[^>]*>/g) ?? []).map((tag) => tag.replace(/"[^"]*"/g, '""'));
    for (const tag of tags) expect(tag).not.toMatch(/<script|\son\w+=/i);
    expect(output).not.toMatch(/(?:href|src)="\s*(?:javascript|vbscript|data:text)/i);
  });

  it("shows nothing for empty input, and accepts any other text", () => {
    expect(tool.run(" \n", {})).toEqual({ ok: true, output: "" });
    expect(tool.run("[a](", {})).toMatchObject({ ok: true, output: "<p>[a](</p>\n" });
  });
});
