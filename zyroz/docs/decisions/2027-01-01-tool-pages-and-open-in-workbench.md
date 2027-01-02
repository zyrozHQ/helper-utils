# Decision: Every tool has its own page, and can move into the workbench

- **Status:** accepted; addresses changed by the 2027-01-02 site layout decision (`/tools/<tool-id>`, workbench at `/workbench`)
- **Date:** 2027-01-01
- **Decided by:** The project owner, on 2027-01-01, after trying a clickable prototype of two options

## Context
Tool pages at `/<tool-id>` already existed (2026-12-24 decision, point 2), but nothing led from a tool's page to the workbench, and the workbench's address stayed `/` whatever tool was open. The owner wants each tool usable on its own URL, for people and search engines, and the workbench kept as an IDE with every tool in it.

## Decision
1. Every tool is usable on its own page at `/<tool-id>`, which search engines index.
2. Each tool page has **Open in workbench** at the top. It opens the workbench with that tool in front, and carries its input and options. The workbench's other tabs stay.
3. The workbench stays an IDE: its tool list opens tabs, as before. Each tab has a link that opens the tool on its own page, with its input.
4. Input moves between the two in the page's memory only, never in the URL, so no second address shows the same tool.
5. Search engines get a sitemap (`/sitemap.xml`), `robots.txt`, a canonical URL on the workbench and every tool page, Open Graph tags, and JSON-LD (`WebApplication`) on each tool page. The site's address comes from `NEXT_PUBLIC_SITE_URL`.

## Alternatives
- The workbench address follows the open tool (`/json-yaml` inside the workbench): one URL for both, but the tool page and the workbench would no longer be separate.
- A click in the workbench list always goes to the tool's page: building tabs would need a trip to each page.
- The same, with a + button on each row to add a tab: tried in the prototype, and not chosen.
