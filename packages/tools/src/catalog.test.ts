import { describe, expect, it } from "vitest";
import { catalog, manifests } from "./index.js";

describe("catalog", () => {
  it("lists 1,000 tools in 25 categories, each name once per category", () => {
    expect(catalog).toHaveLength(25);
    for (const category of catalog) expect(new Set(category.tools).size, category.id).toBe(40);
  });

  it.each(manifests)("holds $name in its category", ({ name, category }) => {
    expect(catalog.find(({ id }) => id === category)?.tools).toContain(name);
  });
});
