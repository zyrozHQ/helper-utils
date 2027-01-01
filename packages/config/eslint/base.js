import { builtinModules } from "node:module";
import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Shared ESLint flat config for TypeScript packages (core, tools).
 * The web app uses eslint-config-next and adds `prettier` on top.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const base = tseslint.config(
  { ignores: ["dist/**", "coverage/**", ".turbo/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.es2023 },
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // Packages run in every entry point (browser, extension, editor, CLI), so their code can't
    // depend on one of them. The ES2023-only TypeScript setup catches DOM and Node globals.
    files: ["src/**/*.ts"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: builtinModules,
          patterns: ["node:*", "react", "react/*", "react-dom", "react-dom/*", "next", "next/*"],
        },
      ],
    },
  },
  eslintConfigPrettier,
);

/** Same as `base`, plus Node.js globals (for config files and scripts). */
export const node = [...base, { languageOptions: { globals: { ...globals.node } } }];

export default base;
