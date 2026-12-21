# Motion craft · when, how fast, which curve, and how things move together

Read this before adding motion to UI, and before choreographing more than one moving element. It governs product and interface motion. The specialist references ([motion and interaction engineering](motion-interaction.md), [Motion Lab](motion-lab.md)) supply the machinery; this file decides whether and how to use it. Principles adapted from Emil Kowalski's design-engineering approach, rewritten for this skill; see `NOTICE.md`.

## 1. Decide before you animate

Answer in order. Stop at the first "no".

**Should it animate at all?** Go by how often the visitor sees it.

| Frequency | Decision |
|---|---|
| Hundreds of times a day (command palette, keyboard shortcuts, list navigation by key) | No animation |
| Tens of times a day (hover, tab switch, row selection) | Minimal: colour or a ≤150ms transform |
| Occasional (modal, drawer, toast, page change) | Standard motion |
| Rare (first run, success, onboarding, the signature hero) | Room for delight |

Never animate keyboard-initiated actions.

**What is it for?** One of: spatial consistency (it leaves where it came from), state change (the button becomes the confirmation), explanation (show how the product works), feedback (the press was heard), or softening an otherwise jarring change. "It looks nice" only qualifies for rare moments.

**Which curve?**

| Motion | Curve |
|---|---|
| Entering or exiting | ease-out |
| Moving or morphing on screen | ease-in-out |
| Colour / hover | ease |
| Constant (marquee, progress) | linear |
| Dragged, interruptible, "alive" | spring |

Never ease-in for UI: it delays the first frames, exactly when the eye is watching. Default CSS keywords are too weak; declare tokens:

```css
:root{
  --ease-out: cubic-bezier(.23, 1, .32, 1);
  --ease-in-out: cubic-bezier(.77, 0, .175, 1);
  --ease-drawer: cubic-bezier(.32, .72, 0, 1);
  --dur-press: 140ms; --dur-small: 180ms; --dur-panel: 320ms;
}
```

**How long?**

| Element | Duration |
|---|---|
| Press feedback | 100 to 160ms |
| Tooltip, small popover | 125 to 200ms |
| Dropdown, select | 150 to 250ms |
| Modal, drawer, sheet | 200 to 500ms |
| Explanatory / marketing sequence | as long as the story needs |

Product UI stays under 300ms except modals, drawers and toasts. Exits run a little faster than entrances.

## 2. Component rules

- **Pressables:** `:active { transform: scale(.97) }` with `transition: transform var(--dur-press) var(--ease-out)`. Subtle: 0.95 to 0.98.
- **Never enter from `scale(0)`.** Start at 0.9 to 0.97 with opacity 0.
- **Popovers scale from their trigger** (`transform-origin` at the anchor). Modals stay centred.
- **Tooltips:** delay the first, then open neighbours instantly with no transition while one is open.
- **Interruptible UI uses transitions, not keyframes.** Transitions retarget mid-flight; keyframes restart from zero. For JS, GSAP `quickTo` / `retarget()` in motion-core, or springs.
- **Enter without JS:** `@starting-style` for elements that mount, with a `data-mounted` fallback.
- **Crossfades that look like two objects:** add a brief `filter: blur(2px)` during the swap. Keep blur under ~20px (Safari cost).
- **Percent translates:** `translateY(100%)` moves by the element's own height; prefer it to hard-coded pixels for drawers and toasts.
- **clip-path for reveals:** `inset()` wipes, tab indicators that recolour the text under them, hold-to-confirm fills, before/after sliders, image reveals on scroll. Cheap and crisp.
- **Hover only on hover devices:** wrap hover motion in `@media (hover: hover) and (pointer: fine)`.
- **Lists that change keep their nodes.** FLIP only works if the same element exists before and after: key rows by id and reuse them (a `Map` of id → element, or a framework `key`). Re-rendering with `innerHTML` or `replaceChildren(...newNodes)` makes siblings jump, however good the FLIP code is. The leaving row fades and scales to 0.97 in ~160ms, then siblings glide up in ~260ms with ease-out; reduced motion skips both.
- **Sheets and dialogs:** focus moves in on open, Tab is trapped inside, Esc closes, focus returns to the opener, and dragging follows the finger 1:1 and dismisses past 30% of the height or above ~0.5px/ms.
- **Reopen during close reverses.** A click on the opener while a drawer or sheet is still closing must reverse the close from where it is, never be dropped or wait for the end. Keep one state variable (open/closing/closed) and retarget the same tween or transition; don't gate the click on `transitionend`.
- **Native `<dialog>` still needs a trap.** `showModal()` makes the page inert, but Tab can still leave to the browser chrome or `body` in some browsers. Wrap focus between the first and last focusable inside, and check it with Tab and Shift+Tab after the open animation.
- **Toasts live in the topmost open layer.** When a drawer, sheet or dialog is open, render its toast inside that layer (or in a top-layer popover) so it is not hidden behind the backdrop and does not cover that layer's primary button. Leave the checkout or confirm button clear.
- **Every drawer that slides also drags.** A side or bottom drawer follows the finger 1:1 and dismisses past ~30% or a fast flick, same as sheets.
- **Highlights cover the whole target.** When a guide highlights a row or column (size chart, plan table), include the first cell (row header) and check the edges at 390px.
- **Toasts:** stack newest on top with depth (`--i` scale and offset), expand the stack on hover or focus, pause the timer while hovered, and offer Undo for anything optimistic.
- **A finished state looks finished, not disabled.** "Approved" or "Sent" takes the success colour and stays at full opacity; fading a button to 40% reads as "you can't press this".

