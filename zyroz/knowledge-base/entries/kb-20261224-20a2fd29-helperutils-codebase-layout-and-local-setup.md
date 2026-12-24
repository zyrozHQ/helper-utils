---
id: kb-20261224-20a2fd29
title: "HelperUtils codebase layout and local setup"
tags: [bootstrap, layout, local-services]
created_at: 2026-12-24T17:24:51.347650+00:00
source_workflow: wf-20261203-e5375303
---

# HelperUtils codebase layout and local setup

`apps/web` is the site. `packages/core` is the engine, `packages/tools` has one folder per tool, and `packages/config` has shared presets. `core` and `tools` import no React, DOM or Node code, so later entry points can be thin layers over them.

**Local setup:** no services or environment variables. `pnpm install`, then `pnpm dev` on Node 24 opens http://localhost:3000.

**Watch out for:** a shell left on another Node version only prints an engine warning, so run `nvm use` first. ESLint 10 uses the nearest config, so every package needs its own.

**Rejected:** a separate API app and a shared contracts package (removed with search logging).

Source: docs/techstack.md and docs/architecture.md.