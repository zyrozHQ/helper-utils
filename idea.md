# HelperUtils — One-Stop Developer Tools

> Source: [HelperUtils Product Plan](https://claude.ai/artifact/AeUMQrhT5fo6ymoEmU5cBN) (tabs: Idea · Tool catalog · Release plan)
>
> Full tool list: [tools.md](zyroz/docs/tools.md)

## The idea

HelperUtils is the one place a developer goes for any quick tool: format JSON, decode a JWT, convert a timestamp, test a regex, and so on. What makes it different is that it is **reachable in under 3 seconds from wherever the developer already is**.

A good website on its own won't get there, because developers won't break their flow to open a tab and search. So the plan is **one tool engine that appears everywhere they work**, growing from 100 tools at launch to 1,000+.

## Architecture: one engine, many entry points

Every tool lives in **one shared core library**, with one manifest and one plugin per tool. Each entry point is a thin shell over that same core, so a new entry point is packaging work rather than a rewrite.

```
                 ┌──────────────────────────────┐
                 │   Core tool engine (shared)  │
                 │  tool = manifest + plugin    │
                 └──────────────┬───────────────┘
   ┌──────────┬──────────┬──────┴─────┬──────────┬──────────┬──────────┐
 Website   Browser    Desktop     VS Code /    CLI      Raycast /   Public
 + PWA     extension  (Tauri)     JetBrains             Alfred      API
```

| Entry point | How it's used | Why it matters |
|---|---|---|
| Website + installable app (PWA) | Google search → tool page | Brings in new users through search |
| Browser extension | Toolbar popup; right-click selected text → "Decode JWT" / "Format JSON" | Fixes things right on the page they're reading |
| Desktop app (Tauri) | Global hotkey (e.g. ⌥Space) opens a command bar over any app | The fastest route: no browser needed |
| VS Code / JetBrains extension | Run any tool on the selected code in the editor | Where developers spend most of their day |
| CLI | `helperutils jwt <token>`, `cat x.json \| helperutils format` | For terminal-first developers and scripts |
| Raycast / Alfred extension | Launcher command | Power users on Mac |
| Public API | `POST /v1/tools/hash` | For automation and CI |

Search brings people in; the extension, desktop app and editor plugin turn it into a daily habit.

## Product principles

1. **Instant.** Measure time from intent to result: open, paste, done in under 3 seconds. Auto-detect pasted input and open the right tool.
2. **Everywhere.** Same tools, same shortcuts and same settings on every entry point.
3. **Private.** Runs locally by default, server-side tools are clearly labeled, and user input is never tracked.
4. **Complete.** The catalog grows release by release toward 1,000 tools.
5. **Connected.** Tool chains, saved workflows and history make it feel like one product, not a link directory.

## Features that bring people back

- **Clipboard awareness** (desktop and extension): "Looks like a JWT, want to decode it?"
- **History** of recent inputs, stored only on the device and searchable
- **Pinned tools and personal shortcuts**
- **Saved workflows**, e.g. Decode Base64 → Format JSON → Copy, run with one keystroke
- **Optional account** that syncs favorites, workflows and settings across devices
- **Team workspaces** with shared workflows and snippets

## Always free

Every tool, every entry point and every feature (sync, saved workflows, team workspaces, the public API) is free, with no paid tiers and no sign-up needed to use a tool.

Running costs stay low because most tools run in the user's browser. Only server-side tools (DNS lookup, headers inspector, API tester, public API) need hosting.

**Open question:** how to cover those hosting costs (e.g. sponsorship or donations) without ads that slow the product down.

## Roadmap: 4 phases over 15 months

| Phase | When | Delivers | Tools live |
|---|---|---|---|
| 1 · Foundation | Months 0–3 | Core tool engine, SEO site, PWA, Ctrl+K command palette | 100 |
| 2 · Distribution | Months 3–6 | Browser extension, VS Code extension, workflows | 300 |
| 3 · Habit | Months 6–9 | Desktop app + global hotkey, CLI, account sync, saved workflows | 500 |
| 4 · Scale | Months 9–15 | Open tool SDK, public API, Teams | 1,000+ |

### Release cadence

All 1,000 catalog tools ship in **40 milestones of exactly 25 tools**, from week 6 to week 65 (weeks counted from project start). Each milestone mixes categories.

| Phase | Milestones | Tools live at end | Cadence |
|---|---|---|---|
| 1 · Foundation | M1–M4 | 100 | Every 2 weeks, from week 6 |
| 2 · Distribution | M5–M12 | 300 | About every 1.5 weeks |
| 3 · Habit | M13–M20 | 500 | About every 1.5 weeks |
| 4 · Scale | M21–M40 | 1,000 | About every 1.3 weeks |

- **M1** is the 25 most-used tools; **M2–M4** are the rest of the 100 core tools, built by hand to a high standard.
- **M5–M40** spread each category's remaining tools evenly, rotating through subcategories.
- Later milestones are a starting order: swap tools when priorities change, keeping 25 per release.

### First milestone (M1, week 6): the 25 most-used tools

JSON formatter · JSON ↔ YAML · Number base converter · JSON → TypeScript · cURL → fetch · SQL formatter · Base64 encode / decode · URL encode / decode · HTML entity encode / decode · SHA-256 / SHA-512 hash generator · JWT decoder · Password generator · Case converter · Word / character counter · Lorem ipsum generator · Regex tester · Text diff checker · UUID v4 generator · QR code generator & reader · Unix timestamp converter · Cron expression builder · HTTP status code reference · Color converter (HEX / RGB / HSL / OKLCH) · IP / CIDR subnet calculator · Markdown editor & live preview

Every tool's milestone and target week is listed in [tools.md](zyroz/docs/tools.md); the per-milestone view (M1–M40) is in the plan's **Release plan** tab.

## Tool catalog: 25 categories × 4 subcategories × 10 tools

| # | Category | Subcategories |
|---|---|---|
| 1 | JSON | Format & validate · Explore & query · Compare & transform · Schema & mock |
| 2 | Data formats & config | YAML · XML · TOML, INI & properties · CSV & TSV |
| 3 | Format converters | JSON conversions · Documents & markup · Config formats · Numbers & units |
| 4 | Code generation | Types from JSON · More types from JSON · Types from schemas · Request snippets |
| 5 | Code formatters | Web · Languages · Queries & data · Markup & config |
| 6 | Encoding & decoding | Base encodings · Web encodings · Text & Unicode · Binary & serialization |
| 7 | Hashing & checksums | Hashes · Checksums & check digits · Password hashing · MACs & fingerprints |
| 8 | Cryptography & keys | Symmetric · Asymmetric · Certificates · Key formats & secrets |
| 9 | Auth & tokens | JWT · OAuth, OIDC & SAML · Sessions & API keys · MFA & passwords |
| 10 | Text & strings | Case & naming · Cleanup · Lines & lists · Analyze & misc |
| 11 | Regex, diff & search | Regex · Validators · Diff & merge · Extract |
| 12 | Generators | IDs · Random data · Fake & mock data · Project files |
| 13 | Date & time | Conversion · Calculation · Scheduling · Reference |
| 14 | Web & HTTP | HTTP · URLs · Browser & client · Web standards & security |
| 15 | SEO & social | Meta & previews · Structured data · Sitemaps & crawling · Audits |
| 16 | Frontend & CSS | Layout · Effects · Animation · CSS utilities |
| 17 | Color & design | Color conversion · Palettes · Accessibility · Typography & assets |
| 18 | Images & media | Image processing · Icons & graphics · Screenshots & mockups · Video & audio |
| 19 | Network & DNS | DNS · IP · Connectivity · Reference & email |
| 20 | APIs & protocols | REST & OpenAPI · GraphQL · Webhooks & events · RPC & protocols |
| 21 | Databases | SQL · Schema & ERD · NoSQL · Connections & ops |
| 22 | DevOps & cloud | Docker · Kubernetes · CI/CD & IaC · Cloud & servers |
| 23 | Git, shell & environment | Git · Shell · Versions & packages · Environment |
| 24 | Logs, debugging & testing | Logs · Debugging · Testing · Performance |
| 25 | Docs, diagrams & math | Markdown · Diagrams · Code docs · Math |

The full list of all 1,000 tools, by category and subcategory, is in [tools.md](zyroz/docs/tools.md).

## Metrics to track

| Metric | What it tells us |
|---|---|
| Time to result | Whether the core promise holds |
| Weekly returning users | Whether it has become a habit |
| Entry points per user | Users on 2+ entry points rarely leave |
| Organic search traffic per tool page | Which tools bring people in |

## The idea that holds it together

The website gets HelperUtils discovered; the hotkey, extension and editor plugin make it the default. **Build the core engine entry-point-agnostic from day one**, so each new entry point is packaging work, not a rewrite.
