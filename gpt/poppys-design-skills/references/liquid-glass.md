# Liquid Glass UI · exact upstream React integration

When the user asks for Liquid Glass UI, Apple-style refracting glass controls, glass buttons/cards/tabs/sliders/menus or real glassmorphism UI, use **Bilal Abdullah Gürşen's Liquid Glass UI** as the preferred implementation. The official kit is MIT-licensed and includes real WebGL2 lens rendering, spring-driven interaction and accessible React controls backed by UI SDK. [Repository](https://github.com/bilalgursen/liquid-glass) · [Official documentation](https://liquidglass.onemorethink.dev).

The GPT skill includes an independent, complete snapshot of the **released** source at commit `eb79ea775ff7f099145a2731c4468dc756337fbf` (checked 2026-12-20), so the workflow works even when the separately installed Liquid Glass skill is absent. The live all-items registry contained 38 files, and every file matched the Git object bytes; 21 individual install items plus the all-items registry were checked against that snapshot. Held carousel and an unused refraction map are outside the released kit. Use published components.

## Before implementing

1. Inspect the project. The official kit expects React 19 and Tailwind CSS v4. The `@/` alias in examples should point at the application's source. Keep the existing bundler/framework; these files are client components.
2. If the separately installed `liquid-glass` skill is available, consult its guidance and use the component contracts in the official docs. This edition also ships [upstream instructions](liquid-glass-upstream/upstream-instructions.md), [component props and examples](liquid-glass-upstream/components.md), and [layout recipes](liquid-glass-upstream/layout.md) verbatim under MIT. Those copies track the bundled source revision. Their example strings, links and demo data should be replaced with the actual application's content.
3. For the requested glass UI, install the exact appropriate components. Preserve the vendored source, renderer constants, physics and dependencies. Customize component props, className, official tint/optics/tempo options and surrounding design. Place original art, theming, GSAP and scroll behavior around the components and integrate their real callbacks. For an existing non-React app, discuss or use an appropriate React island only when the stack and scope allow it. If the project must stay on another framework or plain HTML, explain the real kit's dependency and offer the applicable original material system; never claim a substitute is the upstream kit.
4. Where a request concerns a refractive **3D object**, custom GLSL shader or WebGL material rather than a UI control, use [shader engineering](shader-rendering.md) and [Render Lab](render-engine.md) as appropriate. Generic frosted blur may be sufficient when explicitly requested. For actual Liquid Glass UI use this kit.

## Install the exact components

Official per-item installation:

```sh
npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/button.json
```

Replace `button` with the item for the need; `liquid-glass` installs everything. The upstream registry can change; when current releases are required, verify the live registry and docs. Prefer pinned versions from its dependency list.

Offline or reproducible option in this skill:

```sh
node "/actual/skill/path/scripts/copy-liquid-glass.mjs" --list
node "/actual/skill/path/scripts/copy-liquid-glass.mjs" --out src/components/liquid-glass --items button,tabs,slider --print
node "/actual/skill/path/scripts/copy-liquid-glass.mjs" --out src/components/liquid-glass --items button,tabs,slider
```

Omit `--items` for the full kit. The helper verifies SHA-256, copies only the complete registry dependency closure, and includes MIT LICENSE. It refuses conflicting files so existing edits and installations are preserved. It prints the exact required npm dependencies without running the package manager. For the full kit the live registry requires `@ui-sdk/core@0.1.0-beta.13` and `@ui-sdk/react@0.1.0-beta.13`, alongside the host's React 19, React DOM and Tailwind v4. Install declared versions using the project package manager and preserve its lockfile. An icon package is optional; native inline SVG or existing icons can be passed as documented. Use the application entry point and Tailwind setup. In a Vite-based project, configure the Tailwind v4 plugin and source alias if needed. The actual TS/TSX files live under [vendor/liquid-glass/components](../assets/vendor/liquid-glass/components/), with [registry manifest](../assets/vendor/liquid-glass/registry-manifest.json) and [license](../assets/vendor/liquid-glass/LICENSE).

## Choose by behavior

