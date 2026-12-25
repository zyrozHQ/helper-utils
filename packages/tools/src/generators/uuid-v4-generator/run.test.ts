import { afterEach, describe, expect, it, vi } from "vitest";
import tool from "./run.js";

const run = (count: string, style = "lower") =>
  tool.run("", { count, style }) as { output: string; note: string };

describe("UUID v4 generator", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("makes as many different version 4 UUIDs as asked", () => {
    const { output, note } = run("1000");
    const all = output.split("\n");
    expect(new Set(all).size).toBe(1000);
    for (const id of all) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
    expect(note).toBe("1,000 UUIDs");
  });

  it("writes them in other styles", () => {
    expect(run("1", "upper").output).toMatch(/^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/);
    expect(run("1", "plain").output).toMatch(/^[0-9a-f]{32}$/);
  });

  it("takes its randomness from the secure generator only", () => {
    vi.stubGlobal("crypto", { getRandomValues: (array: Uint32Array) => array.fill(0xffffffff) });
    expect(run("1").output).toBe("ffffffff-ffff-4fff-bfff-ffffffffffff");
  });

  it("refuses a number it can't make", () => {
    for (const count of ["0", "1001", "x"]) {
      expect(run(count)).toEqual({ ok: false, error: "Choose from 1 to 1,000 UUIDs." });
    }
  });
});
