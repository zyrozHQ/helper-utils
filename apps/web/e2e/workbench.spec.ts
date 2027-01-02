import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const tools = (page: Page) => page.getByRole("navigation", { name: "Tools" });
const tabs = (page: Page) => page.getByRole("group", { name: "Open tools" });
const panel = (page: Page, name = "JSON formatter") =>
  page.getByRole("region", { name, exact: true });

async function open(page: Page) {
  await page.goto("/workbench");
  await expect(page.locator("[data-ready=true]").first()).toBeVisible();
}

test("opens on one screen with one tool and its result", async ({ page }) => {
  await open(page);
  await expect(page).toHaveTitle(/HelperUtils/);
  await expect(tabs(page).getByRole("button", { pressed: true })).toHaveText("JSON formatter");
  await expect(panel(page).getByRole("region", { name: "Result" })).toContainText('"billing"');
  const fits = await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight);
  expect(fits, "the page fits on one screen").toBe(true);
});

test("lists the full catalog with a filter, and marks tools that aren't built", async ({
  page,
}) => {
  await open(page);
  const list = tools(page);
  await expect(list.getByRole("button", { expanded: true }).first()).toHaveText(/^JSON40$/);
  await expect(list.locator("section")).toHaveCount(25);
  await expect(list.getByRole("listitem").filter({ hasText: "JSON validator" })).toContainText(
    "Planned",
  );

  const filter = page.getByLabel("Tools", { exact: true }).and(page.getByRole("searchbox"));
  await filter.fill("pretty json"); // An alias, with its words in another order.
  await expect(list.getByRole("link")).toHaveText(["JSON formatter"]);
  await filter.fill("argon2");
  await expect(list.getByRole("listitem")).toHaveText(["Argon2 hash / verifyPlanned"]);
  await filter.fill("no such thing");
  await expect(list).toContainText("No tool matches that.");
  await filter.fill("");
  await list.getByRole("button", { name: /^Databases/ }).click();
  await expect(list.getByText("Redis command builder")).toBeVisible();
});

test("keeps the input of a tab, closes tabs and opens them again", async ({ page }) => {
  await open(page);
  await panel(page).getByLabel("Input").fill("[1]");
  await tools(page).getByRole("link", { name: "JSON formatter" }).click();
  await expect(tabs(page).getByRole("button", { name: "JSON formatter", exact: true })).toHaveCount(
    1,
  );
  await expect(panel(page).getByLabel("Input")).toHaveValue("[1]");
  await page.getByRole("button", { name: "Close JSON formatter" }).click();
  await expect(page.getByText("No tool is open")).toBeVisible();
  await tools(page).getByRole("link", { name: "JSON formatter" }).click();
  await expect(panel(page).getByRole("region", { name: "Result" })).toContainText('"billing"');
});

test("copies with one click, and gives the same result as the tool's page", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const text = '{"b":[1.0,{"x":"é"}],"a":12345678901234567890}';
  const results: string[] = [];
  for (const address of ["/workbench", "/tools/json-formatter"]) {
    await page.goto(address);
    await expect(page.locator("[data-ready=true]")).toBeVisible();
    await page.getByLabel("Input", { exact: true }).fill(text);
    await page.getByRole("button", { name: "Sort keys" }).click();
    await page.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(page.getByTestId("status")).toHaveText("Copied");
    results.push(await page.evaluate(() => navigator.clipboard.readText()));
  }
  expect(results[0]).toContain("12345678901234567890");
  expect(results[0]).toBe(results[1]);
});

test("a tool in the list links to its own page", async ({ page }) => {
  await page.goto("/workbench");
  await expect(tools(page).getByRole("link", { name: "JSON formatter" })).toHaveAttribute(
    "href",
    "/tools/json-formatter",
  );
});
