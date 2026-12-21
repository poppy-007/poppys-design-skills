# Dashboards and app screens (base layer, Operate mode)

A dashboard is an Operate page: the person came to check a number, find a row or act on one. Ambition shows as precision, not expression. This guide covers the plain-HTML starter, BoardUI (the React design system for dashboards and agent UIs, MIT free tier) and the rules both follow. Charts have their own guide: [charts](charts.md).

```
assets/ui-patterns/dashboard.html                                   # plain HTML starter, every state
node <skill-dir>/scripts/refs.mjs ui find "data table" --lib boardui
node <skill-dir>/scripts/refs.mjs ui get boardui/data-table --project .
```

## 1. Anatomy, in order of attention

1. **Header row:** page title, the period it covers in words ("Last 30 days, compared with the 30 days before"), a period switch (segmented control), one primary action (Export, New). Mark sample data as sample.
2. **KPI row:** 3 or 4 figures, never more. Each: label, value with unit, delta chip against a named comparison, and what "good" means (refund rate going up is red). Tabular figures. Big number and unit on one line.
3. **One main chart** that answers the page's question (usually change over time), with a secondary card beside it (a ranked bar list or a part-of-whole). Pick chart types by [systems § data visualisation](systems.md#data-visualisation).
4. **The table** where work happens: search, sort, select with a bulk bar, pagination, row actions.
5. Navigation in a sidebar (top bar under 860px). Settings, notifications and profile live behind the shell, not on the overview.

Cards sit on one page ground with one radius family and grid gaps, never per-card margins. No cards in cards. One accent colour for selection and the primary series; status colours only for status.

## 2. States are the product

Every view that waits on data has loading, empty and error states built in, as in [loading states](loading-states.md):

- Loading: skeletons in the content's own geometry (chart area, table rows with their avatar circle and text bars). Titles, column heads and controls are real from the first frame.
- Empty: say what is empty and the next step ("No orders match ‘zzz’", Clear search). An empty account gets a first-run state, not zeros.
- Error: what failed, that data is safe, a retry. Never a blank card.
- Small data: a chart with three points must still look intentional.

The starter previews them with `?state=loading`, `?state=empty`-style searches, `?state=error` and `?delay=`.

## 3. Motion for data (BoardUI's measured language)

Taken from BoardUI's shipped components; it agrees with [motion craft](motion-craft.md) and is the default on Operate pages:

| What | Duration and curve |
|---|---|
| Hover colour, popover and select appear | 150ms ease-out |
| Tooltip | 200ms, from scale 0.9 with a 4px blur |
| Text or number swap in place | 220ms cross-fade (never re-count a KPI after first load) |
| Modal | 300ms `cubic-bezier(0.32, 0.72, 0, 1)` from scale 0.85, backdrop fades over the same 300ms |
| Bars rising, rows growing in, heatmap cells | 360 to 400ms `cubic-bezier(0.22, 1, 0.36, 1)`, staggered 40ms |
| Row leaving | 225ms ease-in (exits faster than entrances) |
| Reordered rows on sort | FLIP translate, 300ms ease-out |

- Entrances condense into place (fade + scale 0.95 + 2px blur), they don't slide in from far away. Keep blur at 4px or less on big surfaces.
- Press feedback on dense app UI can be one colour step darker instead of a scale (BoardUI's choice); marketing buttons keep the press scale from motion craft. Pick one per product and keep it.
- Internal scroll regions (table bodies, side panels) fade their top edge once scrolled instead of hard-clipping rows under a sticky header; invisible at scrollTop 0.
- Everything stops under `prefers-reduced-motion`.

## 4. The plain-HTML starter

`assets/ui-patterns/dashboard.html` (no dependencies) has the shell, sliding period switch, KPI row with cross-fade, an SVG area chart against the previous period with a hover and arrow-key readout, a ranked bar list, and a table with search, sort (rows glide), select-all with indeterminate state, bulk bar, pagination, CSV export, skeletons and empty/error states. Tested: check-page 0 FAIL in operate mode, 16 interaction checks, no animations left under reduced motion, no horizontal scroll at 390 (the table drops the order column under 520px). Replace `loadData()` with the real request and the sample names with real data.

## 5. BoardUI (React + Tailwind v4 + React Aria)

BoardUI (https://www.boardui.com, MIT, free tier on GitHub) is a full design system for dashboards and agentic interfaces: semantic colour tokens with automatic dark mode, composite type utilities, React Aria accessibility, RTL support. 76 free items are in the index (`--lib boardui`).

- Best free pieces: `data-table` (TanStack sorting, selection, pagination), `data-grid` (virtualised spreadsheet: editable cells, range selection, undo, CSV), `stat-cards`, `revenue-chart-card`, `orders-chart-card`, `sidebar` (needs Next.js), `command-palette`, `settings-modal` (twelve pages), `notification-center`, `date-range-picker`, `segmented-control`, `meter`, `progress`, `skeleton`, `file-upload`, `token-input`, `agent-thinking`, `composer-loader`.
- **Pro is never used:** most chart cards (area, line, funnel, sankey, heatmap…), composer, agent progress, templates. If the brief needs those, use EvilCharts or build from the free parts.
- Install: `npx boardui@latest init -y` once, then `npx boardui@latest add <name> --yes` (keep `--yes`: without a terminal it stops). When that CLI or boardui.com can't be reached, `refs.mjs ui get boardui/<name> --project .` walks the same imports from GitHub, writes the files (and the token stylesheets if missing), and prints `npm i` pinned to BoardUI's own versions (TanStack Table 8, not the breaking 9). Tested: stat-cards, data-table, revenue-chart-card and sidebar typecheck clean under strict TypeScript; sidebar needs Next.js.
- Rules when the project uses BoardUI: semantic tokens only (`text-text-secondary`, `bg-background-primary-default`, `chart-1…5`), never raw palette classes or `dark:` colour overrides; composite type utilities (`text-title-2-medium`), not stacked `text-sm font-medium`; merge classes with `cx()`; icons from `@remixicon/react` as component references; tables render from a `"use client"` module (React Aria tables show zero columns on the server).
- To make it wear the brand, change the accent ramp and type tokens in `styles/theme.css` rather than restyling each component.

## 6. Checks

Run `check-page.mjs <page> --mode operate` (or put `mode: operate` in the page's surface brief). On a dashboard, also confirm by hand: every figure has unit and period; delta colours mean good/bad, not up/down; keyboard reaches the chart readout and every table control; the table works at 390px.
