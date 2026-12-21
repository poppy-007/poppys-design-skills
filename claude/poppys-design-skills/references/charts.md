# Charts (base layer)

Which chart answers the question, and the rules for units, colour and states, live in [systems § data visualisation](systems.md#data-visualisation); read that first. This guide is about building the chart well: in React with EvilCharts, or by hand in plain HTML.

```
node <skill-dir>/scripts/refs.mjs ui find "bar chart" --lib evilcharts
node <skill-dir>/scripts/refs.mjs ui show evilcharts/recharts-bar-chart        # variants, deps, docs
node <skill-dir>/scripts/refs.mjs ui get evilcharts/recharts-bar-chart --project .
```

## EvilCharts (React, MIT)

EvilCharts (https://evilcharts.com, by Gurbinder, MIT) is a shadcn registry of 18 chart components: nine kinds (area, line, bar, composed, radar, pie, radial, sankey, calendar heatmap), each on **Recharts** (SVG) or **Apache ECharts** (canvas by default, SVG optional), plus 28 finished chart cards ("blocks"). 57 entries are in the index; the ~240 documented variants are listed on each chart's entry.

Why it beats a bare Recharts chart:

- **States built in:** every chart has a loading state that animates placeholder data in the chart's own shape, so you don't hand-roll a chart skeleton.
- **Considered motion:** bars grow from their baseline with a 50ms stagger and `cubic-bezier(0, 0.7, 0.5, 1)`, lines draw, and `useReducedMotion` turns it all off.
- **Texture options that read as designed:** hatched, duotone, gradient, striped and "blocks" bar variants, dotted or hatched areas, dashed and animated-dashed strokes, glow (desktop and mobile tuned), hover-reveal and hover-highlight, a max-value highlight, brush for ranges, frosted-glass tooltips, several legend shapes.
- **Blocks worth starting from:** `latency-echarts-area-chart` (percentile monitor with a stat row), `benchmark-echarts-area-chart` (growth against a dashed benchmark), `peak-echarts-bar-chart` (only the best week in colour), `market-share-echarts-pie-chart` (grayscale donut, centre total), `budget-echarts-radial-chart`, `pipeline-echarts-sankey-chart`, `contributions-heatmap-chart` (GitHub-style with streak), `hover-trace-bar-chart`, `isometric-bar-chart` (showpiece: one per page).

Pick the engine per chart, never both for one chart: **Recharts** for most dashboard charts (SVG, crisp, easy to theme); **ECharts** for large series (thousands of points), sankey, calendar heatmaps and when canvas performance matters.

Install, preferred: `npx shadcn@latest add @evilcharts/<name>` (needs a shadcn `components.json`). Fallback: `refs.mjs ui get evilcharts/<name> --project .` reads the registry from GitHub, follows its dependencies, writes files to `components/evilcharts/…` with imports rewritten, adds the `cn` helper if missing and prints `npm i`. Tested: recharts bar and area, echarts sankey and the progress-rings block typecheck clean under strict TypeScript with React 19.

Taste rules on top of the library:

- Texture is not decoration. Hatched or striped fills mark a category (forecast, previous period, estimate); glow and gradients belong on one hero chart at most, never on every card.
- Map colours to the theme's chart tokens (`--chart-1…5` in shadcn) so dark mode follows; keep the previous period grey.
- Keep the axis labels, units, period and a source line under the chart. Give the chart an `aria-label` that states what it shows, and a table or summary for screen readers when the numbers matter.
- Replace the demo data. Never chart invented numbers on a real page.

## Plain HTML

Draw it as inline SVG from the data (the [dashboard starter](../assets/ui-patterns/dashboard.html) has an area chart with a previous-period line, nice round ticks, and a pointer plus arrow-key readout; a ranked bar list in CSS). Bars scale from their baseline with `transform`, 360ms, staggered; the line reveals once with a clip wipe; nothing animates under reduced motion. For many series or interactions, the project can load ECharts from npm and use the same rules.