## 2b. Changing content in place

For ready CSS recipes of these moments (text and number swaps, dropdowns, modals, toasts, button loading, row enter/exit, sort reorder), pick one from [Transitions.dev](transitions-dev.md) by the element on screen and map its tokens onto the page's own.

Most UI motion is not an entrance: it is a label, value or list changing while the user watches. These rules make that read as one object changing rather than a swap. Adapted from Stageshow's motion rules (MIT, see `NOTICE.md`).

- **Every change moves.** Text that turns into a pill, a menu replaced by another in one frame, a number that jumps: instead a submenu slides, text rolls, a surface morphs.
- **A button whose label or icon changes changes on itself.** Keep the same button mounted, put every label variant in one grid cell (`display: grid; > * { grid-area: 1 / 1 }`), crossfade with a slight vertical roll and ease the width so neighbours move with it. Never swap in a second button for the new state. Decide the footprint first: hold the widest label's width, or ease the width with `interpolate-size` / a measured transform.
- **A status word that changes (Queued, Running, Passed) rolls:** the old word slides up and out while the new one rises in, masked to the line box. Two spans crossfading in place overlap mid-fade and read as a smudge. When several rows change at once, cascade them about 60ms apart.
- **Change only what changed.** Roll the changed span; what follows moves by its measured width.
- **Numbers roll digit by digit,** last digit first, unchanged digits still, with `tabular-nums` and a fixed slot; hold the final value. No per-frame lerp blur.
- **A right-aligned value changes against its right edge.** A status icon beside it keeps a fixed slot.
- **Result follows press feedback:** the press dip and surface response first, then the state change.
- **An object keeps its identity when it changes:** a plus becoming a close rotates the same strokes; swapping the icon skips the relationship.
- **A spinner turns before it is visible** and keeps turning through its fade out.
- **Nothing pops.** Everything has an entrance and stays mounted until its exit finishes.
- **A new row carries the rows below it:** animate the containing track's height (`grid-template-rows: 0fr → 1fr`) so the list below moves with it, and fade the row's content in as its height finishes. No blank frame between leaving and arriving content.
- **A resizing surface moves size, position and content as one transition,** never stretching its text, and retargets from where it is when interrupted.
- **Keep header, outer surface and action positions steady** while variable content changes inside.
- **Solid things don't fade through.** Cards, windows and sheets arrive by moving, opaque or nearly; a half-transparent card is a ghost.
- **Toasts, pills and reactions arrive whole from just above,** never uncovered by a hard clip edge; clip only rows of text.
- **The payoff arrives full.** A panel opens with its content in it, never a blank surface for a quarter second.
- **A popup fits before its first frame** and **an open popover holds its anchor:** pinned by the edge it opened from, height reserved for the longest list, never shifting as its list changes.
- **A dashed edge never changes size:** draw it at final size on its own layer and only fade it. Border style does not transition.
- **A moving edge never slices text:** fade before and after a height change, or mask locally.
- **After motion nothing moves:** the element that lands is the same size, place and look on the frame it settles; measure the element itself, not a padded wrapper.
- **A state the click sets fades in quickly** (about 150ms): a picked tool, a selected row, an active filter. A set where one option is chosen and the choice moves is a segmented control or tabs whose highlight slides.
- **Colour changes between distant hues take about 200ms;** let the label carry the slower motion.
- **Holding a result means stop:** a finished state needs no new pulse or repeated count.

