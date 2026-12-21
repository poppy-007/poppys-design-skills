# From niche or idea to an interactive MVP

The first deliverable is a clear product concept and a short, runnable path to value. Translate the idea into a visual interaction language with the [reference atlas](reference-atlas.md) and implement relevant mechanisms with the [interaction recipes](interaction-recipes.md). A user can invoke the skill with one sentence; infer reasonable demo assumptions and make them visible in the resulting work.

## Decide what to build

Capture these details internally before designing:

| Product question | Design/implementation decision |
|---|---|
| Who uses it, and what job are they doing? | Choose the essential information hierarchy and main screen/route. |
| What should they be able to do quickly? | Put one useful primary action in a clear location and implement its success state. |
| Why does the product deserve a distinctive interaction? | Pick a product-native metaphor, physical model, visual comparison, exploratory tool or narrative reveal. |
| Which parts need a real application? | Identify state, data, actions, persistence, routing and integrations. Use local sample data when an external dependency is unavailable and clearly label the simulation. |
| What interaction technology meets that need? | Start with CSS/HTML/SVG/Motion for UI; use Canvas/WebGL/physics only when they serve the concept. A complex hero may use one GPU scene plus traditional content. |
| What happens if rendering fails or the user prefers little motion? | Provide a useful accessible layout, static or simplified visual and the same core actions. |

Choose the output based on intent. If the user requests just ideas, give a small number of meaningful visual/interaction directions with tradeoffs. If they request a design, provide screen hierarchy, user flows and interaction specification. If they request an MVP, implement it in the repo or available app builder, verify it and leave a normal way to run or preview it. Preserve the user's context if existing code already provides a backend, data or design system.

## Design a visual concept from the domain

One coherent concept is usually more memorable than piling together effects. Pick a central visual form that can evolve with the user's actions, content or story. Examples below illustrate how mechanisms combine, rather than prescribing a layout or reproducing a reference's assets.

| Input niche/idea | Original visual direction | Signature interaction | Supporting interaction and MVP |
|---|---|---|---|
| Specialty coffee subscription | Warm espresso, cream, paper and understated editorial typography | Blend two origin flavors using a real-time procedural fluid or two simplified color/material fields; show selected notes with a legible HTML overlay | Select roast, grind and subscription frequency, update pricing, review a local demo order, palette-matched SVG favicon. |
| Personal finance or budgeting app | Clear, calm typography, grid and restrained color with accessible data | Drag a budget category allocation; spring back within allowed limits, and animate resulting chart/state | Keyboard-operable controls, transaction filtering, actual arithmetic, save local settings, progress badge icon only if useful. |
| Architecture practice | Restrained monochrome interface, natural material imagery and generous space | Scroll reveals a building from schematic to dimensional model, or drag an exploded view for technical comparison | Portfolio filtering and project detail, accessible contact form UI, static image fallback. |
| AI developer tool | Precise, readable product interface with one procedural signal visualization | WebGL2 particle field controlled by a parameter or task state, with explicit pause and simplified fallback | Working onboarding or demo task, input validation, mock processing and output, editable settings, an honest task-progress favicon when appropriate. |
| Learning website | Diagram-led, readable content with focused simulations | A spring, raymarcher or gear model whose slider/drag changes physical variables and explains them | Quiz, correct feedback, lessons and progress persistence. Learn from Mechanical Watch and Painting with Math. |
| Music/creative studio | Saturated original palette and graphic forms around an instrument | Keyboard/pointer triggers audio with shape animations; preserve mapped key labels | Mute, reset, select sound preset and display playable instructions. |
| Biotech/health education | Trustworthy clarity, organic accent and accessible explanatory copy | Particle or cellular field gently responds to the pointer, controls change an illustrative model | Article/learning journey, search or calculator where relevant; identify illustrative simulation clearly. |
| Cosmetics or material configurator | Art-directed materials, original packaging and strong product photography | Drag to orbit an original product, change colors/finishes, update the brand palette and icon | Select variation, compare products, quantity and demo cart, URL/save preset. |
| Creative portfolio | A unique visual world that expresses the artist's own work and voice | A persistent interactive object or SVG navigation shape becomes a different material or pose as chapters change | Work links, details and contact navigation, reduced-motion and direct navigation options. |

For a tiny brief, implement the smallest coherent version of the core interaction and product flow. Avoid filler headings, decorative numbering, repeated explanation and competing primary actions. Use typography with purposeful size hierarchy, whitespace and alignment; use visual assets that serve the niche. A decorative effect should never hide the main action or make text hard to read.

## Specify a signature interaction

