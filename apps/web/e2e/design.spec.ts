import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";

/** Zyroz compares this file with the design. */
const REPORT = resolve(__dirname, "../../../zyroz/.cache/design/design.json");

/** Values from zyroz/docs/brand.md. */
const COLOURS = {
  dark: {
    bg: "#121319",
    panel: "#1b1d26",
    highlight: "#282b38",
    line: "#343848",
    control: "#7a8099",
    text: "#eceef5",
    muted: "#a6abbd",
    error: "#ff9a94",
    accent: "#93abff",
    onAccent: "#10131f",
  },
  light: {
    bg: "#e9ebf1",
    panel: "#ffffff",
    highlight: "#e4e8f8",
    line: "#cfd4e0",
    control: "#767d92",
    text: "#161924",
    muted: "#555c70",
    error: "#b3261e",
    accent: "#2c48d8",
    onAccent: "#ffffff",
  },
};

const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;

// AC-9
test("uses the brand's colours and fonts, and loads nothing from other sites", async ({
  page,
  baseURL,
}) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith(baseURL ?? "")) outside.push(request.url());
  });
  const measured: object[] = [];

  await page.goto("/tools/json-formatter");
  await expect(page.locator("[data-ready=true]")).toBeVisible();
  const input = page.getByLabel("Input", { exact: true });
  const copy = page.getByRole("button", { name: "Copy", exact: true });
  const heading = page.getByRole("heading", { level: 1 });

  for (const theme of ["dark", "light"] as const) {
    const colour = COLOURS[theme];
    async function check(name: string, element: Locator, property: string, expected: string) {
      const isColour = expected.startsWith("#");
      // Of a font list, the first font is the one the design names; the rest are fallbacks.
      const value = await element.evaluate((e, p) => {
        const all = getComputedStyle(e).getPropertyValue(p);
        return p === "font-family" ? (all.split(",")[0] ?? "").replaceAll('"', "") : all;
      }, property);
      measured.push({ screen: `Tool page, ${theme}`, element: name, property, value, expected });
      expect.soft(value, `${theme} ${name} ${property}`).toBe(isColour ? rgb(expected) : expected);
    }

    if (theme === "light") {
      await page.getByRole("button", { name: "Switch to light theme" }).click();
      await page.getByRole("button", { name: "Sample" }).click();
      await expect(copy).toBeEnabled();
    }
    await check("page", page.locator("body"), "background-color", colour.bg);
    await check("page", page.locator("body"), "color", colour.text);
    await check("page", page.locator("body"), "font-family", "Hanken Grotesk");
    await check("page", page.locator("body"), "font-size", "14px");
    await check("title", heading, "font-weight", "700");
    await check("title", heading, "font-size", "24px");
    await check("panel", page.locator("[data-ready]"), "background-color", colour.panel);
    await check("panel", page.locator("[data-ready]"), "border-top-color", colour.line);
    await check("panel", page.locator("[data-ready]"), "border-top-left-radius", "8px");
    await check("input", input, "font-family", "JetBrains Mono");
    await check("input", input, "font-size", "13px");
    await check("input", input, "border-top-color", colour.control);
    await check("input", input, "font-variant-ligatures", "none");
    const result = page.getByRole("region", { name: "Result" });
    await check("result", result, "font-variant-ligatures", "none");
    await check(
      "chosen mode",
      page.locator("[aria-pressed=true]"),
      "background-color",
      colour.highlight,
    );
    await check("other mode", page.locator("[aria-pressed=false]").first(), "color", colour.muted);
    await check("copy button", copy, "background-color", colour.accent);
    await check("copy button", copy, "color", colour.onAccent);
    await check("copy button", copy, "border-top-left-radius", "6px");
    await input.fill("[1,]");
    await expect(copy).toBeDisabled();
    await check("error", page.getByTestId("status"), "color", colour.error);
  }

  expect(await page.evaluate(() => document.fonts.check("13px 'JetBrains Mono'"))).toBe(true);
  const codeFonts = await input.evaluate((e) => getComputedStyle(e).fontFamily);
  expect(codeFonts, "without its font, code falls back to monospace").toMatch(/^[^,]+, monospace$/);
  expect(outside).toEqual([]);
  mkdirSync(dirname(REPORT), { recursive: true });
  writeFileSync(REPORT, JSON.stringify(measured, null, 2));
});
