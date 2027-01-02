import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const JWT = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzZWNyZXQtdXNlciJ9.c2ln";
const panel = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const openTool = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "Tools" }).getByRole("link", { name, exact: true }).click();
const side = (page: Page, name: "Tools" | "History") =>
  page.getByRole("group", { name: "Side panel" }).getByRole("button", { name });
const entries = (page: Page) => page.getByRole("listitem").filter({ has: page.locator("time") });

async function start(page: Page) {
  await page.goto("/workbench");
  await expect(page.locator("[data-ready=true]").first()).toBeVisible();
}

/** The inputs that are really stored on the device, whatever the page shows. */
const stored = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const open = indexedDB.open("helperutils");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const get = open.result.transaction("history").objectStore("history").getAll();
          get.onsuccess = () => {
            open.result.close();
            resolve((get.result as { input: string }[]).map(({ input }) => input).sort());
          };
        };
      }),
  );

test("recent inputs survive closing the page and reopen with one click", async ({
  page,
  context,
}) => {
  await page.goto("/tools/json-formatter"); // A tool's own page adds to the same history.
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await page.getByRole("button", { name: "Minify" }).click();
  await page.getByLabel("Input", { exact: true }).fill('{"order": 7}');
  await expect.poll(() => stored(page)).toEqual(['{"order": 7}']);
  await page.close();

  const again = await context.newPage();
  await start(again);
  await openTool(again, "Text diff checker");
  await side(again, "History").click();
  await expect(entries(again)).toHaveCount(1);
  await entries(again).getByRole("button").click();
  const formatter = panel(again, "JSON formatter");
  await expect(formatter.getByLabel("Input")).toHaveValue('{"order": 7}');
  await expect(formatter.getByRole("button", { name: "Minify" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(formatter.getByRole("region", { name: "Result" })).toHaveText('{"order":7}');
});

test("keeps a text once while it is typed, and leaves out samples and mistakes", async ({
  page,
}) => {
  await start(page);
  const input = panel(page, "JSON formatter").getByLabel("Input");
  await input.fill("[1]");
  await expect.poll(() => stored(page)).toEqual(["[1]"]);
  await input.fill("[1] ");
  await expect.poll(() => stored(page)).toEqual(["[1] "]);
  await input.fill("[1, oops");
  await page.waitForTimeout(1300);
  await input.fill("[2]");
  await expect.poll(() => stored(page)).toEqual(["[1] ", "[2]"]);
  await panel(page, "JSON formatter").getByRole("button", { name: "Sample" }).click();
  await page.waitForTimeout(1300);
  expect(await stored(page)).toEqual(["[1] ", "[2]"]);
});

test("can be searched and cleared", async ({ page }) => {
  await start(page);
  await side(page, "History").click();
  await expect(page.getByText("What you type or paste in a tool shows up here.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Clear history" })).toBeDisabled();
  await side(page, "Tools").click();

  await panel(page, "JSON formatter").getByLabel("Input").fill('["apple"]');
  await expect.poll(() => stored(page)).toHaveLength(1);
  await openTool(page, "Base64 encode / decode");
  await panel(page, "Base64 encode / decode").getByLabel("Input").fill("banana");
  await expect.poll(() => stored(page)).toHaveLength(2);

  await side(page, "History").click();
  await expect(entries(page)).toContainText(["banana", "apple"]); // Newest first.
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
  const search = page.getByLabel("Search history");
  await search.fill("APPLE");
  await expect(entries(page)).toContainText(["apple"]);
  await search.fill("base64");
  await expect(entries(page)).toContainText(["banana"]);
  await search.fill("cherry");
  await expect(page.getByText("Nothing in your history matches that.")).toBeVisible();
  await search.fill("");

  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("button", { name: "Clear history" }).click();
  await expect(entries(page)).toHaveCount(2);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Clear history" }).click();
  await expect(entries(page)).toHaveCount(0);
  expect(await stored(page)).toEqual([]);
});

test("leaves secrets out unless asked, and removes them when that ends", async ({ page }) => {
  await start(page);
  await openTool(page, "Password generator");
  await page.getByRole("button", { name: "Generate again" }).click();
  await openTool(page, "JWT decoder");
  await panel(page, "JWT decoder").getByLabel("Input").fill(JWT);
  await openTool(page, "Base64 encode / decode");
  await panel(page, "Base64 encode / decode").getByLabel("Input").fill(JWT); // The wrong tool.
  await page.waitForTimeout(1500);
  expect(await stored(page)).toEqual([]);

  await side(page, "History").click();
  await page.getByLabel("Keep JWTs too").check();
  await side(page, "Tools").click();
  await openTool(page, "JWT decoder");
  await panel(page, "JWT decoder").getByLabel("Input").fill(`Bearer ${JWT}`);
  await expect.poll(() => stored(page)).toEqual([`Bearer ${JWT}`]);
  await side(page, "History").click();
  await expect(page.getByLabel("Keep JWTs too")).toBeChecked(); // It is remembered.
  await page.getByLabel("Keep JWTs too").uncheck();
  await expect.poll(() => stored(page)).toEqual([]);
});
