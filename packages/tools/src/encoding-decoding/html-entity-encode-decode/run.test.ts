import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (input: string, mode: string) => tool.run(input, { mode });

describe("HTML entity encode / decode", () => {
  it("encodes only what has a meaning in HTML", () => {
    expect(run(`<a href="x">Tom & Zoë's</a>`, "encode")).toEqual({
      ok: true,
      output: "&lt;a href=&quot;x&quot;&gt;Tom &amp; Zoë&#39;s&lt;/a&gt;",
      note: "8 characters encoded",
    });
  });

  it("encodes every character outside ASCII when asked", () => {
    expect(run("é<😀", "encode-all")).toMatchObject({ output: "&#xe9;&lt;&#x1f600;" });
  });

  it.each(["encode", "encode-all"])("gets text back after %s", (mode) => {
    const text = `<p title="a&amp;b">தமிழ் 😀 © &copy; it's</p>`;
    const { output } = run(text, mode) as { output: string };
    expect(run(output, "decode")).toMatchObject({ ok: true, output: text });
  });

  it("decodes names and numbers", () => {
    expect(run("&copy; &euro; &#8364; &#x20AC; &hellip; &NotEqualTilde;", "decode")).toMatchObject({
      output: "© € € € … ≂̸",
    });
  });

  it("explains an entity that doesn't exist", () => {
    expect(run("a &nosuch; b", "decode")).toEqual({
      ok: false,
      error: "Character 3: &nosuch; isn't an HTML entity. Write a plain & as &amp;.",
    });
    expect(run("&#x110000;", "decode")).toEqual({
      ok: false,
      error: "Character 1: &#x110000; isn't an HTML entity. Write a plain & as &amp;.",
    });
    // A plain & on its own is normal in text.
    expect(run("a & b", "decode")).toMatchObject({ ok: true, output: "a & b" });
  });

  it("shows nothing for empty input", () => {
    expect(run("", "decode")).toEqual({ ok: true, output: "" });
  });
});
