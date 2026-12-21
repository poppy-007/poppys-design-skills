# Form Lab · reusable modules and verification

**Checkpoint · 2026-12-19 · 29/29 Chrome studies passed.** The studies share code. Their count describes tested combinations, not independent engines. The source lives in [creative-core](../assets/creative-core/). Start with the physics, object or material needed for the brief. Change the geometry, parameters and design to fit the project. Keep the gallery controls and diagnostics out of production.

## Run and reproduce

The production engine for rendered objects and scenes is `assets/render-core/` ([render engine](render-engine.md)); its lab is `assets/render-core/lab.html` and its tests `assets/render-core/verify.mjs`.

- In `assets/creative-core` run `node verify.mjs` for deterministic numerical tests. Run `python -m http.server 8746 --bind 127.0.0.1` there and open [lab.html](../assets/creative-core/lab.html) at `http://127.0.0.1:8746/lab.html`. Append `#prism`, `#split` or another ID in the table to start there. A standalone bundled copy called **Form Lab.html** was also delivered beside the skill folder. The source version uses native ES modules and needs HTTP.
- Select a study and drag. The arrow keys move the target when the canvas has focus, Space releases it. Pause permits deliberate input steps. Reset reconstructs the study. Reduced motion starts paused. **Check all** runs the in-browser suite, then displays clickable thumbnails and measurements.
- [scenes.mjs](../assets/creative-core/scenes.mjs) contains the ID registry and presentation adapters. [lab.mjs](../assets/creative-core/lab.mjs) owns input, clock, navigation, GPU canvas and browser checks. [verify.mjs](../assets/creative-core/verify.mjs) contains the headless tests. No runtime package or network service is required.
- When extending the lab, register the new study and its input behavior, add an invariant to the numerical tests, and include a control/gesture pair. Review the rendered image and record the result here. Keep the installed skill and archive in sync after edits.

## Module map and evidence

The last column reports changed pixels on an 800 × 480 canvas from the final Chrome run. It is evidence of response, not a score or performance benchmark. Every row also passed the initial-frame repeatability comparison, pointer-up check and post-release draw. Counts can vary by hardware, browser and rasterization.

| ID | Import or recipe | What to change or inspect | Changed pixels |
|---|---|---|---:|
| cloth | systems · fabric | Grid size, spacing, diagonal stiffness, gravity and wind. Pins stay fixed as checks shear. | 95,044 |
| rope | systems · fabric with rows 1 | One sagging chain with pinned ends, adjacent length and weaker bend links. Pull at midspan. | 17,237 |
| soft | systems · membrane | Supply a custom closed contour. Edge, chord, signed area and rest forces restore the star. | 62,633 |
| disks | systems · disks, contact | Drag a rotating disk through a pile. Contact impulse, friction and spin move neighbors. | 32,309 |
| split | systems · division | Pull past a threshold once, track child IDs and mass, then re-grab and merge at the smaller radius. | 16,599 |
| float | systems · pool | A damped 1D wave couples to a float through submerged depth. Press, release and observe recovery. | 21,544 |
| ink | fluid · ink | Semi-Lagrangian dye transport with pressure projection. Drag to inject velocity and pigment. | 71,277 |
| flock | fields · swarm("flock") | Local separation, alignment, cohesion and target steering. | 27,196 |
| orbit | fields · swarm("orbit") | Drag a softened gravity source with tangentially seeded particles. | 24,199 |
| vortex | fields · swarm("vortex") | Bounded radial attraction below the midline and repulsion above, tangential flow and turbulence. | 39,814 |
| formation | fields · swarm("formation") | Replace the rose with target points sampled from a drawing. Disperse and spring back. | 19,704 |
| shards | fields · fracture | Give each triangle a blast impulse and angular velocity, then restore its original transform. | 133,231 |
| vessel | objects · lathe, vessel | Revolve an original radius-height profile. Change the shoulder, base, neck or segment count. | 70,940 |
| jewel | objects · jewel | Phase-shift adjacent rings and change facet count. Rotate to inspect shading. | 67,297 |
| shell | objects · shell | Change logarithmic growth, turns and ribs of an open spiral. | 63,811 |
| knot | objects · knot | Wrapped parametric mesh with a trefoil centerline. Vary thickness. | 89,556 |
| tree | objects · branches | Binary recursion with angle and depth controls. Drag for wind and spread. | 57,331 |
| svg | objects · vectorMorph, blossom | Resample two closed paths and align winding and start vertex. Update the SVG d attribute and matching Canvas contours. | 30,895 |
| chrome | materials · chrome | Rotate a twisted hollow solid through a procedural reflective environment. | 114,709 |
| glass | materials · glass | Refract an image with surface normals, per-channel offsets and a Fresnel rim. | 113,045 |
| pearl | materials · pearl | View angle and animated phase vary the interference colors. | 116,505 |
| dissolve | materials · dissolve | Move a noise cutoff across the surface and highlight its boundary. | 68,429 |
| print | materials · print | Rotated halftone cells, luminance-dependent radius and grain. Drag for dot frequency. | 306,592 |
| mirage | materials · mirage | Distort UVs using animated noise weighted by distance from the input. | 16,479 |
| ember | materials · ember | Drag the core of a noise-driven flame and smoke plume. | 177,951 |
| water | materials · water | Move the origin of damped waves over a texture. | 94,873 |
| bloom | materials · bloom | Twenty spiral samples gather bright neighbors, with a movable gain region. | 53,373 |
| trail | trails · lightTrail | Age a time series of pointer positions and draw fading offset strands. | 14,510 |
| prism | scenes · prism + fracture + glass | Upload live shards as a texture behind a custom hollow hexagonal prism. The same drag rotates the lens and scatters tiles. | 142,607 |

