import { describe, expect, it } from "vitest";
import { manifest } from "./manifest.js";
import tool from "./run.js";

const run = (input: string, dialect = "sql", keywords = "upper") =>
  tool.run(input, { dialect, keywords });

describe("SQL formatter", () => {
  it("lays out a query", () => {
    expect(run("select a,b from t where x=1 and y in (select 1);select 2")).toEqual({
      ok: true,
      output: `SELECT
  a,
  b
FROM
  t
WHERE
  x = 1
  AND y IN (
    SELECT
      1
  );

SELECT
  2`,
      note: "2 statements",
    });
  });

  it("changes keywords only as asked", () => {
    expect(run("Select A From t", "sql", "lower")).toMatchObject({
      output: "select\n  A\nfrom\n  t",
    });
    expect(run("Select A From t", "sql", "preserve")).toMatchObject({
      output: "Select\n  A\nFrom\n  t",
    });
  });

  it("knows the rules of each dialect", () => {
    expect(run("select a->>'b' from t where c = $1", "postgresql")).toMatchObject({ ok: true });
    expect(run("select [a b] from t", "transactsql")).toMatchObject({ ok: true });
    for (const { value } of manifest.options?.[1]?.choices ?? []) {
      expect(run("select 1", value), value).toMatchObject({ output: "SELECT\n  1" });
    }
  });

  it("explains what it can't read", () => {
    expect(run("select 'abc")).toEqual({
      ok: false,
      error:
        "Line 1, column 8: This can't be read as Standard SQL. Check it, or choose another dialect.",
    });
    expect(run("select (1")).toMatchObject({ ok: false, error: expect.stringMatching(/bracket/) });
  });

  it("shows nothing for empty input", () => {
    expect(run(" ")).toEqual({ ok: true, output: "" });
  });
});
