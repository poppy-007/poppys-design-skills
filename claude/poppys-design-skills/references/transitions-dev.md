# UI state transitions with Transitions.dev (base layer)

Transitions.dev (https://transitions.dev, Jakub Antalik) is a library of portable CSS transitions for the moments every interface has: a dropdown opening from its trigger, a number changing, a button waiting, a row leaving. Each recipe is plain CSS namespaced under `t-*`, with semantic custom properties on `:root`, the HTML hooks it needs, a little JS only where state demands it, and a `prefers-reduced-motion` guard. 51 are free.

**Licence, read before use:** free for unlimited personal and commercial projects, including client sites; you may change them freely. You may **not** redistribute the collection itself (or a substantial part) as a kit. So this skill holds only the names and when to use them; the code is fetched one recipe at a time into the project that uses it, and its transitions.dev comment stays in the code. Pro transitions and the paid motion agent are never used.

```
node <skill-dir>/scripts/refs.mjs ui find "dropdown" --lib transitions-dev
node <skill-dir>/scripts/refs.mjs ui get transitions-dev/menu-dropdown --out transitions   # writes transitions/menu-dropdown.md
npx transitions-dev add menu-dropdown                                                     # same recipe, from npm, works offline
```

## Pick by the element, then the verb

| On screen | Transition |
|---|---|
| Surface grows from its trigger | `menu-dropdown` (anchored) or `modal` (centred); round trigger that becomes the panel: `plus-menu-morph` |
| Panel slides into a region / sheet from an edge | `panel-reveal` / `drawer-sheet` (drag or flick to dismiss) |
| Two screens, list and detail, step 1 and 2 | `page-side-by-side` |
| Container changes size | `card-resize`; disclosure: `accordion` |
| Text changes in place | `text-states-swap`; stacked lines entering with rhythm (hero copy, empty state): `texts-reveal` |
| Number changes | quiet and frequent (dashboards): `number-subtle-change`; should be noticed: `number-pop-in`; an event (points, milestone): `spinning-counter` |
| Two icons in one slot / copy value | `icon-swap` / `copy-to-clipboard` |
| Done | `success-check`; button doing async work: `button-loading` |
| Every button | `button-press-and-hover` (dip on press, fast hover in, slower out, no sticky hover on touch) |
| Keyboard focus | `focus-ring` (instant, never animated) |
| Form | `floating-label`, `error-state-shake`, `input-clear-dissolve`, `checkbox-check`, `radio`, `toggle`, `magnetic-slider`, `rating-stars`, `file-dropzone` |
| Loading | `skeleton-reveal`, `shimmer-text`, `spinner` (with show delay and minimum time), `progress-bar`, `matrix-loader` |
| Lists and tables | `list-row-enter-and-exit`, `table-sort-reorder` (FLIP), `to-do-reorder` (drag), `chip-add-and-remove` |
| Navigation | `tabs-sliding`, `pagination`, `carousel`, `tooltip` (delayed in, instant out, travels between triggers) |
| Notices | `toast`, `banner-stacking`, `notification-badge` |
| Hover flourish | `avatar-group-hover`, `card-tilt`, `learn-more-hover`, `like-button` |
| AI products | `thinking-states`, `reasoning-stream`, `streaming-text` |

If two fit, take the lighter one (card resize over panel reveal, dropdown over modal). No clear match: don't force one.

## Apply it

1. Fetch the recipe into the project (`ui get … --out transitions` or `npx transitions-dev add <slug>`). Read its "When to use", HTML hooks and tunable variables.
2. Paste its `:root` block once per project, then the `t-*` rules, then its reduced-motion guard. Keep the transitions.dev comment.
3. Wire the hooks (`data-state`, `t-*` classes) on the real component. Add the JS orchestration only if the recipe has some.
4. **Map tokens, don't fork them.** Its scale (stagger 40ms, quick 150ms, fast 250ms, medium 350ms, slow 400ms; `--ease-smooth-out: cubic-bezier(0.22, 1, 0.36, 1)`) matches [motion craft](motion-craft.md). Point its variables at the page's own duration and easing tokens so one product has one motion system.
5. Check it with keyboard, touch (no stuck hover), interruption (open, then close mid-way) and reduced motion.

For React projects, prefer the project's existing motion library for stateful pieces; the CSS recipe still gives the exact timing to copy. Kokonut UI covers tactile buttons and cards ([Kokonut UI](kokonut-ui.md)); Transitions.dev covers the state changes between them.
