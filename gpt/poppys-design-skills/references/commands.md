# Commands

Short verbs the user can say ("brief this", "audit the pricing page", "polish it", "make it bolder"). Each one provides a focused procedure for its intended scope. If the user's words match a command, run it; if they match none, use the full build flow in SKILL.md.

For changes, run relevant project and browser checks where available, address applicable failures and use the review rubric at a suitable depth. See [GPT runtime](gpt-runtime.md) for tool availability and fallbacks.

| Command | Changes code? | What it does |
|---|---|---|
| `brief` | No (writes DESIGN-BRIEF.md) | Design brief only, no build |
| `build` | Yes | The full flow in SKILL.md, brief through review |
| `review` | No | Fresh-eyes scores and a fix list |
| `audit` | No | Mechanical and accessibility report |
| `polish` | Yes, small | Fixes the review and audit findings without changing the direction |
| `animate` | Yes | One motion pass |
| `demo` | Yes | A product motion graphic |
| `images` | Yes, assets | Fills picture slots with real images |
| `bolder` / `quieter` | Yes | Turns the design's intensity up or down |
| `harden` | Yes | Edge cases, states, mobile, performance |
| `init` | No (writes PRODUCT.md) | Product truth (users, top tasks, positioning, constraints, evidence), before any design |
| `surface` | No (writes `.iwm/surfaces/<page>.md`) | One page's mode brief: mode, job, mode questions, keep and refuse, first viewport |
| `flow` | No (writes flows) | Information architecture and task flows, with wireframes |
| `onboard` | Yes | First-run flow, empty states, activation |
| `distill` | Yes | Remove steps, options and elements that don't serve a task |
| `clarify` | Yes, copy | Labels, buttons, errors, empty states, confirmations |
| `variants` | Yes, drafts | 2 or 3 directions side by side to choose from |
| `redesign` | Yes | An existing site or app, keeping content, wiring and brand |
| `dark` | Yes | Add or fix a dark (or light) mode |
| `learn` | No (writes DESIGN.md) | Turn the user's corrections into lasting rules |
| `tokens` | Yes, assets | Scaffold tokens from a theme, or export to Tailwind, shadcn or Figma |
| `hook` | Yes, config | Add optional advisory Codex apply_patch checks (only when asked) |

## brief

1. Load the context (`context.mjs --target <page>`, `project-context.md` § 2): `PRODUCT.md`, `DESIGN.md`, the page's surface brief, existing pages, brand assets. If a DESIGN.md exists, it is the visual brief: summarise it, write or update the page's surface brief, and stop.
2. Follow `design-brief.md` §1–5: identify predictable category treatments, explore suitable worlds, optionally use `deal.mjs`, check visual fit and quality, look up real patterns with `refs.mjs` (`pattern-library.md`), write `DESIGN-BRIEF.md`.
3. Show the user the THESIS, WORLD and FIRST VIEWPORT blocks and say what you'd build first. Don't build.

## build

Use the scope-based workflow in SKILL.md. Brief, build, check, review.

## review

`review.md` §1–4 on the given URL or file. Report the verdict, the 0s and 1s with evidence, and the fix list. Change nothing.

## audit

Report only. Run:

```bash
node <skill-dir>/scripts/check-page.mjs <url> --out .iwm/audit
```

Then go through what the script can't see:
- **Keyboard:** tab through the page; every control reachable, focus visible, no trap, the signature interaction has a keyboard path.
- **States:** hover, active, disabled, loading, empty, error for each control and data view.
- **Text over images:** each `text-over-image` WARN needs a scrim or solid ground; check by eye.
- **Motion:** reduced-motion screenshot shows a complete page, nothing stuck at opacity 0.
- **Performance:** hero image under ~300 KB, fonts preloaded and subset, no layout shift as fonts or images load, no animation on layout properties.
- **Head:** title, description, og image (1200×630), favicon set, theme-color.

Group findings as Blocking (FAIL, broken flows, inaccessible), Should fix (WARN, weak states) and Nice to have. Give file and line or selector for each.

## polish

Fix without restyling. The world, palette, type and layout stay; only the execution improves.

1. Run `audit` and `review` (or reuse ones from this session if nothing changed since).
2. Fix in this order: FAILs → rubric 0s → WARNs → rubric 1s on rows 4, 7, 8, 11, 13 (hierarchy, type, colour, mobile, finish).
3. Walk the detail pass in `ui-detail-craft.md` § 6 (insets, title stacks, button gaps, nested radii, label and currency centring, near-tangents, one icon set, one shadow language) and any feature grid against `bento-grids.md` § 6.
4. Typical moves: snap spacing to the 4px scale, one column gap, `text-wrap: balance` on headings, tabular numbers, tighten display tracking, tint greys from the surface hue, raise contrast, 44px tap targets, focus rings in the accent, real hover and pressed states, easing tokens from `motion-craft.md`, fix widows and orphans in display copy.
5. If the review said **Rebuild**, polish isn't the right command: say so and offer `brief`.

