import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const tabs = (page: Page) => page.getByRole("group", { name: "Open tools" });
const panel = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const ready = (page: Page) => expect(page.locator("[data-ready=true]").first()).toBeVisible();

test("a tool's page moves the tool, with its input, into the workbench", async ({ page }) => {
  await page.goto("/json-yaml");
  await ready(page);
  await page.getByLabel("Input", { exact: true }).fill('{"mine":true}');
  await page.getByRole("link", { name: "Open in workbench" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(tabs(page).getByRole("button", { pressed: true })).toHaveText("JSON ↔ YAML");
  await expect(panel(page, "JSON ↔ YAML").getByLabel("Input")).toHaveValue('{"mine":true}');
  await expect(panel(page, "JSON ↔ YAML").getByRole("region", { name: "Result" })).toContainText(
    "mine: true",
  );
  // The tool the workbench starts with is still there beside it.
  await expect(tabs(page).getByRole("button", { name: "JSON formatter", exact: true })).toHaveCount(
    1,
  );

  await page.goBack();
  await expect(page).toHaveURL(/\/json-yaml$/);
});

test("a workbench tab opens its tool's own page, with its input", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await panel(page, "JSON formatter").getByLabel("Input").fill("[7]");
  await page.getByRole("link", { name: "Open JSON formatter on its own page" }).click();

  await expect(page).toHaveURL(/\/json-formatter$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("JSON formatter");
  // The workbench the browser came from can stay in the page, hidden, so look at what shows.
  await expect(page.getByLabel("Input", { exact: true }).filter({ visible: true })).toHaveValue(
    "[7]",
  );
});

test("each tool page tells search engines its own address and details", async ({ page }) => {
  await page.goto("/json-yaml");
  await expect(page).toHaveTitle("JSON ↔ YAML | HelperUtils");
  const canonical = page.locator('link[rel="canonical"]');
  await expect(canonical).toHaveAttribute("href", /\/json-yaml$/);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/json-yaml$/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "JSON ↔ YAML");
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}",
  ) as { "@type"?: string; name?: string; url?: string };
  expect(data).toMatchObject({ "@type": "WebApplication", name: "JSON ↔ YAML" });
  expect(data.url).toMatch(/\/json-yaml$/);

  await page.goto("/");
  // The workbench's address is the site's own, with no tool in it.
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /^https?:\/\/[^/]+\/?$/,
  );
});

test("the sitemap lists the workbench and every tool page", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  expect(urls).toHaveLength(26);
  expect(urls).toEqual(expect.arrayContaining([expect.stringMatching(/\/json-yaml$/)]));

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Allow: \//);
  expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
});
