import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { expectStoredTheme } from "./stored-theme";

const DARK = "rgb(18, 19, 25)";
const LIGHT = "rgb(233, 235, 241)";
const toLight = (page: Page) => page.getByRole("button", { name: "Switch to light theme" });
const toDark = (page: Page) => page.getByRole("button", { name: "Switch to dark theme" });

// AC-10
test("is dark at first, and remembers a switch to light on every page", async ({ page }) => {
  await page.goto("/workbench");
  await expect(page.locator("body")).toHaveCSS("background-color", DARK);
  await toLight(page).click();
  await expect(page.locator("body")).toHaveCSS("background-color", LIGHT);
  await expectStoredTheme(page, "light");

  await page.reload();
  await expect(page.locator("body")).toHaveCSS("background-color", LIGHT);
  await page.goto("/tools/json-formatter");
  await expect(page.locator("body")).toHaveCSS("background-color", LIGHT);
  await toDark(page).click();
  await expect(page.locator("body")).toHaveCSS("background-color", DARK);
});

// EC-6
test("still switches when the device refuses storage", async ({ page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException("refused", "SecurityError");
    };
  });
  await page.goto("/workbench");
  await toLight(page).click();
  await expect(page.locator("body")).toHaveCSS("background-color", LIGHT);
});

test("a click wins over a stored theme that arrives later", async ({ page }) => {
  await page.goto("/workbench");
  await toLight(page).click();
  await expectStoredTheme(page, "light");
  await page.addInitScript(() => {
    const get = IDBObjectStore.prototype.get;
    // Holds back the answer until the test asks for it.
    IDBObjectStore.prototype.get = function (key) {
      const request = get.call(this, key);
      const add = request.addEventListener.bind(request);
      request.addEventListener = (type: string, listener: EventListenerOrEventListenerObject) =>
        add(type, (event: Event) => {
          window.addEventListener("release", () =>
            typeof listener === "function" ? listener(event) : listener.handleEvent(event),
          );
          document.documentElement.dataset.held = "true";
        });
      return request;
    };
  });
  await page.reload();
  await expect(page.locator("html[data-held=true]")).toBeAttached();
  await toLight(page).click();
  await toDark(page).click();
  await page.evaluate(() => window.dispatchEvent(new Event("release")));
  await page.waitForTimeout(200);
  await expect(page.locator("body")).toHaveCSS("background-color", DARK);
});
