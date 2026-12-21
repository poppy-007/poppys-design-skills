---
name: poppys-design-skills
description: "Build premium websites, landing pages and functional MVPs that look designed, not generated, each with one signature interaction. Starts from users and flows, writes a design brief, studies real patterns, offers directions, uses real credited images, checks accessibility and speed, and reviews the rendered page with fresh eyes. Redesigns existing sites safely. Commands: init, flow, brief, variants, review, audit, polish, animate, demo, images and more. Covers the whole page (design floor, type, colour, copy, bento grids, skeletons, motion craft, product demos) and the hard parts: a bundled render engine (multi-pass WebGL2, seven real materials with CSS twins, shapes baked from any drawing, soft bodies, faces, story controller, sound, Three.js), GLSL/WebGPU, SDFs, dynamic SVG, kinetic type, GSAP, Lenis, Liquid Glass UI, gestures, physics, dynamic themes. Matches a named site with a measured fidelity loop. Use for a site, landing page, portfolio, product page, app MVP, dashboard, component or effect."
---

# Poppy's Design Skills

Turn a short idea into a premium, working web experience: a page or product that is finished everywhere, plus one interaction that makes it unforgettable. The deliverable can be a complete website, a functional MVP, a product demo, a reusable component or a single effect.

Two jobs, equally weighted. **The page** must clear the design floor in every section, not only the hero. **The signature interaction** must be real, stateful and authored for this subject. Most generated sites fail the first job; most templates fail the second.

## The floor

Binding on every page and screen this skill produces, even when nothing else is read. Details and reasons in the [design floor](references/design-floor.md) and [motion craft](references/motion-craft.md).

