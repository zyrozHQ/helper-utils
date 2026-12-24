# @helperutils/web

HelperUtils website + PWA: Next.js (App Router) + React, hosted on Vercel.

- `app/`: routes only (`/` for the workbench, `/[tool-id]` for tool pages).
- `src/features/`: one folder per feature (palette, detect, history, pins, tool-runner).
- `src/components/ui/`: shared UI primitives.
- `e2e/`: Playwright tests (`pnpm e2e` from the repo root builds first).

The site is static and works offline. It has no backend and needs no environment variables.
