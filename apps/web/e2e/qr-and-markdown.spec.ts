import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, test } from "@playwright/test";

test("a QR code that was made and saved can be read back", async ({ page }) => {
  await page.goto("/tools/qr-code-generator-reader");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  const text = "https://example.com/?q=தமிழ் 😀";
  await page.getByLabel("Text or link").fill(text);
  const code = page.getByRole("img", { name: `QR code for: ${text}` });
  await expect(code).toBeVisible();

  const saving = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save as PNG" }).click();
  const png = await readFile(await (await saving).path());

  await page
    .getByLabel("Read a QR code from a picture")
    .setInputFiles({ name: "code.png", mimeType: "image/png", buffer: png });
  await expect(page.getByTestId("status")).toHaveText("Read from the picture");
  await expect(page.getByRole("region", { name: "Result" })).toHaveText(text);

  await page
    .getByLabel("Read a QR code from a picture")
    .setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("not a picture") });
  await expect(page.getByText("This file can't be opened as a picture.")).toBeVisible();
});

test("the Markdown preview updates as you type, runs no script and loads nothing", async ({
  page,
}) => {
  await page.goto("/tools/markdown-editor-live-preview");
  const preview = page.frameLocator('iframe[title="Preview"]');
  await expect(preview.getByRole("heading", { name: "Release notes" })).toBeVisible();

  // Playwright also reports requests that the browser blocks, so a real server counts them.
  const hits: string[] = [];
  const server = createServer((request, response) => {
    hits.push(request.url ?? "");
    response.end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const other = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  await page.request.get(`${other}/check`); // Proves that the server counts.
  expect(hits).toEqual(["/check"]);
  page.on("dialog", (dialog) => {
    hits.push("dialog");
    void dialog.dismiss();
  });
  await page
    .getByLabel("Markdown")
    .fill(
      `## Changed\n\n<script>alert(1)</script><img src=x onerror=alert(1)>\n\n![pic](${other}/a.png)\n\n[bad](javascript:alert(1))`,
    );
  await expect(preview.getByRole("heading", { name: "Changed" })).toBeVisible();
  await expect(preview.getByText("<script>alert(1)</script>")).toBeVisible();
  await expect(preview.locator("script")).toHaveCount(0);
  await expect(preview.getByRole("link")).toHaveCount(0);

  // Even HTML that got past the Markdown step could not run.
  const sandbox = await page.locator("iframe").getAttribute("sandbox");
  expect(sandbox).not.toContain("allow-scripts");
  await page.locator("iframe").evaluate((frame: HTMLIFrameElement) => {
    frame.contentDocument!.body.innerHTML = '<img src="x" onerror="parent.document.title=`ran`">';
  });
  await page.waitForTimeout(300);
  await expect(page).not.toHaveTitle("ran");
  expect(hits).toEqual(["/check"]);
  server.close();

  await page.getByRole("button", { name: "HTML", exact: true }).click();
  await expect(page.getByRole("region", { name: "Result" })).toContainText("<h2>Changed</h2>");
});

test("the Markdown preview follows the theme", async ({ page }) => {
  await page.goto("/tools/markdown-editor-live-preview");
  const preview = page.frameLocator('iframe[title="Preview"]');
  await expect(preview.getByRole("heading", { name: "Release notes" })).toBeVisible();
  const text = preview.locator("body");
  const paper = preview.locator("html");
  await expect(text).toHaveCSS("color", "rgb(236, 238, 245)");
  await expect(paper).toHaveCSS("background-color", "rgb(27, 29, 38)");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(text).toHaveCSS("color", "rgb(22, 25, 36)");
  await expect(paper).toHaveCSS("background-color", "rgb(255, 255, 255)");
});
