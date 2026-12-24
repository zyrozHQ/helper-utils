---
id: format-json-on-its-own-page
title: Format JSON on its own page
kind: story
status: open
parent: helperutils-v1
created_at: '2026-12-24T17:22:54.636015+00:00'
updated_at: '2026-12-24T17:22:54.636015+00:00'
---

# Format JSON on its own page

## What to build
The engine gains tool options, sample input, status notes and plain-word errors, proven by a JSON formatter that works on its own page.

## Acceptance criteria
- [ ] A tool's manifest can declare options and a sample input, and its result can carry a status note or a plain-word error
- [ ] /json-formatter is pre-rendered with a title, description and content
- [ ] The page starts with a sample and updates the result as the input changes
- [ ] Invalid JSON shows an error in plain words
- [ ] The formatter has tests for typical and invalid input
- [ ] The engine and tool packages import no DOM, React or Node code
