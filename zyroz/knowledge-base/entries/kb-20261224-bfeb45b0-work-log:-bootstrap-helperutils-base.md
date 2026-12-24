---
id: kb-20261224-bfeb45b0
title: "Work log: Bootstrap HelperUtils base"
tags: [work-log, bootstrap]
created_at: 2026-12-24T17:36:29.574810+00:00
source_workflow: wf-20261203-e5375303
---

# Work log: Bootstrap HelperUtils base

## What was done
Set up HelperUtils from idea to a published base: scope, stack, layout, scaffold, docs, brand guide, backlog, checks and repository. During the work the owner chose an IDE-style workbench for v1 and a fully offline app, so search logging and its backend were removed.

## Affected files
- apps/web/ — Next.js website with a placeholder home page and a browser smoke test
- packages/core/ — tool types, defineTool and ToolRegistry
- packages/tools/ — empty tool list and its test
- packages/config/ — shared TypeScript, ESLint and Prettier presets
- vitest.config.mts — one coverage report for the engine packages
- package.json, pnpm-lock.yaml, pnpm-workspace.yaml, turbo.json, lefthook.yml and other root config — monorepo tooling
- .github/workflows/ci.yml — checks on every pull request and push to main
- README.md, idea.md, LICENSE, AGENTS.md, CLAUDE.md, .clinerules, .cursor/rules/ — project and agent guides
- zyroz/docs/ — idea, techstack, architecture, brand, tools and two decision records
- zyroz/backlog/ — v1 epic and 15 stories
- zyroz/profile.yaml, zyroz/rules/, zyroz/knowledge-base/ — profile, checks, quality bar, rules and three knowledge entries

## Changelog
- Scaffolded the monorepo
- Aligned the docs with the v1 PRD and kept offline use in v1
- Dropped search logging and removed apps/api and packages/contracts
- Added the architecture and brand docs and the v1 backlog
- Set the quality bar and checks
- Published the first commit to zyrozHQ/helper-utils
- Added coverage measurement and opened pull request 1

## Tests
9/9 passing (8 unit, 1 e2e); engine coverage 100%; lint and typecheck pass

## Follow-ups
- Review and merge pull request 1 in zyrozHQ/helper-utils
- Start story 1: format-json-on-its-own-page
- Add a dependency scan check before story 1 ships (Trivy is not installed)
- Set the security level: the owner agreed to standard, but the form could not be shown, so it is still strict
- Start a new session so Zyroz picks up the developer's git email
- Decide before release 2 what to do with catalog tools that need a network
- Set up Vercel for the launch story
