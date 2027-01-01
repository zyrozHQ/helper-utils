---
id: format-json-on-its-own-page
title: Format JSON on its own page
kind: story
status: in-progress
parent: helperutils-v1
workflow_id: wf-20261224-3e25e69e
owner_name: Unknown Developer
owner_email: thenameisramg@gmail.com
created_at: '2026-12-24T17:22:54.636015+00:00'
updated_at: '2026-12-24T17:47:35.164694+00:00'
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