## Reuse the parts

### Physics

Copy [systems.mjs](../assets/creative-core/systems.mjs) with [physics.mjs](../assets/creative-core/physics.mjs) and [geometry.mjs](../assets/creative-core/geometry.mjs). Add [fields.mjs](../assets/creative-core/fields.mjs) or [fluid.mjs](../assets/creative-core/fluid.mjs) for those systems. [trails.mjs](../assets/creative-core/trails.mjs) is independent. The gallery's world is 800 × 480 with positive y down. Map client coordinates through the canvas bounding rect. Use seconds and one fixed clock. The simulations maintain mutable state independently of drawing.

```js
import { createFixedStepper } from "./physics.mjs";
import { membrane } from "./systems.mjs";
import { closedSmoothPath } from "./geometry.mjs";

export function softLogo(path, contour, input) {
  const body = membrane(contour);
  const clock = createFixedStepper(dt => body.step(dt, input), { hz: 120 });
  return elapsedSeconds => {
    clock.advance(elapsedSeconds);
    path.setAttribute("d", closedSmoothPath(body.points));
  };
}
```

Use a non-self-intersecting contour of evenly spaced {x,y} points, ideally dozens. The caller updates `input = {x,y,down}` in place and invokes the returned function each frame. Capture the pointer on press, release on up, cancellation or blur. For reliable splitting, observe the starting point for at least one step before moving the target. Recreate the solver to reset it.

- `lattice(points, edges, options)` mutates nodes with x, y, vx, vy and invMass. Use zero inverse mass to pin a node and keep at least one free. Edges are [indexA, indexB, projectionStrength]. Rest lengths come from the supplied pose. Use area only with one ordered closed boundary. Strong pulls can fold a membrane. There is no self-contact solver.
- `fabric({cols, rows, spacing, options})` accepts options for gravity, restore, wind and passes. One row makes a cable. `disks({count,gravity})` is a discrete 2D disk solver with fixed gallery walls. For arbitrary polyhedra, high-speed contact or complex joints use the engine guidance in [custom physics](custom-physics.md).
- `division({fraction,minMass,split,merge})` defaults to 0.18, 0.16, 138, 82. minMass gates the parent before splitting. Children have persistent IDs. The gallery renders rings so identity remains visible. To make a liquid connection, feed centers and radii proportional to sqrt(mass) into a separate smooth-union 2D field. The original [metaball example](../assets/creative-core/metaball-shader.mjs) is a visual shader only. A 3D constant-density volume needs cube roots.
- `pool({count,speed})` requires speed × dt ≤ grid spacing. `ink({w,h,iterations})` uses a 120 × 72 CPU grid by default. Step at 60 Hz. Read the current dye, u and v buffers after each step because the solver swaps storage. Projection reduces divergence with finite iterations.
- `swarm(mode,{count,seed,targets})` accepts custom target points for formation. Flocking uses quadratic neighbor search. Use spatial bins for large crowds. `fracture(triangles)` needs pre-triangulated [x,y] vertices in groups of three, with no runtime mesh cutting or inter-shard collision. `lightTrail().step(dt,point)` stores a sample, passing null lets it fade. Call draw(context) and clear() as needed.

### Objects and materials

[objects.mjs](../assets/creative-core/objects.mjs) imports systems and geometry. `surface((u,v) => [x,y,z], cols, rows, {wrapU,wrapV})` returns Float32 positions and Uint32 indices. Use positive integer subdivisions. `lathe([[radius,y,phase],...],segments)` creates custom ring profiles. Axis caps contain coincident vertices. Weld or drop zero-area triangles before computing export normals or using a physics collider. The lab uses `facets` for depth-sorted Canvas previews. Use a depth-buffered renderer for complex overlapping surfaces. `vectorMorph(from,to,count)` returns a function from 0–1 to SVG path data. Handle holes and multiple contours separately.

