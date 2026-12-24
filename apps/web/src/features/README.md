# Features

One folder per MVP feature, each holding its own components, hooks and storage code:

- `palette/`: Ctrl/⌘+K command palette
- `detect/`: paste auto-detect
- `history/`: on-device history (IndexedDB via `idb`)
- `pins/`: pinned tools (IndexedDB via `idb`)
- `tool-runner/`: renders a tool from its manifest and runs it

Routes stay in `app/`; shared UI primitives live in `src/components/ui/`.
