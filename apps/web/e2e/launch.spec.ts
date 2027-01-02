import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { manifests } from "@helperutils/tools";

const panel = (page: Page, name: string) => page.getByRole("region", { name, exact: true });

/** Presses Tab through the whole page. Gives the visible controls that never had the focus. */
async function missedByTab(page: Page): Promise<string[]> {
  const total = await page.evaluate(() => {
    const controls = document.querySelectorAll<HTMLElement>(
      "a[href], button, input, select, textarea, summary, [onclick], [role=button]",
    );
    const reachable = [...controls].filter(
      (e) => e.checkVisibility() && !(e as HTMLButtonElement).disabled,
    );
    reachable.forEach((e) => (e.dataset.missed = "true"));
    addEventListener("focusin", ({ target }) => delete (target as HTMLElement).dataset.missed);
    return reachable.length;
  });
  for (let i = 0; i < total + 10; i++) await page.keyboard.press("Tab");
  return page
    .locator("[data-missed]")
    .evaluateAll((all) => all.map((e) => e.outerHTML.slice(0, 120)));
}

test("Tab reaches every control of every tool", async ({ page }) => {
  for (const { id } of manifests) {
    await page.goto(`/tools/${id}`);
    await expect(page.locator("[data-ready=true]")).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeEnabled();
    expect(await missedByTab(page), id).toEqual([]);
  }
});

test("Tab reaches every control of the workbench", async ({ page }) => {
  await page.goto("/workbench");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  expect(await missedByTab(page)).toEqual([]);
  await page.getByRole("button", { name: "History" }).press("Enter");
  await expect(page.getByLabel("Keep JWTs too")).toBeEnabled();
  expect(await missedByTab(page)).toEqual([]);
});

test("the workbench can be used with the keyboard alone", async ({ page }) => {
  await page.goto("/workbench");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  const press = (name: string, key = "Enter") =>
    page.getByRole("button", { name, exact: true }).press(key);

  await page.keyboard.press("Control+k");
  await page.keyboard.type("base64");
  await page.keyboard.press("Enter");
  const base64 = panel(page, "Base64 encode / decode");
  await expect(base64.getByRole("textbox")).toBeFocused();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("hi");
  await expect(base64.getByRole("region", { name: "Result" })).toHaveText("aGk=");
  await press("Pin Base64 encode / decode", "Space");
  await expect(page.getByRole("region", { name: "Pinned" })).toBeVisible();
  await press("Side by side");
  await expect(panel(page, "JSON formatter")).toBeVisible();
  await press("Close Base64 encode / decode");
  await expect(page.locator(":focus")).toHaveText("JSON formatter");
  await page
    .getByRole("region", { name: "Pinned" })
    .getByRole("link", { name: "Base64 encode / decode" })
    .press("Enter");
  await expect(base64).toBeVisible();
  await press("Switch to light theme");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("no request carries what is typed, searched for or used", async ({ page, baseURL }) => {
  const MARK = "zq7x9secret";
  const wrong: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (/^(?:data|blob):/.test(url)) return; // Made on the page, and not sent anywhere.
    const sent = [url, request.postData() ?? "", JSON.stringify(request.headers())].join(" ");
    if (request.method() !== "GET" || !url.startsWith(`${baseURL}/`) || sent.includes(MARK)) {
      wrong.push(`${request.method()} ${url}`);
    }
  });
  await page.goto("/workbench");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  for (const { name } of manifests) {
    await page.keyboard.press("Control+k");
    await page.keyboard.type(name);
    await page.keyboard.press("Enter");
    const tool = panel(page, name);
    await expect(tool).toBeVisible();
    for (const box of await tool.locator("textarea, input:not([type=file])").all()) {
      await box.fill(MARK);
    }
    await expect(tool.getByTestId("status")).not.toHaveText("Updating");
  }
  await page.getByLabel("Tools", { exact: true }).and(page.getByRole("searchbox")).fill(MARK);
  await page.waitForTimeout(1200); // History keeps an input after a second.
  await page.getByRole("button", { name: "History" }).click();
  await page.getByLabel("Search history").fill(MARK);
  await page.keyboard.press("Control+k");
  await page.keyboard.type(MARK);
  await expect(page.getByRole("dialog")).toContainText("No tool matches that yet.");
  await page.goto("/tools/json-formatter");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  expect(wrong).toEqual([]);
});