[materials.mjs](../assets/creative-core/materials.mjs) requires [webgl2.mjs](../assets/creative-core/webgl2.mjs). It can shade an SDF or sample another canvas, image or video. Pass trusted authored GLSL defining `float model(vec3 p)` for custom shapes. Fit it inside about 1.5 units of the origin, and preserve conservative distance bounds. A mesh buffer is not an SDF. Use a mesh material or bake a distance volume for arbitrary meshes.

```js
import { createEffect } from "./materials.mjs";

export function glassLayer(canvas, source) {
  const fx = createEffect(canvas, "glass", { maxDpr: 1.5, model: `
    float model(vec3 p) {
      p.yz = rotate(.6 + uPointer.y) * p.yz;
      p.xz = rotate(uPointer.x + .2*uTime) * p.xz;
      return length(vec2(length(p.xy) - .72, p.z)) - .22;
    }` });
  fx.resize();
  return {
    resize: fx.resize,
    draw(time, x, y) {
      fx.upload(source);
      fx.draw({time, x, y, amount: 1});
    },
    dispose: fx.dispose
  };
}
```

Use a CSS-sized output canvas and a different origin-clean input canvas. Pass seconds, x = (2 × localX − width) / height and y = 1 − 2 × localY / height. For static input upload once. Call resize on layout changes and dispose on teardown. Use separate targets for multiple passes. Preserve a usable fallback when WebGL2 fails. Glass, studio reflections, smoke, bloom and iridescence are stylized screen effects. They do not model complete optical transport or combustion.

## Evidence and continuation

- Numerical run on Node 24.18.0 passed. Maximum residual full-strength edge errors after release were 0.432, 0.098 and 0.000032 world units for cloth, rope and membrane. Four successive child creations and four merges preserved total mass. Contact impulse conservation, spin, pile floor, float recovery, particle bounds, formation return, shard return, mesh indices, path endpoints and trail expiry passed. One pressure projection reduced the seeded velocity divergence RMS from 1.8762 to 1.2861.
- Browser pass one passed 27/28. The halftone thumbnail failed a comparison of differently sampled images. The revised test uploads four known swatches and checks 64 interior RGB samples with tolerance 2 per channel. It tests orientation and color independently of the pattern. The combined prism study was added for the second pass.
- Final standalone bundle served over loopback in desktop Chrome passed 29/29. The browser harness dispatches pointer events through the gallery's input handlers, advances a separate idle simulation to the same half-second, and compares pixels whose summed RGB difference exceeds 15. A pass requires at least 25 changed pixels, matching initial frames, release and another draw. SVG path mutation and split/rejoin have additional assertions. GPU cases check WebGL errors and texture transfer. Reviewed the full thumbnail sheet. The final bundle generated no observed warning or error logs.
- Separate direct browser actions on Cell division yielded 1 → 2 → 3 → 2 bodies then 1 on reset, mass 1.0000 throughout. Also exercised Kinetic prism with pause, keyboard input, release and play. The remaining checks used synthetic gestures in Chrome. No physical touch device, Safari, Firefox or device-specific performance qualification in this pass.
- Resume with target-device testing when a project selects a module. Recheck worst-case interaction, long idle, resize, touch cancellation, GPU fallback and frame budget on that hardware. Save any new behavior and limitations next to the relevant entry.

## Motion library extension
2026-12-19 — Started a separate Motion Lab with actual GSAP 3.15.1, native scroll, SVG, palette and icon, custom input, and recent platform animation APIs. Browser results are pending; the physics lab retains its existing checkpoint.

Motion Lab source created in assets/motion-core with seven categories. Browser pass pending.

First Chrome pass 26/34. Diagnosed stale transform readbacks, GSAP initialization of SVG shapes/paths, velocity timing, hold frame scheduling, and favicon browser-extension rewriting. Correcting these and adding deeper cross-system tests.


### Motion Lab completed

2026-12-19 — 38 additional browser studies passed in Chrome. The full suite and targeted final checks cover GSAP timelines, custom eases, Flip, Draggable/Inertia and Observer, ScrollTrigger and native scrolling, dynamic SVG and shader uniforms, color transitions, actionable Canvas/SVG favicons, and multi-input gestures. Added native ViewTimeline, scoped View Transition, native snap, animated favicon and a combined scroll/SVG/theme/favicon system. See [Motion Lab modules and browser evidence](motion-lab.md). Both labs now contain 67 validated study cases. Counts refer to tested use cases that share several reusable modules.

## Official Liquid Glass UI extension

2026-12-20 — Added [the actual Liquid Glass UI kit](liquid-glass.md), with released source, original license, all 21 public items, strict typecheck, production build, and 23 browser checks. The original 83 Form, Motion and Render Lab checks remain separately recorded. This extends the skill’s UI-control capabilities with the official library.
