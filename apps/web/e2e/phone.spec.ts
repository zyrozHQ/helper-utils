import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { manifests } from "@helperutils/tools";

test.use({ viewport: { width: 390, height: 760 }, hasTouch: true });

const bar = (page: Page, name: "Tools" | "History") =>
  page.getByRole("group", { name: "Bottom bar" }).getByRole("button", { name });
const list = (page: Page) => page.getByRole("navigation", { name: "Tools" });

async function start(page: Page) {
  await page.goto("/workbench");
  await expect(page.locator("[data-ready=true]").first()).toBeVisible();
}

/** Nothing sticks out of the page or of the tool's panel, in either direction for the page. */
async function expectFits(page: Page, what: string) {
  const sizes = await page.evaluate(() => {
    const root = document.documentElement;
    const runner = [...document.querySelectorAll("main section[data-active=true] > *")];
    return {
      sideways: root.scrollWidth - root.clientWidth,
      down: root.scrollHeight - root.clientHeight,
      tool: Math.max(0, ...runner.map((e) => e.scrollWidth - e.clientWidth)),
    };
  });
  expect(sizes, what).toEqual({ sideways: 0, down: 0, tool: 0 });
}

test("one tool fills the screen, and the list opens from the bottom bar", async ({ page }) => {
  await start(page);
  await expect(list(page)).toBeHidden();
  const tool = await page
    .getByRole("region", { name: "JSON formatter", exact: true })
    .boundingBox();
  expect(tool?.width).toBe(390);
  expect(tool?.height).toBeGreaterThan(560);
  await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeInViewport();

  await bar(page, "Tools").tap();
  await expect(list(page)).toBeVisible();
  await expect(page.getByRole("region", { name: "JSON formatter", exact: true })).toBeHidden();
  await expectFits(page, "the list");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
  await list(page).getByRole("link", { name: "JWT decoder" }).tap();
  await expect(list(page)).toBeHidden();
  await expect(page.getByRole("region", { name: "JWT decoder", exact: true })).toBeVisible();
  await expect(page.locator(":focus")).toHaveText("JWT decoder");

  await bar(page, "History").tap();
  await expect(page.getByLabel("Search history")).toBeVisible();
  await expectFits(page, "the history");
  await bar(page, "History").tap(); // Again to go back.
  await expect(page.getByRole("region", { name: "JWT decoder", exact: true })).toBeVisible();
});

for (const width of [390, 320]) {
  test(`no tool scrolls sideways at ${width} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await start(page);
    for (const { name } of manifests) {
      await bar(page, "Tools").tap();
      await list(page).getByRole("link", { name, exact: true }).tap();
      const panel = page.getByRole("region", { name, exact: true });
      await expect(panel.getByTestId("status")).not.toHaveText("Updating");
      await expectFits(page, name);
    }
  });
}
