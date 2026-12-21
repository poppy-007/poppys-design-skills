# Motion, scroll and interactive component engineering

For spring-driven Liquid Glass buttons, toggles, lenses, menus, gooey actions and page sweeps, use the [official Liquid Glass UI integration](liquid-glass.md). Coordinate application choreography around its existing interaction springs.

See [Motion Lab](motion-lab.md) for 38 browser-tested studies and reusable ES modules for GSAP, scroll, SVG, color, favicons, gestures and advanced browser animation.

See [Form Lab](module-lab.md) for runnable modules, integration contracts, test evidence and limitations.

Use for GSAP choreography, custom scroll, interactive scene navigation, drag/press/hold, state-machine feedback, dynamic palettes and favicon effects. The ranked sources are [GSAP](deep-research/gsap.md), [scroll](deep-research/scroll.md), [gestures](deep-research/interactions.md), [dynamic favicons](deep-research/favicons.md) and [color](deep-research/color.md).

## Design the motion from the subject

Identify a real mechanism: a surface that bends toward a finger, a camera following a path, an expanding portal, a gravity-driven pile, a selection marker that unites shapes, a paint wash that reveals a comparison or an illustration that grows as a brush is held. Define coordinate spaces, useful states, scale/weight/movement character, and how a user discovers and controls it. A composition can use several systems that share color, geometry and timing; give the central effect a distinct identity. Avoid springiness for every action or a generic parameter deck when a natural gesture is better.

## Gesture controller and continuous interaction

Use the event lifecycle `idle → pointerdown → recognizing → dragging/holding → pointerup/cancel → settling → idle`. Capture pointer ID after an eligible press, normalize current coordinates against the actual target (or raycast into 3D), record movement and timestamp, and expose high-frequency motion values to the renderer. Use a local movement threshold to distinguish tap versus drag, and a time threshold for hold. Choose `touch-action` according to the actual scroll/gesture conflict. Keyboard press/release, accessible sliders and direct controls should activate the equivalent meaningful state.

Separate input, domain change and visual result. Input feeds gesture recognition and target values; a state machine or simulation updates those values; SVG, Canvas, DOM or WebGL draws them; meaningful selection, reorder or navigation commits to domain state.

On drag, preserve offset between pointer and object anchor. Apply constraints in world or local units, keep velocities in units/sec and compute from a short filtered sample history. At release, either commit/drop or spring to an appropriate valid target. Handle pointercancel/lost capture, another pointer, route changes, resize and tab blur. For a hold interaction, cancel on early release, show monotonically increasing visual progress, commit once at completion and require a clear end/reset before another hold. The animation must not cause accidental repeated commits.

When hovering a responsive shape, map distance to a smooth influence `falloff=exp(-distance²/radius²)` and use it to change target deformation, scale, normal or lighting. Update the visual through its spring/field state. For a custom cursor, keep the native pointer for keyboard/non-pointer devices, render the cursor with pointer-events disabled and switch visible mode only over relevant zones. For pinch, track two pointer IDs and initial distance/center; calculate zoom ratio/rotation around a stable anchor. Offer a standard zoom control and avoid intercepting whole-page zoom.

## GSAP orchestration from a shared timeline

Use GSAP with actual visual properties, refs, SVG geometry and shader uniforms. Register relevant plugins, choose timelines for choreography and `quickTo`/motion values or springs for ongoing target tracking. Create named labels for distinct transition beats. One controller may drive DOM opacity, an SVG morph, canvas camera proxy and postprocessing uniform simultaneously. Keep interaction-specific animations interruptible while long scroll timelines remain reversible. For physics, GSAP can animate target parameters or artistic ease; the integrator continues to own simulated position/velocity.

```ts
const pose = { displacement: 0, light: 0 };
const pathState = { open: 0 };
const timeline = gsap.timeline({ paused: true });
timeline.addLabel('entry', 0)
  .to(pose, { displacement: 1, duration: 0.8, ease: 'power3.inOut' }, 'entry')
  .to(pathState, { open: 1, duration: 0.65 }, 'entry+=0.1')
  .to(pose, { light: 1, duration: 0.45 }, 'entry+=0.4');
// Use pose and pathState in the scene's existing render update.
```

MorphSVG interpolates custom paths; DrawSVG reveals authored strokes; MotionPath follows geometry; Flip animates layout transitions; Observer describes wheel/touch/pointer direction; Draggable supports constrained gesture handling; ScrollTrigger maps document position to timeline. Match plugin to the effect and verify actual API versions; the API rules and traps are in [GSAP engineering](gsap-engineering.md). Use `gsap.context()`/`useGSAP` cleanup and `gsap.matchMedia()` for breakpoint/reduced motion variants. Avoid a new infinite timeline on each event. Use `gsap.quickTo()` for rapidly changing numeric targets; build authored timelines once and seek/reverse them. If animations contend, decide which interaction owns each property when active.

## Scroll as a continuous input

