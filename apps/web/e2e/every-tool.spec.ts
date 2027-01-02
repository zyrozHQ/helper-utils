import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { manifests } from "@helperutils/tools";

/** Text, a picture or a preview: anything counts. `toBeEmpty` would only look for text. */
const expectResult = (place: Locator | Page) =>
  expect
    .poll(() =>
      place.getByRole("region", { name: "Result" }).evaluate((result) => result.childNodes.length),
    )
    .toBeGreaterThan(0);

/** Every built tool gets these tests, so a new tool needs no browser test for the basics. */
for (const { id, name, description } of manifests) {
  test(`${name}: its page works and is accessible`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`/tools/${id}`);
    await expect(page).toHaveTitle(`${name} | HelperUtils`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description);
    await expect(page.locator("[data-ready=true]")).toBeVisible();
    await expectResult(page);
    // Every option gives a result or a plain message, never a crash.
    for (const choice of await page.locator("button[aria-pressed]").all()) {
      await choice.click();
      await expect(page.getByTestId("status")).not.toHaveText(/^(Updating)?$/);
      await expect(page.getByTestId("status")).not.toContainText("Something went wrong");
    }
    for (const menu of await page.locator("[data-ready=true] select").all()) {
      for (const value of await menu
        .locator("option")
        .evaluateAll((all) => all.map((option) => (option as HTMLOptionElement).value))) {
        await menu.selectOption(value);
        await expect(page.getByTestId("status")).not.toHaveText(/^(Updating)?$/);
        await expect(page.getByTestId("status")).not.toContainText("Something went wrong");
      }
    }
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("every built tool opens in the workbench", async ({ page }) => {
  await page.goto("/workbench");
  await expect(page.locator("[data-ready=true]").first()).toBeVisible();
  for (const { name } of manifests) {
    await page
      .getByRole("navigation", { name: "Tools" })
      .getByRole("link", { name, exact: true })
      .click();
    const panel = page.getByRole("region", { name, exact: true });
    await expectResult(panel);
  }
});