1. Every colour, font, radius and duration is a token in `:root`. No literal colours or font families below it.
2. One 4px spacing scale, one container width, one column gap below the hero, one primary button style.
3. Body text 16px or larger; contrast 4.5:1 for body, 3:1 for large text; headings use `text-wrap: balance`.
4. A sourced display face taken from the brief's world, not one of the generated-looking defaults in [design brief § 4](references/design-brief.md#4-check-against-the-ai-looks). Never a system font as the display voice; two families at most.
5. **Never** an eyebrow label above a heading or labels in tracked capitals. Never emoji as icons. Never cards nested in cards. Never purple-to-blue gradients or gradient text by reflex.
6. **Never** invent metrics, testimonials, logos or press quotes. Leave a marked slot.
7. On a landing page, the headline (about 7 words or fewer), one sentence and the primary action are visible at 1280 × 800.
8. Every section is a composition with mass. No half-empty sections, no default run of icon-card rows, steps and an email band.
9. Show the real thing: the user's assets, the real product (`scripts/images.mjs capture`), the product UI built live, or credited photographs (`scripts/images.mjs pick` from the bundled catalogue, or `search`). Never an empty wash or a stock-looking placeholder.
10. Every control has hover, instant `:focus-visible`, `:active` and disabled; every data view has loading (a skeleton in the content's own geometry), empty and error states ([loading states](references/loading-states.md)).
11. Never `transition: all`; never animate width, height, top or left. Every animation has a `prefers-reduced-motion` path and content is visible without JavaScript.
12. `overflow-x: clip` on `html` and `body`; no horizontal scroll at 390px.
13. Title, meta description, Open Graph tags, theme-color, a real favicon and `lang`.
14. Before hand-off, run `node <skill-dir>/scripts/check-page.mjs <file-or-url>` and fix every FAIL. Fix or justify every WARN. Then review the screenshots with fresh eyes ([review](references/review.md)) and fix what it finds.

A pinned brief (the user's brand, fonts, DESIGN.md) beats rules 2 to 4 and 7 to 9. Nothing beats rules 5, 6 and 11 to 14.

## Choose the deliverable

- **Website or landing page:** a complete page in the right [surface mode](references/design-floor.md#1-pick-the-surface-mode-first), built from the category's real anatomy, with a signature interaction where it proves the offer.
- **Product or MVP:** one core journey working end to end on real or clearly labelled sample data. Read the [MVP build guide](references/mvp-build-guide.md).
- **Product demo or motion graphic (add-on):** faux product UI, a hero demo with a cursor, an animated walkthrough. Read [product motion graphics](references/product-motion-graphics.md).
- **Effect or component:** the requested SVG, type treatment, shader, simulation, gesture or scroll segment, with meaningful parameters and a focused preview. Integrate it into the user's project if there is one.
- **Design, teaching or analysis:** match the requested depth. Don't expand into an unrequested app.

## Layers: the base page first, add-ons only when asked

Every build gets the **base**: the floor above, a top-notch layout ([design floor](references/design-floor.md)), feature grids composed as one picture ([bento grids](references/bento-grids.md)), loading that resolves without a jolt ([loading states](references/loading-states.md)), measured UI detail ([UI detail craft](references/ui-detail-craft.md)) and good default motion and button feel ([motion craft](references/motion-craft.md), including § 2b on content changing in place). Starters for the first two are in `assets/ui-patterns/` (`bento.html`, `skeleton.html`). Dashboards and admin screens start from `assets/ui-patterns/dashboard.html` and BoardUI parts ([dashboards](references/dashboards.md)); charts from EvilCharts or plain SVG ([charts](references/charts.md)); everyday enter, exit and swap transitions can come from Transitions.dev ([Transitions.dev](references/transitions-dev.md)). Every page also feels native on a phone ([mobile native](references/mobile-native.md)) and survives worst-case data ([worst case](references/worst-case.md), `check-page.mjs --states`).

**Add-ons** come only when the brief or the user asks, one at a time, never all at once: product demos and cursor walkthroughs ([product motion graphics](references/product-motion-graphics.md)), an animated MVP flow, rendered scenes ([render engine](references/render-engine.md)), moving shader backgrounds ([Paper Shaders](references/paper-shaders.md)), a video hero ([video hero](references/video-hero.md), `assets/ui-patterns/video-hero.html`), UI sound ([UI sound](references/ui-sound.md)), Liquid Glass UI, smooth scroll.

## Commands

When the user names one of these, run its fixed procedure from [commands](references/commands.md) instead of the full flow:

`init` (product truth in PRODUCT.md) · `surface` (a page's mode brief) · `flow` (structure and wireframes) · `brief` (design brief only) · `variants` (2 or 3 directions to pick from) · `build` (the full flow below) · `review` (fresh-eyes scores and fix list) · `audit` (report only) · `polish` (fix without restyling) · `animate` (one motion pass) · `demo` (product motion graphic) · `images` (fill picture slots with real images) · `bolder` / `quieter` (turn intensity up or down) · `harden` (edge cases, states, mobile) · `onboard` · `distill` · `clarify` (UX writing) · `redesign` (existing site, see [redesign](references/redesign.md)) · `dark` · `learn` (save the user's taste) · `tokens` · `match` (measure against a reference) · `replay` (prove an interaction) · `hook` (automatic checks, only when asked).

Take explicitly requested renderers, libraries and techniques as requirements: a WebGL2 SDF means real GLSL drawn with WebGL2; custom physics means a simulation with state and integration.

## Flow

### 0. Load the project context before anything

Run `node <skill-dir>/scripts/context.mjs --target <page>` from the project and follow its NEXT lines ([project context](references/project-context.md)). It reports `PRODUCT.md` (product truth), `DESIGN.md` (the visual system), `DESIGN-BRIEF.md`, `.21st/design.json`, `CLAUDE.md`/`AGENTS.md`, the framework, and every page's surface brief in `.iwm/surfaces/` with its mode. Then read the tokens in use, the target route and its nearest components. Explicit project facts beat generic taste; never re-ask what those files answer. An existing DESIGN.md is the brief.

- **No PRODUCT.md and a new page, site or replacement look:** run `init` first (explore, then at most three questions a round, never about looks; headless runs mark guesses `ASSUMED` and say so in the first reply). A narrow fix proceeds from the code and offers `init` at the end.
- **Building or redesigning a whole page:** read its surface brief, or write one before layout (`context.mjs surface <page> --mode <mode>`): mode, job, the mode's questions, what stays untouched, what would feel wrong, first viewport. A section added inside a page inherits that page's brief.

On a fresh project, pick the smallest suitable stack and make it runnable. Full workflow: [MVP build guide § Project-aware build workflow](references/mvp-build-guide.md#project-aware-build-workflow).

### 1. Users, tasks and flows

For any product, MVP or multi-page site, start with [UX foundations](references/ux-foundations.md): write or read `PRODUCT.md` (users, top tasks, constraints), sketch the information architecture and task flows, and wireframe the key screens in greyscale before choosing a look. For a single landing page, the short form: who it's for, the one action, and the section order as an argument. If `DESIGN.md` has a `## Taste` section, its rules outrank everything below except the floor.

### 1b. Interpret the brief

- Capture audience, the one action the page or product should drive, tone and the real material available (screens, photos, numbers, quotes, logos). For products, the user's task and the essential screens.
- Pick the surface mode per page: **Persuade**, **Operate**, **Read** or **Experience**, from what the visitor on *this* page must do, and record it in the page's surface brief (never in PRODUCT.md or DESIGN.md). It sets how much ambition goes into expression versus precision: full commitment on Persuade and Experience, precision and restraint on Operate and Read, including colour strategy, type, motion budget and which checks apply ([project context § 4](references/project-context.md#4-the-surface-brief-one-per-page)).
- On a short brief, infer reversible defaults and state them in one line. Ask only about decisions that change scope or need permission. Never infer facts (numbers, quotes, logos).

### 2. Write the design brief

Before any layout or code, follow the [design brief](references/design-brief.md) and save `DESIGN-BRIEF.md`:

- Name the rut: what would every generated page in this category look like?
- Derive seven candidate worlds from the audience's own culture (objects, places, print, tools), then let `node <skill-dir>/scripts/deal.mjs world --candidates "…"` and `deal.mjs system --mode <mode>` choose, so builds don't converge on your first idea.
- Check the result against the AI looks and banned default fonts (§ 4). Light or dark comes from the physical use scene.
- Write THESIS, WORLD, STORY, FIRST VIEWPORT, SIGNATURE, IMAGES and DEAL. If a block reads like a mood, decide it.
- IMAGES is the photo plan, picked now, before code: one picture per section with its search phrase; place and physical-product pages 12 to 20 photographs, a different one each section, every headline promise pictured, same-kind stand-ins, no captions ([design floor § 6b](references/design-floor.md#6b-plan-the-photographs-before-the-code)).
- Name the kind of business (software, game, hardware, physical product, service, place) and pick a page structure from the [visual library](references/visual-library.md); the kind decides what the hero shows and which effects are allowed (no shaders for a bakery). `tokens.mjs gallery` shows 14 starting themes; scaffold the nearest to the dealt world and change it to fit.
- When the direction is genuinely open or the user wants options, run `variants`: 2 or 3 short builds side by side in `assets/variants.html`, then build the chosen one. For award-level work, study real award sites first and give each direction its own references ([award study](references/award-study.md)).
- Lay out the page from the category's anatomy ([design floor § 7](references/design-floor.md#7-section-anatomy-by-kind)), naming for each section its one idea and what carries it.
- Look at real work before deciding: `node <skill-dir>/scripts/refs.mjs find "<screen or section>"` gives proven MVP screens, landing sections and motion ideas with where to see shipped examples (Mobbin, Refero, Godly, 21st.dev, Motion Primitives…). Open a few when you can browse, and record what you take in the brief's REFERENCES block ([pattern library](references/pattern-library.md)). The [reference atlas](references/reference-atlas.md) covers experimental and immersive sites. Take mechanisms, never looks, unless the user asks to match a reference: then follow [match mode](references/render-engine.md#match-mode-building-to-a-reference), which measures the build against it while keeping the subject, name, copy and drawings this build's own.

A DESIGN.md or the user's own brand beats the deal: summarise it as the brief and say so. After the build, `deal.mjs log --world "<name>"` records it.

### 3. Specify the signature interaction

Write a short spec before coding: purpose, visual object, input, state (rest, active, release, interruption, reset, success/empty/error), motion (constants or easing), rendering, fallback (touch, keyboard, reduced motion, no GPU) and an observable test. Templates in the [MVP build guide](references/mvp-build-guide.md#specify-a-signature-interaction) and [interaction recipes](references/interaction-recipes.md).

On Persuade it lives in the hero and proves the offer, ideally as the primary action in working form. On Operate it is local feedback on the action that matters most. Don't stack effects: one signature, then quiet craft.

### 4. Engineer the effects

Route into only the reference you need:

| Work | Reference |
|---|---|
| Loading PRODUCT.md, DESIGN.md and page briefs first; `init`; picking and recording each page's mode | [Project context](references/project-context.md) |
| Direction, world, AI-look check, DESIGN-BRIEF.md | [Design brief](references/design-brief.md) |
| Page quality, type, colour, copy, imagery, section anatomy, DESIGN.md | [Design floor](references/design-floor.md) |
| Users, tasks, information architecture, flows, wireframes, usability, forms, UX writing | [UX foundations](references/ux-foundations.md) |
| Kind of business, page structures, starting themes | [Visual library](references/visual-library.md) |
| Dark mode, charts and data visualisation, languages and right to left | [Systems](references/systems.md) |
| Dashboards and admin screens: layout, KPI row, tables, filters, states, BoardUI parts, the plain-HTML starter | [Dashboards](references/dashboards.md) |
| Charts in React (EvilCharts on Recharts or ECharts) or plain SVG: picking the chart, loading states, tooltips, colour | [Charts](references/charts.md) |
| Studying award-winning sites (Awwwards MCP or by hand) to explore several concepts | [Award study](references/award-study.md) |
| Redesigning an existing site or app | [Redesign](references/redesign.md) |
| Reading an existing brand from a live site into tokens (`brand.mjs`) before matching or redesigning it | [Brand capture](references/brand-capture.md) |
| Phone feel: 100vh, safe areas, input zoom, tap highlight, sticky hover | [Mobile native](references/mobile-native.md) |
| Worst-case content and `?demo=` states, `check-page.mjs --states` | [Worst case](references/worst-case.md) |
| Add-on: a video hero (loop, fade loop, pointer or scroll scrub), encoding, scrims, phones | [Video hero](references/video-hero.md) |
| Add-on: UI sound (Bencho synth sounds, off by default, toggle) | [UI sound](references/ui-sound.md) |
| Cloning how a reference moves, frame-measured (`frames.mjs`) | [Motion clone](references/motion-clone.md) |
| Real MVP screens, landing sections, animation ideas and where to see them | [Pattern library](references/pattern-library.md) |
| Reviewing a rendered page, rubric, ship/fix/rebuild | [Review](references/review.md) |
| A named command (audit, polish, animate, demo, images, bolder, quieter, harden) | [Commands](references/commands.md) |
| Whether and how UI moves: easing, durations, springs, gestures, choreography, review | [Motion craft](references/motion-craft.md) |
| Feature grids, bento sections, capability overviews, hero grids: tile kinds, one hero, neighbours, framing inside a tile, recomposing per width | [Bento grids](references/bento-grids.md) |
| Loading, skeletons, optimistic updates, empty and error states | [Loading states](references/loading-states.md) |
| Pixel-level UI detail: insets, stacks, button gaps, nested radii, label and currency centring, icon sets, shadows | [UI detail craft](references/ui-detail-craft.md) |
| Add-on: faux product UI, hero demos with a cursor, walkthroughs, framing layouts, satellites, loops | [Product motion graphics](references/product-motion-graphics.md) |
| Dynamic SVG, logos and letterforms, path morphs, variable fonts, kinetic type, masks | [Vector and typography](references/vector-typography.md) |
| A rendered object or scene as the experience: object stage, materials (jelly, glass, liquid, metal, pearl, frosted, candy) and their CSS twins, shape baking, soft body, faces, story controller, sound, Three.js stage, quality governor, match mode | [Render engine](references/render-engine.md) |
| GLSL, WebGL2, SDF/CSG, procedural imagery, materials, postprocessing | [Shader and renderer](references/shader-rendering.md) |
| Soft bodies, springs, particles, collisions, split/merge, physical type | [Custom physics](references/custom-physics.md) |
| GSAP, scroll scenes, cursors, drag/hold, page wipes, palettes, tab icons | [Motion and interaction engineering](references/motion-interaction.md) |
| Writing GSAP code: loading in plain HTML, tween traps, matchMedia and reduced motion, ScrollTrigger rules, horizontal scroll, SplitText, plugins, React/Vue/Svelte cleanup | [GSAP engineering](references/gsap-engineering.md) |
| Apple-style Liquid Glass UI: refracting glass buttons, tabs, sliders, menus, cards, dialogs (real WebGL2 lens, React 19 + Tailwind 4) | [Liquid Glass UI](references/liquid-glass.md) |
| Ready-made CSS transitions (Transitions.dev): enter, exit, swap, text and number changes | [Transitions.dev](references/transitions-dev.md) |
| Add-on: moving shader backgrounds (Paper Shaders: mesh gradient, grain, dithering, liquid metal and 26 more), fallback, performance | [Paper Shaders](references/paper-shaders.md) |
| Smooth scroll (Lenis): whether to use it, one frame driver, GSAP/WebGL sync, sticky, modals, anchors, page transitions, symptom table | [Smooth scroll](references/smooth-scroll.md) |
| Functional flows, states, data, architecture, reuse of components | [MVP build guide](references/mvp-build-guide.md) |
| Finding and installing components: bundled 8,300-component index (React Bits, Kokonut UI, BoardUI, EvilCharts, Bencho, Agent Elements included), 21st.dev, shadcn registries, MCP and CLI, theming them | [Registries](references/registries.md) |

- Before a substantial effect, define its state and parameters, update equation or timeline, coordinate space, render pipeline and release/reset.
- Multi-effect systems share one authoritative progress/theme/input controller. Physics changes motion; GPU or SVG draws it; product state commits only meaningful actions. Every layer is testable with predictable input.

### 5. Reuse before you write

- **UI primitives:** the project's components first, then libraries it already uses (shadcn/ui, Radix, Base UI, React Aria). Search the bundled index of 8,300+ open-source components (`refs.mjs ui find "<thing>"`; React Bits effects and sounds included, see [React Bits](references/react-bits.md); for buttons and cards with real feel, Kokonut UI `everyday` pieces first, see [Kokonut UI](references/kokonut-ui.md); for dashboards and charts, BoardUI and EvilCharts; for AI chat and agent UI, Agent Elements, see [MVP build guide § AI products](references/mvp-build-guide.md#ai-products)), 21st.dev (MCP when connected, else `npx -y @21st-dev/cli search`; search is free, but the free plan fetches only 2 components' code a day, so spend them on hard parts that pass the fit test) or a shadcn registry for a common component before hand-writing it, then `tokens.mjs export --to shadcn` so it wears the theme ([Registries](references/registries.md)); `refs.mjs sources components` lists other good libraries (Kibo UI for kanban and Gantt, coss ui, Magic UI). Check the licence, and restyle results into the project's tokens.
- **Liquid Glass UI:** when the user asks for liquid glass, refracting or Apple-style glass controls, read [Liquid Glass UI](references/liquid-glass.md) first and use Bilal Abdullah Gürşen's released kit (MIT) instead of hand-written glass: `node <skill-dir>/scripts/copy-liquid-glass.mjs --list`, then `--out src/components/liquid-glass --items button,tabs,slider` copies the exact checksum-verified source from `assets/vendor/liquid-glass/` and prints the npm dependencies. Keep its renderer, springs and constants; style around it. `assets/liquid-glass-starter/` uses all 21 items; `scripts/verify-liquid-glass.mjs <dist/index.html>` runs its 23 browser checks. For a glass 3D object or custom material, use the render engine instead.
- **Render engine:** when a rendered object or scene carries the page, start from `assets/render-core/` ([render engine](references/render-engine.md)): `stage.mjs` for SDF objects with materials, soft body and faces, `three-stage.mjs` for models and PBR, `story.mjs` for section themes and transitions, `sound.mjs`, `material-ui.css` for matching UI chrome. Every scene gets the governor and a fallback that keeps the subject (`flatStandIn`).
- **Creative modules:** for objects, simulation and stacked effects, use [Form Lab](references/module-lab.md) and `assets/creative-core/` (`physics.mjs` and `geometry.mjs` have no dependencies). For GSAP, scroll, SVG, theme, favicon and gesture work, use [Motion Lab](references/motion-lab.md) and `assets/motion-core/`; in a plain HTML page add the import map from that guide. Adapt geometry, parameters and choreography to the brief; keep lab controls out of production.
- Run `node verify.mjs` in `creative-core` and `render-core` after changing kernels, and **Check all** in the labs after changing studies (`node <skill-dir>/scripts/verify-labs.mjs` runs all three labs headlessly). After changing any script, check or fixture, run `node <skill-dir>/scripts/test.mjs` (offline, about a minute; `--live` is the separate live smoke): see [Testing](references/testing.md).

### 6. Build and integrate

- Semantic HTML, CSS and native controls for UI. Pick GSAP, Motion, Canvas, Three.js, WebGL2/GLSL, WebGPU/TSL or a physics engine by what the interaction needs. Use the project's framework; don't paste a standalone sketch into it.
- Write GSAP by [GSAP engineering](references/gsap-engineering.md): register plugins, `gsap.matchMedia()` for breakpoints and reduced motion, ScrollTrigger only on top-level animations, `ease: "none"` for scrubbed horizontal tracks, `autoSplit` for split lines.
- Smooth scroll only where scroll drives the story (Experience, often Persuade), never on Operate or Read pages. Use `smoothScroll()` from `assets/motion-core/smooth.mjs` with the vendored `assets/vendor/lenis/` files: it loads one frame driver, syncs ScrollTrigger and handles reduced motion, anchors, modals and page transitions ([smooth scroll](references/smooth-scroll.md)).
- Keep animation state apart from product state. One animation clock, explicit cleanup, no layout work or framework state updates per frame. Size canvases to their container and DPR cap; put an accessible HTML layer over graphics.
- Apply [motion craft](references/motion-craft.md) to all UI motion: frequency decides whether it animates; ease-out for enter/exit; under 300ms for product UI; springs for anything interruptible; one entrance per container; no uniform stagger.
- Build the hero first, check it against the floor, then build the rest. Every section gets the same care as the hero.
- A feature grid is planned as a tile list first (kind, span, the one thing, words, the one beat) and built by [bento grids](references/bento-grids.md): one hero tile, not every tile UI, at most one window chrome, neighbours of different kinds, each tile's picture at native size, one beat per tile played once. Start from `assets/ui-patterns/bento.html` when it fits.
- Every view that waits for data loads into a skeleton in its own geometry (bars in the same cells as their words, chrome real, rows resolving top to bottom) per [loading states](references/loading-states.md); `assets/ui-patterns/skeleton.html` is a working starter with empty and error states.
- Build UI surfaces to [UI detail craft](references/ui-detail-craft.md): 12px insets, 4 to 6px title stacks, 8 to 12px above a button, outer radius = inner radius + padding, labels centred on their letters, one icon set.
- Fill every picture slot named in the brief's IMAGES block with [commands § images](references/commands.md#images): user assets, then `images.mjs capture` for real product screenshots, then `images.mjs search "<concrete subject>"` for credited photographs. Open every download and keep only true matches; put the `images.mjs credits` line in the footer. Photo search uses Pexels or Unsplash when `PEXELS_API_KEY` / `UNSPLASH_ACCESS_KEY` is set, else Openverse and Wikimedia Commons; if those refuse the machine, `--urls` + a browser tool + `--from` gets around it ([commands § images](references/commands.md#images)).
- After the first page ships, write `DESIGN.md` so later pages and sessions match.

### 7. Check, look and refine

1. Run the page through its normal entry point.
2. `node <skill-dir>/scripts/check-page.mjs <file-or-url> [--mode operate] [--dark]` (without `--mode` it takes the mode from the page's surface brief) renders 1440, 1024, 768 and 390, plus a reduced-motion pass, saves screenshots and reports FAIL/WARN against the floor, keyboard focus and traps, contrast on hover, load speed (LCP, layout shift, weight, oversized images) structure (hero paragraph length, heading skips, two filled actions side by side, a sliver of the next section in the first screen, text on gradients with no solid colour under them), detail (a stat whose unit wraps, a skeleton still showing after load, a button jammed under its field, fat one-line rows), smooth scroll (Lenis without its stylesheet, two frame drivers, reduced motion turned off, a real wheel glide, sticky elements that can't pin, anchors under a fixed header), GSAP (markers left on, a scrollTrigger inside a timeline, scrub with toggleActions, a non-linear or motionless horizontal scene, pins refreshed out of page order, stale trigger positions, missing plugins, GSAP still animating under reduced motion), WebGL (software GPU, frame rate, governor state, lost contexts) and, when `axe-core` is installed, a WCAG 2.2 AA scan. Run it in both modes if the page has a dark mode. `lint-static.mjs <file>` is the instant no-browser version. It needs Playwright (`npm i -D playwright`); pass `--chrome <path>` to use an installed Chrome.
3. **Look at the screenshots.** Walk the refuse list in the design floor for every section. Ask where the eye lands first on each screen and whether it's the right thing.
4. Exercise the real inputs: drag, keyboard, touch, scroll forward and back, release, interrupt, reset. Confirm the effect visibly changes geometry, colour or shader output. Validate numerical algorithms with invariants and shaders with compile/link and rendered output.
5. For a signature interaction, write a `replay.mjs` steps file (drag, tear, type, scroll, click, each with an `expect`) and keep it passing. When the brief names a reference, run `match.mjs` and open its side-by-side sheet ([render engine](references/render-engine.md#match-mode-building-to-a-reference)).
6. Fix the largest visible fault first (layout, then hierarchy, then motion, then polish). One fix batch, then one confirming run.

### 8. Review with fresh eyes

Follow [review](references/review.md): hand the screenshots, `DESIGN-BRIEF.md` and the check report to a reviewer that never saw your reasoning (`agents/page-reviewer.md` as a subagent when subagents are allowed, otherwise inline after switching stance). It scores 13 visual rows, 3 task and usability rows for products, and scene and fidelity rows when a rendered scene or a reference is involved, and returns **Ship**, **Fix** or **Rebuild**. On Fix, make the changes, re-check and re-review once. On Rebuild, go back to step 2.

Finish with the runnable project or artifact, a short explanation of the mechanics and where they live, what was verified (the check-page result and the review verdict), every replaceable slot and what belongs in it, and any remaining limits. Never claim a technique that isn't implemented.

## Supporting references

- [Project context](references/project-context.md) and `scripts/context.mjs`: what PRODUCT.md, DESIGN.md and the per-page surface briefs each hold, loading them first, `init`, the four modes and what each sets in the build.
- [Design brief](references/design-brief.md): the rut, seven worlds, dealing, AI looks and banned default fonts, DESIGN-BRIEF.md.
- [Design floor](references/design-floor.md): surface modes, the floor, refuse list, type rule, palette method, copy, imagery fallback, section anatomy, DESIGN.md.
- [UX foundations](references/ux-foundations.md): PRODUCT.md, information architecture, flows, wireframes, usability heuristics, forms, UX writing, accessibility.
- [Visual library](references/visual-library.md), `assets/themes.json` and `scripts/tokens.mjs`: business kinds and restraint rules, 16 page structures, 14 starting themes, token scaffold and export (Tailwind, Figma), theme gallery.
- [Systems](references/systems.md): dark mode, data visualisation, languages and RTL.
- [Dashboards](references/dashboards.md), [charts](references/charts.md) and `assets/ui-patterns/dashboard.html`: base-layer dashboard and chart rules, BoardUI and EvilCharts parts, a plain-HTML dashboard starter.
- [Award study](references/award-study.md): studying award sites (Awwwards MCP optional) to explore several concepts.
- [Transitions.dev](references/transitions-dev.md): 51 free CSS transitions, fetched one at a time into the user's project.
- [Paper Shaders](references/paper-shaders.md), `assets/shader-backgrounds/` and `assets/vendor/paper-shaders/`: add-on moving backgrounds with a CSS fallback and a picker demo.
- [Redesign](references/redesign.md): depths, what always stays, before/after proof.
- [Brand capture](references/brand-capture.md) and `scripts/brand.mjs`: computed-style brand read of a live site (colours, type, radii, logo, hero shots) into `tokens.css`, adapted from Hue (MIT).
- [Mobile native](references/mobile-native.md) and [worst case](references/worst-case.md): base-layer phone feel and worst-case data rules (from Emil Kowalski's skills, MIT), checked by `check-page.mjs` at 390 and `--states`.
- [Video hero](references/video-hero.md), `assets/ui-patterns/video-hero.html` and `assets/motion-core/video.mjs`: add-on video hero (recipes adapted from MotionSites, MIT code; their prompts and media are not included); `images.mjs video` finds free clips (Commons, then NASA, with Pexels/Pixabay when a key is set).
- [UI sound](references/ui-sound.md), `assets/motion-core/ui-sound.mjs` and `assets/vendor/bencho-sounds/`: add-on UI sounds (30 Web Audio sounds from Bencho, MIT) and pointers to 44 Bencho blocks.
- [Motion clone](references/motion-clone.md) and `scripts/frames.mjs`: measure a reference's motion frame by frame, write a spec, compare the build (from Reanimate, MIT).
- `assets/variants.html`: side-by-side picker for directions.
- [Pattern library](references/pattern-library.md), `assets/pattern-bank.json` and `scripts/refs.mjs`: 75 proven screens, sections and motion ideas with sources.
- [Review](references/review.md) and `agents/page-reviewer.md`: fresh-eyes rubric, verdicts and the reviewer prompt.
- [Commands](references/commands.md): brief, build, review, audit, polish, animate, demo, images, bolder, quieter, harden.
- [GSAP engineering](references/gsap-engineering.md): correct GSAP API use, adapted from GreenSock's official skills with their errors fixed; the GSAP rules in `lint-static.mjs` and `check-page.mjs` enforce it.
- [Smooth scroll](references/smooth-scroll.md), `assets/motion-core/smooth.mjs` and `assets/vendor/lenis/`: Lenis set up so it never fights GSAP, WebGL or a router.
- [Motion craft](references/motion-craft.md): animation decisions, easing and duration tokens, component rules, springs and gestures, choreography, performance, review format.
- [Bento grids](references/bento-grids.md), [loading states](references/loading-states.md) and [UI detail craft](references/ui-detail-craft.md): base-layer rules adapted from Stageshow (feature grids, skeletons, pixel detail); starters in `assets/ui-patterns/`.
- [Product motion graphics](references/product-motion-graphics.md): add-on for faux product UI, demo stories, framing layouts, satellites, cursor choreography with GSAP, loops, rehearsal.
- [MVP build guide](references/mvp-build-guide.md): niche to concept, signature-interaction spec, project-aware workflow, MVP scope, architecture, definition of done.
- [Reference atlas](references/reference-atlas.md) and [deep technical library](references/technical-library.md): curated sites and 200 ranked technical sources.
- [Interaction recipes](references/interaction-recipes.md) and [browser study](references/browser-study.md): shared technology patterns, observed demonstrations and how to test them.
- `scripts/check-page.mjs`: the page check (floor, contrast, grey on colour, AI-look palettes, cramped boxes, text over images; screenshots and report.json).
- `scripts/deal.mjs`: deals the world and system so builds don't converge; keeps `.iwm/history.json`.
- `scripts/images.mjs`: offline photo catalogue (`assets/photos.json`, 755 free-licence Commons photos), live library search, AI image option, product screenshots, footer credit line.
- `scripts/lint-static.mjs` and `scripts/install-hook.mjs`: instant static floor check, and an optional hook that runs it on every saved file.
- [Render engine](references/render-engine.md) and `assets/render-core/`: GPU core, post, governor, materials and CSS twins, shape baker, soft body, face, object stage, story, sound, Three.js stage, lab and tests.
- [Liquid Glass UI](references/liquid-glass.md), `assets/vendor/liquid-glass/` (38 pinned MIT source files, 21 items), `assets/liquid-glass-starter/`, `scripts/copy-liquid-glass.mjs` and `scripts/verify-liquid-glass.mjs`.
- [Testing](references/testing.md), `scripts/test.mjs` (one command: PASS/FAIL/SKIP over net, media, static, kernels, tools, pages; `--full` adds labs, `--live` the live smoke), `scripts/net.mjs` (polite fetch for every script: one request per host at a time, Retry-After, backoff with jitter, cooldown, 24h cache, record/replay with `IWM_NET`), `tests/` (recorded API answers, known-good and known-bad pages, `expect.json`) and `evals/evals.json` (behaviour evals in the skill-creator format).
- `scripts/verify-labs.mjs`: runs Check all in the Render, Form and Motion labs headlessly. `scripts/browser-runtime.mjs`: shared Playwright and Chrome lookup and a loopback file server for every browser script (paths with spaces work on Windows).
- `scripts/match.mjs` and `scripts/replay.mjs`: fidelity against a reference (structure, palette, detail, side-by-side sheet) and scripted real-input interaction tests.
- `assets/creative-core/` and `assets/motion-core/`: tested modules and their labs.
- `NOTICE.md`: credits for adapted principles.

## Maintain the knowledge base

When the user adds a reference site, library, interaction or research finding, update the relevant reference as part of the work. Deduplicate by canonical URL; record the date, what was observed, sources and the transferable technique. Keep live tests, published implementation details and candidate approaches distinct. Amend stale records rather than keeping them. When the user asks, capture validated findings from projects back into the references.