For each substantial interactive element write a short specification (or internal development checklist) covering these fields:

- **Purpose:** Why the user wants to interact, and how it helps explain or accomplish their goal.
- **Visual object:** Mesh, shader, SVG path, DOM component, or Canvas layer; what it looks like in rest and active state.
- **Input:** Pointer, drag, scroll, keyboard, toggle, slider, audio or product state. Explain any unusual gesture in the UI.
- **State:** Rest/hover/active/release/success or domain states such as selected material, attached/detached, growth and reset. If animation can be interrupted, specify what happens on interruption.
- **Motion:** Physics constants or chosen easing, timeline boundaries, transition duration, state progress and where to update.
- **Rendering:** Geometry or shader math, data source, canvas/DOM composition, interaction hit-testing and rendering lifecycle.
- **Fallback:** Touch and keyboard equivalent, reduced-motion view, unavailable GPU, offscreen pause.
- **Test:** Observable before→after result and how it should recover when repeated or canceled.

Example for a coffee configurator: dragging on a color/blend control changes a normalized ratio in `[0,1]`. Persist selected ratio separately from animated visual ratio, feed it to two color fields and a displayed flavor-note breakdown, spring visual state toward the committed ratio, update an SVG favicon on selection commit, and replace the field with a still gradient if GPU support is unavailable. Verify the control works with touch, keyboard and pointer, the order summary updates and repeated dragging doesn't accumulate unused objects.

## Site structure and application architecture

Use a meaningful home/landing structure when applicable: recognizable navigation, a clear product proposition, one signature interactive visual, a concise demonstration of the value, information relevant to the decision and a functional CTA. When the product calls for an application, prioritize the task flow in the UI with appropriate navigation and state. Distinct branded pages have their own visual rhythm; do not force a fixed landing-page template into every app.

Recommended separation in a project when useful:

```text
src/
  app/ or pages/      routing and user-facing flows
  components/         semantic controls, navigation, reusable UI
  features/           domain state and functional actions
  visual/             shaders, renderer, physics, scene controllers
  styles/             theme tokens, typography, responsive layout
  assets/             original images, permitted models and sound
```

Keep a small MVP simple. Avoid creating these directories when a few cohesive modules suffice. A fresh standalone frontend may use Vite + React/TypeScript with native CSS, GSAP if choreography needs it, Three.js or raw WebGL2 only if necessary. With Next.js/Nuxt/Astro, ensure GPU code runs client-side, avoid accessing `window` while server rendering, and dispose it when a route exits. Use a server/backend only when a feature requires it and the user has authorized it. A demo may use local state plus localStorage where reasonable; never present a mock checkout or request as a real transaction.

Theme and rendering should share design token state. Create a palette map keyed by stable semantic values. Theme selection updates CSS custom properties, shader uniforms, SVG variables, accessible text contrast, and optional favicon from the same source. Use animation for personal, sensory and spatial aspects of the brand while supporting clear status states.

For scroll storytelling, establish a stable page height and understandable section order. Build layout before expensive visual polish, synchronize native scroll and section state, then add transitions, and test reverse scroll. For an immersive one-canvas design, keep an accessible HTML layer and model the visible scene from route/section states. For a product configurator, prefer deterministic parameter changes, presets, reset, save/share if useful and a structured model for price/spec changes. For a physically playful interaction, process actual pointer capture, local coordinates, keyboard alternatives, release and cancellation, cap entity counts and manage animation interruption.

## Project-aware build workflow

Use this whenever there is an existing project, and as the default order for a fresh MVP. Adapted from the 21st UI Build workflow and rewritten for this skill; see `NOTICE.md`.

