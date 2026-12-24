# @helperutils/config

Shared tooling presets for the monorepo.

- `tsconfig/base.json`: strict TypeScript base (ES2023, NodeNext).
- `tsconfig/library.json`: framework-free packages (`core`, `tools`); no DOM, no Node types.
- `eslint/base`: flat config with `typescript-eslint` + Prettier compatibility (`base`, `node`).
- `prettier`: the repo's Prettier config (used by the root `prettier.config.mjs`).

The web app keeps the official `eslint-config-next` and its generated `tsconfig.json`.
