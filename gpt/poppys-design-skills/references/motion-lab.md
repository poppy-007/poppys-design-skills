# Motion Lab · reusable motion, SVG, scroll, theme and interaction modules

**Checkpoint 2026-12-19. GSAP 3.15.1, 38/38 desktop Chrome studies passed.** Form Lab's 29 previous studies are documented in [module-lab.md](module-lab.md).

## Use the modules

The [standalone playground](../assets/motion-core/motion-lab.html) works as one bundled HTML document. The editable ES modules are in assets/motion-core. Use them selectively in an application or use the self-contained lab when package installation is unavailable. Run `npm install` and `npm run build` from that directory to rebuild the standalone document. It includes GSAP and the selected plugins with their license notices. The examples use [GSAP's standard license](https://gsap.com/standard-license/). The skill can author custom original GSAP code for websites and applications. Use appropriate imports and registration from [runtime.mjs](../assets/motion-core/runtime.mjs); trim unused plugins in the destination project.

Each study has an ID and a mount/test/dispose implementation in [studies.mjs](../assets/motion-core/studies.mjs). The selector, reset, browser check and reporting UI are in [lab.mjs](../assets/motion-core/lab.mjs). In the playground, select a study and exercise the input. Use **Check all** to replay browser assertions for every study, or **Check study** for the selected study. Add a meaningful test for a new study when adding a new module.

### Use the modules in a plain HTML page

`runtime.mjs` imports bare `gsap` specifiers, which a browser can't resolve without a bundler. In a static page, add an import map before the first module script (CDN shown; for local files point each entry at `node_modules/gsap/<name>.js`):

```html
<script type="importmap">
{ "imports": {
  "gsap": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/index.js",
  "gsap/ScrollTrigger": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/ScrollTrigger.js",
  "gsap/Flip": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/Flip.js",
  "gsap/MorphSVGPlugin": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/MorphSVGPlugin.js",
  "gsap/DrawSVGPlugin": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/DrawSVGPlugin.js",
  "gsap/MotionPathPlugin": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/MotionPathPlugin.js",
  "gsap/Draggable": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/Draggable.js",
  "gsap/InertiaPlugin": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/InertiaPlugin.js",
  "gsap/Observer": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/Observer.js",
  "gsap/CustomEase": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/CustomEase.js",
  "gsap/ScrollToPlugin": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/ScrollToPlugin.js"
} }
</script>
```

`runtime.mjs` registers all ten plugins. In production, copy it into the project and delete the plugins the page doesn't use, or import `gsap` and the one plugin you need directly. `physics.mjs` and `geometry.mjs` in creative-core have no dependencies and drop in as-is.

### GSAP and component choreography

[motion.mjs](../assets/motion-core/motion.mjs) supplies a labeled timeline, quickTo interruption-safe targets, Flip layout transitions, CustomEase, Draggable/Inertia, Observer and a reversible point-centered wipe. A paused timeline can drive any numeric property in a shared state, including shader uniforms or vector geometry. Device preference and the domain state control the final state. Preserve event handlers and content under reduced motion. On component removal dispose controller subscriptions, kill/revert owned tweens and keep GSAP context scoped to the actual component.

```js
import { choreography } from "./motion.mjs";
const timeline = choreography(document.querySelectorAll(".art-tile"), {
  stagger: 0.06, offset: 24, rotation: 12
});
timeline.play();           // or seek a named beat
timeline.progress(0.5);    // scroll- or gesture-driven
// timeline.reverse(); timeline.revert(); timeline.kill();
```

Use a representative meaningful sequence and author the composition around the niche. A single progress state can drive several independent renderers.

### Scroll

For page-level smooth scroll use [smooth.mjs](../assets/motion-core/smooth.mjs) (`smoothScroll()`, `stickyProgress()`), see [smooth scroll](smooth-scroll.md). [scroll.mjs](../assets/motion-core/scroll.mjs) supplies a normalized nested scroller driver with frame-coalesced scroll events and ResizeObserver, ScrollTrigger pin/scrub, sticky chapter interpolation, native ScrollTimeline with JS fallback, ScrollTo chapter navigation and velocity skew. [advanced.mjs](../assets/motion-core/advanced.mjs) adds native ViewTimeline with geometry fallback and scroll snap. Container scroll coordinates derive from measured scroll height/client height. Use a real native scroller and respect scroll cancellation. Adapt the scroller or frame listener for window scroll on a full page. Measure and refresh after loading fonts and images. ScrollTrigger owns pinning and explicit scroll trigger state; do not stack CSS sticky on its pinned element.

```js
import { stickyChapters } from "./scroll.mjs";
const chapters = [{angle:0}, {angle:125}, {angle:270}];
const driver = stickyChapters(scroller, chapters, ({from,to,local}) => {
  sculpture.style.transform = "rotate(" + (from.angle + (to.angle-from.angle)*local) + "deg)";
});
// driver.dispose() on unmount
```

### SVG

[vector.mjs](../assets/motion-core/vector.mjs) includes MorphSVG matching and interpolation, DrawSVG progressive stroke, MotionPath alignment, original procedural closed outlines and wave fields, pointer-positioned radial gradients, real SVG mask coverage and feDisplacementMap parameters. The region of a filter must contain the maximum displacement. Use unique IDs per SVG in production. Model holes independently or use suitable matching contours. Verify shape geometry, stroke length, motion path pose and computed visual output at the beginning, intermediate position, end and reverse. For soft-body paths and arbitrary point-ring morphs see Form Lab's [geometry and simulation modules](module-lab.md).

### Themes and favicons

[theme.mjs](../assets/motion-core/theme.mjs) provides OKLab color interpolation, interruptible theme interpolation, controlled CSS custom properties and a managed document icon. A stable `icon.href` reports the last authored data URL while the managed link is assigned synchronously; this keeps the preview faithful when external browser tooling wraps the icon. Pass actual document ownership to one manager and restore the preexisting icon and title when leaving the component. Treat theme variants as semantic data. If a project requires contrast guarantees, verify every intermediate text/background pair. Retargeting resolves intermediate CSS colours before forming the next blend, avoiding nested blend strings. For wide-gamut colors, set a project-specific gamut and conversion policy.

```js
import {themeController, faviconManager, palettes} from "./theme.mjs";
const icon=faviconManager();
const theme=themeController(document.documentElement,palettes[0],{
  onCommit: p=>icon.svg(p.accent,"flower",p.bg)
});
theme.to(palettes[1]); // CSS variables transition together
// theme.dispose(); icon.dispose();
```

The icon manager can generate SVG data URLs or render to a 32 × 32 Canvas for progress and badges. Idle icon changes respond to visibility and input, and an optional bounded-rate animation in advanced.mjs pauses updates while hidden. Show equivalent progress and notification information in the page. Actual browser refresh behavior varies. Check the managed link, decode the authored data URL and test actual tab rendering where tooling permits.

### Gestures

[gestures.mjs](../assets/motion-core/gestures.mjs) includes normalized pointer capture and cancellation, a magnetic hover with GSAP retargeting, timed hold with a once-only commit, multi-pointer pinch and rotation, and a native View Transition helper. Expose alternative controls, allow browser navigation, clean up pointer state, and decide touch-action only on the interaction surface. For a long-lived interface, handle blur, visibility and resizing in the component lifecycle. A hold's domain-action callback should be idempotent even when the gesture is repeated. The scoped transition helper uses element-scoped View Transitions when supported, document-level fallback where present, and immediate state otherwise.

### Advanced composition

[advanced.mjs](../assets/motion-core/advanced.mjs) also implements a WebGL2 ray-free procedural distance field controlled by an actual GSAP timeline. Its state is written through a uniform and rendered by Form Lab's fragment renderer. Use the same pattern for more complex shader/material or 3D scene parameters, with correct resource cleanup and capability fallback. The scroll-synchronised identity study combines an original radial path, continuous palette and discrete favicon selection from one measured scroll timeline.

## Study registry and verification

| Category | ID / study | Implementation | Browser |
|---|---|---|---|
| GSAP | timeline | Labeled staggered entry and lift | Pass |
| GSAP | interrupt | quickTo retargeting | Pass |
| GSAP | flip | Shared element FLIP layout | Pass |
| GSAP | ease | CustomEase versus linear | Pass |
| GSAP | draggable | Bounds, inertia, snap | Pass |
| GSAP | observer | Wheel / touch / pointer direction | Pass |
| Scroll | scrub | ScrollTrigger pinned timeline | Pass |
| Scroll | chapters | Sticky chapter state interpolation | Pass |
| Scroll | parallax | Independent layer speeds | Pass |
| Scroll | native | WAAPI ScrollTimeline | Pass |
| Scroll | horizontal | Vertical scroll mapped to horizontal displacement | Pass |
| Scroll | velocity | Velocity-dependent transform and idle return | Pass |
| Scroll | scrollto | ScrollTo measured destinations | Pass |
| SVG | morph | MorphSVG custom leaf/emblem | Pass |
| SVG | draw | DrawSVG stroke reveal | Pass |
| SVG | path | MotionPath auto rotation | Pass |
| SVG | radial | Custom radial shape generation | Pass |
| SVG | lens | Dynamic radial gradient | Pass |
| SVG | mask | SVG mask geometry | Pass |
| SVG | distortion | SVG turbulence/displacement | Pass |
| SVG | wave | Procedural family of paths | Pass |
| Colour | perceptual | OKLab color-mix between palette tokens | Pass |
| Colour | theme | GSAP palette and favicon synchronisation | Pass |
| Colour | wipe | Radial theme mask | Pass |
| Favicon | icon-shape | Generated SVG icons | Pass |
| Favicon | icon-progress | PNG progress ring | Pass |
| Favicon | icon-badge | Count and clear | Pass |
| Favicon | icon-idle | Idle/awake icon and title | Pass |
| Interaction | magnet | Pointer-directed magnetic movement | Pass |
| Interaction | hold | Hold progression and one-time commit | Pass |
| Interaction | pinch | Two-pointer rotation, scale and cancel | Pass |
| Interaction | lens-mask | Gesture-directed spotlight | Pass |
| Advanced | view-transition | Scoped or document View Transition | Pass |
| Advanced | combined | Scroll, dynamic SVG, colour, favicon in concert | Pass |
| Advanced | view-timeline | WAAPI ViewTimeline visibility progress | Pass |
| Advanced | snap | Native snap and chapter navigation | Pass |
| Advanced | shader | GSAP uniform updates in WebGL2 | Pass |
| Advanced | animated-icon | Bounded timed Canvas tab icon | Pass |


## Further advanced techniques

The following extend the existing 200-source library with implementation choices for future work. Study actual source and runtime support when selecting them for a project.

- Scroll-driven WAAPI animations can run on a temporal, scroll or visibility timeline. Use for compositor-friendly effects where supported, with a measured JavaScript fallback. [MDN scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations), [ViewTimeline](https://developer.mozilla.org/en-US/docs/Web/API/ViewTimeline).
- Element-scoped View Transitions let an independent card or component animate captured states without taking ownership of the whole page. View Transition types can select navigation-specific CSS animation. [Scoped transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped), [transition types](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_types).
- GSAP timelines can tween structured numeric models that render physical or generative scenes. CustomEase, Flip, MotionPath, DrawSVG, MorphSVG, Observer, Draggable, Inertia and ScrollTrigger can serve different layers within one interaction. [GSAP plugins](https://gsap.com/docs/v3/Plugins/).
- CSS perceptual colors, hue paths and gamut matching can unify typography, artwork, UI palettes, tab identity and GPU material parameters. [MDN color-mix](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color-mix).
- Gesture composition beyond this gallery includes anchored pan/zoom of a world, signed angular momentum, drag reorder with FLIP, freehand prediction, scrubbable audio analysis, haptic feedback where supported, and hardware-aware adaptive visual quality. The existing [motion and interaction guide](motion-interaction.md) and [200-source technical library](technical-library.md) document appropriate reference mechanisms.

## Browser checkpoints

- First Chrome pass: 26/34. Failures in parallax, horizontal scroll, velocity, SVG morph and path motion, SVG icon reset, bitmap badge reset and hold. Corrected stale GSAP cache readings, path initialization before measuring, visibility of mutable DOM styles, timer scheduling and icon state readback. Chrome automation adds a badge wrapper to the link asynchronously. The underlying authored SVG/PNG payload and synchronous link assignment can be verified independently.
- Expanded to 38 studies with ViewTimeline, scroll snap, GSAP/WebGL2 uniform rendering and animated Canvas icons. Second Chrome run passed 38/38. Manually dragged the GSAP puck to the rail boundary, scrubbed the live GPU visual from green to gold, and scrolled the combined scene from chapter 1 to chapter 3 and back. Final refinements ensure the combined scene uses all three palettes (including the third favicon palette) and that the gallery captures the GPU frame before its drawing buffer clears. Final targeted Chrome rechecks passed for theme/icon, the combined scene and GPU uniform. The GPU report thumbnail displayed the rendered gold shape. No new warning or error logs were observed after the corrections.

- The browser suite used actual GSAP 3.15.1, browser DOM and SVG styles/path geometry, native nested scrollers and computed matrices, ViewTimeline and element-scoped ViewTransition. The WebGL2 case read back real drawing-buffer pixels and compared intermediate, final and rewind states. Gesture/hold/pinch checks used in-page pointer events and timed callbacks. The real Chrome pointer drag was also exercised directly. SVG and Canvas icon tests verify assignment, changing authored payload, decode and resetting; the automation overlay prevents independent verification of unwrapped tab pixels.
- Remaining device qualification: actual touch hardware, Safari, Firefox and narrow/mobile scroll layouts, performance testing on low-end devices, native API fallback paths and assistive-technology checks. The standalone bundle is a technical playground. Scene code and styles should be adapted to the destination.