1. **Read the design context first.** `node <skill-dir>/scripts/context.mjs --target <screen>` ([project context](project-context.md)) reports `DESIGN.md`, `PRODUCT.md`, the screen's surface brief and mode, `.21st/design.json`, applicable `AGENTS.md` and project guidance; then read the tokens actually in use (`:root`, Tailwind config, theme files, font links) and `package.json`. Explicit project facts beat generic taste. If none exist on a fresh project, decide them using the [design floor](design-floor.md) and write `DESIGN.md` after the first screen ships.
2. **Inspect the target.** Open the route or screen being changed and its closest components. Note density, radii, icon set, type scale and layout rhythm. Preserve them unless the user asked for a redesign.
3. **Reuse before you write.** Existing project primitives first. Then established libraries the project already uses (shadcn/ui, Radix, Base UI, Headless UI, React Aria). When the 21st MCP tools or CLI are available, search the 21st registry for the specific need (`search`, then `get_component`) before hand-writing a common component. Install or copy only when it removes duplication or clearly improves quality, and restyle it into the project's tokens. Never create a parallel look-alike of a component the project already has.
4. **Author what's unique.** The signature interaction, visual system and domain logic are written for this product using this skill's references and modules. That is where the effort goes.
5. **Implement in the real stack.** React components in a React app, Svelte in Svelte. Do not paste a standalone HTML sketch into a framework project.
6. **Cover the states.** Every screen in the core flow has loading, empty, error and success states with real copy; every control has hover, focus-visible, active and disabled; forms validate on the field that caused the error and clear when fixed; destructive actions confirm or offer undo.
7. **Check it.** Run the project's own lint, type check and tests, then `node <skill-dir>/scripts/check-page.mjs <url-or-file>` against the running page. Fix applicable failures and test the changes. Record tool limitations and justified exceptions; report any remaining real issue.
8. **Record decisions.** When the user picks a new direction, write it to `DESIGN.md` (and `.21st/design.json` `decisions` if that file exists) so the next session keeps it.

### AI products

For a chat, assistant or agent product, start from **Agent Elements** (21st.dev, MIT, https://github.com/21st-dev/agent-elements): 25 React 19 + Tailwind v4 parts for the AI SDK, indexed as `agent-elements/*` (`refs.mjs ui find "tool call" --lib agent-elements`). Fetch one with `node <skill-dir>/scripts/refs.mjs ui get agent-elements/<name> --project .`; it follows the registry dependencies and prints the npm packages.

- The thread is the product: message list, input bar with send and stop, streaming text that does not jump, tool calls shown as collapsible steps (bash, search, edit, plan) with their status, and an error row with Retry where the failure happened.
- Wire them to real state (`useChat` or the project's own stream). A canned conversation is labelled as a demo in the UI.
- Keep their structure and behaviour; restyle into the project's tokens. They are base UI, not an add-on: the signature interaction is still authored for the product.
- Check it like any screen: long messages, code blocks, empty thread, many tool calls (`?demo=worst|empty|many`, [worst case](worst-case.md)).

### MVP scope rules

- One core journey, finished end to end, beats five half-screens. Name it in one sentence before building ("pick sounds, hear the mix, save it").
- Real arithmetic, real validation, real persistence (localStorage, IndexedDB or the user's backend). Label simulations plainly in the UI. Never present a mock checkout or request as real.
- Seed realistic sample data with plausible values and units, never "Lorem" or "Item 1".
- First run matters: the empty state teaches the one action and offers sample data.

## Definition of done

- The actual project builds and starts through its supported entry point, with functional links, controls and the main feature working on real or clearly identified sample data.
- `scripts/check-page.mjs` reports no FAIL at 1440, 1024, 768 and 390, and the [design floor](design-floor.md) refuse-list has been walked for every section, not only the hero.
- The [review](review.md) verdict is Ship, or Fix with the remaining items listed for the user.
- Visual identity is coherent across header, hero, content, app state, mobile view and optional theme-aware icon. Typography and content are clear, sufficient and specific to the user’s idea.
- At least the principal interaction is real, stateful and responsive, rather than a pre-rendered animation posing as an interaction. It has a meaningful input, visible response, usable affordance, repeat or reset behavior, and interruption handling when relevant.
- Verified the relevant interaction with a real browser (click, drag, keyboard, range inputs, scroll), and observed before/after state. Test the initial viewport, primary interaction, key responsiveness, reduced-motion/renderer fallback, and core product-flow success. Resolve recoverable console/build errors and report unverified cases accurately.
- Use readable code and real data models, avoid unused helpers and gratuitous dependencies. Dispose animation and rendering resources. Keep existing app behavior working. Respect user-provided content and assets; cite any source used and note what was adapted.
- Final delivery points to the runnable code/preview or design artifact and explains the essential techniques in user language, along with any mock/incomplete integrations.

## Example starts

- `$poppys-design-skills Create an original immersive website for a specialty coffee brand with a working blend configurator.`
- `$poppys-design-skills Turn my idea for a personal knowledge dashboard into a functional, beautiful MVP. Use calm motion and an interactive connection graph.`
- `$poppys-design-skills Design a modern architecture portfolio where scrolling reveals how each project is built, with an original interaction vocabulary.`
- `$poppys-design-skills Build a real-time canvas playground that lets people shape and recolor a procedural object, with accessible controls and a favicon that reflects the chosen color.`

These prompts are starting points. Follow the user-provided domain, assets, requirements and chosen technology. Select reference mechanics and a visual concept appropriate to the brief.
