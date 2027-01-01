import { afterEach, describe, expect, it, vi } from "vitest";
import tool from "./run.js";

const run = (input: string, algorithm: string, encoding = "hex") =>
  tool.run(input, { algorithm, encoding });

describe("SHA-256 / SHA-512 hash generator", () => {
  afterEach(() => vi.unstubAllGlobals());

  // Values from FIPS 180-2 for "abc", and from the shasum command for "é".
  it.each([
    ["abc", "SHA-256", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"],
    ["é", "SHA-256", "4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c"],
    [
      "abc",
      "SHA-512",
      "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
    ],
    [
      "é",
      "SHA-512",
      "9e2ad28633f24451bd4f3c1cb20586a21a44c3aeedbdc01b9cc8fa72917ea7bd689c82b8bf1fef89b911cf8cc46fa2c1ccc10087b2094fd4d3350ecd88526a2c",
    ],
  ])("hashes %j with %s", async (input, algorithm, output) => {
    expect(await run(input, algorithm)).toMatchObject({ ok: true, output });
  });

  it("writes Base64, and says how many bytes were hashed", async () => {
    expect(await run("abc", "SHA-256", "base64")).toEqual({
      ok: true,
      output: "ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0=",
      note: "SHA-256 of 3 bytes",
    });
  });

  it("explains what it can't hash", async () => {
    expect(await run("a\ud800", "SHA-256")).toMatchObject({
      ok: false,
      error: expect.stringContaining("half of a character"),
    });
    vi.stubGlobal("crypto", {});
    expect(await run("abc", "SHA-256")).toMatchObject({
      ok: false,
      error: expect.stringContaining("https"),
    });
  });

  it("shows nothing for empty input", async () => {
    expect(await run("", "SHA-256")).toEqual({ ok: true, output: "" });
  });
});
