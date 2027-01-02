# HelperUtils — Tech Stack

Decided in the bootstrap workflow on 2026-12-03 and scaffolded on 2026-12-04. The API, its database and its hosting were removed on 2026-12-24, when search logging was dropped (see `decisions/`). Versions below are the exact versions installed and pinned in `package.json` / `pnpm-lock.yaml`.

HelperUtils is a static website that installs as an app and works fully offline. It has no backend, no database and no accounts.

## Stack

| Area | Choice | Version | Reason |
|---|---|---|---|
| Language | TypeScript | 6.0.3 | One language for the browser, extension, desktop webview and CLI. **Not 7.0**: `typescript-eslint` and `eslint-config-next` support only TypeScript < 6.1, so 7.0 would break linting. Revisit when they support 7.x. |
| Runtime | Node.js LTS | 24 (24.23.0 installed via nvm) | Current LTS (Node 20 is past end of life); used for development and builds only |
| Package manager | pnpm workspaces | 10.34.6 | Fast, strict monorepo installs |
| Monorepo | Turborepo | 2.11.13 | Simple task runner and cache over pnpm workspaces; each package keeps a normal config |
| Core engine | Framework-free TS package `@helperutils/core`: tool = manifest + plugin, pure functions, no DOM or framework imports | — | Every later entry point (extension, desktop, editor, CLI) reuses it as-is |
| Website | Next.js (App Router, Turbopack, Cache Components) + React | 16.5.0 / 19.3.1 | Biggest ecosystem; React UI reusable in the extension and VS Code webviews; tool pages pre-rendered for SEO |
| Tool libraries | `markdown-it`, `qrcode-generator`, `jsqr`; `yaml`, `sql-formatter`; `entities` (HTML entity names) | exact versions in `packages/tools/package.json` | Only where writing it ourselves would be large or risky. Each must be plain JavaScript, with a permissive licence, and is loaded only by the tool that needs it |
| PWA / offline | Serwist (`serwist`, `@serwist/next`, `@serwist/cli`) | 9.6.0 | Standard service-worker library for Next.js. After `next build`, `serwist build` makes `public/sw.js` from `src/features/offline/sw.ts`, with a list of every page, script and font (about 2.5 MB), so all tools work offline. A new version waits until the user agrees or closes every window |
| On-device storage | IndexedDB via `idb` | 8.0.4 | The theme, pins, open tabs and history. Everything stays on the device; async; handles large inputs |
| Backend, database, auth | None | — | An offline app for individual users needs none |
| Hosting | Vercel, Hobby (free) | — | Native Next.js hosting on a CDN |
| Unit tests | Vitest + `@vitest/coverage-v8` | 5.1.2 | Fast, TS-native, used in `core` and `tools` |
| E2E / offline tests | Playwright (Chromium) | 1.65.2 | Real-browser tests, including offline and PWA install. `@axe-core/playwright` 4.14.1 (MPL-2.0, tests only) finds accessibility violations |
| Lint / format | ESLint (flat config) + `typescript-eslint` / `eslint-config-next` + Prettier | 10.16.0 / 8.74.0 / 16.5.0 / 3.10.2 | Standard tooling. `eslint-config-next`'s plugins (import, react, jsx-a11y) declare ESLint ≤ 9 as a peer; it works with 10 (pnpm prints a peer warning). |
| Git hooks | Lefthook | 2.2.4 | Prettier + ESLint on staged files before each commit |
| CI / repo | GitHub + GitHub Actions | — | Free for public repos |
| License | MIT | — | Open source |

### Generators used
- Monorepo root (`turbo.json`, `pnpm-workspace.yaml`, `.npmrc`): `create-turbo@latest` (its sample `docs` app and `ui` package were dropped; its `eslint-config` and `typescript-config` packages were merged into `packages/config`).
- `apps/web`: `create-next-app@latest --ts --eslint --app --no-src-dir --no-tailwind --import-alias "@/*"` (no Tailwind; plain CSS for now).
- `packages/core`, `tools`, `config`: written by hand (no generator exists).

