# Decision: Workbench choices for v1

- **Status:** accepted
- **Date:** 2026-12-24
- **Decided by:** The user, on 2026-12-24
- **Workflow:** wf-20261203-e5375303

## Context
The v1 PRD left the visual style unconfirmed and did not settle URLs, demand for planned tools, logging of pasted text, secrets in history, or tools that don't fit the standard layout.

## Decision
1) Use the PRD's visual style (dark by default, blue accent, Hanken Grotesk and JetBrains Mono, logo mark). 2) The workbench is at / and tool pages are at /<tool-id>. 3) Picking a "Planned" tool is counted as demand, because a search that matches a planned tool is not an unmet search. 4) Pasted content is never logged; the exact rule for telling typed from pasted text is still open. 5) Tools that handle secrets (JWT decoder, password generator) are left out of history by default. 6) Tools that don't fit "input above result" get their own layouts. Details are in idea.md.
