import { defineConfig } from "vitest/config";

/** Runs every package's unit tests together, so one report covers the whole engine. */
export default defineConfig({
  test: {
    projects: ["packages/core", "packages/tools"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["packages/*/src/**/*.ts"],
      exclude: ["**/*.test.ts"],
    },
  },
});
