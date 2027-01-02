# Decision: One site at helperutils.zyrozhq.com: landing page, workbench and tool pages

- **Status:** accepted
- **Date:** 2027-01-02
- **Decided by:** The project owner, on 2027-01-02, with the landing page design ("HelperUtils landing page" Claude Design artifact)

## Context
The site will be served at helperutils.zyrozhq.com. It needs a landing page for HelperUtils (the Mac app and the web tools) as well as the workbench and each tool's own page. Until now the workbench was at `/` and tool pages at `/<tool-id>`; nothing was live yet, so addresses could change without redirects.

## Decision
1. `/` is the landing page, built from the design. It is dark in both themes and has its own header and footer.
2. `/workbench` is the workbench. `/tools/<tool-id>` is each tool's own page. There is no list page at `/tools`; "All tools" goes to the landing page's tools section.
3. The landing page lists the Mac app's 250 tools. Only the tools that are built link to their page; the rest say "Coming in the Mac app". Built tools come first in its search.
4. Until the Mac app ships, its download, size and shortcut show as "Coming soon", with no placeholders.
5. "Suggest a tool" opens a new issue in the public repo zyrozHQ/helper-utils.
6. The JSON ↔ YAML tool's id is `json-to-yaml`, the phrase people search for.
7. The installed app starts at `/workbench`.

## Alternatives
- Tool pages at `/<tool-id>`: shorter, but tool ids could clash with site pages such as `/workbench`.
- A `/tools` list page: not wanted; the landing page's tools section does the job.
- Links from the landing page to pages for all 250 tools: 225 would be empty, which is bad for people and for search engines.