## animate

One motion pass, following `motion-craft.md`:

1. List every element that moves now and every place motion would explain something (state change, spatial relationship, cause and effect). Use the frequency table: high-frequency actions get little or no motion. For ideas, `node <skill-dir>/scripts/refs.mjs find "<what it must explain>" --kind motion` and the motion sources in `pattern-library.md`.
2. Keep or add: one entrance for the first viewport, feedback on every press, the signature moment. Remove decoration that fires on every scroll.
3. Use the easing and duration tokens; transform and opacity only; interruptible; a reduced-motion path for each.
4. For several elements moving together, follow the choreography rules (order, overlap, what stays still).
5. If scroll drives the page (scrubbed timelines, pinned chapters, WebGL following the scroll), decide on smooth scroll with `smooth-scroll.md` § 1 and wire it with `smoothScroll()`; otherwise leave scroll native.
6. If it's GSAP, check the code against `gsap-engineering.md` (matchMedia reduced-motion branch, triggers only on top-level animations, `ease: "none"` on scrubbed horizontal tracks) and run `lint-static.mjs` on the script.
7. Run `check-page.mjs` and look at the reduced-motion screenshot.

## demo

A product motion graphic: a looping or scroll-scrubbed scene that shows the product doing its one job. Follow `product-motion-graphics.md`: one idea, plan the beats, build in GSAP from `assets/motion-core`, rehearse at 1× and 0.25×, give it a still frame for reduced motion. Use real UI from `images.mjs capture` or built components, never a drawn fake of a product that exists. Plan the five lines (where it sits, focal object, action, payoff, what is left out), pick a framing layout from its table, keep 3 to 7 real strings, and clear the never-intentional faults list before hand-off. This is an add-on: only when the brief or the user asks for a demo.

## images

Fill every picture slot named in the brief's IMAGES block. If the brief has no photo plan yet, write one first ([design floor § 6b](design-floor.md#6b-plan-the-photographs-before-the-code)): one line per section, enough relevant imagery for the content and layout, varied crops and full attribution where needed.

1. **User assets first.** Anything the user supplied or the project already has.
2. **The product itself:** `node <skill-dir>/scripts/images.mjs capture <url> --widths 1440,390 --name product` for real screenshots.
3. **Photography, offline first:** `node <skill-dir>/scripts/images.mjs pick "<subject>" [--cat food --tone dark --temp warm --people none]` searches the bundled catalogue of 755 free-licence Commons photographs (works with no network or keys; hotlink the printed URL in drafts, add `--download` for production). Then `images.mjs search "<concrete subject>"` for live libraries (Pexels or Unsplash with a key, else Openverse and Commons). Search for the physical thing ("leather football on wet grass at dusk"), not the category ("sports"). On a place or product page, prefer the live search over the catalogue: the catalogue is generic.
   - **When the search is refused** (429 or 403 on a shared cloud machine): `images.mjs search "<subject>" --urls` prints the Openverse and Commons search URLs. Open one with a browser tool (the browser integration available in this ChatGPT or Codex session), save the page text (the JSON) to `_search/<slug>.json`, then `images.mjs search "<subject>" --from _search/<slug>.json`. Downloads that are throttled too are recorded in `credits.json` as hotlinks: use the printed URL in the draft, look at it in the browser tool, and re-run the same command on the user's machine (or with a free `PEXELS_API_KEY`) to download for production. Keep `_search/` out of the shipped page.
4. **Generated visuals.** Use the available ImageGen tool for original illustrative or concept imagery when it fits the brief. The legacy `images.mjs generate` adapter uses configured provider credentials and can incur costs; use it only with appropriate authorization. Clearly distinguish generated assets from actual product or business evidence.
5. Open every downloaded file and keep only ones that show the actual subject at the right crop. Delete the rest and their `credits.json` entries.
6. Convert to AVIF or WebP with a JPEG fallback, give width and height, `loading="lazy"` below the fold, `fetchpriority="high"` on the hero, and real alt text.
7. Put the credit line from `images.mjs credits` in the footer (a long list can go on a separate credits page linked from the footer). Include captions where informational or licensing requirements call for them.
8. **Video (hero loops only):** `images.mjs video "<subject>" [--max-seconds 20]` finds free-licence clips (Pexels with a key, else Commons) and writes `assets/video/`; build it by [video hero](video-hero.md) (poster, two encodes, pause button, still under reduced motion). Same refusal workaround: `--urls`, `--from`, `--hotlink`.
9. If no real image can be found, use a built visual (product UI, data, procedural from `assets/creative-core`) marked with `data-visual`, never a stock-looking placeholder or an empty gradient.

