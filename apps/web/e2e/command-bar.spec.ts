import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const bar = (page: Page) => page.getByRole("dialog", { name: "Find a tool" });
const box = (page: Page) => bar(page).getByRole("combobox");
const JWT = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzZWNyZXQtdXNlciJ9.c2ln";

async function paste(page: Page, text: string) {
  await box(page).evaluate((input: HTMLInputElement, data) => {
    input.select();
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", data);
    input.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }),
    );
  }, text);
}

test("the shortcut works before the page's scripts have loaded", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.js*", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByRole("button", { name: /Find a tool/ })).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(bar(page)).toBeHidden();
  release();
  await expect(bar(page)).toBeVisible();
  await expect(box(page)).toBeFocused();
});

test("finds a tool by name or alias and opens it with Enter", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await page.getByLabel("Input", { exact: true }).focus(); // Works while typing in a tool, too.
  await page.keyboard.press("Control+k");
  await page.keyboard.type("guid");
  await expect(bar(page).getByRole("option")).toHaveText([/^UUID v4 generator/]);
  await page.keyboard.press("Enter");
  await expect(bar(page)).toBeHidden();
  await expect(page.getByRole("region", { name: "UUID v4 generator", exact: true })).toBeVisible();

  await page.keyboard.press("Meta+k");
  await expect(box(page)).toHaveValue("");
  await page.keyboard.type("json");
  await page.keyboard.press("ArrowDown");
  const second = bar(page).getByRole("option", { selected: true });
  await expect(second).toHaveAttribute(
    "id",
    (await box(page).getAttribute("aria-activedescendant")) ?? "",
  );
  const name = (await second.locator("strong").textContent()) ?? "";
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name, exact: true })).toBeVisible();

  await page.keyboard.press("Control+k");
  await page.keyboard.type("no such tool");
  await expect(bar(page)).toContainText("No tool matches that yet.");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(bar(page)).toBeHidden();
});

const PASTES: [kind: string, text: string, tool: string, result: string][] = [
  ["a JWT", JWT, "JWT decoder", '"sub": "secret-user"'],
  ["JSON", '{\n"a":1}', "JSON formatter", '"a": 1'],
  ["Base64", "SGVsbG8gd29ybGQ=", "Base64 encode / decode", "Hello world"],
  ["a date or timestamp", "1767225600", "Unix timestamp converter", "2026-01-01 00:00:00"],
  ["URL-encoded text", "a%20b%26c", "URL encode / decode", "a b&c"],
  ["a UUID", "3f2504e0-4f89-41d3-9a0c-0305e82c3301", "UUID v4 generator", "-"],
];

test("recognizes pasted data, opens the right tool with it, and sends nothing", async ({
  page,
}) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""}`));
  await page.goto("/");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  for (const [kind, text, tool, result] of PASTES) {
    await page.keyboard.press("Control+k");
    await paste(page, text);
    await expect(bar(page)).toContainText(`This looks like ${kind}`);
    await expect(bar(page).getByRole("option").first()).toContainText(tool);
    await page.keyboard.press("Enter");
    const panel = page.getByRole("region", { name: tool, exact: true });
    await expect(panel.getByRole("region", { name: "Result" })).toContainText(result);
  }
  await expect(
    page.getByRole("group", { name: "Open tools" }).getByRole("button", { name: /^Close/ }),
  ).toHaveCount(PASTES.length);
  for (const [, text] of PASTES) {
    const part = encodeURIComponent(text).slice(0, 12);
    expect(sent.filter((request) => request.includes(part) || request.includes(text))).toEqual([]);
  }
});

test("works from a tool's page, for another tool and for the same one", async ({ page }) => {
  await page.goto("/json-formatter");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await page.keyboard.press("Control+k");
  await paste(page, "[7]");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Input", { exact: true })).toHaveValue("[7]");

  await page.keyboard.press("Control+k");
  await paste(page, JWT);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/jwt-decoder");
  await expect(page.getByRole("region", { name: "Result" })).toContainText('"sub": "secret-user"');
  // The page that was left is still there, hidden, so look for the visible box.
  await expect(page.getByRole("textbox", { name: "Input" })).toBeFocused();
});

for (const theme of ["dark", "light"]) {
  test(`has no accessibility violations in the ${theme} theme`, async ({ page }) => {
    await page.goto("/");
    if (theme === "light")
      await page.getByRole("button", { name: "Switch to light theme" }).click();
    await page.getByRole("button", { name: /Find a tool/ }).click();
    for (const text of ["", JWT, "no such tool"]) {
      await box(page).fill(text);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
    }
  });
}

/** Pastes `text` where the keyboard is, as Ctrl+V or Cmd+V would. */
async function pasteOnPage(page: Page, text: string) {
  await page.evaluate((data) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", data);
    (document.activeElement ?? document.body).dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }),
    );
  }, text);
}

test("a paste outside any box opens the bar with the pasted text", async ({ page }) => {
  for (const address of ["/", "/json-formatter"]) {
    await page.goto(address);
    await expect(page.locator("[data-ready=true]").first()).toBeVisible();
    await page.locator("body").click({ position: { x: 1, y: 1 } });
    await pasteOnPage(page, JWT);
    await expect(bar(page)).toBeVisible();
    await expect(bar(page)).toContainText("This looks like");
    await expect(bar(page).getByRole("option").first()).toContainText("JWT decoder");
    await page.keyboard.press("Enter");
    const result = page.getByRole("region", { name: "Result" }).filter({ visible: true });
    await expect(result.first()).toContainText("secret-user");
  }
});

test("a paste into a tool's input stays there, and an empty paste does nothing", async ({
  page,
}) => {
  await page.goto("/json-formatter");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  const input = page.getByLabel("Input", { exact: true });
  await input.fill("");
  await input.focus();
  await pasteOnPage(page, "[1]");
  await expect(bar(page)).toBeHidden();

  await page.locator("body").click({ position: { x: 1, y: 1 } });
  await pasteOnPage(page, "   ");
  await expect(bar(page)).toBeHidden();
});
