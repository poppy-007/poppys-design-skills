# Phone feel · the platform layer

A page can pass every check at 390px and still feel like a website on a real phone: a grey flash on every tap, a hover lift that sticks after the finger leaves, a hero cut off by the URL bar, a form that zooms in and stays zoomed. These come from the platform layer (viewport, touch, scroll, safe areas, browser chrome), and each is fixed by one declaration. This file is base-layer: every page gets the baseline below. Adapted from Emil Kowalski's `mobile-native` skill (MIT, [github.com/emilkowalski/skills](https://github.com/emilkowalski/skills)), rewritten for this skill; see `NOTICE.md`.

Device emulation reproduces none of these. `check-page.mjs` flags the code patterns at 390px; say plainly which fixes still need a real phone.

## Baseline (ship it before the first component)

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f6f3ee">  <!-- the colour at the very top of the page -->
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#121110">
```

```css
html {
  -webkit-tap-highlight-color: transparent;   /* then every tappable thing needs its own :active */
  -webkit-text-size-adjust: 100%;
}
input, textarea, select { font-size: max(16px, 1rem); }   /* under 16px, iOS zooms in and stays zoomed */
a, button, [role="button"], label, summary { touch-action: manipulation; }
button, [role="button"], [role="tab"], .chip { -webkit-user-select: none; user-select: none; }
.hero { min-height: 100svh; }   /* first screens: never cut off by the URL bar, no jump while scrolling */
.app  { height: 100dvh; }       /* app shells and drawers: follow the visible area */
@media (hover: hover) and (pointer: fine) {
  /* every :hover that moves, lifts or recolours lives here */
}
```

Replace the theme-color values with the page's own top colour (header or hero ground, not the brand accent).

## Rules and why

| Symptom on a phone | Cause | Fix |
|---|---|---|
| A card stays lifted or a button stays tinted after a tap | Touch fakes `:hover` and leaves it on until the next tap elsewhere | Put hover styles in `@media (hover: hover) and (pointer: fine)`; give touch its feedback through `:active` |
| Grey or blue flash over tapped things | The browser's tap highlight | `-webkit-tap-highlight-color: transparent` on `html`, plus a designed `:active` |
| Hero overflows, bottom button hidden under the URL bar | `100vh` is the height with the browser chrome collapsed | `100svh` for heroes, `100dvh` for app shells (keep a `100vh` line above only for old browsers) |
| Page zooms into a field and stays zoomed | Input text under 16px on iOS | 16px inputs. **Never** `user-scalable=no` or `maximum-scale=1`: disabling zoom is an accessibility failure |
| Taps feel late | Double-tap-zoom wait, and feedback on release | `touch-action: manipulation`; style `:active` (scale 0.97, 100 to 160ms ease-out) or listen to `pointerdown` |
| Dragging a drawer or canvas pulls the whole page or refreshes it | Scroll chaining and pull-to-refresh | `overscroll-behavior: contain` on inner scrollers and sheets; `none` on `html, body` only for app-like pages, not for documents |
| Fixed header or bottom bar sits under the notch or home indicator | No safe-area padding | `viewport-fit=cover` in the viewport meta, then `padding-top: env(safe-area-inset-top, 0px)` / `padding-bottom: calc(1rem + env(safe-area-inset-bottom, 0px))` on fixed bars, toasts and sheets. Without the meta tag the insets are 0 |
| Long-press selects a button label or opens the link callout | Controls are selectable text | `user-select: none` (and `-webkit-touch-callout: none` on image links used as controls) on controls only, never on `body`: people copy addresses and order numbers |
| Swiping a carousel also scrolls the page | The browser can't tell which axis the element owns | Native scroll-snap (`scroll-snap-type: x mandatory`) first; for a JS gesture, `touch-action: pan-y` on a horizontal track, `none` only on surfaces that own every axis |
| Status bar colour clashes with the page | One `theme-color` for both schemes, or none | One `theme-color` per `prefers-color-scheme`; update it from JS when a theme toggle changes the top colour |

## Forms on phones

Set the keyboard for each field: `type="email"`, `type="tel"`, `inputmode="numeric"` for codes, `inputmode="decimal"` for amounts, `autocomplete` with the right token (`one-time-code`, `postal-code`, `cc-number`), `autocapitalize="none"` and `autocorrect="off"` on usernames and codes, `enterkeyhint="send" | "search" | "next" | "done"`. A field the keyboard covers scrolls into view (`scroll-margin-bottom` on inputs near the bottom).

## What `check-page.mjs` flags at 390px

`FAIL` zoom disabled in the viewport meta. `WARN` inputs under 16px, `100vh` with no `svh`/`dvh`, hover rules that move or lift outside a hover media query, no tap-highlight rule, `env(safe-area-inset-*)` without `viewport-fit=cover`, and fixed bottom bars with no safe-area padding. Hardware-only items (sticky hover feel, keyboard overlap, rubber-banding) go in the hand-off as "needs a phone".
