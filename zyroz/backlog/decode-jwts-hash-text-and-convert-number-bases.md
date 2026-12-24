---
id: decode-jwts-hash-text-and-convert-number-bases
title: Decode JWTs, hash text and convert number bases
kind: story
status: open
parent: helperutils-v1
blocked_by:
- format-json-on-its-own-page
created_at: '2026-12-24T17:22:54.636015+00:00'
updated_at: '2026-12-24T17:22:54.636015+00:00'
---

# Decode JWTs, hash text and convert number bases

## What to build
Three tools: JWT decoder, SHA-256 / SHA-512 hash generator, number base converter.

## Acceptance criteria
- [ ] The JWT decoder shows header, payload and expiry, and says the signature is not checked
- [ ] Both SHA-256 and SHA-512 match known test values
- [ ] Each has a sample and tests for typical and invalid input