## 3. Springs and gestures

- Use springs where motion can be interrupted or must keep velocity: drag, swipe-to-dismiss, the signature physics, pointer-follow decoration. creative-core's `stepSpring` and motion-core's `boundedDrag` / Inertia cover these.
- Keep bounce at 0.1 to 0.3, and only for playful or gesture-driven motion.
- Pointer-follow decoration should be smoothed through a spring, never mapped 1:1 to the cursor. Functional data (a chart value) is not decorated.
- Gestures track the finger 1:1, then hand off with release velocity. Dismiss on velocity as well as distance. Rubber-band at limits (resistance grows with overshoot) instead of hard stops. Use pointer capture, ignore extra touches mid-drag, and handle `pointercancel`.

## 4. Choreography: several things moving at once

Hard rules:

1. **One entrance per container.** If the panel slides in, its contents are already there. Never animate a parent's entrance and stagger its children.
2. **No stagger on high-frequency UI** (menus, dropdowns, list rows, tabs).
3. **No uniform stagger.** Equal delay, distance and duration moves like a metronome. Vary by importance.
4. **Choreography never blocks input.** Anything visible is clickable now.
5. **Every sequence survives interruption.** Trigger it mid-flight and it must reverse or retarget cleanly.

Method:

1. **Cast** every element that moves on the event: Lead (the thing that changed), Support (what makes room for it or confirms it), Decoration, Static. Remove motion from everything that isn't Lead or Support.
2. **Relate** each pair: *Together* (default), *Overlap* (stagger; next starts at 30 to 60% of the previous), *Sequence* (wait only when the second depends on seeing the first), *Carry* (a new row pushes the rows below it).
3. **Sync secondary motion to the moment that matters:** a total rolls a beat after the cell that feeds it; a favicon updates on commit, not every frame.
4. **Write the timeline before coding:** element, role, relationship, start, duration, curve. Product groups finish in about 300ms.
5. **Exits** leave in the direction that makes sense (where it came from, or where it went), faster than they arrived. Remove exiting elements from flow so siblings close the gap together.

## 5. Page-level motion

- One authored moment per page beats identical fade-ups on every section. If sections reveal, at most one reveal style, visible by default (never hide content until JS runs).
- The hero enters once on load, under ~800ms total, never blocking the primary action.
- Scroll-driven scenes follow [motion and interaction engineering](motion-interaction.md); test reverse scroll and resize.

## 6. Performance and accessibility

- Animate `transform`, `opacity`, `clip-path`, `filter`. Avoid layout properties. Use `will-change` only during the motion.
- Prefer CSS / WAAPI for UI motion: it keeps running when the main thread is busy. Reserve per-frame JS for simulation and canvas.
- Setting a CSS variable on a parent restyles every descendant; drive per-frame values on the element that moves.
- `prefers-reduced-motion: reduce` replaces movement with an instant state change or a short fade. Keep the information (progress, state) and the controls.

## 7. Review format

When reviewing motion, report a table, one row per issue:

| Before | After | Why |
|---|---|---|
| `transition: all 300ms` | `transition: transform 200ms var(--ease-out)` | Name properties; `all` animates layout |
| enter from `scale(0)` | `scale(.96)` + `opacity: 0` | Nothing appears from nothing |
| dropdown `ease-in` 300ms | `var(--ease-out)` 180ms | Immediate response reads as fast |

Verify by slowing it down (DevTools animation panel at 10% or `gsap.globalTimeline.timeScale(.1)`), stepping frame by frame, and imagining the fiftieth use of the day. If you'd skip it, cut it.
