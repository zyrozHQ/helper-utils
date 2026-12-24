---
id: kb-20261224-41f5cd0b
title: "HelperUtils stack and why"
tags: [bootstrap, stack]
created_at: 2026-12-24T17:24:51.342082+00:00
source_workflow: wf-20261203-e5375303
---

# HelperUtils stack and why

TypeScript 6.0 on Node 24, pnpm workspaces with Turborepo, Next.js 16 with React 19, Vitest and Playwright. Serwist (offline) and idb (on-device storage) are added with their features. Hosted as a static site on Vercel.

**Why:** one language for every entry point, pre-rendered tool pages for search, and UI that can be reused in an extension or editor.

**Rejected:** TypeScript 7 (lint tools need below 6.1), a Rust and WebAssembly core (slower to build 1,000 tools), Nx (more configuration), Astro and SvelteKit, Dexie and localStorage, and a Hono API with MongoDB (scaffolded, then removed with search logging).

Source: docs/techstack.md.