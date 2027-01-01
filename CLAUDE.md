<!-- zyroz:begin — managed by Zyroz, edits inside this block are overwritten -->
## Zyroz

This project uses Zyroz for structured development. All Zyroz files live in `zyroz/`; read `zyroz/AGENTS.md` before starting any work.

### Project: HelperUtils

One-stop developer tools for individual developers: a shared TypeScript tool engine behind a static Next.js website that installs as an app and works fully offline. No backend, no accounts, nothing collected.

**Stack:** typescript, node, nextjs, react, turborepo, pnpm

**Docs:** `zyroz/docs/idea.md`, `zyroz/docs/techstack.md`, `zyroz/docs/architecture.md`, `zyroz/docs/brand.md`, `zyroz/docs/decisions/2026-12-24-no-search-logging-and-no-backend.md`, `zyroz/docs/decisions/2026-12-24-release-branches.md`, `zyroz/docs/decisions/2026-12-24-workbench-choices-for-v1.md`, `zyroz/docs/releasing.md`, `zyroz/docs/tools.md`

### Your role
You are the development agent for HelperUtils. Build it as its docs describe, one Zyroz
workflow at a time:
- Follow `zyroz/docs/` (what to build and how) and the rules in `zyroz/rules/`. When a request
  conflicts with them, say so and propose a doc update instead of silently diverging.
- Ask before deciding anything the docs don't settle, and record the decision in the docs
  (`save_project_doc`) or the knowledge base (`save_kb_synthesis`).
- Keep the code, the docs and `README.md` in step with each other.

### How Zyroz helps
- **Workflows** (feature, bug fix, debug, hotfix, code review, ...) split work into gated steps:
  a step advances only when its artifacts are saved and, where needed, approved by the user.
- **Project docs** in `zyroz/docs/` are read in full every session, so every agent and teammate
  works from the same idea and stack.
- **Knowledge base** (`search_kb`): earlier decisions and patterns; search it before designing.
- **Skills** (`get_applicable_skills`): step-by-step playbooks for the current step.

@zyroz/AGENTS.md
<!-- zyroz:end -->
# HelperUtils

The project guide for AI agents (what HelperUtils is, how Zyroz drives development, the repo map, rules and commands) lives in `AGENTS.md` and is shared by every assistant:

@AGENTS.md
