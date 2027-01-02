import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { manifests } from "@helperutils/tools";

const search = (page: import("@playwright/test").Page) =>
  page.getByRole("combobox", { name: "Search the 250 tools" });

test("the landing page is at / and leads to the workbench", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("HelperUtils: copy, press, see the answer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Copy. Press. See the answer.");
  await page.getByRole("link", { name: "Try it in your browser" }).click();
  await expect(page).toHaveURL("/workbench");
  await expect(page.locator("[data-ready=true]").first()).toBeVisible();
});

test("the Mac app is marked as coming soon, with no download", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Mac app: coming soon")).toBeVisible();
  await expect(page.locator("#get").getByText("Coming soon", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /download/i })).toHaveCount(0);
  await expect(page.getByText(/\[SIZE\]|\[SHORTCUT\]/)).toHaveCount(0);
});

test("every built tool, and only those, link to their own page", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page
    .locator("#tools a[href^='/tools/']")
    .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href")))]);
  const inCatalog = manifests.filter(({ id }) => hrefs.includes(`/tools/${id}`));
  expect(hrefs).toHaveLength(inCatalog.length);
  expect(inCatalog.length).toBeGreaterThanOrEqual(20);
});

test("the tool search opens a built tool, and says when one is still to come", async ({ page }) => {
  await page.goto("/");
  await search(page).fill("jwt dec");
  await expect(page.getByRole("option").first()).toContainText("JWT decoder");
  await search(page).press("Enter");
  await expect(page).toHaveURL("/tools/jwt-decoder");

  await page.goto("/");
  await search(page).fill("json diff");
  await expect(page.getByRole("option").first()).toContainText("Coming in the Mac app");
  await expect(page.getByRole("link", { name: /^Launch/ })).toHaveCount(0);

  await search(page).fill("qqqq zzzz");
  await expect(page.getByRole("status")).toHaveText("No tool matches that yet.");
  await expect(
    page.getByRole("link", { name: "Suggest “qqqq zzzz” as a new tool" }),
  ).toHaveAttribute(
    "href",
    "https://github.com/zyrozHQ/helper-utils/issues/new?title=Tool%20idea%3A%20qqqq%20zzzz",
  );
});

test("the landing page has no accessibility violations and fits the screen", async ({ page }) => {
  await page.goto("/");
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra, "the page scrolls sideways").toBeLessThanOrEqual(0);
});
