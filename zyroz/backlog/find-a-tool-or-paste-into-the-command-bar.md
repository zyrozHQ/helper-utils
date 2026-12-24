---
id: find-a-tool-or-paste-into-the-command-bar
title: Find a tool or paste into the command bar
kind: story
status: open
parent: helperutils-v1
blocked_by:
- open-tools-in-the-workbench
created_at: '2026-12-24T17:22:54.636015+00:00'
updated_at: '2026-12-24T17:22:54.636015+00:00'
---

# Find a tool or paste into the command bar

## What to build
A command bar that finds tools by name or alias and recognizes pasted content.

## Acceptance criteria
- [ ] Ctrl/Cmd+K opens it from anywhere, including straight after the page loads
- [ ] Typing a name or alias finds the tool and Enter opens it
- [ ] Pasting a JWT, JSON, Base64, timestamp, URL-encoded text or UUID offers the matching built tool first and opens it with that input
- [ ] Nothing typed or pasted is sent anywhere