## bolder

Turn intensity up inside the same world: larger display scale (step up two sizes), tighter tracking, a committed colour moving from accent to ground on one section, stronger crops on imagery, fewer and larger elements per section, one section that breaks the grid. Re-run `deal.mjs system` with the current values in history if the user wants a different palette strategy. Don't add new effects to make it bolder.

## quieter

Turn intensity down: fewer colours on screen at once, one display size step down, more space, remove secondary motion, replace decorative elements with content, lower chroma on large surfaces. Keep the signature and the world.

## harden

Make it survive real use:
- Long, short, missing and non-Latin content in every text slot; zero, one and many items in every list. Follow [worst case](worst-case.md): add a `?demo=worst|empty|one|many` fixture, then `check-page.mjs <url> --states` loads each state at the narrowest and widest width and fails on overflow, raw `NaN`/`undefined` and broken images (the `break-ui` skill goes further if available).
- Phone feel by [mobile native](mobile-native.md): `viewport-fit=cover` and no zoom lock, `100svh`/`100dvh` after any `100vh`, inputs at 16px or more, safe-area padding on fixed bars, hover rules inside `@media (hover: hover)`, no grey tap flash. `check-page.mjs` flags each of these at 390.
- Loading, empty, error and offline states for anything that fetches, built by `loading-states.md`: a skeleton in the content's own geometry that waits ~250ms before showing, resolves top to bottom, never runs forever, and an error state with Retry where the failure happened.
- 320px wide, 200% zoom, landscape phone, touch-only, keyboard-only.
- Images: broken URL fallback, slow network, art direction at each breakpoint.
- No console errors, no unhandled promise rejections, forms validate and announce errors.

Run `check-page.mjs` at the end, adding `--widths 1440,1024,768,390,320`.

## init

Follow `project-context.md` § 3 and write `PRODUCT.md` with the template in `ux-foundations.md` § 1 (`node <skill-dir>/scripts/context.mjs init` writes the empty template; it never overwrites). Explore the project first so the user never repeats a known fact. Then ask only the gaps, at most three questions a round and two rounds, highest impact first: the primary user, situation and job; what the product makes possible that a neighbour can't truthfully claim; what future work must preserve. Never ask about colours, fonts, references or style here; record a volunteered brand constraint without expanding it. On a greenfield build with no stack, propose static HTML/CSS once and record the answer under `## Stack`. With nobody to ask, infer, mark every guess `ASSUMED` and say so in your first reply. An existing PRODUCT.md is updated line by line, never overwritten. Every later command reads it.

## surface

Write or update one page's brief in `.iwm/surfaces/` (`project-context.md` § 4): `node <skill-dir>/scripts/context.mjs surface <file | route:/path> --mode persuade|operate|read|experience` scaffolds it. Pick the mode from what the visitor on this page must do, answer the mode's three questions from PRODUCT.md and the project (ask the user only the ones that change the page), then fill keep and refuse and the direction. About 150 words. `build`, `polish`, `bolder`, `quieter`, `redesign` and `review` read it before touching that page.

## flow

`ux-foundations.md` § 2 to 4: content inventory, navigation, task flows with branches, step counts, then greyscale wireframes of the key screens rendered with `check-page.mjs`. Use `refs.mjs find "<task>"` for proven screen patterns. Show the user the flows and the 390/1440 wireframe screenshots before styling.

## onboard

Design the first-run experience: the shortest path to first value, empty states that teach by doing, sample data the user can clear, and a return path for the second session. Patterns: `refs.mjs show onboarding-first-value`, `refs.mjs show empty-state-teaches`. Measure in steps and seconds to first value; cut until both drop.

## distill

For each screen, list every element and ask which top task it serves. Remove what serves none, merge duplicates, move rare options behind disclosure, and reduce each decision point to four options or fewer (`ux-foundations.md` § 5). Report what you removed and why; don't remove content the user wrote without saying so.

## clarify

Rewrite interface copy by `ux-foundations.md` § 7: verb-plus-object buttons, errors that say what happened and how to fix it, empty states with a next action, confirmations that name the object. One term per concept across the product. List every changed string, before and after. Never reword legal, consent or pricing terms.

## variants

