import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const input = (page: Page) => page.getByLabel("Input", { exact: true });
const result = (page: Page) => page.getByRole("region", { name: "Result" });
const status = (page: Page) => page.getByTestId("status");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const BLOCKED = "Copying was blocked. Select the result and copy it yourself.";

/** The page's scripts have started, so typing and clicking work. */
async function open(page: Page) {
  await page.goto("/tools/json-formatter");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // AC-2
  test("the page holds its title, description, help and the formatted sample", async ({ page }) => {
    await page.goto("/tools/json-formatter");
    await expect(page).toHaveTitle("JSON formatter | HelperUtils");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /Format, minify or sort JSON/,
    );
    await expect(page.getByRole("heading", { level: 2, name: "What it does" })).toBeVisible();
    await expect(result(page)).toContainText('  "service": "billing",');
    await expect(status(page)).toHaveText(/^Valid JSON, \d+ bytes$/);
  });
});

// AC-3, AC-7
test("updates the result as the input and the mode change", async ({ page }) => {
  await open(page);
  await input(page).fill('{"b":1,"a":[2]}');
  await expect(result(page)).toHaveText('{\n  "b": 1,\n  "a": [\n    2\n  ]\n}', {
    useInnerText: true,
  });
  await button(page, "Minify").click();
  await expect(result(page)).toHaveText('{"b":1,"a":[2]}');
  await expect(status(page)).toHaveText("Valid JSON, 15 bytes");
  await expect(button(page, "Minify")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "Format")).toHaveAttribute("aria-pressed", "false");
  await button(page, "Sort keys").click();
  await expect(result(page)).toContainText(/"a"[\s\S]*"b"/);
});

// AC-4
test("explains a mistake, removes the old result and announces it", async ({ page }) => {
  await open(page);
  await input(page).fill('{\n  "a": 1,\n}');
  const message = "Line 2, column 9: Remove the comma before the closing }.";
  await expect(status(page)).toHaveText(message);
  await expect(result(page)).toBeEmpty();
  await expect(button(page, "Copy")).toBeDisabled();
  await expect(page.getByRole("status")).toHaveText(message);
});

// AC-8
test("Clear, Sample and Copy", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await button(page, "Minify").click();
  const sample = await input(page).inputValue();

  await button(page, "Clear").click();
  await expect(input(page)).toHaveValue("");
  await expect(status(page)).toHaveText("Paste or type above to see the result.");
  await expect(button(page, "Copy")).toBeDisabled();

  await button(page, "Sample").click();
  await expect(input(page)).toHaveValue(sample);
  await expect(button(page, "Minify")).toHaveAttribute("aria-pressed", "true");

  await button(page, "Copy").click();
  await expect(status(page)).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(sample);
});

for (const name of ["refused", "missing"]) {
  // EC-7
  test(`says so when the clipboard is ${name}`, async ({ page }) => {
    await page.addInitScript((isMissing) => {
      const refuse = { writeText: () => Promise.reject(new Error("refused")) };
      Object.defineProperty(navigator, "clipboard", { value: isMissing ? undefined : refuse });
    }, name === "missing");
    await open(page);
    await button(page, "Copy").click();
    await expect(status(page)).toHaveText(BLOCKED);
    await expect(result(page)).toContainText("billing");
  });
}

// EC-9, T-1: the attacker's markup must show as text and never run
test("shows HTML in the input as text and never runs it", async ({ page }) => {
  await open(page);
  const attack = '<img src=x onerror="window.hacked=true"><script>window.hacked=true</script>';
  await input(page).fill(JSON.stringify({ attack }));
  await expect(result(page)).toContainText("<img src=x onerror=");
  await expect(result(page).locator("img, script")).toHaveCount(0);
  await input(page).fill("<img src=x onerror=alert(1)>");
  await expect(status(page)).toContainText("This isn't valid JSON.");
  expect(await page.evaluate(() => "hacked" in window)).toBe(false);
});

// EC-8
test("an address without a tool gives the not-found page", async ({ page }) => {
  const response = await page.goto("/tools/no-such-tool");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page doesn't exist" })).toBeVisible();
  await expect(page.getByText("no-such-tool")).toHaveCount(0);
  await page.getByRole("link", { name: "See all tools" }).click();
  await expect(page).toHaveURL("/workbench");
});

/** Finds the script file that holds the formatter, by a sentence only it contains. */
async function formatterFile(page: Page): Promise<string> {
  const files: string[] = [];
  page.on("response", async (response) => {
    if (!response.url().includes(".js")) return;
    const text = await response.text().catch(() => "");
    if (text.includes("The formatted result would be longer than")) files.push(response.url());
  });
  await open(page);
  await expect.poll(() => files.length).toBe(1);
  return files[0] ?? "";
}

