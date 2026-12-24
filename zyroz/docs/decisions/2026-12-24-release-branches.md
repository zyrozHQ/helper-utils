# Decision: Release branches

- **Status:** accepted
- **Date:** 2026-12-24
- **Decided by:** The user, on 2026-12-24

## Context
The first work went straight to main through pull requests. The owner wants each release built and checked as a whole before it reaches main.

## Decision
Each release is built on a branch named after its version, starting with v0.0.1. Stories branch from it and open their pull requests against it. When every story in the release is done, the package versions are set to the release version, one pull request takes the release branch into main, and that commit on main is tagged. The steps are in zyroz/docs/releasing.md.

## Alternatives considered
- Merge each story straight into main: main would hold unfinished releases