Build 2 or 3 genuinely different directions of the same page or screen, not colour swaps: deal different worlds with `deal.mjs world` (or different structures from `visual-library.md` § 2), build each as a short page (first viewport plus one or two sections) in `variants/a`, `variants/b`, `variants/c`, copy `assets/variants.html` next to them, and open it (keys 1 to 3 switch, S shows side by side, M/D switch width). For products, compare wireframes first (structure), then styles. Ask the user to pick, or recommend one with a reason; then build the full page from the winner and delete the losers. When the Awwwards MCP server is connected, or the user wants award-level references, start from an award study: three to five real sites per direction, each with the one mechanism it lends ([Award study](award-study.md)).

## redesign

Follow `redesign.md`: agree the depth (polish, refresh or full), read the existing brand first with `node <skill-dir>/scripts/brand.mjs <url>` and play the read back to the user ([brand capture](brand-capture.md)), capture before screenshots and scores, keep content, wiring and brand, change tokens then components then composition, and prove nothing was lost with before/after screenshots and the content inventory.

## dark

`systems.md` § Dark mode: tokens for both modes (`tokens.mjs scaffold <theme> --dark` as a start), a persisted toggle applied before first paint, a View Transition for the switch, then `check-page.mjs --dark` and the light run, both 0 FAIL.

## learn

When the user corrects a design decision ("too busy", "never use pills", "our buttons are square"), write it as a rule with its reason under `## Taste` in `DESIGN.md`, e.g. "Buttons are square (radius 0): the brand's signage is square-cut." Read that section before every later build; it outranks the deal and the themes. If the `learn-taste` skill is available, it can also turn rules into lint checks.

## tokens

`node <skill-dir>/scripts/tokens.mjs gallery` to look at the 14 starting themes, `tokens.mjs scaffold <theme> [--dark]` to start a `tokens.css`, and `tokens.mjs export tokens.css --to tailwind|json|figma|shadcn` to hand the same tokens to Tailwind v4 (`@theme`), design-token JSON, Figma variables (via a tokens plugin) or shadcn variable names, so components installed from 21st.dev or a shadcn registry wear the theme (`registries.md`). `tokens.css` stays the source of truth.

## match

When the user asks to build something at the level of a named site or to match a reference: follow [render engine § match mode](render-engine.md#match-mode-building-to-a-reference). Capture the reference at fixed positions, build with this project's own subject, name, copy and drawings, then `node <skill-dir>/scripts/match.mjs --ref <url|dir> --build <url> --sizes 1440x900,390x844 --at "top,#a,#b"`. Open `sheet.png`, fix the largest visible gap (material depth, object size, type scale, composition), run again. Report the per-position scores and the sheet. A low palette score is expected when the build keeps its own colours.

When the ask is the motion itself ("make it move like this": a hero entrance, marquee, hover, loader, transition), follow [motion clone](motion-clone.md): measure the reference with `node <skill-dir>/scripts/frames.mjs track <url> --track "<selector>"` (or `frames.mjs video <clip>` for a recording), write the spec, build, then `frames.mjs compare` until every beat is within ±80ms.

## replay

Prove a signature interaction with real input: write `replay.json` with `drag`, `click`, `type`, `key`, `scroll`, `scrollBy`, `wait`, `shot` and an `expect` after each consequence, then `node <skill-dir>/scripts/replay.mjs <url> replay.json --size 1024x768`. It fails on a broken expectation or a page error and reports fps and the governor scale. Keep the file in the project and re-run it after every change to the scene.

## brand

Read a live site or file into tokens before matching or redesigning it: `node <skill-dir>/scripts/brand.mjs <url> [--pages /about,/pricing]` writes `.iwm/brand/` (brand.json, brand.md, tokens.css, hero shots). Play the read back in five lines, let the user correct it, then pin it in `DESIGN.md` ([brand capture](brand-capture.md)).

## sound

An add-on: only when the user asks for UI sound. `assets/motion-core/ui-sound.mjs` with the vendored Bencho synth sounds (`assets/vendor/bencho-sounds`), off by default behind a visible toggle, a few roles only, never on scroll or hover ([UI sound](ui-sound.md)).

## hook

Only when the user asks for automatic checks, `node <skill-dir>/scripts/install-hook.mjs` adds an advisory Codex PostToolUse apply_patch hook to the current project’s `.codex/hooks.json`. Use `--print` to preview the merge and `--remove` to remove this entry. The hook reports relevant static findings without blocking file edits. Normal explicit checks cover other edit tools. See [GPT runtime](gpt-runtime.md#optional-codex-hook). Tell the user when project configuration changes.
