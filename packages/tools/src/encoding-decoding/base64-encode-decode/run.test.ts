import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (input: string, mode: string) => tool.run(input, { mode });

describe("Base64 encode / decode", () => {
  it.each([
    ["Hello", "SGVsbG8="],
    ["é தமிழ் 😀", "w6kg4K6k4K6u4K6/4K604K+NIPCfmIA="],
    ["\ufeffa\n", "77u/YQo="],
  ])("encodes %j and gets it back", (text, base64) => {
    expect(run(text, "encode")).toMatchObject({ ok: true, output: base64 });
    expect(run(base64, "decode")).toMatchObject({ ok: true, output: text });
  });

  it("encodes for addresses, and decodes that too", () => {
    expect(run("a?b>c~~", "encode-url")).toMatchObject({ output: "YT9iPmN-fg" });
    expect(run("YT9iPmN-fg", "decode")).toMatchObject({ output: "a?b>c~~" });
  });

  it("ignores spaces and line breaks when decoding, and says how much went in and out", () => {
    expect(run(" SGVs\nbG8= ", "decode")).toEqual({
      ok: true,
      output: "Hello",
      note: "5 bytes of text",
    });
    expect(run("Hello", "encode")).toMatchObject({ note: "5 bytes in, 8 characters out" });
  });

  it("handles long text", () => {
    const text = "aé".repeat(200_000);
    const encoded = run(text, "encode") as { output: string };
    expect((run(encoded.output, "decode") as { output: string }).output === text).toBe(true);
  });

  it("explains input that isn't Base64, or isn't text", () => {
    expect(run("not base64!", "decode")).toEqual({
      ok: false,
      error: "This isn't Base64: it can't contain the character !.",
    });
    expect(run("SGVsb", "decode")).toEqual({
      ok: false,
      error: "This Base64 is incomplete: at least one character is missing.",
    });
    expect(run("/////w==", "decode")).toEqual({
      ok: false,
      error: "This is valid Base64, but it holds binary data such as an image, not text.",
    });
  });

  it("shows nothing for empty input", () => {
    expect(run("", "encode")).toEqual({ ok: true, output: "" });
    expect(run(" ", "decode")).toEqual({ ok: true, output: "" });
  });
});
