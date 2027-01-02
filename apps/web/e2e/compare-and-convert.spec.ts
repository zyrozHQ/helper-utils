import { expect, test } from "@playwright/test";

test("a slow regex is stopped, and the page stays alive meanwhile", async ({ page }) => {
  await page.goto("/tools/regex-tester");
  const result = page.getByRole("region", { name: "Result" });
  await expect(result).toContainText('Group 1 (user): "asha"');

  await page.getByLabel("Text", { exact: true }).fill(`${"a".repeat(40)}b`);
  await page.getByLabel("Pattern").fill("(a+)+$");
  await expect(page.getByTestId("status")).toHaveText("Updating");
  // The page answers at once, although the regex would run for years.
  const started = Date.now();
  await page.evaluate(() => new Promise(requestAnimationFrame));
  expect(Date.now() - started).toBeLessThan(500);
  await expect(page.getByTestId("status")).toContainText("Stopped after 2 seconds");

  await page.getByLabel("Pattern").fill("a{40}");
  await expect(page.getByTestId("status")).toHaveText("1 match");
});

test("the text diff takes two inputs and marks the changes", async ({ page }) => {
  await page.goto("/tools/text-diff-checker");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await page.getByLabel("Original").fill("one\ntwo");
  await page.getByLabel("Changed").fill("one\n2");
  const result = page.getByRole("region", { name: "Result" });
  await expect(result.locator("div")).toHaveText(["one", "- two", "+ 2"]);
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.getByLabel("Original")).toHaveValue("");
  await expect(page.getByLabel("Changed")).toHaveValue("");
});

test("the color converter shows the color", async ({ page }) => {
  await page.goto("/tools/color-converter");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await page.getByLabel("Color", { exact: true }).fill("oklch(0.628 0.2577 29.23)");
  await expect(page.getByTestId("swatch")).toHaveCSS("background-color", "rgb(255, 0, 0)");
  await page.getByLabel("Show").selectOption("hsl");
  await expect(page.getByTestId("swatch")).toHaveCSS("background-color", "rgb(255, 0, 0)");
});

test("switching direction swaps the sample, but keeps what the user typed", async ({ page }) => {
  await page.goto("/tools/json-to-yaml");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  const input = page.getByLabel("Input", { exact: true });
  const result = page.getByRole("region", { name: "Result" });
  await expect(input).toHaveValue(/^\{"service":"billing"/);
  await expect(result).toContainText("service: billing");

  // The JSON sample gives way to a YAML one, so the example still matches.
  await page.getByRole("button", { name: "YAML to JSON" }).click();
  await expect(input).toHaveValue(/^service: billing\n/);
  await expect(result).toContainText('"service": "billing"');
  await page.getByRole("button", { name: "Sample" }).click();
  await expect(input).toHaveValue(/^service: billing\n/);

  // Text the user gave stays when the direction changes.
  await input.fill("name: mine\n");
  await page.getByRole("button", { name: "JSON to YAML" }).click();
  await expect(input).toHaveValue("name: mine\n");
});

test("Decode starts from an encoded sample", async ({ page }) => {
  await page.goto("/tools/base64-encode-decode");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await page.getByRole("button", { name: "Decode", exact: true }).click();
  await expect(page.getByLabel("Input", { exact: true })).toHaveValue(
    "SGVsbG8gZnJvbSBIZWxwZXJVdGlscw==",
  );
  await expect(page.getByRole("region", { name: "Result" })).toContainText(
    "Hello from HelperUtils",
  );
});
