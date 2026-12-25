# HelperUtils — Brand

The look of the workbench. "Clickable design" means https://claude.ai/artifact/9ArHzL8n8DsJ4yfWnuZr8d, whose style the project owner accepted on 2026-12-24.

## Fonts
- Interface: Hanken Grotesk, weights 400, 600 and 700, falling back to Segoe UI and sans-serif (source: clickable design)
- Code, input and results: JetBrains Mono, weight 400, falling back to monospace (source: clickable design)
- Code is shown without ligatures, so `>=` stays two characters (source: screenshot check, 2026-12-24; chosen by the agent, for the owner to review)
- Both fonts are served from the site itself, never from Google at run time (source: offline requirement W11 in the PRD)

## Colours
- Dark is the default theme, and light is available (source: project owner, 2026-12-24)
- Dark surfaces: background `#121319`, panel `#1b1d26`, highlight `#282b38`, line `#343848` (source: clickable design)
- Dark control border: `#7a8099`, at least 3.6:1 on every dark surface (source: contrast calculation, 2026-12-24; chosen by the agent, for the owner to review)
- Dark text: main `#eceef5`, muted `#a6abbd`, error `#ff9a94` (source: clickable design)
- Dark accent: `#93abff`, with `#10131f` text on it (source: clickable design)
- Dark orange: `#ff9e64` (source: clickable design)
- Dark syntax: keys `#a9bbff`, strings `#7fd6c2`, numbers `#f0a6c8`, keywords `#d9a8f2` (source: clickable design)
- Light surfaces: background `#e9ebf1`, panel `#ffffff`, highlight `#e4e8f8`, line `#cfd4e0` (source: clickable design)
- Light control border: `#767d92`, at least 3.3:1 on every light surface (source: contrast calculation, 2026-12-24; chosen by the agent, for the owner to review)
- Light text: main `#161924`, muted `#555c70`, error `#b3261e` (source: clickable design)
- Light accent: `#2c48d8`, with `#ffffff` text on it (source: clickable design)
- Light orange: `#b94a08` (source: clickable design)
- Light syntax: keys `#2a43c9`, strings `#0a6657`, numbers `#a0226a`, keywords `#8428a5` (source: clickable design)
- Added lines in a diff use the syntax colour for strings, and removed lines the error colour, always with + or − in front (source: chosen by the agent, 2026-12-24, for the owner to review)
- Orange is only for the logo, paste detection and, later, links between tools (source: PRD, Visual style)
- Light orange text goes on panels only, because its contrast falls to 4.25:1 on the other light surfaces and 4.5:1 is needed (source: contrast check, 2026-12-24)
- The line colour separates areas only. A control that is recognizable only by its border uses the control border colour, because the line's contrast is about 1.4:1 and 3:1 is needed (source: contrast check, 2026-12-24; WCAG 2.2 AA)

## Type scale
- 12px: small labels (source: clickable design)
- 13px: secondary interface text, and code at line height 1.6 (source: clickable design)
- 14px: standard interface text, line height 1.45 (source: clickable design)
- 15–17px: brand name, tool titles and command bar (source: clickable design)
- 20px and 24px: large headings (source: clickable design)

## Spacing
- Gaps between items: mostly 2, 4, 8 or 10px (source: clickable design)
- Side padding: mostly 8, 10, 12, 14, 16 or 20px (source: clickable design)
- Control heights: 28, 30 or 36px on desktop and at least 44px for touch (source: clickable design)

## Components
- Corners: 6px on controls, 8px on boxes and 12px on the largest, such as dialogs (source: clickable design)
- Logo: two upright strokes in the main text colour joined by an orange curve, with the name in weight 700 beside it (source: clickable design)
- Icons: line icons drawn as SVG in the current text colour, about 1.6px stroke (source: clickable design)
- Icon-only buttons always have an accessible name (source: WCAG 2.2 AA, agreed 2026-12-24)
