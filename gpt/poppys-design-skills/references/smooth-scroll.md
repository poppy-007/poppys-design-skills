# Smooth scroll (Lenis)

Smooth scroll that keeps native scroll underneath, wired so it never fights GSAP, WebGL or a router. Adapted from the Lenis skill and the Lenis source (darkroom.engineering, MIT), checked against lenis 1.3.32 on 2026-12-20. Helper: [`assets/motion-core/smooth.mjs`](../assets/motion-core/smooth.mjs). Vendored files for plain HTML: `assets/vendor/lenis/`.

## 1. Decide whether the page gets it

Lenis smooths wheel and trackpad input and gives one scroll value that animations, GSAP and WebGL read every frame. Sticky, anchors, find-in-page, keyboard and screen readers keep working because the document still scrolls natively.

| Page | Choice |
|---|---|
| Scroll drives the story: scrubbed timelines, pinned chapters, WebGL that follows the page, parallax (surface mode **Experience**, often **Persuade**) | Lenis |
| Only needs gliding anchor jumps | `html { scroll-behavior: smooth }` and no Lenis |
| **Operate** and **Read** pages: dashboards, docs, forms, long articles, tables | Native scroll. Smoothing a tool feels like lag |
| Touch devices | Lenis leaves touch native by default (`syncTouch: false`). Keep it that way |

One page, one scroll model. Don't stack Lenis with GSAP ScrollSmoother or a second smoothing library.

## 2. Install