| Need | Official component | Registry item |
|---|---|---|
| Button/link | GlassButton | button |
| Async action with droplet merge, pending and success | GlassActionButton | action-button |
| Sliding segmented selection | GlassTabs, GlassLens | tabs |
| Short animated badge | GlassBadge | badge |
| Deliberate slide activation | GlassSlideToConfirm | slide-to-confirm |
| Frosted small content card | GlassCard | card |
| Shared glass toolbar | GlassButtonGroup and items | button-group |
| Continuous numeric value | RangeSlider | slider |
| On/off | Switch | switch |
| Multi-select item | Checkbox | checkbox |
| Choose a value | GlassSelect | select |
| Short action menu | GlassDropdownMenu | dropdown-menu |
| Local contextual pane | GlassPopover | popover |
| Structured menu with submenus, checks/radios | GlassMenu | menu |
| Async/local multi-layer search | GlassSearch | search |
| Form text and validation | GlassInput, GlassInputError | input |
| Modal or alert | GlassDialog | dialog |
| Expanding list or FAQ | GlassAccordion | accordion |
| Notifications and actions | GlassToaster, toast | toast |
| Date/time reels | GlassDateReel | date-reel |
| Page transition driven by a real state change | sweepPage, sweepFrom | sweep |

Use the per-file exports in official docs. A selective registry install may omit `index.ts`; use direct file imports such as `@/components/liquid-glass/glass-button` in that case. The full-kit install includes the index and supports the index-based examples below. Controls come from `controls/RangeSlider`, `controls/Switch`, `controls/Checkbox`, and other popup/forms come from their own files. The upstream badge, counter, lens, popup and GlassLayer are composing building blocks.

## How this glass works

- **Shared GPU contexts.** `engine.ts` maintains one shared WebGL2 context for the main surfaces and a render target for each draw. Each finished surface is transferred to its own 2D canvas. The slider/switch/checkbox family uses a second shared control renderer in `controls/glass/runtime.ts`, with Canvas2D background and foreground layers and a GLSL lens. Contexts are shared across controls to avoid exhausting the browser's context limit.
- **Backdrop reconstruction.** `dom-snapshot.ts` reconstructs supported visible DOM in a Canvas2D texture and draws the surrounding regions that feed rim reflections. It paints colors, gradients, images, rounded borders, text, SVG/canvas and video where supported. It does not capture arbitrary pixels from the compositor. Shadows, pseudo-elements, conic gradients, rotations, most masks and filters may not appear. Cross-origin images need valid CORS to be sampled. Use actual image/DOM backgrounds, with origin-clean textures, and test the final page. Mark moving backdrops with `live` where documented.
- **Surface optics.** The main GLSL defines rounded distance contours, combines nearby lobes, estimates normals from the field gradient, and samples the backdrop along a displacement vector. Color-channel offsets create dispersion; edge weighting, rim and Fresnel-style highlights, reflections of neighbors, varying blur and frost contribute to the material. Canvas foreground/text can remain crisp. This is an authored screen-space approximation with explicit material settings.
- **Motion and topology.** The engine has closed-form damped spring updates (critical and underdamped branches) with angular frequency, damping ratio, position and velocity. Surfaces stretch under press and pointer motion; separate droplet/lens fields combine and separate through smooth geometry; UI state commits from real events and promised work. The slider, switch and checkbox draw UI SDK state into their control canvases. Menus, input, search, accordion and toast use their own state and glass layer; popups can morph into/from the trigger.
- **Lifecycle.** `GlassLayer` observes resize and intersection, maps screen positions into sampled texture coordinates, and exposes the host's ready state through `data-glass-ready`. The renderer tracks dirty views and active springs, avoids drawing offscreen or identical frames and idles when settled. Reduced motion uses the library's behavior; absent or lost WebGL2 uses plain CSS where the component implements fallback. Test fallback in the actual target rather than adding a competing fallback around every glass element.
- **Page sweep.** `glass-sweep.ts`, `glass-wave-model.ts`, `glass-wave-renderer.ts` and `glass-gather.ts` implement a full-screen state transition with gathered content, a colored wave, bend/blur and a committed callback. Use it for meaningful navigation or application state; if `sweepPage` returns false, call the change callback directly.

## Integration patterns