## Constraints
- Solo developer with AI help.
- $0 budget on free plans.
- Vercel Hobby is for non-commercial use only. Adding sponsorship later would need the Pro plan.
- No backend: the website is static and works offline. Nothing about searches, tool input or use is sent anywhere.
- Library packages (`core`, `tools`) compile against plain ES2023 with no DOM or Node types, which keeps the engine portable. The few Web APIs the tools use, such as `TextEncoder`, are declared by hand in `packages/tools/src/platform.d.ts`. Add only what a tool needs, and never to `core`.

## Codebase Layout

```
helper-utils/
├── apps/
│   └── web/                      @helperutils/web: Next.js site + PWA (Vercel)
│       ├── app/                  routes only: / (the workbench), /[toolId] (one page per tool); manifest.ts (installing as an app)
│       ├── src/features/         one folder per feature: workbench, tool-runner, tool-views, command-bar, history, offline, theme
│       ├── src/components/ui/    shared UI primitives
│       ├── src/lib/device-db.ts      the only place that opens the on-device database
│       ├── e2e/                  Playwright tests: workbench, json-formatter, theme, design, accessibility
│       └── playwright.config.ts  runs against `next start` on port 3100
├── packages/
│   ├── core/                     @helperutils/core: Tool + manifest types (options, sample, help, notes), defineTool, ToolRegistry, searchTools
│   ├── tools/                    @helperutils/tools: manifests list, loadTool, catalog.ts (names of all 1,000 tools, from tools.md) detect.ts (paste detection) + src/<category>/<tool-id>/{manifest.ts, run.ts, run.test.ts}
│   └── config/                   @helperutils/config: tsconfig bases (base, library), ESLint flat config (base, node), Prettier config
├── zyroz/                        Zyroz workflows and docs (idea.md, techstack.md, tools.md = full tool catalog, decisions/)
├── idea.md                       product plan summary
├── package.json, pnpm-workspace.yaml, turbo.json, .npmrc, .nvmrc (24), lefthook.yml,
│   prettier.config.mjs, .prettierignore, .gitignore, LICENSE (MIT), README.md
└── .github/workflows/ci.yml      format check, lint, typecheck, test, build, e2e on every PR and every push to main or a release branch
```
Later entry points are added as thin layers under `apps/`: `extension`, `desktop`, `vscode`, `cli`.

ESLint refuses imports of React, Next.js and Node built-ins in `core` and `tools`, except in tests.

Library packages build to `dist/` with `tsc` (`tsconfig.build.json`) and export `./dist/index.js`; Turborepo builds dependencies first (`dependsOn: ["^build"]`), and `pnpm dev` runs `tsc --watch` for them.

### Tooling
- pnpm workspaces + Turborepo tasks: `dev`, `build`, `lint`, `typecheck`, `test`, `e2e`.
- TypeScript strict (plus `noUncheckedIndexedAccess`, `verbatimModuleSyntax`); packages extend bases from `packages/config`. The web app keeps the `tsconfig.json` generated by create-next-app.
- ESLint flat config: packages use `@helperutils/config/eslint/base` (`typescript-eslint` + Prettier compatibility); the web app uses `eslint-config-next` (core-web-vitals + typescript) + `eslint-config-prettier`. Every package has its own `eslint.config.*`, because ESLint 10 uses the nearest config to each file.
- Prettier config lives in `packages/config/prettier.js` (print width 100). Zyroz-managed and framework-generated agent files (`AGENTS.md`, `CLAUDE.md`, `.clinerules`, `.cursor`, `apps/web/AGENTS.md`) and `zyroz/` are excluded.
- Lefthook pre-commit (installed by `pnpm install` via the `prepare` script): Prettier writes staged files and re-stages them; ESLint checks staged files in `apps/` and `packages/`.
- Turborepo runs in strict env mode: environment variables reach tasks only if `turbo.json` declares them. `NEXT_PUBLIC_*` is declared for `build` and `dev`, although nothing uses it yet. Add new variables there.