Plain HTML (the default for this skill's static builds). Copy `assets/vendor/lenis/` into the page's `vendor/` folder, next to `gsap.min.js`:

```html
<link rel="stylesheet" href="vendor/lenis/lenis.css">
<script src="vendor/lenis/lenis.min.js" defer></script>
<script src="vendor/gsap.min.js" defer></script>
<script src="vendor/ScrollTrigger.min.js" defer></script>
<script type="module">
  import { smoothScroll } from "./smooth.mjs"; // copied from assets/motion-core/
  const smooth = smoothScroll();
</script>
```

Module scripts run after `defer` scripts, so the globals exist. In a bundled project: `npm i lenis` (use the project's package manager) and `import 'lenis/dist/lenis.css'` once. One package ships `lenis`, `lenis/react`, `lenis/vue`, `lenis/nuxt`, `lenis/snap`.

**The stylesheet is not optional.** Leaving it out is the most common breakage. It sets `height: auto` on `html` and `body`, clips the page while Lenis is stopped, contains overscroll on `data-lenis-prevent` areas, turns off iframe pointer events during a glide and provides the transition `autoToggle` listens for. `check-page.mjs` fails a page that loads Lenis without it.

## 3. One frame driver, exactly one

Lenis moves only when `lenis.raf(timeInMs)` runs each frame. Pick one:

| Situation | Driver |
|---|---|
| Nothing else owns the loop | `new Lenis({ autoRaf: true })` |
| GSAP is on the page | `autoRaf: false`; `gsap.ticker.add(t => lenis.raf(t * 1000))`; `gsap.ticker.lagSmoothing(0)` |
| Tempus owns the loop | `autoRaf: false`; Lenis at `order: -1`, everything that reads the scroll later |
| Your own rAF loop | `autoRaf: false`; call `lenis.raf(time)` first in it |

`smoothScroll()` picks for you: Tempus if passed, else the GSAP ticker if `gsap` exists, else `autoRaf`. Two drivers on different clocks (autoRaf plus the GSAP ticker) make the scroll jump. `<ReactLenis>` and `<VueLenis>` default to `autoRaf: true`, so pass `options={{ autoRaf: false }}` when something else drives.

GSAP's ticker hands over seconds; Lenis wants milliseconds. `lagSmoothing(0)` stops GSAP slowing its clock after a long frame, which otherwise leaves scrubbed timelines trailing the scroll. ScrollTrigger must update from Lenis: `lenis.on('scroll', ScrollTrigger.update)`.

## 4. Frameworks

**React / Next.js App Router.** `lenis/react` already carries `'use client'`. Render once in the root layout:

```tsx
'use client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { type LenisRef, ReactLenis, useLenis } from 'lenis/react'
import { useEffect, useRef } from 'react'
gsap.registerPlugin(ScrollTrigger)

function ScrollTriggerSync() { useLenis(ScrollTrigger.update); return null }

export function SmoothScroll() {
  const ref = useRef<LenisRef>(null)
  useEffect(() => {
    const tick = (t: number) => ref.current?.lenis?.raf(t * 1000)
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
    return () => gsap.ticker.remove(tick)
  }, [])
  return <ReactLenis root options={{ autoRaf: false, anchors: true, autoToggle: true }} ref={ref}><ScrollTriggerSync /></ReactLenis>
}
```

`root` scrolls `<html>` and makes `useLenis()` work anywhere. Without GSAP, `<ReactLenis root />` alone is enough. Changing `options` recreates the instance, so keep them stable.

**Vue / Nuxt.** `createApp(App).use(LenisVue)` from `lenis/vue`, or `modules: ['lenis/nuxt']`. Use `<VueLenis root />` and `useLenis(cb)`. For GSAP pass `:options="{ autoRaf: false }"` and a template ref, and run the ticker code in a `watchEffect` that removes it on invalidation.

**Svelte, Astro, anything else.** Use `smoothScroll()` from `smooth.mjs` in a client-only block (`onMount`, `<script>` in Astro) and call `destroy()` on unmount. With Astro view transitions, wrap the swap in `smooth.transition()` (§ 7).

## 5. WebGL and anything drawn from the scroll

- **Lenis first.** Read `lenis.scroll` inside a render callback that runs after `lenis.raf`, never from a scroll listener that sets state. If the renderer runs first it paints last frame's position and the canvas trails the DOM by the scroll velocity. With Tempus, write the order in one comment beside the setup: `// Tempus order: Lenis -1, WebGL render 1, scroll followers 2, GSAP 10`.
- **Place objects from a DOM box.** Size and position a plain element with CSS, measure its rect on resize, and place the mesh from that rect plus `lenis.scroll`.
- **Round the same way everywhere.** Two scroll values that must cancel (a sticky offset and a WebGL position) both come from `Math.round(lenis.scroll)` and are written on the same Lenis scroll event. Mixed floor and round shake a pinned element by 1px when the glide settles. Test: `lenis.scrollTo(N, { immediate: true })`, then `N + 0.5`; screenshots must match.
- A pinned section hides a wrong order because nothing moves relative to the canvas. Test on a free-scrolling section with a fast flick.

## 6. Per-frame callbacks

Lenis scroll handlers, `useLenis` callbacks and ticker callbacks run every frame. These rules extend [motion craft § performance](motion-craft.md):

- **No layout reads** inside them (`getBoundingClientRect`, `offsetHeight`, `clientWidth`, `scrollTop`). Measure in a `ResizeObserver`, cache, derive from the cached rect plus the scroll. `stickyProgress()` in `smooth.mjs` does this.
- **Write `transform` and `opacity` only.** A custom property written per frame restyles every descendant using it: round it, skip unchanged writes, set it on the smallest element. Never feed a per-frame value into `top`, `height`, `padding` or `font-size`.
- **Skip hidden work.** Write only while the element is on screen, plus one last write to hide it.
- **Pin with `position: sticky`**, not a JS `translateY` that follows the scroll (it trails by a frame). `position: sticky; top: 0; height: 100svh`; the parent's height sets the hold. Ancestors use `overflow: clip`, never `hidden` or `auto`, which stop sticky. `check-page.mjs` warns about those.

## 7. Routers and page transitions

A router scrolls natively; a running glide writes its own value back next frame and drags the page away.

- `stopInertiaOnNavigate: true` (on in `smoothScroll()`) covers clicks on internal links to another path.
- `lenis.reset()` (1.3.30+) covers the rest: call it right before the router sets the scroll position, in the same task. A frame later is too late. Call it in a `popstate` listener too, so back and forward keep the restored position (`smooth.syncAfterHistory()`).
- `lenis.lock()` / `unlock()` (1.3.30+) block gestures for the length of a timed transition. `lock()` doesn't stop a running glide, so keep the `reset()`.
- `smooth.transition(async () => { /* leave, swap */ })` does lock → swap → reset → scroll to top → unlock.
- Before 1.3.30 only: `lenis.scrollTo(0, { immediate: true })` on route change, and never in the same frame as a router or browser restore.

## 8. Symptoms and fixes

| Symptom | Fix |
|---|---|
| Nothing glides | One driver calls `raf` (or `autoRaf: true`); the page scrolls natively without Lenis; `lenis.css` is loaded |
| Scroll jumps or runs fast | Two drivers. Remove one (§ 3) |
| Modal, menu, code block or map won't scroll | `data-lenis-prevent` on it (cheapest); variants `-wheel`, `-touch`, `-keyboard`, `-vertical`, `-horizontal`. Or `allowNestedScroll: true`, or `'smooth'` (1.3.29+) to glide the nested area too. `prevent: node => bool` for markup you can't touch |
| Page scrolls behind an open modal | `autoToggle: true` with the stylesheet (on in `smoothScroll()`), or `smooth.pause()` / `resume()` |
| Anchor lands under the fixed header | `scroll-padding-top: <header height>` on `html` (Lenis honours it and `scroll-margin-top`), or `anchors: { offset: -80 }` (negative stops above) |
| ScrollTrigger markers drift or lag | `lenis.on('scroll', ScrollTrigger.update)`, ticker `raf(t * 1000)`, `lagSmoothing(0)`, no second driver; `ScrollTrigger.refresh()` after fonts and images |
| WebGL trails the page by a frame | Renderer runs before Lenis. Lenis at order -1 |
| Pinned WebGL shakes 1px when scrolling stops | Mixed rounding. `Math.round(lenis.scroll)` for both, same event |
| Scroll section stutters, long "Recalculate style" in DevTools | Layout reads or custom-property writes per frame (§ 6) |
| Sticky won't pin | Ancestor `overflow: hidden/auto`. Use `clip` |
| Glide stops over an iframe or embed | Iframes swallow wheel events; the stylesheet disables their pointer events during a glide |
| CSS `scroll-snap` ignored | Lenis doesn't support it. `lenis-snap.min.js` (`new Snap(lenis)`, `snap.addElements(nodes, { align: 'start' })`) |
| Feels less smooth on Safari | Safari caps rAF at 60fps (30 in Low Power Mode). Browser limit |

## 9. Options worth knowing

- `lerp` (0.1): smoothing, lower is softer. Ignored when `duration` or `easing` is set (time-based mode, `duration` in seconds).
- `wheelMultiplier`, `touchMultiplier`: input speed. Leave at 1 unless the brief asks.
- `smoothKeyboard` (newer releases): glide arrow, Page and Space keys too. Off by default; keep keyboard native unless the brief is Experience.
- `orientation`, `gestureOrientation`: horizontal pages. `infinite`: looping scroll (needs `syncTouch` on touch).
- `wrapper` and `content`: scroll an element instead of the window.
- `respectReducedMotion` (true): under reduced motion Lenis stops smoothing and `scrollTo` is instant, but keeps emitting so scroll sync works. **Never turn it off.** Read `lenis.prefersReducedMotion` to quiet your own scroll effects.
- `lenis.scrollTo(target, { offset, duration, easing, immediate, lock, force, onComplete })`: target is a number, selector, element, or `'top'`/`'bottom'`.

## 10. Before hand-off

1. `lenis.css` loaded once.
2. One driver; milliseconds into `raf`.
3. With GSAP: `ScrollTrigger.update` on Lenis scroll and `lagSmoothing(0)`.
4. With Tempus or WebGL: Lenis first, every callback has an explicit order, rounding matches.
5. Per-frame callbacks: no layout reads, only `transform`/`opacity`.
6. Modals, menus and nested scroll areas still scroll; anchors clear the header.
7. `respectReducedMotion` left on; the reduced-motion screenshot still reads top to bottom.
8. `check-page.mjs` shows no `smooth` FAIL (it checks the stylesheet, double drivers, ScrollTrigger sync, a real wheel glide, reduced motion, sticky ancestors and anchor padding). Expose the instance as `window.__lenis` (`smoothScroll()` does) so it can.
