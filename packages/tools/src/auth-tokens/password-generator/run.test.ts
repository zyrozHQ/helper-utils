import { describe, expect, it } from "vitest";
import tool from "./run.js";

const run = (characters: string, length: string, count = "10") =>
  tool.run("", { characters, length, count }) as { output: string; note: string };

describe("Password generator", () => {
  it.each(["8", "20", "64"])(
    "makes different passwords of length %s with every group",
    (length) => {
      for (let round = 0; round < 20; round++) {
        const all = run("all", length).output.split("\n");
        expect(new Set(all).size).toBe(10);
        for (const password of all) {
          expect(password).toHaveLength(Number(length));
          for (const group of [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/])
            expect(password).toMatch(group);
          expect(password).not.toMatch(/\s/);
        }
      }
    },
  );

  it("keeps to the chosen characters", () => {
    expect(run("alphanumeric", "64").output).toMatch(/^[a-zA-Z\d\n]+$/);
    expect(run("clear", "64").output).not.toMatch(/[l1IoO0]/);
  });

  it("says how strong the choice is", () => {
    expect(run("all", "20").note).toBe("Strong: about 129 bits");
    expect(run("all", "12").note).toBe("Good: about 77 bits");
    expect(run("alphanumeric", "8").note).toBe("Weak, choose a longer one: about 47 bits");
  });

  it("refuses options it can't use", () => {
    expect(run("none", "20")).toEqual({ ok: false, error: "Choose which characters to use." });
    expect(run("all", "7")).toEqual({ ok: false, error: "Choose a length from 8 to 64." });
    expect(run("all", "20", "11")).toEqual({ ok: false, error: "Choose from 1 to 10 passwords." });
  });
});
