import { afterEach, describe, expect, it, vi } from "vitest";
import { pick, randomBelow } from "./random.js";

describe("random numbers", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("reach every value below the limit and none above", () => {
    const seen = new Set(Array.from({ length: 2000 }, () => randomBelow(10)));
    expect([...seen].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect("abc").toContain(pick("abc"));
  });

  it("draw again instead of favouring low values", () => {
    const draws = [2 ** 32 - 1, 7]; // 2^32 - 1 is in the uneven end for a limit of 10.
    vi.stubGlobal("crypto", {
      getRandomValues: (array: Uint32Array) => array.fill(draws.shift() ?? 0),
    });
    expect(randomBelow(10)).toBe(7);
  });
});
