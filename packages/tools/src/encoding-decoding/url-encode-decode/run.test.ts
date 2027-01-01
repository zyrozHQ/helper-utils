import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (input: string, mode: string) => tool.run(input, { mode });

describe("URL encode / decode", () => {
  it.each([
    ["a b&c=d/é?", "a%20b%26c%3Dd%2F%C3%A9%3F"],
    ["1+1 தமிழ் 😀", "1%2B1%20%E0%AE%A4%E0%AE%AE%E0%AE%BF%E0%AE%B4%E0%AF%8D%20%F0%9F%98%80"],
  ])("encodes %j and gets it back", (text, encoded) => {
    expect(run(text, "encode")).toMatchObject({ ok: true, output: encoded });
    expect(run(encoded, "decode")).toMatchObject({ ok: true, output: text });
  });

  it("keeps the parts of a whole address, and doesn't encode it twice", () => {
    expect(run("https://example.com/a b?q=é&x=1#top", "encode-address")).toMatchObject({
      output: "https://example.com/a%20b?q=%C3%A9&x=1#top",
    });
    expect(run("https://example.com/a%20b?q=100%", "encode-address")).toMatchObject({
      output: "https://example.com/a%20b?q=100%25",
    });
  });

  it("reads + as a space when decoding", () => {
    expect(run("a+b%2Bc", "decode")).toMatchObject({ output: "a b+c" });
  });

  it("explains broken input", () => {
    expect(run("é 100% sure", "decode")).toEqual({
      ok: false,
      error: "Character 6: % must be followed by two of 0-9 and A-F. Write a plain % as %25.",
    });
    expect(run("ab%FF", "decode")).toEqual({
      ok: false,
      error: "The % codes here don't stand for UTF-8 text.",
    });
    expect(run("a\ud800", "encode")).toEqual({
      ok: false,
      error: "This text holds half of a character, such as part of an emoji. Remove it.",
    });
  });

  it("shows nothing for empty input", () => {
    expect(run("", "encode")).toEqual({ ok: true, output: "" });
  });
});
