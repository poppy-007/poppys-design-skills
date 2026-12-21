# Product motion graphics · faux product UI, demos and walkthroughs

**Add-on layer.** Read this when a page needs to *show the product* as an authored illustration: a hero demo, a feature card with a moving product shot, a docs illustration or an animated walkthrough with a cursor. The base page does not need it; a plain feature grid follows [bento grids](bento-grids.md), loading follows [loading states](loading-states.md) and pixel detail follows [UI detail craft](ui-detail-craft.md). These are authored illustrations built in HTML/CSS/SVG and driven by a timeline, not screenshots and not browser automation. Principles adapted from Stageshow 1.1.1 by Benji Taylor (MIT, benjitaylor/skills), rewritten for this skill and its GSAP-based motion-core; see `NOTICE.md`.

## The one idea

It reads as a **real product, simplified to what the viewer needs, framed with intent, and every motion has a cause.**

Five ways it fails:

- **Too much:** real text in every row, numbers everywhere. More detail looks more generated.
- **Wireframe:** two grey blobs and a button. Too small, or stripped of what made it recognisable.
- **Boxed:** a whole window shrunk into a card with even margins on four sides.
- **Flat:** every object the same weight in the same bordered card; the eye has nowhere to land.
- **Bland:** a grey window with a cursor, whatever the brief's look was. The brief's look and energy (a blueprint, glass over colour, a Dynamic Island, a mascot) are the point.

The fix: a full, structured screen in quiet tones; real words only where the story is (usually 3 to 7 strings, a budget for words, not elements); placeholder bars for the rest; room to breathe; a crop that puts the eye on the action. An empty corner, a void under a list, rows spread to fill a pane, a window floating on a plate: unfinished, not calm.

## Plan before code

Write these five lines first: **where it sits**, **the focal object**, **the action**, **the payoff**, **what is left out**.

1. **Medium and place.** Still, loop, play-once-in-view, or on hover. Design at the size it will be seen: about 720 × 340 beside hero copy, 900 to 1100 wide for a full-width hero, 400 × 300 for a card. Never under ~320 wide for a demo (a bento tile or satellite may be smaller). Ship a separate compact composition for a phone column (about 358 wide): redesign it, don't squeeze it.
2. **Look.** Map the product's real tokens (from its code, site or the page's DESIGN.md). Choose a fidelity: *minimal* (all bars), *standard* (words where they carry meaning, bars elsewhere; the default), *realistic* (real content everywhere: hero scale, a named real product, or a still whose subject is a list). Use the product's own icons and chrome. A brief with a style (blueprint, glass over colour, paper, kawaii) gets that style in full.
3. **Story.** Pick its shape (below). Three to five beats plus a payoff, 10 to 16 seconds for a loop. Every cursor move is explainable. Data never rewinds on screen without a cause. Between a richer story and a calmer frame, choose the frame.
4. **Frame.** Pick a layout from the table below. The window or phone fills at least two thirds of the stage and runs off an edge; only filler bleeds; anything that opens stays inside the frame; windows keep their real proportions. The page is the ground: no plate or tinted card behind the hero window, and no window floating with air on all four sides. No dead corners or empty bands.
5. **Screen.** Count real strings against the budget. Fit every control's text before anything moves. Mark cursor targets with `data-target` and measure them with `getBoundingClientRect()` at run time, never hard-coded coordinates. Build lists from one row template; spacing, icons and type follow [UI detail craft](ui-detail-craft.md).
6. **Choreograph.** Follow [motion craft](motion-craft.md) § 2b and § 4. Keep elements mounted and toggle them so exits animate. Animate the relationship, not only the object: a new row carries the rows below it; a resizing surface never stretches its text; a value rolls rather than swapping. Beats overlap, the payoff holds about 2s, and the loop ends where it began or resets with a visible cause.
7. **Poster frame.** Choose the single frame that tells the story alone, with the result on screen, never caught mid-change. It is what thumbnails, reduced motion and screenshots show.

## Kinds of story

- **How it feels to use:** the gesture is the story; a cursor does one satisfying thing and the result appears under its hand.
- **A flow in an app:** a few screens told as one continuous object, the payoff on the last; no bolted-on second device.
- **What the system does:** the consequence lands somewhere else, and the link is visible (a value on a connector line, a chip flying into a list); usually no cursor.
- **Open on a finished screen that works as a still.** The first real content is on screen before the first beat; a thread opens with a real message, not bars.
- **A satellite arrives at the beat it pays off,** carrying its payload, or is present from frame one; never an empty parked object.
- **The payoff is visible at the shown size:** a panel, a window coming forward, a clear state change. A 16px avatar at the edge is not a payoff.

