---
id: update-packages-after-v0-0-1
title: Update packages after v0.0.1
kind: story
status: open
created_at: '2026-12-25T04:49:58.079247+00:00'
updated_at: '2026-12-25T04:49:58.079247+00:00'
---

# Update packages after v0.0.1

## What to build
The app and its tooling run on current package versions. The developer chose on 2026-12-25 to do this after v0.0.1. Newer versions then: next and eslint-config-next 16.5.3, @playwright/test 1.66.1, eslint 10.17.0, typescript-eslint 8.77.0, turbo 2.11.17, prettier 3.10.3, lefthook 2.3.3, globals 17.15.1, eslint-config-prettier 10.2.0, @types/react 19.3.4.

## Acceptance criteria
- [ ] The packages listed are updated and pinned to exact versions
- [ ] TypeScript stays on 6.0.x and @types/node on 24, unless the lint tools and the runtime allow more
- [ ] All unit and browser tests, lint, types and the dependency scan pass
- [ ] The versions in techstack.md match
