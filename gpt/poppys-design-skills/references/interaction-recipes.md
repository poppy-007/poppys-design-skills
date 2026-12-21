# Interactive engineering recipes

Choose an effect by its intended experience, expected interactions, render complexity and device constraints. These recipes are independent implementation guidance distilled from the [reference atlas](reference-atlas.md), including the primary Jellico analysis. For exact library APIs, consult the linked upstream docs for the installed version.

## Technology choice

| Need | Suitable tools | Decision |
|---|---|---|
| Standard controls, navigation, transitions and layout | HTML, CSS, JavaScript/TypeScript, Web Animations API | Prefer semantic DOM and CSS transforms/opacity for low cost. Use CSS Grid/Flexbox and native focus, dialogs and scrolling. |
| Coordinated timelines, scroll, masks, text | [GSAP](https://gsap.com/docs/v3/), [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [MorphSVG](https://gsap.com/docs/v3/Plugins/MorphSVGPlugin/), [DrawSVG](https://gsap.com/docs/v3/Plugins/DrawSVGPlugin/), [MotionPath](https://gsap.com/docs/v3/Plugins/MotionPathPlugin/), [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/), [Flip](https://gsap.com/docs/v3/Plugins/Flip/) | Use for deliberate choreography, shape paths, scroll-linked progress, per-character reveals and layout changes. Use context/revert or framework cleanup and respect reflow. |
| Gesture-driven UI, spring transitions, layout animation | [Motion (formerly Framer Motion)](https://motion.dev/docs/react), CSS, Web Animations | Use spring motion values and drag constraints for component-local interactions; integrate only when useful. |
| Organic 2D curves, masks, icons, diagrams | [SVG](https://developer.mozilla.org/en-US/docs/Web/SVG), Canvas 2D | SVG path data, masks/clip-path, filters, gradient stops and stroke dash offsets are ideal for scalable, accessible objects. Canvas scales better with many moving marks. |
| Low-level GPU procedural art and 3D math | [WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext), [GLSL ES 3.00](https://webgl2fundamentals.org/), shader functions such as SDFs | Raw WebGL 2 gives precise shader, texture, framebuffer and simulation control; use WebGL 1 only when needed and implement the corresponding shader syntax. |
| Meshes, cameras, lights, GLTF, custom materials | [Three.js](https://threejs.org/docs/), [React Three Fiber](https://r3f.docs.pmnd.rs/getting-started/introduction), [Drei](https://drei.docs.pmnd.rs/) | Three.js is the scene and rendering layer; R3F adds React declarative scene management and Drei provides helpers. Current WebGLRenderer versions use WebGL 2; inspect dependency version. |
| Newer GPU compute/rendering or very high object counts | [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API), [Three.js TSL](https://threejs.org/docs/#api/en/tsl/TSL) | Good for compute/instancing and modern GPU pipelines. Feature-detect, implement a fallback or preserve non-GPU flow. WebGPU uses WGSL or TSL translation; GLSL is the WebGL shader language. |
| Rigid-body collisions, stacking and game-like interactions | [Rapier 2D/3D](https://rapier.rs/docs/), [Matter.js](https://brm.io/matter-js/docs/) | Matter.js is suited to 2D physics typography/UI; Rapier handles 2D or 3D bodies and colliders. Use a real solver if collisions matter; simple gestures can use springs. |
| Video-style vector animation | [Lottie](https://airbnb.io/lottie/), [Spline](https://spline.design/) | Use Lottie for authored vector animations and Spline for supplied scenes when editability and runtime integration fit. Ensure interactive state remains programmable. |
| Smooth scrolling | [Lenis](https://github.com/darkroomengineering/lenis) or native scroll | Only where scroll drives the story; native scroll for tools and reading. Exactly one frame driver, `lenis.css` always, ScrollTrigger updated from Lenis. Setup, recipes and fixes: [smooth scroll](smooth-scroll.md) and `assets/motion-core/smooth.mjs`. |
| Visual programming for cinematic scenes | [cables.gl](https://cables.gl/) and [Webflow](https://webflow.com/) | Appropriate if an existing creative team works with node-graph scenes and a visual CMS. Use a documented progress/event interface between graphics and HTML; The Spark demonstrates one example. |
| Synthetic audio and sound cues | [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) | Gesture-unlock the AudioContext; keep a mute control, smooth gain changes and clean up voices. Use audio as optional feedback. |
| Real-time shader sketching | [Shadertoy](https://www.shadertoy.com/), [Shader Park](https://docs.shaderpark.com/), [Lygia](https://lygia.xyz/) | Study small procedural functions and multipass patterns, then integrate original shader code in the app renderer. Consider [Inigo Quilez's SDF functions](https://iquilezles.org/articles/distfunctions/). |
| Application framework | React, TypeScript, Vite, Next.js, Astro, Nuxt, Vue, Svelte, React Router | Reuse the user's stack; a fresh client-side prototype often fits Vite + React/TS, a multi-page content site may fit Astro or Next.js. Choose based on routing, SSR, content and hosting requirements. Keep heavy scene code lazy and route-local. Tailwind CSS is optional when useful to the project. |
| 2D audiovisual drawing and audio playback | [Two.js](https://two.js.org/), [Howler.js](https://howlerjs.com/) | Two.js supplies a simple 2D scene graph and renderer; Howler manages audio samples/playback, with gesture and mute support. Native Canvas/Web Audio remain valid alternatives. |
| Mesh acceleration, typography and asset delivery | [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh), [KTX 2](https://www.khronos.org/ktx/), [Draco](https://google.github.io/draco/), glTF, SDF/MSDF glyph atlases | Use BVH for fast ray/object tests with dense meshes, compressed textures/geometry for download and VRAM budget, atlas-based text for GPU labeling. Keep accessible content in DOM. SDF glyph textures encode distance to letter edges; geometry SDF volumes encode distance to a 3D surface. |
| 3D content creation | Blender, Houdini, glTF/GLB, OpenVDB, texture artwork such as Procreate | Use original or supplied models. Author procedural/detail geometry offline if cheaper, export compact data and preserve needed interaction parameters. Houdini/Blender procedural assets and compressed VDB-derived fields are techniques documented in Igloo; Mola Zone uses Blender/textured art. |
| Live graphics controls | native range/select inputs, dat.GUI, Leva, lil-gui | Keep each parameter in a typed schema, use accessible controls, clamp values, support reset/presets; export/share configuration if valuable. |
| Dynamic browser icon | `<link rel="icon">`, SVG data URLs, Canvas, Web Workers and OffscreenCanvas | Update on meaningful state changes; use `prefers-color-scheme`, theme tokens, unread counts, progress or optional playful interactions. Favicon animation can be throttled. |

## A consistent motion architecture

Keep three authorities explicit. The product model stores real selections, data and navigation. The interaction controller converts gestures, time, scroll and pointer into targets and intent. The renderer consumes interpolated values and draws DOM transforms, SVG coordinates or GPU uniforms. Avoid a React state update for every movement or frame. Store live values in refs or the renderer and commit meaningful product state changes separately.

Use pointer coordinates normalized to the actual target rectangle (`u=(clientX-left)/width`, `v=(clientY-top)/height`), then transform them into the appropriate viewBox, canvas pixel or world space. Pointer events unify mouse, pen and touch. Capture pointer during dragging, track its ID, and handle pointerup, pointercancel, lost capture, keyboard alternative and resize. Use pointer velocity only from valid recent samples. In a 3D scene cast from normalized-device coordinates through the active camera, intersect the intended mesh or plane and map the hit into local coordinates.

## Springs, inertia and elastic components

A second-order spring follows a target with continuous position and velocity. With mass 1, stiffness `k`, damping `c`, integrate `a = k * (target - x) - c * v`; update `v += a*dt`, then `x += v*dt`. Critical damping is roughly `2*sqrt(k)`; lower values overshoot. For input-following, tune a responsive spring. For a soft body, use more damped local anchors. Smooth exponential interpolation without inertia is `x += (target-x)*(1-exp(-lambda*dt))`.

```ts
function stepSpring(s: { x: number; v: number }, target: number, dt: number, stiffness = 180, damping = 24) {
  const a = stiffness * (target - s.x) - damping * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
}
```

For numerical physics, accumulate clamped elapsed time, step at a fixed rate (for example 60–240 Hz depending on model stiffness and budget), cap time spent catching up and interpolate the render frame. Clamp velocities, keep units consistent and avoid numerical instability on background-tab return. A renderer's frame rate can vary independently. Spring stop criteria should include velocity and distance; suspend the frame loop when settled if the scene is event-driven. For a card that snaps back, keep velocity on release and integrate toward its rest pose. For drag-and-drop, determine the drop target on release and update product state while the animation resolves to it. For physical 2D/3D collisions, use engine stepping and debug colliders; visual mesh and physics collider need not match vertex-for-vertex.

### Soft-body deformation and splitting

References: Jellico, Squishy Lab, Blobmixer, Neal's lab, Droplets. Choose the model deliberately:

- Local mesh displacement: store immutable rest vertices, generate a displacement based on distance from a pointer hit, normal, pressure and elapsed hold. Restore centers via springs or an analytic recovery function. Preserve plausible volume with compensating bulge and recompute normals. Works for squeezing material without topology changes.
- Mass-spring or position-based dynamics: connected points with rest lengths, gravity and collision constraints. Use stable iteration counts and pin/drag constraints. Render a curve or mesh through the simulated positions. Good for ropes and flexible 2D SVG shapes.
- Implicit SDF/metaball topology: represent parent and child as centers, sizes and other shape parameters. Blend surfaces when near; separation emerges mathematically as distance grows. This visually connects and disconnects them independent of polygon topology. Track explicit child ownership in the simulation if new entities are important.

For a split/merge interaction, implement states `attached → stretching → detached → merging → attached` and an interruption path. Hold down on the object, drag a handle/satellite toward the pointer using a spring, and create a child only when stretch/neck threshold is crossed. Add hysteresis so an object near the boundary cannot rapidly alternate. On release preserve child velocity, limit active bodies and apply collision/bounds. To merge, approach the parent within a smaller radius, ease the child mass and remove the entity only after the merged surface settles. Approximate volume conservation for spheres with `r_parent_new = cbrt(max(r_parent³ - r_child³, 0))` if size represents volume. Use a deterministic reset and a clear way to interact with child entities. For a theme change, preserve visible child palette state if the design gives each child an identity.

## SDF, GLSL and raymarching

A signed distance function returns negative values inside, zero on the surface and positive values outside. Sphere distance is `length(p-center)-radius`. For 2D rounded corners, use the signed rounded-box distance to compute edge alpha. This is also useful for vector-like masks, not only 3D scenes.

```glsl
float sdSphere(vec3 p, float r) { return length(p) - r; }
float sdRoundedBox2D(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float smoothUnion(float a, float b, float k) {
    if (k <= 0.0001) return min(a, b);
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}
```

Union: `min(a,b)`, intersection: `max(a,b)`, difference A minus B: `max(a,-b)`. Smooth union produces a soft neck; reducing blend width or moving centers apart separates the surface. Linear interpolation between SDFs can be useful for morphing, but intermediate functions may no longer be true distance bounds. Use conservative step size when blending, twisting or applying noise. For 2D SDF edges use `fwidth(d)` and `smoothstep` for derivative-based antialiasing, with appropriate handling at low resolution.

To render a 3D implicit scene, create a full-screen triangle, compute a ray origin and direction per pixel using the camera basis, step by conservative distance toward the surface, stop at epsilon, max distance or step limit. Estimate surface normal by sampling the field with small offsets and normalize. Use diffuse/specular, Fresnel, optional approximate reflections, ambient occlusion, soft shadows and carefully budgeted secondary rays. Distinguish raymarching from rasterizing a mesh whose vertices have been deformed. Both are valid methods; choose the one that serves the effect.

```glsl
// Fragment-shader core. scene(p) is the chosen signed-distance function.
float trace(vec3 ro, vec3 rd) {
    float t = 0.0;
    for (int i = 0; i < 96; ++i) {
        float d = scene(ro + t * rd);
        if (abs(d) < 0.001) return t;
        t += max(d * 0.75, 0.0005);
        if (t > 30.0) break;
    }
    return -1.0;
}
```

Use analytically evaluated SDFs for small sets of primitives; for complex authored forms, sample a bounded 3D distance texture (volume SDF). WebGL 2 `TEXTURE_3D` and trilinear interpolation can support precomputed fields. Consider voxel memory, quantization, interpolation artifacts, volume bounds and precision. Transform world sample positions into each volume's local space. Render a lower-resolution scene if necessary and upscale with a high-quality composition. Jellico uses sampled 64³ volumes combined with procedural deformation and fixed-step physics; do not confuse the stored distance volume with a polygon mesh.

In raw WebGL 2, use `#version 300 es`, `in/out` instead of ES 1.00 `attribute/varying`, explicit fragment output and `texture()`. Set precision, build/compile/link program with useful error handling, use VAO, resize drawing buffer for CSS size × bounded DPR, and update uniforms for time, resolution, pointer, parameters, camera and theme. Read back GPU buffers only when needed; avoid readback every frame. Release programs, textures, FBOs and events on teardown and handle context loss/restore. For Three.js use ShaderMaterial or RawShaderMaterial appropriately, keep uniforms ref-driven and dispose resources. WebGL 1 fallback needs ES 1.00 syntax and compatible texture/framebuffer features.

## GPU effects and simulations

### Fluid cursor trails and color mixing

From WebGL Fluid Simulation and Hypercube. Maintain velocity and dye textures, render to floating-point/half-float ping-pong render targets where supported. On pointer movement inject a Gaussian splat into dye and velocity. Compute curl/vorticity confinement, divergence, solve pressure iteratively, subtract pressure gradient, and advect velocity/dye through the field. Add dissipation. The visual shader uses dye, optional bloom and sunrays. Separate simulation resolution from display resolution and use few passes on low-power devices. A lightweight alternative is fading Canvas strokes plus noise-driven distortion when physical advection is unnecessary.

### Particle fields, local force and mesh-to-particle morphs

From Phantom and Novacellix. For many points store static seed, base position, target and parameters in GPU attributes or textures. Use an analytic force such as `dir * exp(-distance²/radius²)` or a solver with a pointer collider. Use damped return to base position. Morph between distributions by interpolating matched positions. For dense systems, use instancing or GPU ping-pong computation. Avoid creating DOM elements for thousands of particles. Use instanced meshes for objects with volume and simple colliders for actual collision. For appearance, use noise, color gradients, normals/UVs, edge definition and a postprocess only when meaningful.

Igloo offers a complementary volume-driven method. Generate target distance and direction/gradient data for each desired shape offline, compress and deliver a compact volume texture, sample it in the particle update, and apply a bounded attraction toward the surface plus swirl/noise. Morph the field or target choice with hysteresis so particles move smoothly between identities. Map speed to the color/glow and optionally schedule an audio cue. Source documentation describes compressed VDB exports and particle shape changes, and the technical profile describes distance/direction samples. This can produce a shape from a simulation without forcing every particle to a fixed index. [Igloo case study](https://www.awwwards.com/igloo-inc-case-study.html).

### Surface growth and interactive textures

From Growing Rocks. Raycast the object, track pointer hit location in UV/object space, deposit a brush field into a texture or maintain a small list of strokes and time-to-live. In the vertex/fragment shader, sample the field to change displacement, albedo, roughness, opacity and emission. Place instanced grass/coral or crystal meshes above surface points where weight exceeds thresholds; align with surface normals. Use time and easing to make growth accumulate while holding and recede after a configured lifespan. Distinguish the visual brush locator from the actual render mask. Presets set light, texture colors and material; atomically update theme and simulation defaults. Provide clear/reset and low quality modes.

### Physical typography, attraction and render presets

Allsorts demonstrates an interactive body arrangement that can be scattered, reassembled, styled and composed into words. The creator documents deterministic Rapier, a custom WebGPU rasterizer, analytic shapes and a voxel light field rebuilt as objects move. A separate high-quality output uses path tracing; the interactive preview uses a cheaper renderer. [Allsorts engineering feature](https://tympanus.net/codrops/discover/allsorts/).

For an original implementation, maintain body IDs, physical transforms, material IDs, random seed, target positions and force mode. Generate targets by rasterizing original text or drawing into a small 2D canvas mask, sampling evenly spaced occupied points and adding controlled depth variation. Preserve the target point for each body across scatter/gather. Choose nearest available samples or a minimum-distance assignment for a smooth change of shape. At each fixed simulation step, apply a damped attraction toward the assigned target: `F = k*(target-position) - c*velocity`. Clamp force, allow contacts to resolve, and soften or temporarily disable the attraction during drag. Burst adds bounded radial impulses; Gather re-enables target attraction; gravity and drag use solver state. Use instanced meshes for rendering when matching geometry allows it.

Keep the render style (photo, limited-palette printing, grain, halftone, ASCII) separate from simulation. A style change should retain transforms and IDs. For depth of field, use depth-aware blur for live motion, and optionally accumulate small lens-jittered samples only when the scene is still. Invalidate accumulation on any camera, body, material or light change. Store seed and semantic composition parameters in a shareable configuration; if exact poses matter, serialize versioned transforms. Implement undo and reset for freely editable compositions. Degrade body count and postprocessing on low-power devices.

### Procedural materials

From Blobmixer, CineShader and Ronin161. Map time and local coordinates through coherent noise (simplex/Perlin, fBm, domain warping) to displace vertices or deform an implicit field. Recompute normal via derivative or neighbor samples. Use PBR material inputs (roughness, metalness, transmission, IOR, clearcoat, lights and environment) when mesh-based realism matters. For stylized toon shading quantize diffuse into bands and outline silhouettes using inverse-hull or edge detection. For iridescence change color by viewing angle and a controlled gradient. Build a control schema for meaningful edits (amplitude, frequency, speed, light color, environment). Render quality should be independently adjustable. Encode share state in URLs only when useful, validate and clamp incoming values, and keep unrelated/private state out of URL.

### Shared scene and postprocessing

From Ink Games, Monolith, Lusion, Trionn. A persistent viewport-sized canvas avoids recreating GPU context when content changes. Each scene/section owns its geometry, shader, camera target and lifecycle. Maintain active/prefetched/idle scene states; load visible assets first and release heavy inactive resources. Drive a transition through compositing two render targets with a mask, progress uniform and background. Shader compile and texture upload can stall first draw: prewarm relevant resources before visible entry, then monitor memory. A lightweight alternative is one canvas only for the hero.

For DOM-aligned WebGL images (Lusion), use normal HTML elements as layout/interaction anchors, read their bounding rects after layout/scroll or at a measured animation tick, and position orthographic mesh planes in the shared viewport canvas. Map image UVs to the rectangle with the same cover/contain choice, then animate distortion, depth, parallax and opacity. Hide the WebGL plane when its anchor is outside the viewport or occluded; provide an ordinary image under it for accessibility and fallback. Maintain correct mapping for device pixels, viewport resize and custom scroll offsets.

For shader-driven typography (Igloo), use a distance field glyph atlas, per-glyph UV rectangles, and quads with derivative-smoothed edge alpha to avoid pixelation under scale. MSDF uses multiple channels to preserve sharper corners. Scramble by remapping the glyph UV rectangle to a different atlas entry without re-layout; animate glitch displacements in a shader. Mirror important copy and actions with semantic HTML, maintain accessible focus and avoid texture text for normal long-form content. [Creator's shader UI description](https://www.awwwards.com/igloo-inc-case-study.html).

## Dynamic SVG and 2D geometry

SVG shapes expose `d`, `points`, `viewBox`, `transform`, `fill`, gradients, stroke, dash offset, clipPath and mask data. Use a path morph correspondence (equalized point counts, matching winding, stable point anchors) or GSAP MorphSVG. A continuously deformable blob can use points around a rest circle and a Catmull–Rom-to-Bezier path rebuilt from spring positions. Ensure the path stays closed and handles corners. For an elastic ring/menu/control, limit deformation and restore rest state with drag/hover/press springs. Use `fill-rule="evenodd"` for holes; set unique IDs for masks/gradients across instances. An animated SVG mask can reveal content by resizing/staggering grid rects. Avoid layout thrash: use transforms when path geometry is unchanged and a dedicated canvas if thousands of path points become expensive. Roman Jean-Elie uses MorphSVG interpolation with a canvas render callback to reduce DOM repaint overhead.

For icon morphs, align shapes and use meaningful state changes. For route transitions, capture initiating element geometry or pointer center, animate a mask/cover, update route at a controlled point, then reveal the destination. Keep browser history, focus and normal link behavior available. For SVG text masks and drawing effects, use path lengths and `stroke-dasharray`/`stroke-dashoffset`, or DrawSVG. Respect a reduced-motion option that settles directly.

## Scroll choreography and site rhythm

Use document scrolling as the default. Place visual layers inside a sticky region within a taller section. Derive progress `p=clamp((scrollY - start)/(end-start),0,1)` or use GSAP ScrollTrigger scrub/pin. Map progress to scenes, camera, color, text changes and visual masks with local ranges and easing. Keep progress reversible when scrolling backward. Use media/query-specific measurements; recalculate on resize, font load or content changes. Clear triggers on unmount and support anchor navigation. For a long story, reveal sections as the reader reaches them; pin only when a continuous visual transformation benefits from it. Avoid overscroll locks and excessive long blank space.

Simple GSAP sketch in React with clean disposal:

```ts
useLayoutEffect(() => {
  const ctx = gsap.context(() => {
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.4 }
    });
    timeline.to(shaderUniforms.progress, { value: 1, ease: 'none' });
  }, root);
  return () => ctx.revert();
}, []);
```

Register plugins once, choose actual start/end values based on measured layout, and import effects conditionally. In GSAP with Lenis, pass Lenis time from the GSAP ticker (`raf(time * 1000)`, `lagSmoothing(0)`, `autoRaf: false`), call `ScrollTrigger.update` on its scroll event and remove listeners/revert contexts ([smooth scroll § 3](smooth-scroll.md#3-one-frame-driver-exactly-one)). Follow installed library docs for API differences. Prefer CSS Scroll-Driven Animations or native IntersectionObserver when a simple effect is sufficient. For scrubbed text, wrap words/lines for animation but preserve a readable semantic text node/ARIA label; avoid animating every sentence by default. Use a shared global progression for connected visuals; make local animations independent of product state when they can interrupt.

### Chapter-based worlds and projection-mapped sets

The Spark's documented implementation combines cables.gl, Webflow, GSAP and a common DOM scroll controller. Its dialogue is data-driven, each scene gets its own scroll interval, and assets are prepared chapter by chapter. Detailed images projected onto simple geometry create visual depth with fewer vertices. The audio mix reacts to scroll velocity. [Creator engineering write-up](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/).

For an original experience, define chapter objects containing `id`, assets, scroll range, camera keyframes, scene cues, overlay copy, sound layers and next/previous navigation. Model phases as loading, ready, playing, boundary and error. Begin work on the next scene before the boundary when device and network budget permit. A hold interaction should show real completion progress, support cancellation and provide an equivalent keyboard action. Keep navigation and readable content available while loading. Frame the set with a camera spline or keyed transforms, use textured low-poly depth planes, layer foreground and background, and use original art with a clear visual narrative. For an authored cylindrical diorama like Aimee's Papercraft World, use a camera angle derived from eased wheel progress around the origin, while chapter labels and an accessible list of destinations share the same state. Avoid forcing page scrolling if a conventional navigation model better serves the task.

### Playable worlds and navigable product spaces

References: Bruno Simon, Jay, Mola Zone and Weisdevice. Treat a real-time world as one product navigation mode. An input controller maps keyboard/touch/pointer to normalized movement, action and camera intent. In the fixed simulation step, apply movement to a character/vehicle controller, resolve colliders, identify nearby sensor zones, and emit an event on enter/exit. Camera follow uses interpolated positions, damping, distance limits and a user-selectable orbit/close/wide mode. Track respawn points and restore a safe state after falls or invalid positions. The minimap transforms world XZ coordinates into an orthographic 2D view with readable markers and selection; clicking a destination can focus or travel to the relevant scene. Associate each hotspot with a meaningful URL/content destination and expose those routes in the ordinary DOM. Add conventional accessible controls, a motion-reduced presentation and a direct information view. Releasing input, switching camera, opening a modal, blurring the page and returning to the world must all behave predictably. The portfolio source and case studies are linked in atlas entries 26–29.

### Interactive diagrams and parameter scrubbers

References: Mechanical Watch, Rauno Craft, Painting with Math. Represent the underlying quantity or phase as a single domain value. Map normalized pointer movement and keyboard step to that value and derive the SVG marker, numeric label, graph geometry, explanatory state and mechanical parts from it. Use `getScreenCTM().inverse()` to map pointer pixels into SVG coordinates where necessary. For a path with a geometric parameter, `getTotalLength()` and `getPointAtLength(s)` expose points along the curve; sample or solve for a specified x-coordinate if the data is expressed by x rather than arc length. For mechanical education, derive connected rotations from gear ratios and a stable phase, then separate model time from a playback scrubber. Always offer range/control semantics and a readable value. Keep the visual state deterministic so that scrubbing backward reproduces the earlier mechanism exactly.

## Dynamic color, theming and favicon

Define design tokens for background, text, accent, surface, outline and motion material, plus contrast-safe variants. Represent the current palette by semantic role; CSS custom properties render DOM, shader uniforms render canvas, SVG `fill`/`stroke` render vectors, and favicon derives its color from that same state. Avoid piecemeal independent theme transitions that produce a mismatched tab or illegible text. Transition with crossfade, mask/radial wipe or interpolate colors; consider perceptual OKLCH or linear-light interpolation rather than interpolating overly saturated sRGB blindly. Validate contrast across intermediate states, including overlay text.

Use mutable favicon only when it communicates identity, active mode, real status or a purposeful delight. A static dynamic SVG updates quickly at state boundaries, and a Canvas favicon can depict progress, blink, a miniature animation or game state. Keep a real accessible UI/status in the app. Respect theme preferences and restore default when appropriate.

```ts
function applyThemeFavicon(color: string) {
  // Use a validated theme token, never interpolate arbitrary markup.
  const safeColor = /^#[0-9a-f]{6}$/i.test(color) ? color : '#163c62';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="8" fill="${safeColor}"/><circle cx="16" cy="16" r="6" fill="white"/></svg>`;
  let icon = document.querySelector<HTMLLinkElement>('link[data-app-favicon]');
  if (!icon) {
    icon = document.createElement('link');
    icon.rel = 'icon'; icon.type = 'image/svg+xml'; icon.dataset.appFavicon = 'true';
    document.head.appendChild(icon);
  }
  icon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
```

In an existing app, reuse or manage its designated favicon link and respect fallback/apple-touch icons. Test supported browsers as icon cache and SVG/PNG behavior vary. For an animated icon, use a 16–32 px grid, Canvas `toDataURL('image/png')` or OffscreenCanvas `convertToBlob`, update at a modest cadence (state thresholds or roughly 6–12 fps for playful animation), avoid redundant frames and revoke Blob URLs after replacement. Background throttling varies; workers can help, but use them only when genuinely necessary. Use `visibilitychange` when focus/idle is the interaction. For progress, set title and icon from the actual progress state. Favicon.im, Super Favicon, Color Name, Random Colour, FavIconX and Jellico are complementary studies.

## Audio, artwork and visual feedback

Gesture-unlock audio. A short gain envelope avoids clicks; use a global gain/mute and per-effect voices. Attach a sound event to press, collision, section change or playable key only when useful. Use an analyser to sample frequency/RMS for visual rhythm, not for driving unrelated product states. Gracefully handle unavailable audio. Canvas and 3D scene art should be original or permitted, with sensible compressed glTF and image formats, controlled typography, procedural randomness seeds and fallback imagery. For a true motion UI, couple a feedback sound or haptic indication to state changes only when supported and appropriate.

## Performance and accessibility checks

- Measure actual CPU/GPU cost. Smooth animations favor transform, opacity and GPU uniforms over layout properties; avoid allocations inside rAF and unnecessary high-frequency React re-renders.
- Bound DPR and fragment workload. Use a stable quality level or adaptive resolution with hysteresis when measurements indicate it. Batch/instance graphics and cap particles, bodies and shader step counts. Reduce mobile scene complexity and pause offscreen/hidden/settled effects.
- Initialize lazily and show a meaningful static/DOM experience while graphics assets load. Handle WebGL context loss, shader compile errors and WebGPU fallback. Avoid locking the entire page indefinitely for decorative assets.
- Preserve native tab ordering, labels, focus styles, reduced motion, keyboard alternative, touch/drag cancellation and contrast. Provide instructions for unusual interactions. Keep text, primary actions and essentials accessible even when the canvas is unavailable.
- Test at real resize/orientation changes, across a fast and lower-powered viewport where possible, with scrolling back and forth, interrupted gestures, switching themes mid-animation, reset, keyboard-only, and a real production build.


### Painterly, dithered and refractive rendering styles

The live WebGL Style Library demonstrates three switchable render pipelines with shared parameter controls and a serialized URL hash. A single style registry can map an identifier to a scene factory, uniforms, preset schema, lifecycle and export module. For liquid chrome, sphere SDF smooth-union plus procedural sky reflection and Fresnel rim produces a continuous metallic surface. For bioluminescence, apply layered 3D noise displacement to an icosphere and a separate point field; render emissive elements with selective bloom, then quantize via a tiled Bayer 8×8 threshold and faint CRT scanline. For painterly scenery, render sparse flat-shaded geometry, use a four-quadrant Kuwahara filter (select the local region of minimum color variance), detect edges with Sobel gradients, posterize to a small palette and overlay subtle procedural paper grain. Keep the pipeline configurable and reduce internal resolution/expensive passes with device performance.

For a refractive pointer trail like the observed Lusion hero, maintain a downsampled persistent velocity/ink texture; inject a soft velocity impulse along the pointer trajectory, apply diffusion or dissipative feedback each frame, then use the field gradient to offset scene sample coordinates and apply a narrowly bounded chromatic separation. The render target must include the surfaces that are being refracted if the visual spans the DOM; a standalone DOM overlay can instead approximate the effect over known background colors. Respect reduced motion and preserve input hit targets. [WebGL Style Library](https://webgl-style-library.vercel.app/) · [Lusion](https://lusion.co/)
