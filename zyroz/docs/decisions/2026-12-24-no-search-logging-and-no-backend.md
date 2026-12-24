# Rejected: No search logging and no backend

- **Status:** rejected
- **Date:** 2026-12-24
- **Decided by:** The user, on 2026-12-24
- **Workflow:** wf-20261203-e5375303

## Context
Unmet-search logging was the only feature that needed the API, MongoDB Atlas and Render.

## What was rejected, and why
Search-demand logging (unmet searches and picks of planned tools) is dropped, not postponed. HelperUtils is a totally offline application for individual users, so nothing about searches or use is sent anywhere. This replaces points 3 and 4 of "Workbench choices for v1".

## Alternatives considered
- Keep logging in v1: needs a database, an API and hosting
- Postpone it until after launch: does not fit an offline app for individual users
- A 'Request this tool' link to GitHub issues: not chosen