test("offers Try again when the tool can't load", async ({ page, context }) => {
  const file = await formatterFile(page);
  const blocked = await context.newPage();
  await blocked.route(file, (route) => route.abort());
  await blocked.goto("/tools/json-formatter");
  const failed = "The tool could not load. Check your connection and try again.";
  await expect(status(blocked)).toHaveText(failed);
  await expect(blocked.getByRole("status")).toHaveText(failed);
  await input(blocked).fill("[1]");
  // The keyboard's place is kept, whether trying again fails or works.
  const tried = blocked.waitForEvent("requestfailed");
  await button(blocked, "Try again").press("Enter");
  await tried;
  await expect(status(blocked)).toContainText("could not load");
  await expect(button(blocked, "Try again")).toBeFocused();
  await blocked.unroute(file);
  await button(blocked, "Try again").press("Enter");
  await expect(status(blocked)).toHaveText("Valid JSON, 7 bytes");
  await expect(result(blocked)).toBeFocused();
});

test("runs the latest text when typing starts before the tool has loaded", async ({
  page,
  context,
}) => {
  const file = await formatterFile(page);
  const slow = await context.newPage();
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await slow.route(file, async (route) => {
    await released;
    await route.continue();
  });
  await slow.goto("/tools/json-formatter");
  await expect(async () => {
    await input(slow).fill("[1]");
    await input(slow).fill("[12]");
    await expect(status(slow)).toHaveText("Updating", { timeout: 500 });
  }).toPass();
  await expect(button(slow, "Copy")).toBeDisabled();
  release();
  await expect(status(slow)).toHaveText("Valid JSON, 8 bytes");
});

// AC-3
test("keeps what is typed before the page's scripts start", async ({ page }) => {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.js*", async (route) => {
    await released;
    await route.continue();
  });
  await page.goto("/tools/json-formatter", { waitUntil: "commit" });
  await input(page).fill("[1,2]");
  await expect(page.locator("[data-ready=false]")).toBeVisible();
  release();
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await expect(input(page)).toHaveValue("[1,2]");
  await expect(status(page)).toHaveText("Valid JSON, 12 bytes");
});

// T-2: a huge paste must not freeze the page
test("a 5 MB paste stays usable, and Copy gives all of it", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  const row = '{"id":12345,"name":"a fairly ordinary row"}';
  const big = `[${Array(110_000).fill(row).join(",")}]`;
  await button(page, "Minify").click();
  await input(page).evaluate((element, text) => {
    const area = element as HTMLTextAreaElement;
    area.focus();
    area.setRangeText(text, 0, area.value.length, "end");
    area.dispatchEvent(new Event("input", { bubbles: true }));
  }, big);
  await expect(status(page)).toHaveText(`Valid JSON, ${big.length.toLocaleString("en-US")} bytes`);
  await expect(
    page.getByText("Showing the first 200,000 characters. Copy includes everything."),
  ).toBeVisible();
  expect((await result(page).textContent())?.length).toBe(200_000);
  await button(page, "Copy").click();
  expect((await page.evaluate(() => navigator.clipboard.readText())).length).toBe(big.length);

  await input(page).press("End");
  await input(page).press("x");
  await expect(status(page)).toContainText("There is extra text after the end of the JSON.");
});

test("a refused copy of a long result shows all of it", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await open(page);
  const text = `"${"a".repeat(300_000)}"`;
  await input(page).fill(text);
  await expect(page.getByText(/Showing the first 200,000/)).toBeVisible();
  await button(page, "Copy").click();
  await expect(status(page)).toHaveText(BLOCKED);
  expect((await result(page).textContent())?.length).toBe(text.length);
});

// T-3: a pasted secret must not reach a request, the address or storage
test("sends nothing the user types, and keeps it only in the history on the device", async ({
  page,
}) => {
  await open(page);
  const sent: string[] = [];
  page.on("request", (request) => sent.push(request.url() + (request.postData() ?? "")));
  await input(page).fill('{"token":"SECRET-123"}');
  await button(page, "Minify").click();
  await expect(status(page)).toHaveText("Valid JSON, 22 bytes");
  await page.waitForTimeout(1000);
  expect(sent.filter((text) => text.includes("SECRET"))).toEqual([]);
  expect(page.url()).not.toContain("SECRET");
  const stored = await page.evaluate(async () => {
    const found = [JSON.stringify(localStorage), JSON.stringify(sessionStorage), document.cookie];
    for (const { name = "" } of await indexedDB.databases()) {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(name);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      for (const store of db.objectStoreNames) {
        if (store === "history") continue;
        const request = db.transaction(store).objectStore(store).getAll();
        await new Promise((resolve) => (request.onsuccess = resolve));
        found.push(JSON.stringify(request.result));
      }
      db.close();
    }
    return found.join();
  });
  expect(stored).not.toContain("SECRET");
});
