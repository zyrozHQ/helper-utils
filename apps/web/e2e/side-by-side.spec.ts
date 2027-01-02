import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const list = (page: Page) => page.getByRole("navigation", { name: "Tools" });
const tab = (page: Page, name: string) =>
  page.getByRole("group", { name: "Open tools" }).getByRole("button", { name, exact: true });
const shownTabs = (page: Page) =>
  page.getByRole("group", { name: "Open tools" }).getByRole("button", { pressed: true });
const panel = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const split = (page: Page) => page.getByRole("button", { name: "Side by side" });
const openTool = (page: Page, name: string) =>
  list(page).getByRole("link", { name, exact: true }).first().click();

const JSON_TOOL = "JSON formatter";
const BASE64 = "Base64 encode / decode";
const JWT = "JWT decoder";

async function start(page: Page) {
  await page.goto("/workbench");
  await expect(page.locator("[data-ready=true]").first()).toBeVisible();
}

/** Waits until the session on the device has these tabs. */
async function expectSavedTabs(page: Page, tabs: string[]) {
  const read = () =>
    page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const open = indexedDB.open("helperutils");
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const get = open.result.transaction("session").objectStore("session").get("last");
            get.onsuccess = () => {
              open.result.close();
              resolve((get.result as { tabs: string[] } | undefined)?.tabs);
            };
          };
        }),
    );
  await expect.poll(read).toEqual(tabs);
}

test("places two tools side by side when asked, and never at first", async ({ page }) => {
  await start(page);
  await expect(split(page)).toHaveAttribute("aria-pressed", "false");
  await split(page).click();
  await expect(page.getByText("Choose a second tool")).toBeVisible();
  await openTool(page, BASE64);
  await expect(panel(page, JSON_TOOL)).toBeVisible();
  await expect(panel(page, BASE64)).toBeVisible();
  const [left, right] = [
    await panel(page, JSON_TOOL).boundingBox(),
    await panel(page, BASE64).boundingBox(),
  ];
  expect(Math.abs((left?.width ?? 0) - (right?.width ?? 0))).toBeLessThan(3);
  expect(left?.y).toBe(right?.y);
  expect((left?.x ?? 0) + (left?.width ?? 0)).toBeLessThanOrEqual((right?.x ?? 0) + 1);

  // A third tool takes the side that was used last, and the hidden one keeps its input.
  await panel(page, JSON_TOOL).getByLabel("Input").fill("[42]");
  await openTool(page, JWT);
  await expect(shownTabs(page)).toHaveText([BASE64, JWT]);
  await expect(panel(page, JSON_TOOL)).toBeHidden();
  await tab(page, JSON_TOOL).click();
  await expect(shownTabs(page)).toHaveText([JSON_TOOL, BASE64]);
  await expect(panel(page, JSON_TOOL).getByLabel("Input")).toHaveValue("[42]");

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);

  // Closing one of the two brings the hidden tab in; closing all ends the split.
  await page.getByRole("button", { name: `Close ${BASE64}` }).click();
  await expect(shownTabs(page)).toHaveText([JSON_TOOL, JWT]);
  await page.getByRole("button", { name: `Close ${JSON_TOOL}` }).click();
  await expect(page.getByText("Choose a second tool")).toBeVisible();
  await split(page).click();
  await expect(page.getByText("Choose a second tool")).toBeHidden();
  await expect(panel(page, JWT)).toBeVisible();
});

test("pins tools to the top of the list", async ({ page }) => {
  await start(page);
  await expect(list(page).getByRole("region", { name: "Pinned" })).toHaveCount(0);
  await openTool(page, JWT);
  await page.getByRole("button", { name: `Pin ${JWT}` }).click();
  await tab(page, JSON_TOOL).click();
  await page.getByRole("button", { name: `Pin ${JSON_TOOL}` }).click();
  const pinned = list(page).getByRole("region", { name: "Pinned" });
  await expect(pinned.getByRole("link")).toHaveText([JWT, JSON_TOOL]);
  await expect(list(page).getByRole("link").first()).toHaveText(JWT);
  await page.getByRole("button", { name: `Pin ${JSON_TOOL}` }).click();
  await expect(pinned.getByRole("link")).toHaveText([JWT]);
});

test("brings back pins, theme, tabs and the split after closing the page", async ({
  page,
  context,
}) => {
  await start(page);
  await openTool(page, JWT);
  await openTool(page, BASE64);
  await page.getByRole("button", { name: `Pin ${BASE64}` }).click();
  await tab(page, JSON_TOOL).click();
  await split(page).click();
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expectSavedTabs(page, ["json-formatter", "jwt-decoder", "base64-encode-decode"]);
  await expect(shownTabs(page)).toHaveText([JSON_TOOL, JWT]);
  await page.waitForTimeout(200);
  await page.close();

  const again = await context.newPage();
  await start(again);
  await expect(tab(again, BASE64)).toBeVisible();
  await expect(shownTabs(again)).toHaveText([JSON_TOOL, JWT]);
  await expect(list(again).getByRole("region", { name: "Pinned" })).toHaveText(`Pinned${BASE64}`);
  await expect(again.locator("html")).toHaveAttribute("data-theme", "light");
  // A tab that wasn't on screen loads when it is chosen.
  await tab(again, BASE64).click();
  await expect(panel(again, BASE64).getByRole("region", { name: "Result" })).not.toBeEmpty();
});

test("keeps the theme of a device that has the first version of the database", async ({ page }) => {
  await page.route("**/seed", (route) => route.fulfill({ contentType: "text/html", body: "ok" }));
  await page.goto("/seed");
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("helperutils", 1);
        open.onerror = () => reject(open.error);
        open.onupgradeneeded = () => {
          open.result.createObjectStore("settings").put("light", "theme");
        };
        open.onsuccess = () => {
          open.result.close();
          resolve();
        };
      }),
  );
  await start(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await openTool(page, JWT);
  await expectSavedTabs(page, ["json-formatter", "jwt-decoder"]);
});

test("works for this visit when the device refuses storage", async ({ page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException("refused", "SecurityError");
    };
  });
  await start(page);
  await openTool(page, JWT);
  await page.getByRole("button", { name: `Pin ${JWT}` }).click();
  await expect(list(page).getByRole("region", { name: "Pinned" })).toContainText(JWT);
});