## Framing layouts

| Layout | Hero | Satellite | Use for |
|---|---|---|---|
| **Corner bleed** | Inset ~10% top and left; 15 to 35% past right and bottom | Straddling the left or bottom edge | A hero beside copy |
| **Pinned, bottom bleed** | Inset 8 to 12% left, right, top; 15 to 35% past the bottom | Optional, straddling a side | Feature cards and bento tiles |
| **Stage with gutters** | Inset 8 to 20% each side on a coloured stage; off the bottom | One side | Brand moments |
| **Satellite focus** | Cropped hard, mostly context | Large (30 to 40% of hero width), straddling, carries the story | A notification, a receipt, a diff |
| **Wide hero** | A 900 to 1100px window at 1:1, inset top, off the bottom; realistic fidelity | A card or thread on its lower edge | Full-width homepage heroes |
| **Row of windows** | Three or four at one height, the outer ones off both sides; focus by depth | None | Agents, tabs, sessions side by side |
| **Device pair** | Desktop inset top-left, 75 to 80% wide, off the bottom | Phone straddling the right edge, a third outside, present from frame one | Cross-device stories |
| **Panel over product** | Product inset top-left, focal control whole | A settings panel over the product's margin, one leader line to what it changed | A setting and its effect |
| **Overlapping windows** | A window inset top, off the bottom | A smaller chromeless card whose edge lands on a structural line (the sidebar edge) | Two views of one event |
| **Close-up** | The whole window scaled 1.3 to 1.6x, chrome and all, off the bottom | None | One control: a setting, a field, a button |
| **Fade crop** | A window fading out over its last third with a mask | Optional | When a hard edge would cut arbitrarily |

Framing rules: one hero object and at most one or two satellites; **satellites straddle the hero's edge about half outside**, never fully inside or floating apart, and cover chrome or margin, never content; two satellites are two different kinds and sizes, never two cards stacked on one edge; one gutter measured in the final crop, and every edge distance matches it; a full gutter or well past on every edge (crossing by under 24px reads as a mistake); 10 to 40% of the hero off stage, cropping only filler; the stage masks everything (`overflow: hidden`); start flat and frontal, depth from shadow, z-order and scale, tilt only when earned; distinct shadows for hero, satellite and ground objects, on the shape itself, not a wrapper; anchored UI (popover, menu, toast) sits where the product would put it, it is not a satellite.

## Building it with motion-core

- One paused GSAP timeline per demo, built with labels for each beat (`motion.mjs` → `choreography()` for the pattern). Play when it scrolls into view (`IntersectionObserver` or ScrollTrigger `onEnter`), pause offscreen and in a hidden tab, `kill()` on unmount.
- The cursor is an absolutely positioned SVG inside the stage. Move it with `gsap.to(cursor, { x, y, duration, ease: "power2.inOut" })` to the measured centre of the `data-target`, aimed inside the target but off its text (about 85% across, 60% down) so it never covers the words it clicks; press with a 0.92 scale dip; the target reacts on the press beat, not before.
- Two curves: travel `cubic-bezier(0.45, 0, 0.1, 1)`; arrival from nowhere `cubic-bezier(0.25, 0.8, 0.25, 1)` over 0.8 to 1s. UI feedback stays as quick as the real product; only storytelling motion slows down. Stagger groups 40 to 80ms in reading order.
- Text that types: reveal characters with a stepped tween. Numbers roll digit by digit with `tabular-nums`.
- Rows entering use `layoutFlip()` (Flip) so siblings move together.
- Reduced motion: render the poster frame, no loop.
- Repeated loops reset state explicitly at the timeline's start label, never by reloading markup.

### The cursor

- No cursor means no stand-in: never walk a focus ring or spotlight between controls.
- The element decides the cursor's kind (arrow, hand over links, I-beam over text, resize on edges), switching as it crosses the edge, never after arriving. A cursor changes style by morphing, never popping.
- Between beats it rests on empty surface near its next move, never on an unused control. Every move travels to the next action, follows a held object or clears the way.
- It stays where the press happened while the result changes size. Keyboard stories show the keys (`⌘K` keycaps) instead of a cursor walk.

### Drags and selection

