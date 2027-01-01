# HelperUtils

Every developer tool you need, reachable in under 3 seconds: format JSON, decode a JWT, convert a timestamp, test a regex, and more. Free, fast, and private: tools run locally in your browser.

HelperUtils is one shared **tool engine** with many entry points. Every tool is a small manifest plus a pure function in a framework-free TypeScript package. The website and installable app (PWA) come first. A browser extension, desktop app, editor plugins, CLI and public API come later, as thin layers over the same engine. The first release ships the 25 most-used tools. The catalog grows to 1,000+.

- **What we are building:** [`zyroz/docs/idea.md`](zyroz/docs/idea.md) (full tool catalog: [`zyroz/docs/tools.md`](zyroz/docs/tools.md))
- **How it fits together and looks:** [`zyroz/docs/architecture.md`](zyroz/docs/architecture.md), [`zyroz/docs/brand.md`](zyroz/docs/brand.md)
- **How it is built:** [`zyroz/docs/techstack.md`](zyroz/docs/techstack.md)

## Version 1

For individual developers who need a quick result without hunting through scattered, ad-heavy sites. No account, no backend, and nothing you type leaves your device.

- A workbench laid out like an IDE: tool list, tabs, optional side-by-side view, dark and light themes
- The 25 most-used tools, each also on its own page
- A command bar (Ctrl/⌘+K) that finds tools and recognizes what you paste
- Installable, and works fully offline
- History and pins kept only on the device

The workbench and all 25 tools of version 1 exist so far. See the [roadmap](ROADMAP.md) for what comes next.

## Tech stack

TypeScript 6, Next.js 16 and React 19, in a pnpm and Turborepo monorepo. Tested with Vitest and Playwright, and hosted as static files on Vercel. Node 24 is needed for development only. Versions and reasons are in [`techstack.md`](zyroz/docs/techstack.md).

## How this project is developed: Zyroz

HelperUtils is built with **[Zyroz](https://github.com/zyrozHQ/zyroz)**, an MCP server that gives AI coding assistants (Claude Code, Codex, Cursor, Cline, …) a structured development process. **All development work goes through Zyroz workflows.** You describe the work to your AI assistant, and Zyroz has it:

1. Check for an active workflow, or start the right one (feature, bug fix, hotfix, debug session, root-cause analysis, code review, knowledge capture).
2. Search the project knowledge base before deciding anything.
3. Follow each step's playbook, save the step's required artifacts, and advance only when the step's gate passes. Some steps need your approval.

| You say…                                        | Workflow                 |
| ----------------------------------------------- | ------------------------ |
| "Build the JWT decoder tool"                    | Feature Development      |
| "The palette doesn't open on Firefox, fix it"   | Bug Fix                  |
| "Production is down, hotfix it"                 | Hotfix (+ follow-up RCA) |
| "Help me debug why the service worker is stale" | Debug Session            |
| "Review the changes on this branch"             | Code Review              |
| "Write down how tool manifests are lazy-loaded" | Knowledge Capture        |

What lives where:

| Path                                                      | What it is                                                                                      |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `zyroz/docs/`                                             | **Source of truth**: `idea.md`, `techstack.md`, `tools.md`. Every session reads them in full    |
| `zyroz/AGENTS.md`                                         | The Zyroz instructions every assistant follows (generated, do not edit)                         |
| `zyroz/profile.yaml`                                      | Project identity (scale, phase, stack); change it by asking the assistant to update the profile |
| `zyroz/rules/`                                            | Context rules compiled from the profile                                                         |
| `zyroz/skills/`                                           | Step-by-step playbooks (add your own here)                                                      |
| `zyroz/knowledge-base/`                                   | Project knowledge the assistant searches before deciding                                        |
| `zyroz/workflows/`                                        | Workflow state and artifacts (committed and shared)                                             |
| `AGENTS.md`, `CLAUDE.md`, `.clinerules`, `.cursor/rules/` | Agent entry points; they point to `zyroz/` and to the project rules in `AGENTS.md`              |

`zyroz/logs/`, `zyroz/worklogs/` and `zyroz/.cache/` are machine-local and git-ignored. Everything else under `zyroz/` is committed so the whole team shares the same process, decisions and knowledge.

### Set up Zyroz on your laptop (new to Zyroz)

This repo already has Zyroz set up. You only need to install Zyroz on your machine and connect your AI client, once per laptop. **Do not** run `init_project` again in this repo.

**Requirements:** `git`, Python 3.11 or newer, and access to the `zyrozHQ/zyroz` GitHub repository.

1. **Clone Zyroz anywhere you like** (not inside this repo):

   ```sh
   git clone git@github.com:zyrozHQ/zyroz.git ~/tools/zyroz
   ```

2. **Run the one-time setup.** It creates a private virtualenv inside the clone (`.zyroz-env/`) and installs Zyroz there. The first run can take a few minutes.

   ```sh
   python3 ~/tools/zyroz/scripts/zyroz_start.py --setup
   ```

   If your default `python3` is older than 3.11, the script looks for a newer one. To pick one explicitly, set `ZYROZ_PYTHON=/path/to/python3.11`. On Windows use `py C:\path\to\zyroz\scripts\zyroz_start.py --setup`.

3. **Print the MCP config for your machine** (with your paths filled in):

   ```sh
   python3 ~/tools/zyroz/scripts/zyroz_start.py --print-config
   ```

4. **Register Zyroz once, at user level,** so every project can use it:

   | Client                        | How                                                                                                              |
   | ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
   | **Claude Code**               | Run the `claude mcp add --scope user zyroz -- …` line that `--print-config` prints; check with `claude mcp list` |
   | **Codex**                     | Add `[mcp_servers.zyroz]` with the printed `command` and `args` to `~/.codex/config.toml`                        |
   | **Cursor**                    | Paste the printed JSON into `~/.cursor/mcp.json` (or Settings → MCP)                                             |
   | **Cline / other MCP clients** | Paste the printed JSON into the client's MCP settings                                                            |

   Use the absolute paths exactly as printed: AI clients don't load your shell's `PATH`. If your client doesn't start MCP servers inside the project folder (for example Claude Desktop), add `"env": { "ZYROZ_ROOT": "/path/to/helper-utils" }` to the entry.

5. **Open a session in this repo** (for example run `claude` in the `helper-utils` folder) and send any message. The assistant's first reply starts with:

   > Zyroz is up and running with version … All your prompts in this session will start using Zyroz.

   If that line doesn't appear, check that the MCP server is connected (`claude mcp list`, or your client's MCP panel) and that the session was opened in this folder.

