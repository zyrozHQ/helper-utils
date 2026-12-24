# Roadmap

What HelperUtils is building, in order. Plans can change, so this page gives an order and no dates.

**Now:** the workbench with its command bar, side by side view, pins, history and a phone layout, and all 25 tools are built, and everything works offline. The final check has passed on a local build. The release and the hosting are next.

## Version 1: the workbench and 25 tools

This will be released as `v0.0.1`.

A free workbench that installs as an app and works offline. Nothing you type leaves your device.

### 1. First tool

- [x] **JSON formatter** on its own page. This proves the tool engine that everything else uses.

### 2. Workbench and the other 24 tools

These can be built in any order once the first tool works.

- [x] **Workbench:** tool list, tabs, one-click copy, and dark and light themes
- [x] **Encoding:** Base64, URL, HTML entities
- [x] **Data and code:** JSON ↔ YAML, JSON → TypeScript, cURL → fetch, SQL formatter
- [x] **Security and numbers:** JWT decoder, SHA-256 / SHA-512 hashes, number bases
- [x] **Text and generators:** case converter, word counter, Lorem ipsum, UUID v4, passwords
- [x] **Time and reference:** Unix timestamps, cron expressions, HTTP status codes, IP / CIDR subnets
- [x] **Compare and convert:** regex tester, text diff, color converter
- [x] **QR codes and Markdown:** QR code generator and reader, Markdown editor with live preview

### 3. Workbench features

- [x] **Command bar:** find a tool by name, or paste something and get the right tool
- [x] **Side by side:** two tools at once, pinned tools, and tabs that are still there when you return
- [x] **History:** reopen recent inputs, kept only on your device
- [x] **Phone layout:** one tool fills the screen
- [x] **Offline app:** install it and use every tool without a network

### 4. Launch

- [ ] Final check of the whole app, then release

## After version 1: more tools

The [tool catalog](zyroz/docs/tools.md) plans 1,000 tools in 40 releases of 25. Version 1 is the first.

| Releases | Tools in total | Examples                                                                 |
| -------- | -------------- | ------------------------------------------------------------------------ |
| 2–4      | 100            | XML formatter, image compressor, CSS Grid generator, time zone converter |
| 5–12     | 300            | JSON validator, UUID v7, Markdown → HTML, palette generator              |
| 13–20    | 500            | JMESPath tester, ULID, NanoID, font file inspector                       |
| 21–40    | 1,000          | The rest of the catalog                                                  |

## Later ideas

- **Linked tools:** send one tool's result to another, and save the steps as a workflow
- **More places to use it:** browser extension, desktop app, editor plugins, command line

A few catalog tools, such as DNS lookup and the API request tester, need a network. How they fit an offline app is still undecided.

## Follow along

Each item in version 1 is a story in [`zyroz/backlog/`](zyroz/backlog/), with the conditions for calling it done.
