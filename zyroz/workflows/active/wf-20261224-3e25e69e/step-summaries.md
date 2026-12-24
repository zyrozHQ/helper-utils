
## Step 0: Discovery
*Completed at: 2026-12-24T17:48:33.988345+00:00*

Read the docs, PRD, clickable design and code. Mapped the engine, tool, page and docs changes, and found that JSON.parse-based formatting alters large numbers and duplicate keys.

## Step 1: Requirements
*Completed at: 2026-12-24T17:50:12.689466+00:00*

Interviewed the owner (4 questions) and wrote 12 acceptance criteria and 9 edge cases.

## Step 2: Technical Design
*Completed at: 2026-12-24T17:54:34.087968+00:00*

*Approved by: Standing autopilot instruction from the user, 2026-12-24; not reviewed by them*

*Gate warning: The plan changed after its review (rv-d903e3b8, Ready. I found no blockers: the riskiest framework claims (static route, real 404, one chunk per tool) held in a test bu). Run start_review again so the plan as it is now is reviewed.*

Designed the engine fields, formatter, page, theme and storage. An independent plan review found no blockers; its 8 should-fix findings and 4 nits are settled in the design.
