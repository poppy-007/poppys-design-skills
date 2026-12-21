# Deep technical reference library

Research scope revised 2026-12-19: 20 ranked references in each of ten topics, excluding typography in this round. Selection prioritizes precise mechanisms, source code or inspectable interactive examples, reputable author/official documentation, usefulness for original implementation, and current platform compatibility. Established algorithm papers remain useful alongside the latest browser APIs. Ranking is editorial, specific to the skill's intended work. A source verified here is not automatically a browser-tested experience. The [58-site live-study atlas](reference-atlas.md) and [browser notebook](browser-study.md) retain those distinct observations.

## Research and continuation tracker

| Topic | Reference list | Status |
|---|---|---|
| Dynamic SVG | [20 sources](deep-research/dynamic-svg.md) | Complete |
| Modern WebGL2 / WebGPU | [20 sources](deep-research/modern-webgl.md) | Complete |
| GLSL and procedural shading | [20 sources](deep-research/glsl.md) | Complete |
| SDF geometry and raymarching | [20 sources](deep-research/sdf.md) | Complete |
| GSAP | [20 sources](deep-research/gsap.md) | Complete |
| Custom physics | [20 sources](deep-research/physics.md) | Complete |
| Scroll-driven animation | [20 sources](deep-research/scroll.md) | Complete |
| Gestures and interactions | [20 sources](deep-research/interactions.md) | Complete |
| Dynamic favicons | [20 sources](deep-research/favicons.md) | Complete |
| Dynamic color and theming | [20 sources](deep-research/color.md) | Complete |

All ten lists are complete, with 200 ranked topic entries. Each includes links, the mechanism to extract and an original build application or test. Cross-topic references recur where a mechanism spans categories; count distinct resources within each topic. Read the topic relevant to the current creation task. Avoid loading the entire catalog during an implementation. The 58 live tests remain distinct from this source/documentation research round.

## Implementation checkpoint

- Expanded skill routing for standalone custom effects, creative coding, whole experiences and product MVPs. Four specialist guides cover [vector/typography](vector-typography.md), [GPU shaders](shader-rendering.md), [physics](custom-physics.md) and [motion/interaction](motion-interaction.md). The new reference research excludes typography as requested.
- Included original optional source assets for vector contour sampling/morphing, fixed-step springs, distance/area constraints, WebGL2 and a pointer-driven GLSL distance-field shader. [Preview source](../assets/creative-core/preview.html) can run through a local static server serving the `assets/creative-core` directory. It is an isolated technical demonstration of the kernels.
- Verified numerical helpers with Node: progress range, closed vector geometry, resampling and winding/start alignment, same spring trajectory at 30/60/120/144 Hz, fixed node distance constraints and area projection convergence. Verified preview in Chrome: SVG circle morphs into a five-lobed form, pointer movement separates rendered implicit bodies, and the shared theme changes SVG fill, control accent, GPU material and generated favicon payload. Reset restores initial states. The browser automation applies its own favicon badge wrapper, so unwrapped tab pixels were not independently verified. WebGL2 compiled/linked and rendered correctly, with no observed warning/error logs in the inspected session. The preview's implicit body connection is visual; a full logical split/merge simulation follows separate state-machine guidance.
- Next research continuation: choose a specific category and use case, open its source/demo, isolate relevant behavior, build or adapt an original component, verify it in the target browser, then record the implementation detail and any evidence limitations here or in the relevant engineering guide.

- [Reusable modules and browser evidence](module-lab.md) records the 29/29 desktop Chrome study results, numerical checks, reusable APIs and remaining device tests for Form Lab.

- See [Motion Lab](motion-lab.md) for 38 browser-tested studies and reusable ES modules for GSAP, scroll, SVG, color, favicons, gestures and advanced browser animation.


## Liquid Glass UI integration

[Liquid Glass UI](liquid-glass.md) records the real released kit, its WebGL2 lens and DOM reconstruction techniques, accessible spring controls, pinned official registry files, and exact-install workflow. Added 21 component pointers to the local catalogue.
