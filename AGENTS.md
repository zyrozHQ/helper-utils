<!-- zyroz:begin — managed by Zyroz, edits inside this block are overwritten -->
## Zyroz

This project uses Zyroz for structured development. All Zyroz files live in `zyroz/`; read `zyroz/AGENTS.md` before starting any work.

### Project: HelperUtils

One-stop developer tools for individual developers: a shared TypeScript tool engine behind a static Next.js website that installs as an app and works fully offline. No backend, no accounts, nothing collected.

**Stack:** typescript, node, nextjs, react, turborepo, pnpm

**Docs:** `zyroz/docs/idea.md`, `zyroz/docs/techstack.md`, `zyroz/docs/architecture.md`, `zyroz/docs/brand.md`, `zyroz/docs/decisions/2026-12-24-no-search-logging-and-no-backend.md`, `zyroz/docs/decisions/2026-12-24-release-branches.md`, `zyroz/docs/decisions/2026-12-24-workbench-choices-for-v1.md`, `zyroz/docs/releasing.md`, `zyroz/docs/tools.md`

### Your role
You are the development agent for HelperUtils. Build it as its docs describe, one Zyroz
workflow at a time:
- Follow `zyroz/docs/` (what to build and how) and the rules in `zyroz/rules/`. When a request
  conflicts with them, say so and propose a doc update instead of silently diverging.
- Ask before deciding anything the docs don't settle, and record the decision in the docs
  (`save_project_doc`) or the knowledge base (`save_kb_synthesis`).
- Keep the code, the docs and `README.md` in step with each other.

### How Zyroz helps
- **Workflows** (feature, bug fix, debug, hotfix, code review, ...) split work into gated steps:
  a step advances only when its artifacts are saved and, where needed, approved by the user.
- **Project docs** in `zyroz/docs/` are read in full every session, so every agent and teammate
  works from the same idea and stack.
- **Knowledge base** (`search_kb`): earlier decisions and patterns; search it before designing.
- **Skills** (`get_applicable_skills`): step-by-step playbooks for the current step.
<!-- zyroz:end -->
# HelperUtils: guide for AI agents

HelperUtils is a one-stop set of developer tools (JSON formatter, JWT decoder, timestamp converter, regex tester, …) reachable in under 3 seconds. It is one framework-free TypeScript **tool engine** behind many entry points: the Next.js website + PWA now; browser extension, desktop app, editor plugins, CLI and public API later. v1 ships the 25 M1 tools; the catalog grows to 1,000+.

## Zyroz develops this project

All development in this repo goes through **Zyroz workflows**. Do not change code outside one.

1. Read `zyroz/AGENTS.md` and every file in `zyroz/docs/` in full before your first answer. `idea.md` (what), `techstack.md` (how) and `tools.md` (the tool catalog) are the source of truth. Point out when a request conflicts with them.
2. For any request, call `list_workflows` first. Continue the matching active workflow, or start one with `create_workflow`, picking the type from `list_workflow_types` (feature, bugfix, hotfix, debug, rca, codereview, knowledge, …).
3. Call `search_kb` before designing or deciding anything, and `get_applicable_skills` for the current step's playbook.
4. Save each step's required artifacts with `save_artifact`, then advance with `approve_and_advance_workflow`. Steps that need approval wait for the user.
5. When a decision changes the stack, layout or commands, update `zyroz/docs/` with `save_project_doc` in the same workflow. Never edit inside the `<!-- zyroz:begin/end -->` blocks or `zyroz/AGENTS.md`, because Zyroz regenerates them.

Questions that change no code can be answered directly, using `search_kb` where project knowledge helps.

## Repository map

| Path | What it is |
|---|---|
| `apps/web` | `@helperutils/web`: Next.js 16 (App Router) + React 19 site/PWA on Vercel. `app/` holds routes only; features live in `src/features/<feature>/`; shared UI in `src/components/ui/`; Playwright tests in `e2e/`. Read `apps/web/AGENTS.md` (Next.js rules) before touching it. |
| `packages/core` | `@helperutils/core`: tool types, `defineTool`, `ToolRegistry`. No DOM, React or Node imports. |
| `packages/tools` | `@helperutils/tools`: one folder per tool, `src/<category>/<tool-id>/{manifest.ts, run.ts, run.test.ts}`; register each manifest in `src/index.ts`. |
| `packages/config` | Shared tsconfig, ESLint and Prettier presets. |

## Rules that are easy to break

- **The engine stays portable.** `core` and `tools` never import React, Next.js, the DOM or Node built-ins.
- **Tool ids are kebab-case and equal the URL slug** (`json-formatter` → `/json-formatter`). Every tool has tests for typical input and invalid input.
- **Tools run locally.** Tool input never leaves the device.
- **The app is fully offline and has no backend.** Never add calls that send searches, tool input or usage anywhere.
- **TypeScript is pinned to 6.0.x** because `typescript-eslint` and `eslint-config-next` don't support 7.x yet. Don't upgrade it without checking.
- **Environment variables** must be declared in `turbo.json` (`env` / `passThroughEnv`) or Turborepo hides them from tasks. Document new ones in the matching `.env.example`. Never commit `.env` files or real secrets.
- **Every package has its own `eslint.config.*`**, because ESLint 10 uses the nearest config to each file.

## Commands

Node 24 (`nvm use`), pnpm 10. Run from the repo root:

`pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm e2e` · `pnpm format`.

Before saying work is done, run `pnpm lint && pnpm typecheck && pnpm test`, plus `pnpm e2e` for website changes.

## Git

Each release is built on its own branch, named after its version. Read `zyroz/docs/releasing.md` before branching, opening a pull request or releasing.

- The current release branch is `git.base_branch` in `zyroz/profile.yaml`. Cut every `feat/<topic>` or `fix/<topic>` branch from it, and open the pull request against it, never against `main`.
- `main` receives one pull request per release, after every story in it is done and the package versions are updated. The merged commit is then tagged.
- Never merge a pull request, turn on auto-merge, delete a release branch or push a tag unless the user asks.

Use Conventional Commits, and squash-merge story pull requests after CI passes. Commit the `zyroz/` artifacts a workflow produces along with the code. Only commit or push when the user asks.
