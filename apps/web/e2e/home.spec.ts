import { expect, test } from "@playwright/test";

test("home page loads with the HelperUtils heading", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/HelperUtils/);
  await expect(page.getByRole("heading", { level: 1, name: "HelperUtils" })).toBeVisible();
  await expect(page.getByTestId("tool-count")).toBeVisible();
});