### Testing
- **Unit tests (Vitest):** next to the code as `*.test.ts`. Every tool has at least one typical-input and one invalid-input test. In the browser, `every-tool.spec.ts` opens each built tool's page, tries its options and checks accessibility, so a new tool gets that without a new test. At least 80% of new code is covered; the root `vitest.config.mts` sets up the coverage report.
- **End-to-end tests (Playwright):** in `apps/web/e2e`, against a production build on port 3100, covering the workbench, tool pages, the theme, brand colours and fonts, and accessibility. The accessibility tests run on desktop (1440 px) and phone (390 px) in both themes; the rest run once, on a dark desktop. The offline tests go through a small server that they turn off, or that serves a changed version; all other tests block the service worker. The runs write `zyroz/.cache/ui/playwright.json` and `zyroz/.cache/design/design.json`, which Zyroz reads.

### Environments
- Local development and production (Vercel) only. No secrets are needed.
- `NEXT_PUBLIC_SITE_URL`: the address the site is served from, used for canonical URLs, the sitemap and link previews. Set it for production builds; local builds use `http://localhost:3000`. See `apps/web/.env.example`.

### Conventions
- Files and folders: kebab-case. Tool ids: kebab-case, equal to the URL slug (`json-formatter` → `/tools/json-formatter`); `defineTool` and the manifests test enforce it. React components: PascalCase; hooks `useXxx`. Packages: `@helperutils/<name>`.
- Git: each release is built on a branch named after its version (`v0.0.1`) and merged into `main` once, then tagged. Short-lived `feat/<topic>` / `fix/<topic>` branches are cut from the release branch and squash-merged into it after CI passes. Steps: [`releasing.md`](releasing.md).
- Commits: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`).
- `.gitignore`: `node_modules`, `.next`, `.turbo`, `dist`, `coverage`, `playwright-report`, `test-results`, `*.tsbuildinfo`, `next-env.d.ts`, `.env*` (except `.env.example`), `.vercel`, and Zyroz's `zyroz/worklogs/`, `zyroz/logs/`, `zyroz/.cache/`.

## Design system
- Tokens: `apps/web/app/globals.css`
- Components: `apps/web/src/components/ui`
- Storybook: none

The tokens are CSS variables, with their values in `brand.md`. Components are written by hand with plain CSS. Spacing has no tokens: use the values in `brand.md`.

## Local Services

| Service | Version | How it runs | Address | Used by |
|---|---|---|---|---|
| Website | Next.js 16.5.0 on Node 24 | Natively via Turborepo (`next dev --port 3000`) | http://localhost:3000 | browser |

No database, API, Redis, queue, mail, cache or file storage.

### Prerequisites
- Node 24 LTS via nvm: `nvm install 24 && nvm use` (`.nvmrc` = 24).
- pnpm 10 (`npm i -g pnpm@10` under Node 24, or `corepack enable`); the root `packageManager` field pins 10.34.6.
- Playwright's Chromium, once: `pnpm --filter @helperutils/web exec playwright install chromium`.

### Data & seeding
- No server-side data. History, pins and session live in the browser's IndexedDB on each device.

## Developer Commands

Root pnpm scripts that run Turborepo (no Makefile).

| Command | What it does |
|---|---|
| `nvm use` | Switch to Node 24 from `.nvmrc` |
| `pnpm install` | Install dependencies and Lefthook git hooks |
| `pnpm dev` | Start the website (:3000) + library watchers; Ctrl+C stops everything |
| `pnpm build` | Build all packages and the website |
| `pnpm lint` | ESLint in every package |
| `pnpm typecheck` | TypeScript type check (`next typegen && tsc --noEmit` in web) |
| `pnpm format` / `pnpm format:check` | Prettier write / check |
| `pnpm test` | Vitest in `core` and `tools` |
| `pnpm test:coverage` | The same tests in one run, with a coverage report in `coverage/lcov.info`; this is Zyroz's `test` check |
| `pnpm e2e` | Builds the website, then runs Playwright against `next start` on port 3100 |

## Alternatives considered
- **Language:** Rust → WebAssembly core (slower to build 1,000 tools; needs Rust). TypeScript 7.0 (blocked by lint tooling, see Stack).
- **Monorepo:** Nx (more power, more config).
- **Website:** Astro + Preact (lighter pages), Astro + React, SvelteKit.
- **Storage:** Dexie, localStorage.
- **Backend:** a Hono API on Render with MongoDB Atlas for unmet-search logging (scaffolded, then removed with that feature).
