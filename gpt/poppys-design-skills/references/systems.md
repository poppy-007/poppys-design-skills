# Systems: dark mode, data visualisation, languages

## Dark mode

- Decide from the use scene, then support the other mode if users will want it (products: yes; a one-off campaign page: optional).
- Dark is not inverted light. Ground around L 0.16 to 0.22 with a little of the brand hue (never pure #000); raise surfaces by lightness, not shadow; reduce large-area chroma; text at L 0.9 to 0.95, not pure white.
- Keep accent hue, but check it on both grounds; a saturated accent often needs higher lightness on dark.
- Images: lower brightness slightly on dark (`filter: brightness(.9)`) only for photos, never for product screenshots; provide dark versions of diagrams and logos.
- Mechanics: tokens for every colour, `color-scheme` set, `prefers-color-scheme` as default with a `data-theme` override that persists (localStorage) and applies before first paint (inline script in `<head>`) so there's no flash. `tokens.mjs scaffold <theme> --dark` writes both.
- Run `check-page.mjs` in both modes (emulate with `--dark` once added, or set `data-theme` in a copy). Check focus rings, borders and disabled states in both.
- A theme toggle animates with a View Transition (see the `theme-transition` pattern), never by transitioning every element.

## Data visualisation

- Pick the chart by the question: change over time → line; comparison → bar (horizontal when labels are long); part of whole → stacked bar (pie only for 2 to 3 parts); distribution → histogram; relationship → scatter; one number → a large figure with its comparison.
- Label directly (end of line, top of bar) instead of a legend when possible. Axis starts at zero for bars. No 3D, no dual axes unless unavoidable.
- Colour: one highlight colour for the series that matters, neutrals for the rest; categorical palettes of at most 6, tested for colour blindness; sequential and diverging ramps built in OKLCH.
- Tabular figures in every number; units and the period on every figure; source under the chart.
- States: loading skeleton shaped like the chart, empty ("No orders in this period"), error with retry, and a small-data state that doesn't look broken.
- Accessibility: a text summary of the takeaway, the data available as a table, keyboard focus on data points with tooltips that also work on touch.
- Motion: draw once on enter (300 to 500ms), animate value changes between states; never loop.
- Never chart invented data on a real page. Sample data in an MVP is labelled as sample.
- Building it: [charts](charts.md) (EvilCharts for React: loading states, textures and motion built in; inline SVG for plain pages). Dashboards: [dashboards](dashboards.md).
- If the `dataviz` skill is available, use it for chart code and palettes.

## Languages, right to left and locale

- Use logical CSS properties (`margin-inline-start`, `padding-inline`, `inset-inline-end`, `text-align: start`) so `dir="rtl"` works without a second stylesheet. Mirror directional icons (arrows, chevrons) in RTL; never mirror logos, media controls or clocks.
- Set `lang` per page and on any foreign-language passage. Choose fonts with coverage for the scripts you need (Noto as fallback).
- Allow 30 to 40% text expansion (German, Finnish); no fixed-width buttons; test with a long-string locale.
- Format numbers, currency, dates and plurals with `Intl` (`NumberFormat`, `DateTimeFormat`, `PluralRules`, `RelativeTimeFormat`), never by string concatenation.
- CJK: no letter-spacing on body, line-height around 1.7, `word-break: keep-all` for Korean headings, avoid italics.
- Arabic and Hebrew: `dir="rtl"` and `lang` on the root (or the passage), progress fills from the right, letter-spacing 0 (Arabic is joined; tracked-caps label styles must not leak onto it), line-height 1.6 to 1.8 for body and 1.3 to 1.4 for headings so dots and vowel marks aren't clipped, a family drawn for Arabic with real weights (no faux bold or italic), Arabic punctuation (`،` `؟`), one digit system per screen, and `<bdi>` or `unicode-bidi: isolate` around Latin names and signed numbers so punctuation stays put (from unslop's RTL pass, CC BY 4.0).