- A pointer drag is one motion; the held item rides with the cursor exactly on both axes, with the grab offset where the hand took hold.
- Pickup belongs to the press: press, hold, lift. A carried card scales to 1.03, deepens its shadow and tilts a degree or two, words and all, then settles flat on drop.
- Drop targets never travel: the slot opens in place; neighbours make room continuously.
- A text selection reads left to right from a word boundary and stays under the I-beam every frame (drive it from the drag position, not from time).

### Loops

- A reset removes what the loop added as one thing, in a quick reverse stagger (last change first, 40 to 80ms apart), or while something covers it. Never everything at once, never a navigation played backwards.
- Data never rewinds in view: snap it back hidden or bring the next loop's data in as new.
- The payoff holds about 2s; nothing sits still for more than 3s; within about a second of the exit the next action begins.
- A second scene earns its length by adding something new; repeating the beat doubles the loop for nothing.

## Learning from the Stageshow examples (optional)

Stageshow's repo holds about 70 gold examples with React source. When the session can reach GitHub, `git clone --depth 1 https://github.com/benjitaylor/skills.git` and read the closest one before building; copy the mechanism, never another product's identity. Useful ones: `static-card` (still feature card, one satellite), `hero-demo` (five beats, annotation, terminal satellite), `payout-flow` (no-cursor choreography), `loading` (skeleton to content), `bento`, `ruled-bento`, `staggered-bento`, `hero-grid` (grids), `ai-chat` (streamed answer, no sparkles), `form-error`, `reorder`, `chart-scrub`, `table-edit`, `subscriptions` (system story), `device-pair`, `phone-touch`, `dynamic-island`, `messages`, `calendar`, `upload`, `share`, `swipe`.

In a React project that wants a full demo library, its MIT `kit/` (Stage, Window, Phone, Act script API, Roll, Count, Collapse, Fly and more) can be copied into the project with credit, and its `scripts/film.mjs --gate` films a contact sheet and fails on layout faults. That is an opt-in route; the default build uses motion-core and plain HTML.

## Recurring faults to check before handing over

- Content that swaps instead of moving.
- Grey bars where the eye lands; filler belongs at the edges.
- A plate behind the window, or a window floating with air on four sides.
- Empty bands, cut-off controls, clipped shadows.
- Stock AI tells and made-up logos: sparkles, purple, a letter in a coloured square.
- Busy rows and uneven insets.
- Long holds and a reset with no cause.
- A selection that isn't under the text cursor.
- A hand-drawn status bar or OS window chrome that doesn't match a real platform.
- A centred amount centred together with its currency sign.
- A second surface (phone, popover, cursor) covering the cell or row where the payoff happens.
- Badges or labels that land on top of existing text instead of replacing it.
- Two satellites of the same kind and width stacked on one edge.
- A stat's unit wrapped onto its own line.

## Rehearse

Film it, don't trust the code. Capture a contact sheet of frames across the loop at the shown width and at 390 (Playwright: screenshot every ~0.5s, or step the timeline with `tl.progress(p)` and screenshot each step). Step through every press, menu, morph and the loop seam at 40 to 80ms. Fix the largest visible fault first, in this order: framing, hierarchy, motion, polish. Then compare against the closest gold example or the best product shot you know in the category and ask: where does the eye land first, and is it the result? Is one window, tile or device clearly leading?

These are never intentional; fix the cause, never hide the thing:

| Fault | What it means |
|---|---|
| Framing | A gutter, bleed or crop the layout forbids; a hero floating whole; a popover against an edge |
| Cut by the crop | An action or chip sliced by the stage edge |
| Tight stack / loose stack | A title on its subtitle with under 3px of ink between, or drifting past 10px |
| Tight inset | Words under 8px from a window's, card's or row's edge |
| Skeleton ladder | At realistic fidelity, wordless rows outnumbering worded ones in a list |
| Onion skin | See-through fills overlapping at rest |
| Unit wrapped | A stat's unit on its own line |
| Loose list / fat row / empty pane | Rows spread to fill a pane, a one-line row three times its words, a void under content |
| Emoji icon / mixed icons / invented mark | Emoji as an icon; filled and outline glyphs side by side; a letter tile as a logo |
| Anchor drift | An open popover moving as its list changes height |
| Uneven padding / gutters | Content or a window much closer to one edge than the other |
| Tight control | A button under 8px below the field or edge above it |

`check-page.mjs` catches some of these on any page (`cramped`, `fat-row`, `stat-wrap`, `tight-control`, emoji icons); the rest you judge from the frames.
