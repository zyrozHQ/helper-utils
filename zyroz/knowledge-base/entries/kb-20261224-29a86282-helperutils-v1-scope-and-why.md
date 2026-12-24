---
id: kb-20261224-29a86282
title: "HelperUtils v1 scope and why"
tags: [bootstrap, scope]
created_at: 2026-12-24T17:24:51.332946+00:00
source_workflow: wf-20261203-e5375303
---

# HelperUtils v1 scope and why

v1 is an IDE-style workbench with the 25 M1 tools, a page per tool, and full offline use. It targets individual users: no backend, accounts or collected data.

**Why:** developers need results in under 3 seconds, and pasted data is often private.

**Rejected or later:** search-demand logging (dropped: it needed a backend); "Send to" linking and saved workflows (after the base tools); browser extension, desktop app and other entry points (later releases). Tools that need a network, such as the API request tester and DNS lookup, conflict with the offline aim and need a decision before release 2.

Source: docs/idea.md and docs/decisions/.