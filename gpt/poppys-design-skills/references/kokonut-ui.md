# Kokonut UI

Kokonut UI (https://kokonutui.com, by Dorian Baffier and contributors) has 132 free React components in the bundled index. Its strength is **buttons and cards that feel physical**: springs with tuned stiffness and damping, momentum you can flick, a fill that drains back when you let go early, phone vibration on the moment of commit, and a keyboard path for every pointer gesture. It also has about 40 AI chat and agent components (tool approval, diff review, reasoning stream, model picker).

```
node <skill-dir>/scripts/refs.mjs ui find "hold to confirm" --lib kokonutui
node <skill-dir>/scripts/refs.mjs ui show kokonutui/hold-button          # deps, tier, docs page
node <skill-dir>/scripts/refs.mjs ui get kokonutui/hold-button --out components/kokonutui
```

## Licence

Plain MIT. Use, change and ship any free component in the user's site or product, paid ones included. Every file carries an `@license: MIT` header, and `get` adds a credit line above it: keep both. **Kokonut UI Pro** (kokonutui.pro, items such as Pay Button, Price Range, Swatch Fan, Onboarding Checklist) is paid, isn't in the repo or the index, and is never used.

## Which ones to reach for

The base build wants controls that feel great and stay out of the way. Kokonut tags each button and card in the index as `everyday` or `showpiece` (`ui show` prints the tier).

**Everyday: safe as the default control.**

| Need | Component | Why it's good |
|---|---|---|
| Destructive confirm (delete, cancel plan) | `hold-button` | Fill drains back on early release, so a slip never fires; drawn check on success |
| Payment or anything you can't take back | `slide-to-confirm` | Enter or Space confirms without a pointer; thumb springs home if not far enough |
| Action that can be reversed for a few seconds | `undo-button` | Countdown you can see, instead of a confirm dialog |
| Async submit | `particle-button` | Spinner, drawn check, then settles; keeps its width while loading |
| Shortcut hint | `command-button` | Keycaps that sink as you press the keys |
| Save to a list | `save-button` | Files into collections; tap saves to the last one |
| Add to cart | `cart-button` | Add opens into a quantity stepper in place |
| Quiet text link | `slide-text-button` | Vertical text slide on hover |
| Button that opens a small form | `morph-popover` | The button grows into the form |
| Theme toggle | `switch-button` | Sun folds into a moon |
| KPI | `metric-card` | Scrub a day, drag a range, number rolls; no npm packages |
| Status page | `uptime-card` | 90 days per service, swell under the cursor |
| Notifications | `notification-stack` | Fan out on hover, swipe away |
| Swipeable deck or carousel | `card-stack`, `carousel-cards` | Momentum flick, spring snap |
| Gallery | `lightbox-grid` | Thumbnail flies into the lightbox and back |
| Data cards | `liquid-gauge`, `spending-ring`, `apple-activity-card`, `currency-transfer`, `boarding-pass`, `account-card` | Each one changes in place instead of re-rendering |

**Showpiece: one per page at most, only when the brief earns it.** `tear-button` (ticket stub, hole by hole), `pull-cord` (lamp switch on a swinging cord), `bell-button` (subscribe bell with a clapper), `attract-button` (magnetic, iron filings), `card-flip`, `page-flip`, `receipt-printer`, `activity-terrain` (3D heatmap), `now-playing` (scrub the disc), `bento-grid` (draggable dashboard: app screens only), `gradient-button` (gradient by default: check the [design floor](design-floor.md) first). A showpiece is the page's signature moment or it is noise. Put it where the brief's world matches it (a ticket stub on an events site, a lamp cord on a lighting shop), never on a plain form.

Backgrounds and text effects (ink, caustics, rain glass, cradle text, extruded text) are add-on territory, like React Bits backgrounds: one heavy effect per view, with a static fallback.

## Get it into a React project

- Stack: React 19, Tailwind v4, often `motion` (Framer Motion 12) and `lucide-react`. `get` prints `npm i …` with the exact list.
- `get` writes the component to `--out` and adds what it imports from `@/lib/utils` (the `cn` helper) and `@/hooks/*` when the project lacks them. It writes those under `src/` when tsconfig maps `@/*` to `./src/*`, else at the root.
- Six components use shadcn/ui primitives (`button`, `card`, `textarea`). `get` names them; add them with `npx shadcn@latest add <name>` or swap in the project's own.
- The registry install also works: `npx shadcn@latest add https://kokonutui.com/r/<name>.json`. It needs a `components.json`. `get` doesn't, and falls back to the GitHub copy when kokonutui.com can't be reached.
- Tested: hold-button, tear-button, metric-card, card-stack and slide-to-confirm fetched with `get` typecheck clean under strict TypeScript 7 with React 19 types.
- **Restyle before you ship.** Components arrive in zinc and neutral Tailwind classes with demo data (a component looks complete straight after install). Swap the colours for the project's tokens (`tokens.mjs export --to shadcn`), replace the demo copy and numbers with real content, and keep the physics constants unless the brief needs a different feel.
- Tailwind v4 trap from their own notes: `scale-*`, `translate-*` and `rotate-*` set the CSS `scale`/`translate`/`rotate` properties, so `transition-[transform]` won't animate them. Use `transition-transform` or list the properties.
- `useReducedMotion()` is null on the server. Change only transitions with it, or apply the reduced version after mount, or reduced-motion visitors get a hydration mismatch.
- 122 of 132 handle `prefers-reduced-motion`. Check the rest yourself: command-button, gradient-button, slide-text-button, account-card, currency-transfer, clip-trimmer, focal-point-picker, loader, marking-menu and stacked-empty-state.

## Port to plain HTML

36 components have no npm packages (`ui find … --stack html` includes them). They are still React with Tailwind classes, and more stateful than React Bits effects, so port the **mechanism**, not the JSX:

1. Copy the constants block at the top (stiffness, damping, hold times, distances) and any pure step or clamp functions as they are. That is where the feel lives.
2. Rebuild the markup in HTML with a real `<button>` (or the element the JSX used), the same `aria-*` attributes and the same keyboard handler.
3. Translate the Tailwind classes into the page's CSS with tokens. Don't load Tailwind for one button.
4. Replace `useState` with a small state object and a `render()` that writes classes and styles; keep the `requestAnimationFrame` loop and pointer handlers as written. Wrap it as `mount(el, options) → { destroy }` (same shape as [React Bits](react-bits.md) § Port to plain HTML).
5. Keep the reduced-motion branch and the haptics guard (`"vibrate" in navigator`).
6. Components that need `motion`: write your own version from the idea with WAAPI or GSAP instead of porting Motion code line by line.
7. Run `check-page.mjs` on the page.

Keep the credit line (`… from Kokonut UI (kokonutui.com, MIT)`) in the ported file.
