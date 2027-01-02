import { expect, test } from "@playwright/test";

test("the cron builder keeps its boxes and the expression in step", async ({ page }) => {
  await page.goto("/tools/cron-expression-builder");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  const expression = page.getByLabel("Cron expression");
  const result = page.getByRole("region", { name: "Result" });
  await expect(page.getByLabel("Hour", { exact: true })).toHaveValue("9-17");

  await page.getByRole("button", { name: "Weekdays at 09:00" }).click();
  await expect(expression).toHaveValue("0 9 * * 1-5");
  await expect(result).toContainText("At 09:00, on Monday to Friday");

  const hour = page.getByLabel("Hour", { exact: true });
  await hour.fill("");
  await expect(hour).toHaveValue(""); // Not "*", which would get in the way of typing.
  await expect(expression).toHaveValue("0 * * * 1-5");
  await hour.pressSequentially("18");
  await expect(expression).toHaveValue("0 18 * * 1-5");
  await expect(result).toContainText("At 18:00");

  await expression.fill("0 25 * * *");
  await expect(page.getByTestId("status")).toContainText("The hour can't be 25");
});

test("the status reference lists every code, and filters as you type", async ({ page }) => {
  await page.goto("/tools/http-status-code-reference");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await expect(page.getByTestId("status")).toHaveText(/^6\d status codes$/);
  await page.getByLabel("Search").fill("too many");
  await expect(page.getByRole("term")).toHaveText(["429 Too Many Requests"]);
  await page.getByLabel("Search").fill("banana");
  await expect(page.getByTestId("status")).toContainText("No status code matches that.");
});
