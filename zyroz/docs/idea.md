# HelperUtils — Idea

> **v1 PRD (screens and requirements):** https://claude.ai/artifact/UXRDS2LQdqK4gHBBGgGBwv · **Clickable design:** https://claude.ai/artifact/9ArHzL8n8DsJ4yfWnuZr8d · **Full product plan:** https://claude.ai/artifact/AeUMQrhT5fo6ymoEmU5cBN (tabs: Idea · Tool catalog · Release plan). Full catalog of 1,000 tools with milestones: [`tools.md`](tools.md) (in this folder). Long-term summary: `idea.md` at the repo root.
>
> Updated 2026-12-24 to match the PRD. Where the PRD is silent, the earlier v1 requirements still apply (history search and clear, UUID detection, tool tests, Lighthouse targets).

HelperUtils is the one place a developer goes for any quick tool: format JSON, decode a JWT, convert a timestamp, test a regex. A developer can reach it and get a result in under 3 seconds from wherever they already are. v1 is a free **workbench laid out like an IDE**: a searchable tool list on the left, tools open in tabs, and a command bar that recognizes what you paste. Each tool also has its own simple web page. One shared tool engine sits behind many entry points (web app/PWA first; later a browser extension, desktop app, editor plugins, CLI, launchers, API). It runs locally by default and is always free.

It is an **offline application for individual users**: no backend, no accounts, and nothing about its use is collected.

It is not a full code editor: it sits beside VS Code rather than competing with it.

## Problem
Developers lose time and focus hunting for one-off tools (JSON formatting, JWT decoding, timestamps…) across scattered sites that are ad-heavy and often unsafe for private data. Nothing gets them a result in under 3 seconds from wherever they already are.

## Target users
All developers, at every level (frontend, backend, DevOps, students). No account or sign-up needed. They use it in two ways:
- **Search visitors** arrive from a search engine for one tool and use its page.
- **Regular users** keep the workbench open all day, in the browser or installed as an app (PWA). The workbench is mainly for them.

## MVP features (v1 = milestone M1)
IDs in brackets are the PRD's requirement numbers.

| # | Feature | Acceptance criterion |
|---|---|---|
| 1 | Core tool engine [T6] | Each tool is one manifest + one plugin, runs locally in the browser, and has no dependency on any screen. |
| 2 | The 25 M1 tools [T1–T4] | All 25 M1 tools (listed below) work and have tests for typical input and invalid input. Each one offers a sample input, updates its result as the input changes, explains errors in plain words, and runs on the device. |
| 3 | Workbench [W1, W3, W6] | The workbench lives at `/workbench` and opens on one screen with one tool. Several tools can be open in tabs, and two can be placed side by side when the user asks. A result is copied with one click. |
| 4 | Tool list [W2] | The sidebar lists the full catalog by category, with a filter and pinned tools at the top. Tools that aren't built yet are marked "Planned". |
| 5 | Command bar [W4] | Ctrl/⌘+K works from anywhere in the app, including straight after the page loads. It finds a tool by name or alias and opens it with Enter. |
| 6 | Paste auto-detect [W5] | Pasting a JWT, JSON, Base64, a timestamp, URL-encoded text, a UUID, etc. into the command bar offers the matching tool first. |
| 7 | Tool pages [T5] | Every tool has its own pre-rendered page at `/tools/<tool-id>` with title, description and content, and works there without the workbench. |
| 8 | Installable offline PWA [W11] | The site can be installed as an app, and the workbench and every tool work with the network turned off. |
| 9 | On-device history, pins and session [W7, W8] | Recent inputs are stored only on the device, survive closing the page, reopen with one click, can be searched, and can be cleared. Tools that handle secrets (JWT decoder, password generator) are left out of history by default. Pins, theme and open tabs are remembered between visits. |
| 10 | Themes and phone layout [W9, W10] | Users can switch between dark and light; dark is the default. On a phone, one tool fills the screen and the tool list opens from the bottom bar. |
| 11 | Keyboard access | Every action works from the keyboard. |

### M1 tools (the 25 most-used)
JSON formatter · JSON ↔ YAML · Number base converter · JSON → TypeScript · cURL → fetch · SQL formatter · Base64 encode / decode · URL encode / decode · HTML entity encode / decode · SHA-256 / SHA-512 hash generator · JWT decoder · Password generator · Case converter · Word / character counter · Lorem ipsum generator · Regex tester · Text diff checker · UUID v4 generator · QR code generator & reader · Unix timestamp converter · Cron expression builder · HTTP status code reference · Color converter (HEX / RGB / HSL / OKLCH) · IP / CIDR subnet calculator · Markdown editor & live preview

### Tool layouts
Most tools use the standard layout, with the input above the result. Tools that don't fit it get their own layout: QR code generator & reader, text diff checker, color converter, cron expression builder, HTTP status code reference, and the generators (password, UUID, Lorem ipsum).

### Visual style
| Element | Choice |
|---|---|
| Theme | Dark by default, light available |
| Accent | Blue `#93ABFF` on dark, `#2C48D8` on light |
| Orange `#FF9E64` | Kept for paste detection and, later, links between tools |
| Interface font | Hanken Grotesk |
| Code font | JetBrains Mono |
| Logo | The logo mark from the clickable design |

## Out of scope (v1)
"Send to" linking between tools · saved workflows and tool chains (both wait until the base tools are ready) · browser extension · native Tauri desktop app and global hotkey · clipboard detection outside the app · VS Code/JetBrains extensions · CLI · Raycast/Alfred · public API · accounts and sync · team workspaces · server-side tools (DNS lookup, headers inspector, API tester) · building tools beyond M1 (they are only listed as "Planned") · any backend, database or search logging · any monetization (ads, sponsorship).

## Success criteria
- (a) All 25 M1 tools are live by week 6 from project start.
- (b) Open → paste → result in under 3 s: pages load in under 1 s on a typical connection, and tool output feels instant.
- (c) The workbench and every tool work offline after the PWA is installed, and no tool input leaves the device.
- (d) Every tool page can be indexed by search engines and scores ≥ 90 for SEO and performance in Lighthouse.

## Principles
1. **Instant:** open, paste, done in under 3 s.
2. **Everywhere:** the same tools and shortcuts on every entry point.
3. **Private:** runs on the device and never tracks what users type or search for.
4. **Complete:** the catalog grows release by release toward 1,000 tools.
5. **Connected:** history, pins and (later) linked tools and workflows make it one product.

## Design constraint
Build the core engine so it doesn't depend on any one entry point, from day one. The workbench and the single-tool pages must behave the same, so both use the same engine. Every later entry point (extension, desktop, editor, CLI, API) should be a thin layer over it, so adding one is packaging work rather than a rewrite.