Choose the scroll model deliberately. Native scroll is ideal for content and page semantics. CSS scroll timelines handle simple compositor-friendly changes on supported browsers. ScrollTrigger supplies measured progress, pinning and GSAP sequencing. Lenis/ScrollSmoother can synchronize motion with a shared renderer; avoid stacking both and avoid unnecessary global scroll interception. For Lenis, follow [smooth scroll](smooth-scroll.md): one frame driver, Lenis before any renderer that reads the scroll, the same `Math.round` for every value that must cancel, and `lenis.reset()` before a router scrolls. IntersectionObserver can stage scene initialization and handle discrete activation without calculating a scroll frame for every element.

For a sticky chapter, define a wrapper taller than its visual region, and a sticky canvas/visual with content overlay. Measure document-space bounds after layout and map `p=clamp((scroll-start)/(end-start),0,1)`. Ensure end exceeds start and recalculate after font/images/resize/content changes. For window scroll, measure start from the element's top + scroll offset; for a nested scroller convert into that container's scroll coordinate. The [progress helper](../assets/creative-core/geometry.mjs) implements a pure range mapping. For scene-specific progress use a range `[a,b]` inside the normalized master timeline, with its own easing or direct interpolation.

Create a storyboard of meaningful scene beats: entrance, product material, comparison, exploration, final action. Each chapter record holds range, scene/camera/lighting parameters, copy, palette, sound events and asset readiness. Design forward and backward mapping so scrolling in either direction reconstructs the scene. Use viewport-appropriate layouts for mobile; test anchor jumps and tabbing. A large scroll interval should correspond to real visual or narrative progress.

For scroll-driven motion in 3D, define explicit camera position and aim keyframes, or export a curve from an original modeled scene. Evaluate position at arc-length-normalized progress to avoid unintended speed variations, interpolate orientation using a suitable quaternion operation, and choose a stable up vector. Compare consecutive frames for motion jumps. Layer bounded local pointer-look angular offset over authored camera pose; avoid competing camera ownership. When using looped 3D gallery rotation, maintain an unwrapped scalar progress for smooth direction and derive wrapped position only when rendering.

In a DOM-aligned gallery, read actual DOM rects after layout and map CSS pixels to world coordinates with an orthographic camera or another consistent projection. Coordinate scrolling and renderer updates on the same frame/time. The GPU plane uses cover/contain-consistent UVs. A route/detail transition may capture original card rect and destination rect, use FLIP or animate a shader plane to the new geometry, commit routing, and focus the resulting page. Provide a normal link and a simpler visual fallback.

## Coordinated transitions, palettes and browser icon

Keep committed route/theme state separate from visual interpolation. An original transition may use a radial wipe, liquid SDF mask, generated SVG grid, morphing portal, scene crossfade, moving glass lens or shape path. Derive its mask from geometry and progress. For a point-centered wipe, radius at completion should reach the farthest relevant corner in the correct coordinate space. Commit the new state at the intended transition point and clean up temporary overlay layers on interruption, fast navigation or error. Preserve browser history and focus. Native View Transition API can animate snapshot states when supported; custom SVG/GLSL is useful when geometry itself is the requested effect.

A central theme model may expose `id`, `background`, `surface`, `foreground`, `accent`, `material`, `light`, `iconShape`, and contrast-safe variants. Update CSS variables, SVG colors, scene uniform targets and icon identity from the same event. For perceptual transitions use a chosen color space such as OKLCH/Oklab; for light in GLSL convert encoded sRGB to linear, avoid double encoding, and apply correct output transfer. Sample intermediate states for legibility. Keep different input channels separate (scene progress vs. audio spectral amplitude vs. committed mood). Use a static generated SVG favicon for a theme state; use a tiny Canvas with data URL when its shape or task state genuinely changes. The [favicon guide](deep-research/favicons.md) and [color guide](deep-research/color.md) provide reference examples and current APIs. Stop obsolete loops and restore icon/title when appropriate.

## Pattern-specific verification

| Effect | Observable checks |
|---|---|
| Gesture | Starts at the right anchor, responds continuously, releases/cancels/reset correctly, supports pointer exit/touch/key input |
| Scroll | Exact beginning/end, reversed motion, intermediate states, resized ranges, direct anchors, content reachable at alternate viewport |
| Morph/mask | Actual path/coverage changes, no accidental inversion, complete coverage at endpoints, collision with overlay/nav handled |
| Navigation | No lingering overlay, correct URL/history, click target and focus restored, back/forward works |
| Theme/favicon | Current semantic state, DOM/SVG uniform palette, recognizable icon at small size and changed real tab where available |
| GPU scene | Correct render and interaction after load; shader compile/link status and console clean; coherent device capability fallback |

For every effect, review actual output while input changes. Check reset and interruption before adding visual layers. For responsive motion, test mouse and touch plus reduced-motion mode; for long experiments test resource warmup, pause/visibility and unmount.