Zyroz updates itself: each time a session starts, `zyroz_start.py` pulls the latest `main` of the Zyroz repo before starting the server. After that, follow [Install](#install) below, then just describe the work to your assistant.

## Repository layout

| Path              | What it is                                          |
| ----------------- | --------------------------------------------------- |
| `apps/web`        | Next.js website + PWA (Vercel)                      |
| `packages/core`   | Framework-free tool engine (manifests, registry, …) |
| `packages/tools`  | Tool plugins, one folder per tool                   |
| `packages/config` | Shared tsconfig, ESLint and Prettier presets        |
| `zyroz/`          | Zyroz process, docs, knowledge base and workflows   |

## Prerequisites

- Node 24 (`nvm install 24 && nvm use`; the repo has `.nvmrc`)
- pnpm 10 (`npm i -g pnpm@10` under Node 24, or `corepack enable`)
- Zyroz connected to your AI client (see [above](#set-up-zyroz-on-your-laptop-new-to-zyroz))

## Install

```sh
nvm use
pnpm install                                    # also installs the Lefthook pre-commit hooks
pnpm --filter @helperutils/web exec playwright install chromium   # once, for e2e tests
```

## Run

```sh
pnpm dev    # website on http://localhost:3000
```

Ctrl+C stops everything. There is no backend and there are no local services to start.

## Test and check

```sh
pnpm test         # Vitest in every package
pnpm test:coverage  # the same tests, with a coverage report
pnpm e2e          # builds the website, then runs Playwright against it
pnpm lint         # ESLint
pnpm typecheck    # TypeScript
pnpm format       # Prettier
pnpm build        # build everything
```

## Contributing

1. Start the work through Zyroz: describe it to your AI assistant, which opens the right workflow.
2. Branch from the current release branch (`feat/<topic>`, `fix/<topic>`), named in [`releasing.md`](zyroz/docs/releasing.md), and use [Conventional Commits](https://www.conventionalcommits.org/).
3. Commit the `zyroz/` changes the workflow produces (artifacts, docs, knowledge-base entries) along with the code.
4. Open a pull request against the release branch. It is squash-merged once CI passes. `main` is updated once per release.

## License

[MIT](LICENSE)

<!-- zyroz:begin — managed by Zyroz, edits inside this block are overwritten -->

## Development with Zyroz

This project is developed with [Zyroz](https://github.com/zyrozHQ/zyroz), which guides AI coding
assistants (Claude Code, Codex, Cursor, Cline, ...) through gated development workflows.

- **Project docs:** `zyroz/docs/` holds the source of truth (`idea.md`, `techstack.md`, `architecture.md`, `brand.md`, `decisions/2026-12-24-no-search-logging-and-no-backend.md`, `decisions/2026-12-24-release-branches.md`, `decisions/2026-12-24-workbench-choices-for-v1.md`, `releasing.md`, `tools.md`). Every AI session reads
  them in full; update them when a decision changes.
- **Get set up:** install Zyroz and connect your AI client once per machine (see the Zyroz
  README), then open an AI session in this folder. Zyroz greets you in the assistant's first reply.
- **Work:** describe the task (_"add CSV export"_, _"fix the login timeout"_). The assistant
  starts the matching workflow, searches the knowledge base, and asks for your approval where a
  step needs it.
- **What's committed:** `zyroz/` (docs, profile, rules, skills, knowledge base, workflows) and
  the Zyroz blocks in `CLAUDE.md`, `AGENTS.md`, `.clinerules` and `.cursor/rules/zyroz.mdc`.
  `zyroz/logs/`, `zyroz/worklogs/` and `zyroz/.cache/` stay on your machine.

<!-- zyroz:end -->
