import { expect, test } from "@playwright/test";
import { manifests } from "@helperutils/tools";

for (const { id, name } of manifests.filter(({ layout }) => layout === "generator")) {
  test(`${name}: has no input, and gives a new result each time`, async ({ page, request }) => {
    // A result made at build time would be the same for every visitor.
    expect(await (await request.get(`/tools/${id}`)).text()).toMatch(
      /<div[^>]*aria-label="Result"[^>]*><\/div>/,
    );
    await page.goto(`/tools/${id}`);
    const result = page.getByRole("region", { name: "Result" });
    await expect(result).not.toBeEmpty();
    await expect(page.getByRole("textbox")).toHaveCount(0);
    const seen = new Set([await result.textContent()]);
    for (let i = 0; i < 3; i++) {
      const before = await result.textContent();
      await page.getByRole("button", { name: "Generate again" }).click();
      await expect(result).not.toHaveText(before ?? "");
      seen.add(await result.textContent());
    }
    expect(seen.size).toBe(4);
  });
}
