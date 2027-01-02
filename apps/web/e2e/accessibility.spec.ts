import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { expectStoredTheme } from "./stored-theme";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** The site ignores the system's theme, so the light projects switch and then load the page. */
async function open(page: Page, path: string, theme: string) {
  await page.goto(path);
  if (theme === "light" && (await isDark(page))) {
    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expectStoredTheme(page, "light");
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
  }
}

async function isDark(page: Page) {
  // The stored theme is read just after the page starts.
  await page.waitForTimeout(100);
  return page.getByRole("button", { name: "Switch to light theme" }).isVisible();
}

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra, "the page scrolls sideways").toBeLessThanOrEqual(0);
}

// AC-12
test("pages have no accessibility violations", async ({ page, colorScheme }) => {
  const theme = colorScheme ?? "dark";
  await open(page, "/workbench", theme);
  await expectNoViolations(page);
  await open(page, "/tools/no-such-tool", theme);
  await expectNoViolations(page);
  await open(page, "/tools/json-formatter", theme);
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await expectNoViolations(page);
  const input = page.getByLabel("Input", { exact: true });
  await input.fill('{"a": 1,}');
  await expect(page.getByTestId("status")).toContainText("Remove the comma");
  await expectNoViolations(page);
  await input.fill(`{"${"long".repeat(200)}":"مرحبا ${"x".repeat(500)}"}`);
  await expect(page.getByTestId("status")).toContainText("Valid JSON");
  await expectNoViolations(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await expectNoViolations(page);
});

// AC-12
test("every control works from the keyboard, in reading order", async ({ page, colorScheme }) => {
  await open(page, "/tools/json-formatter", colorScheme ?? "dark");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await page.locator("body").press("Tab");
  const names: string[] = [];
  for (let i = 0; i < 12; i++) {
    const focused = page.locator(":focus");
    names.push(
      await focused.evaluate(
        (e) =>
          e.getAttribute("aria-label") ??
          (e instanceof HTMLTextAreaElement ? "Input" : e.textContent),
      ),
    );
    const outline = await focused.evaluate((e) => getComputedStyle(e).outlineStyle);
    expect(outline, names.at(-1)).toBe("solid");
    if (names.at(-1) === "Minify") await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
  }
  expect(names).toEqual([
    "HelperUtils home",
    expect.stringMatching(/^Find a tool, or paste anything/),
    expect.stringMatching(/^Switch to (light|dark) theme$/),
    "Open in workbench",
    "Format",
    "Minify",
    "Sort keys",
    "Sample",
    "Clear",
    "Input",
    "Copy",
    "Result",
  ]);
  expect(await page.getByRole("region", { name: "Result" }).textContent()).not.toContain("\n");
  await expect(page.getByRole("button", { name: "Minify" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("controls are big enough to touch", async ({ page, isMobile, colorScheme }) => {
  test.skip(!isMobile, "only phones need 44px");
  await open(page, "/tools/json-formatter", colorScheme ?? "dark");
  for (const button of await page.getByRole("button").all()) {
    const box = await button.boundingBox();
    expect(box?.height, (await button.textContent()) ?? "").toBeGreaterThanOrEqual(44);
  }
  await page.setViewportSize({ width: 320, height: 640 });
  const sample = await page.getByRole("button", { name: "Sample" }).boundingBox();
  const clear = await page.getByRole("button", { name: "Clear" }).boundingBox();
  expect(clear?.y, "Clear stays beside Sample").toBe(sample?.y);

  await page.goto("/tools/no-such-tool");
  const link = await page.getByRole("link", { name: "See all tools" }).boundingBox();
  expect(link?.height).toBeGreaterThanOrEqual(44);
});
