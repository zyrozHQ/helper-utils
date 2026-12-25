import { expect, test } from "@playwright/test";

// AC-11
test("home page lists the tools, each with a link to its page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/HelperUtils/);
  await expect(page.getByRole("heading", { level: 1, name: "HelperUtils" })).toBeVisible();
  await expect(page.getByTestId("tool-count")).toHaveText("1 tool available.");

  await page.getByRole("link", { name: "JSON formatter" }).click();
  await expect(page).toHaveURL("/json-formatter");
  await expect(page.getByRole("heading", { level: 1, name: "JSON formatter" })).toBeVisible();
});
