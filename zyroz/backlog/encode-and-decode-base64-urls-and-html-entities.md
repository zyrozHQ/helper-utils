---
id: encode-and-decode-base64-urls-and-html-entities
title: Encode and decode Base64, URLs and HTML entities
kind: story
status: open
parent: helperutils-v1
blocked_by:
- format-json-on-its-own-page
created_at: '2026-12-24T17:22:54.636015+00:00'
updated_at: '2026-12-24T17:22:54.636015+00:00'
---

# Encode and decode Base64, URLs and HTML entities

## What to build
Three tools: Base64 encode / decode, URL encode / decode, HTML entity encode / decode.

## Acceptance criteria
- [ ] All three work on their own pages, both ways
- [ ] Non-ASCII text survives a round trip
- [ ] Each has a sample and tests for typical and invalid input
