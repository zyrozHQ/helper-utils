---
id: smooth-out-early-typing-retry-and-clear
title: Smooth out early typing, retry and Clear
kind: story
status: open
created_at: '2026-12-25T05:11:12.598753+00:00'
updated_at: '2026-12-25T05:11:12.598753+00:00'
---

# Smooth out early typing, retry and Clear

## What to build
Three small points from the code review of the JSON formatter page (rv-19b042d3: RF-5, RF-6, RF-7).

## Acceptance criteria
- [ ] The cursor stays where it was when text typed before the page's scripts start is kept
- [ ] Every failed Try again is announced to screen readers, not only the first
- [ ] Clear can be undone with the keyboard's undo
