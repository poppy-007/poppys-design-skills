# 20 references — GSAP choreography and animation engineering

Checked 2026-12-19. This list combines current official API/agent references and creator case studies with complex choreography. [Motion engineering](../motion-interaction.md).

| Rank | Reference | Mechanism and exercise |
|---:|---|---|
| 1 | [Official GSAP AI skills](https://github.com/greensock/gsap-skills) | Library-maintained guidance for core API, timelines, scrolling, plugins and integration. Adapted into [GSAP engineering](../gsap-engineering.md) (2026-12-20); its horizontal-scroll example and `refreshPriority` direction are wrong upstream. |
| 2 | [GSAP Timeline](https://gsap.com/docs/v3/GSAP/Timeline/) | Sequence effects with labels, relative starts, nested timelines, seeking, reversal and control. Build one reversible entry scene from smaller authored beats. |
| 3 | [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) | Scroll-to-progress mapping, pinning, scrub, start/end, velocity, refresh and cleanup. Build a sticky multi-stage composition with repeatable reverse scroll. |
| 4 | [MorphSVG](https://gsap.com/docs/v3/Plugins/MorphSVGPlugin/) | Interpolate original path shapes and adjust matching/index/winding. Test the outline at multiple progress values. |
| 5 | [Flip](https://gsap.com/docs/v3/Plugins/Flip/) | Record before/after element geometry, invert with transforms and animate back to the new layout. Use for card-to-detail, filter layout or expanded navigation. |
| 6 | [DrawSVG](https://gsap.com/docs/v3/Plugins/DrawSVGPlugin/) | Stroke-length choreography over vector paths. Tie a drawing animation to real interaction or route progress. |
| 7 | [MotionPath](https://gsap.com/docs/v3/Plugins/MotionPathPlugin/) | Alignment, rotation and progress along custom paths. Move a scene element or camera proxy on a defined trajectory. |
| 8 | [Observer](https://gsap.com/docs/v3/Plugins/Observer/) | Input abstraction for wheel, touch and pointer with accumulated movement, direction and velocity. Use for a gesture-controlled scene while preserving native navigation where needed. |
| 9 | [Draggable](https://gsap.com/docs/v3/Plugins/Draggable/) | Bounded element dragging, callbacks, hit testing and optional inertia integration. Implement an accessible physically responsive card or map. |
| 10 | [gsap.quickTo](https://gsap.com/docs/v3/GSAP/gsap.quickTo%28%29/) | Reusable tween target for frequently changing numeric properties. Good for cursor-following hover affordances that interrupt smoothly. |
| 11 | [gsap.matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/) | Media-specific animation setup and teardown, including reduced-motion and responsive layout changes. Verify desktop/mobile independently. |
| 12 | [gsap.context](https://gsap.com/docs/v3/GSAP/gsap.context%28%29/) | Scoped collection and cleanup/revert in component lifecycle. Prevent stale transforms and duplicate triggers after navigation. |
| 13 | [Trionn — architecture, 2026](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/) | One coherent relationship between ScrollTrigger time, Lenis, 3D scene controls and audio cues. Study card layouts and press/hold-based interaction. |
| 14 | [Maxima Therapy — React/GSAP, 2026](https://tympanus.net/codrops/2026/04/06/building-the-maxima-therapy-website-react-gsap-and-dabbling-with-ai/) | Carousel, morphing UI, animated sticker components, routing and native content. Use on ordinary websites where playful SVG and physics can add distinctive response. |
| 15 | [KODE Immersive](https://tympanus.net/codrops/2025/06/16/inside-the-frontier-of-ai-webxr-real-time-3d-crafting-kode-immersive/) | Choreography of interactive WebGL, scroll transitions, scratch effect and changing service scenes. Link timeline to genuine object manipulation. |
| 16 | [Roman Jean-Elie portfolio](https://tympanus.net/codrops/2025/11/27/letting-the-creative-process-shape-a-webgl-portfolio/) | MorphSVG transforms a portal into detailed letter masks with an alternative Canvas render callback. Generalize to original logo-shaped route transitions. |
| 17 | [The Spark](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) | GSAP coordinates JSON-driven interface cues and a separate cables.gl world via scroll progress. Model chapter loading and hold gates. |
| 18 | [The Monolith](https://tympanus.net/codrops/2025/11/29/building-the-monolith-composable-rendering-systems-for-a-13-scene-webgl-epic/) | Many authored scenes organized as composable render systems. Use a narrative timeline to orchestrate state instead of unmanaged per-section animations. |
| 19 | [Animating WebGL shaders with GSAP](https://tympanus.net/codrops/2025/10/08/how-to-animate-webgl-shaders-with-gsap-ripples-reveals-and-dynamic-blur-effects/) | Tween live uniform objects for click-centered ripple, transitions and blur; convert pointer hits into mesh coordinates. |
| 20 | [SVG mask scroll transitions, 2026](https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/) | Generative masks, stagger and reversible scroll timelines. A reference for a real geometry-based scroll reveal with multiple variants. |

## Transfer into the skill

Build named timelines with clear ownership, drive actual numeric state for WebGL/SVG/DOM, and prefer a reusable tween for high-frequency input. Define reversible entry/release and use responsive setup/revert. Integrate GSAP with a single scroll/render clock. Review all effects at intermediate progress, not only their final frames.