```tsx
import { GlassButton, GlassActionButton, GlassTabs } from "@/components/liquid-glass";

<GlassButton material="clear" onClick={openDetails}>Details</GlassButton>
<GlassActionButton material="tinted" className="bg-sky-700 text-white"
  onAction={saveChanges} pendingLabel="Saving" successLabel="Saved" resetAfter={1800}>
  Save changes
</GlassActionButton>
<GlassTabs aria-label="View" value={view} onValueChange={setView}
  options={[{value:"week",label:"Week"},{value:"month",label:"Month"}]}/>
```

The callbacks above are actual application callbacks. Return real promises for ActionButton and SlideToConfirm, including failure states; avoid fake delays outside a clearly labeled demo. GlassButtonGroup wraps ordinary GlassButtonGroupItem, not a second glass button inside each item. Give toolbars and fields names, and icon-only controls accessible labels. Use compatible row sizes and leave enough separation for distinct lens fields. Put clear glass over textured content and use tinted glass where needed for legibility. Use an explicit close route for a popover/dialog; give a dialog its title and keep long scrolling content in an inner child. Search's layers provide items/search functions and own its list. Preserve user data and accessibility states.

Use this as a selective component system. Design the surrounding application for the actual niche; the reusable kit should serve content and actions.

## Testing and maintenance

Check dependencies and the production build, then verify the actual component in the browser. Look for real canvas output and host readiness, change the backdrop, click/drag/release, test keyboard and relevant touch states, interruption, focus on close, async error/success, text contrast, responsive width, reduced motion and WebGL2 fallback. Verify live backdrop and CORS behavior if used. Record the upstream revision and any test limitations. Keep `assets/vendor/liquid-glass/components` byte-identical to the pinned release unless intentionally refreshing the entire registry, manifest and docs. See the official MIT license and our [NOTICE](../NOTICE.md).


## Runnable original starter

The [starter](../assets/liquid-glass-starter/) is an original Vite/React 19/Tailwind 4 composition covering the 21 public install items; it uses the pinned component files through their normal imports. To run it, copy the starter folder into a working project directory, copy the full official source into that directory, then install and build. Use its package lock for the demonstrated dependency versions.

```sh
# From the copied starter project directory
node "/actual/skill/path/scripts/copy-liquid-glass.mjs" --out src/components/liquid-glass
npm ci
npm run typecheck
npm run build
npm run dev
```

To replay the automated checks in an environment with Playwright and Chrome installed:

```sh
node "/actual/skill/path/scripts/verify-liquid-glass.mjs" dist/index.html --out .iwm/liquid-glass-checks --software-gpu
```

Use [GPT runtime](gpt-runtime.md#optional-browser-cli-dependencies) for browser installation and explicit Chrome paths. The starter includes all 21 controls to expose their behavior. For production, select or lazy-load the relevant components so only necessary code reaches the page. The full starter bundle generated a chunk-size warning in Vite because it intentionally includes all components.

## Verification checkpoint · 2026-12-20

- The 22 live registry entries and 38 released component source files match the pinned Git commit byte-for-byte. The copy helper also generated the complete partial slider dependency closure and MIT license through `refs.mjs ui get liquid-glass/slider`, and the original documents were copied from that commit.
- In an isolated React 19.2.8, Tailwind 4.3.3 and UI SDK 0.1.0-beta.13 project, TypeScript 7.0.2 and Vite 8.2.1 production build passed. Repeated a fresh locked npm ci, typecheck and build from an independent directory containing spaces; all passed.
- Actual Chromium browser checks at 1280 × 880 with WebGL2 software rendering passed for the button (nontransparent canvas pixel readback), async action (local persistence), tabs, badge (canvas pixels), slide (early release and full drag), card (changed live texture pixels), toolbar, range slider (keyboard), switch, checkbox, select, dropdown, popover, menu, search, input, dialog, accordion, toast, date reel (keyboard) and page sweep (committed change). Captured and visually inspected representative rendered frames including Press, Card and Slide to Confirm.
- Two further checks passed at 390px with emulated touch/reduced motion and with WebGL context creation disabled before initialization. The latter confirmed usable CSS button and switch behavior. Final report: **23/23 passed, zero captured browser errors**.
- No real physical mobile, Safari/Firefox, or hardware performance qualification in this pass. The page sweep test verifies the committed state, and does not establish native snapshot transition pixel fidelity with every browser/GPU. The fallback test simulates missing WebGL2 at initialization; context-loss recovery during use requires a separate target-specific test.
