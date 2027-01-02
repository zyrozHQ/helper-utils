import { defineConfig, devices } from "@playwright/test";
import type { PlaywrightTestConfig, ReporterDescription } from "@playwright/test";

const PORT = 3100;

/** Zyroz reads this report to see which screen sizes and themes were tested. */
const report: ReporterDescription = [
  "json",
  { outputFile: "../../zyroz/.cache/ui/playwright.json" },
];

const desktop = { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } };
const phone = { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } };
const everyScreen = /(accessibility|landing)\.spec\.ts/;

/** Every test runs on a dark desktop. The accessibility tests also run in the other three. */
const projects: PlaywrightTestConfig["projects"] = [
  { name: "desktop-dark", use: { ...desktop, colorScheme: "dark" } },
  { name: "desktop-light", testMatch: everyScreen, use: { ...desktop, colorScheme: "light" } },
  { name: "mobile-dark", testMatch: everyScreen, use: { ...phone, colorScheme: "dark" } },
  { name: "mobile-light", testMatch: everyScreen, use: { ...phone, colorScheme: "light" } },
];

/** End-to-end tests run against a production build (`next build` must run first; turbo does it). */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [[process.env.CI ? "github" : "list"], report],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
    // The offline tests turn it on. Elsewhere it would answer requests before a test can.
    serviceWorkers: "block",
  },
  projects,
  webServer: {
    command: `pnpm exec next start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
