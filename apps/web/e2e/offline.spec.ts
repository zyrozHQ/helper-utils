import { createServer, request as ask } from "node:http";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, test as base } from "@playwright/test";
import type { Page } from "@playwright/test";
import { manifests } from "@helperutils/tools";

/** The site through a server that can be turned off, or serve a changed version of the site. */
class Site {
  isNew = false;
  #server?: Server;
  #port = 0;

  constructor(readonly origin: URL) {}

  get url() {
    return `http://localhost:${this.#port}`;
  }

  async start() {
    this.#server = createServer((request, response) => {
      const { hostname, port } = this.origin;
      const headers = { ...request.headers, "accept-encoding": "identity" };
      delete headers["if-none-match"];
      delete headers["if-modified-since"]; // Or the answer is "not modified" for the new version.
      const options = { hostname, port, path: request.url, method: request.method, headers };
      const forward = ask(options, (answer) => {
        const parts: Buffer[] = [];
        answer.on("data", (part: Buffer) => parts.push(part));
        answer.on("end", () => {
          const change = this.isNew && /^\/(?:workbench(?:$|\?)|sw\.js)/.test(request.url ?? "");
          let body = Buffer.concat(parts);
          if (change) body = Buffer.from(this.#change(body.toString()));
          const given = { ...answer.headers };
          delete given["content-length"]; // It may have changed.
          delete given["transfer-encoding"];
          response.writeHead(answer.statusCode ?? 500, given).end(body);
        });
      });
      forward.on("error", () => response.destroy());
      request.pipe(forward);
    });
    await new Promise<void>((resolve) => this.#server?.listen(this.#port, "localhost", resolve));
    this.#port = (this.#server.address() as AddressInfo).port;
  }

  /** A new version: another title for the workbench, and another revision of it in sw.js. */
  #change(text: string) {
    return text
      .replaceAll("Workbench | HelperUtils", "Version 2 | HelperUtils")
      .replace(/revision:"[^"]+",url:"\/workbench"/, 'revision:"version-2",url:"/workbench"');
  }

  async stop() {
    await new Promise<void>((resolve) => {
      this.#server?.close(() => resolve());
      this.#server?.closeAllConnections();
    });
  }
}

const test = base.extend<{ site: Site }>({
  site: async ({ baseURL }, run) => {
    const site = new Site(new URL(baseURL ?? ""));
    await site.start();
    await run(site);
    await site.stop();
  },
});
test.use({ serviceWorkers: "allow" });

/** Waits until every file is stored and the service worker answers for this page. */
async function install(page: Page, site: Site) {
  await page.goto(`${site.url}/workbench`);
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === "activated");
}

/** The list shows a pin at once, and it is saved a moment later. */
async function expectStoredPins(page: Page, pins: string[]) {
  const read = () =>
    page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const open = indexedDB.open("helperutils");
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const get = open.result.transaction("pins").objectStore("pins").get("tools");
            get.onsuccess = () => {
              open.result.close();
              resolve(get.result);
            };
          };
        }),
    );
  await expect.poll(read).toEqual(pins);
}

test("can be installed as an app", async ({ page, site }) => {
  await install(page, site);
  const browser = await page.context().newCDPSession(page);
  const { installabilityErrors } = await browser.send("Page.getInstallabilityErrors");
  expect(installabilityErrors).toEqual([]);
  const { errors, data } = await browser.send("Page.getAppManifest");
  expect(errors).toEqual([]);
  expect(JSON.parse(data ?? "")).toMatchObject({ name: "HelperUtils", display: "standalone" });
});

test("the workbench and every tool open and work with the network off", async ({
  page,
  site,
  context,
}) => {
  test.setTimeout(60_000);
  await install(page, site);
  await page.close();
  await site.stop();
  await expect(fetch(site.url)).rejects.toThrow(); // The network really is off.

  const bench = await context.newPage();
  await bench.goto(`${site.url}/workbench`);
  await expect(bench).toHaveTitle(/HelperUtils/);
  const list = bench.getByRole("navigation", { name: "Tools" });
  // Each tool has to load, and give a result for an input that is new to it.
  for (const { name, sample } of manifests) {
    await list.getByRole("link", { name, exact: true }).click();
    const panel = bench.getByRole("region", { name, exact: true });
    await expect(panel.getByTestId("status")).not.toHaveText("Updating");
    await expect(panel.getByTestId("status")).not.toContainText("could not load");
    if (sample === undefined) continue;
    await panel.getByRole("button", { name: "Clear" }).click();
    await panel.getByRole("button", { name: "Sample" }).click();
    await expect(panel.getByRole("button", { name: "Copy", exact: true })).toBeEnabled();
  }

  const onItsPage = async ({ id, name }: { id: string; name: string }) => {
    const page = await context.newPage();
    await page.goto(`${site.url}/tools/${id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page.locator("[data-ready=true]")).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeEnabled();
    const family = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('14px "Hanken Grotesk"');
    });
    expect(family).toBe(true);
    await page.close();
  };
  for (let i = 0; i < manifests.length; i += 5) {
    await Promise.all(manifests.slice(i, i + 5).map(onItsPage));
  }
});

test("a paste on a tool's page reaches another tool's page with the network off", async ({
  page,
  site,
}) => {
  await install(page, site);
  await page.goto(`${site.url}/tools/json-formatter`);
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  await site.stop();
  await page.keyboard.press("Control+k");
  await page.keyboard.type("SGVsbG8gd29ybGQ=");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/base64-encode-decode$/);
  await expect(page.getByRole("textbox", { name: "Input" })).toHaveValue("SGVsbG8gd29ybGQ=");
  await expect(page.getByRole("region", { name: "Result" })).toHaveText("Hello world");
  await page.getByRole("link", { name: "HelperUtils home" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Copy. Press. See the answer.");
});

test("a new version takes over after one click, and keeps what is stored", async ({
  page,
  site,
}) => {
  await install(page, site);
  await expect(page.getByText("A new version is ready.")).toHaveCount(0);
  await page.getByRole("button", { name: "Pin JSON formatter" }).click();
  await expectStoredPins(page, ["json-formatter"]);

  site.isNew = true;
  await page.reload();
  await expect(page).toHaveTitle(/^Workbench/); // Still the stored version.
  await page.getByRole("button", { name: "Update" }).click();
  await expect(page).toHaveTitle(/^Version 2/);
  await expect(page.getByText("A new version is ready.")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Pinned" })).toBeVisible();

  // The new version is the one that works offline now, and the old files are gone.
  await site.stop();
  await page.reload();
  await expect(page).toHaveTitle(/^Version 2/);
});

test("a new version also takes over when every window was closed", async ({
  page,
  site,
  context,
}) => {
  await install(page, site);
  site.isNew = true;
  await page.reload();
  await expect(page.getByText("A new version is ready.")).toBeVisible();
  await page.close();
  const again = await context.newPage();
  await expect(async () => {
    await again.goto("about:blank");
    await again.goto(`${site.url}/workbench`);
    await expect(again).toHaveTitle(/^Version 2/, { timeout: 300 });
  }).toPass({ timeout: 10_000 });
});
