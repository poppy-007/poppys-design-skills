# GSAP engineering: correct API use

The rules that keep GSAP code correct: loading, the tween traps, responsive and reduced-motion setup, ScrollTrigger, SplitText and the plugins, and framework cleanup. Adapted from GreenSock's official agent skills (github.com/greensock/gsap-skills, MIT), checked against GSAP 3.15.1 on 2026-12-20; their broken horizontal-scroll example is corrected here. What to animate and how it should feel lives in [motion craft](motion-craft.md); choreography and scenes in [motion and interaction engineering](motion-interaction.md); Lenis sync in [smooth scroll](smooth-scroll.md). `lint-static.mjs` and `check-page.mjs` enforce the rules marked **(checked)**.

## Loading

Every plugin is free, commercial use included (SplitText, MorphSVG, DrawSVG, ScrollSmoother, Inertia and the rest). Everything comes from the public `gsap` package. Never write an `.npmrc` with a GreenSock token, point at `npm.greensock.com`, install `gsap-trial`, or tell anyone to join Club GSAP: that advice is outdated **(checked)**.

- **Plain HTML (this skill's static builds).** Copy the minified UMD files you need from `node_modules/gsap/dist/` (or download `https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/<Name>.min.js`) into the page's `vendor/` folder and load them in order, core first:
  ```html
  <script src="vendor/gsap.min.js" defer></script>
  <script src="vendor/ScrollTrigger.min.js" defer></script>
  <script src="vendor/SplitText.min.js" defer></script>
  <script src="app.js" defer></script>
  ```
  Script-tag plugins self-register when `window.gsap` exists, but still call `gsap.registerPlugin(ScrollTrigger, SplitText)` once at the top of `app.js`: it documents what the page uses and is required with modules and bundlers.
- **ES modules without a bundler:** use the import map in [Motion Lab](motion-lab.md).
- **npm:** `npm i gsap` (+ `@gsap/react` for React). Import from `gsap/ScrollTrigger`, `gsap/SplitText`, `gsap/MorphSVGPlugin`, and so on. Register each plugin once at app level, never inside a component that re-renders.
- A plugin used without registration logs `Invalid property … Missing plugin? gsap.registerPlugin()` and silently does nothing **(checked)**.

## Tween traps

- **Stacked `from()`.** `from()` and `fromTo()` render their start state immediately (`immediateRender: true`). When two of them animate the same property of the same element, the second one's start state overwrites the first before it plays and the first looks dead. Set `immediateRender: false` on the later ones.
- **`from()` ends at the current state.** If CSS already hides the element (`opacity: 0`), `gsap.from({opacity: 0})` animates 0 to 0. Use `fromTo()` or remove the CSS hide.
- **Fades:** use `autoAlpha` instead of `opacity` when something fades out. At 0 it also sets `visibility: hidden`, so invisible elements stop taking clicks and focus.
- **`clearProps`** removes inline styles at the end so a class can take over. Clearing any transform part (`x`, `scale`) clears the whole transform.
- **`overwrite: "auto"`** on tweens that can restart over each other (hover in/out written as two tweens) kills only the overlapping properties. `quickTo` is still better for anything that retargets every frame.
- **Transforms:** use the aliases `x`, `y`, `xPercent`, `yPercent`, `scale`, `rotation`, `rotationX/Y`, `skewX/Y`, never a raw `transform` string. Animating `top`, `left`, `width` or margins for movement is layout work every frame **(checked)**.
- **`x` vs `xPercent`:** `x` is pixels, `xPercent` is a percentage of the element's own width. Feeding a pixel expression (`innerWidth`, `offsetWidth`, `scrollWidth`) to `xPercent` moves it by the wrong amount **(checked)**.
- **SVG:** `svgOrigin: "250 100"` rotates several shapes around one point in the SVG's own coordinates; never set both `svgOrigin` and `transformOrigin`.
- **Rotation direction:** `rotation: "-170_short"` takes the shortest way round; `_cw` and `_ccw` force a direction.
- **Function values** (`x: (i, el) => …`) run once per target on first render. With ScrollTrigger they are re-read only if the trigger has `invalidateOnRefresh: true` **(checked)**.
- Relative values: `"+=20"`, `"-=30"`, `"*=2"`, `"/=2"`. CSS variables animate too: `"--hue": 180`.
- Sequence with a timeline and the position parameter (`"<"`, `">"`, `"<0.2"`, `"label+=0.3"`), not chained `delay`s. Timeline `defaults` carry the shared ease and duration.

## Responsive and reduced motion: `gsap.matchMedia()`

One `matchMedia` holds every breakpoint and the reduced-motion branch. When a query stops matching, every tween, ScrollTrigger and SplitText made inside it reverts by itself.

```js
const mm = gsap.matchMedia();
mm.add({
  desktop: "(min-width: 800px)",
  phone: "(max-width: 799px)",
  reduce: "(prefers-reduced-motion: reduce)",
}, (ctx) => {
  const { desktop, reduce } = ctx.conditions;
  if (reduce) { gsap.set(".reveal", { autoAlpha: 1 }); return; } // final state, no motion
  gsap.from(".reveal", { autoAlpha: 0, y: desktop ? 40 : 16, stagger: 0.06,
    scrollTrigger: { trigger: ".reveal", start: "top 85%" } });
});
// later (route change, unmount): mm.revert();
```

- The reduced branch shows the final state. A CSS `@media (prefers-reduced-motion)` block doesn't stop GSAP; the check runs the page with reduced motion and warns when GSAP is still animating **(checked)**.
- Don't nest `gsap.context()` inside `matchMedia`; it is already a context. After an in-page motion toggle, call `gsap.matchMediaRefresh()`.
- The third argument scopes selectors: `mm.add(query, fn, rootEl)`.

## ScrollTrigger

- **Only on top-level animations.** Put `scrollTrigger` on the timeline (`gsap.timeline({ scrollTrigger: {…} })`) or a standalone `gsap.to`, never on a tween inside a timeline **(checked)**.
- **`scrub` or `toggleActions`, not both.** `scrub` wins and the toggle actions are ignored **(checked)**. `scrub: true` is locked to the scrollbar; a number (`scrub: 0.6`) is seconds of catch-up.
- **Page order.** Triggers refresh in creation order, and a pin's spacer moves every trigger below it, so a pin refreshed after the triggers under it leaves them in the wrong place. Create triggers top to bottom. When they are made out of order (async content, components mounting in any order), call `ScrollTrigger.sort()` once after creating them: it orders them by page position. `refreshPriority` forces an exception, and a higher number refreshes earlier (the GSAP source sorts by `priority * -1e6`; the official skill has this backwards) **(checked)**.
- **Refresh.** Resize refreshes automatically (debounced). After anything else changes layout (fonts, images without dimensions, loaded data, an accordion), call `ScrollTrigger.refresh()` once, debounced **(checked: stale starts)**. Give images `width`/`height` so they don't move triggers.
- **Pinning.** Pin a wrapper and animate its children, never the pinned element itself. Leave `pinSpacing` on unless something else reserves the space.
- **`markers: true`** is for development only; it ships visible markers **(checked)**.
- **Start/end:** `"top 80%"` means trigger top meets 80% down the viewport. Relative ends: `"+=1200"`, `"+=100%"`. `clamp(top bottom)` keeps a trigger near the page top from starting already part-way.
- **Many reveals:** `ScrollTrigger.batch(".card", { onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, stagger: 0.08, overwrite: true }), start: "top 88%" })` makes one trigger per card and animates whatever entered together as one staggered group. Batched callbacks receive `(elements, triggers)`. Don't pass `trigger`, `scrub`, `snap` or `toggleActions` to `batch`.
- **Standalone trigger:** `ScrollTrigger.create({ trigger, start, end, onUpdate: (s) => setProgress(s.progress) })` feeds a canvas or shader without a tween.
- **Third-party scrollers:** Lenis is wired through [smooth scroll](smooth-scroll.md). Anything else uses `ScrollTrigger.scrollerProxy()` plus a call to `ScrollTrigger.update` on every scroll.
- **Cleanup:** `ctx.revert()` / `mm.revert()` / `useGSAP` remove triggers. In a single-page app, kill the old page's triggers before the new page builds its own.

### Horizontal scroll section (corrected)

Pin a full-height section; as the page scrolls down, an inner track moves left by exactly its overflow. The track's tween must use `ease: "none"` so scroll distance and horizontal distance stay 1:1 **(checked)**.

```html
<section class="h-scroll"><div class="h-track"><article class="panel">…</article>…</div></section>
```
```css
.h-scroll { overflow: hidden; }
.h-track { display: flex; width: max-content; }
```
```js
const section = document.querySelector(".h-scroll");
const track = section.querySelector(".h-track");
const distance = () => track.scrollWidth - section.clientWidth; // pixels of overflow

const slide = gsap.to(track, {
  x: () => -distance(),           // pixels, so x, not xPercent
  ease: "none",                   // required for a 1:1 mapping
  scrollTrigger: {
    trigger: section,             // the pinned wrapper, not the moving track
    pin: true,
    scrub: true,
    start: "top top",
    end: () => "+=" + distance(), // scroll as far down as the track moves across
    invalidateOnRefresh: true,    // re-measure on resize
  },
});

// things inside the track react to its horizontal position
gsap.from(".panel h2", {
  y: 40, autoAlpha: 0,
  scrollTrigger: { trigger: ".panel:nth-child(3)", containerAnimation: slide, start: "left center", toggleActions: "play none none reverse" },
});
```

Triggers that use `containerAnimation` can't pin or snap. Phones: give the section a native horizontal scroller (`overflow-x: auto; scroll-snap-type: x mandatory`) inside a `matchMedia` branch instead of pinning. The check measures that the track actually moves **(checked)**.

## SplitText

```js
SplitText.create(".headline", {
  type: "lines, words",          // split only what you animate
  mask: "lines",                 // each line wrapped in an overflow: clip box, for rise-in reveals
  autoSplit: true,               // re-split when fonts load or the width changes
  onSplit: (self) => gsap.from(self.lines, { yPercent: 100, duration: 0.7, stagger: 0.08, ease: "power3.out" }),
});
```

- With `autoSplit`, create the animation inside `onSplit` and return it, so a re-split cleans up and keeps progress. Splitting lines without `autoSplit` or after `document.fonts.ready` breaks lines in the wrong places **(checked)**.
- `aria: "auto"` (default) puts an `aria-label` on the element and hides the pieces from screen readers. Use `"none"` plus a visually hidden copy when the text holds links.
- Chars only: add `smartWrap: true` so words don't break mid-word. Set `font-kerning: none` for char splits so letters don't shift. Avoid `text-wrap: balance` on split text.
- `propIndex: true` adds `--word` / `--char` index variables for CSS-only staggers. `revert()` restores the markup; contexts do it for you.
- ScrambleText: `scrambleText: { text: "Shipped", chars: "01", revealDelay: 0.4 }`.

## Other plugins: the parts that trip people

- **Flip:** `const s = Flip.getState(items); /* change DOM or classes */ Flip.from(s, { duration: 0.5, ease: "power2.inOut", absolute: true });`. Use `absolute` when items reflow in a grid or flex container; `nested: true` when flipped items sit inside flipped parents.
- **Draggable + Inertia:** register both; `Draggable.create(el, { type: "x", bounds: track, inertia: true, edgeResistance: 0.8, snap: (v) => gsap.utils.snap(step, v) })`. Give the element a keyboard path too.
- **Observer** turns wheel, touch and pointer into `onUp/onDown/onLeft/onRight` with a `tolerance`, for step-based sections that shouldn't map 1:1 to scroll.
- **DrawSVG** needs a visible `stroke` and `stroke-width`; it only draws strokes. `drawSVG: "20% 80%"` is the visible segment, not a range in time.
- **MorphSVG:** convert primitives first (`MorphSVGPlugin.convertToPath("circle, rect")`). If the morph twists, log `shapeIndex: "log"` once and paste the number; try `type: "rotational"` or (3.14+) `curveMode: true` for kinks and `smooth: "auto"` for jagged results; `precompile: "log"` only for slow first frames.
- **MotionPath:** `motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true }`.
- **ScrollTo:** `gsap.to(window, { scrollTo: { y: "#pricing", offsetY: 72 }, duration: 0.8 })` (with Lenis use `lenis.scrollTo`).
- **CustomEase:** `CustomEase.create("brand", ".2,.7,.2,1")`; EasePack, CustomWiggle and CustomBounce add more.
- **GSDevTools** and **MotionPathHelper** are development tools; never ship them.

## Frameworks

- **React / Next.js:** `npm i gsap @gsap/react`, `gsap.registerPlugin(useGSAP)`, then `useGSAP(() => { … }, { scope: rootRef, dependencies: [x], revertOnUpdate: true })`. Everything made inside reverts on unmount. Animations created later in event handlers must be wrapped in `contextSafe(fn)` (from the hook's second argument or return value), and their listeners removed in the returned cleanup. Without `@gsap/react`: `useEffect(() => { const ctx = gsap.context(() => {…}, rootRef); return () => ctx.revert(); }, [])` **(checked: effect without revert)**. Nothing runs during server render.
- **Vue 3 / Nuxt:** create in `onMounted` inside `gsap.context(fn, rootRef.value)`, `ctx.revert()` in `onUnmounted`. In Nuxt, register plugins in a client-only plugin (`plugins/gsap.client.ts`) and lazy-load rarely used ones.
- **Svelte:** `bind:this={root}`, create in `onMount` inside `gsap.context(fn, root)` and return `() => ctx.revert()`. Refresh ScrollTrigger after `tick()` when content changes layout.
- Always scope selectors to the component root, so `.box` never matches another instance.

## `gsap.utils` worth knowing

`clamp(min, max, v)`, `mapRange(inMin, inMax, outMin, outMax, v)`, `normalize(min, max, v)`, `interpolate(a, b, t)` (numbers, colours, objects), `snap(step | array, v)`, `wrap(min, max, v)` and `wrapYoyo` (carousels), `random(min, max, step, true)` (returns a reusable function), `distribute({ base, amount, from: "center", grid: "auto" })` (grid staggers and values), `toArray(selector, scope)`, `selector(scope)`, `pipe(...fns)`, `splitColor`, `getUnit`, `unitize`. Omit the last argument to get a reusable function: `const toDeg = gsap.utils.mapRange(0, 1, -15, 15);`.

## Performance

Beyond [animation performance in motion craft](motion-craft.md): use `gsap.quickTo()` for pointer followers instead of a new tween per event; one `stagger` instead of many delayed tweens; `will-change: transform` only on elements that are animating now; pause or kill timelines for off-screen scenes; never build timelines inside a per-frame callback.
