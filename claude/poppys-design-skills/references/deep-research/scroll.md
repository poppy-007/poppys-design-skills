# 20 references — scrolling and scroll-linked experiences

Checked 2026-12-19. Focus on scroll as an actual continuous input, scene progression, reversible transitions and layout-aware behavior. [Motion engineering](../motion-interaction.md).

| Rank | Reference | Mechanism and experiment |
|---:|---|---|
| 1 | [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) | Mapping measured start/end, scrub, pin, refresh and progress to a real timeline. Create a reversible sticky scene with smooth local ranges. |
| 2 | [Lenis](https://github.com/darkroomengineering/lenis) | Smooth scroll with native-like page behavior and GSAP timing integration. Test touch and wheel, anchor navigation and frame synchronization. |
| 3 | [Scroll-driven animations examples](https://scroll-driven-animations.style/) | Live demos and tools for native CSS/scroll timeline effects. Experiment with reveal, progress, parallax and scroll-linked artwork without a polling loop. |
| 4 | [CSS Scroll Animations specification](https://www.w3.org/TR/scroll-animations-1/) | Normative scroll/view timeline concepts, ranges and ordering. Use when browser behavior depends on geometry or scroll container semantics. |
| 5 | [MDN scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations) | Applied native CSS timeline guidance and browser API concepts. Use progressive enhancement where compatible. |
| 6 | [GSAP ScrollSmoother](https://gsap.com/docs/v3/Plugins/ScrollSmoother/) | Smooth wrapper/content and integrated ScrollTrigger effects. Coordinate fixed overlays and DOM-aligned graphics with the same position source. |
| 7 | [Motion useScroll](https://motion.dev/docs/react-use-scroll) | React motion values for page/container/element scroll with configured offsets. Bind transform/spring without re-rendering on each wheel event. |
| 8 | [Scrollama](https://github.com/russellsamora/scrollama) | Intersection-driven scrollytelling steps and progress callbacks. Build a semantic article with sticky interactive visual that changes by section. |
| 9 | [Locomotive Scroll](https://github.com/locomotivemtl/locomotive-scroll) | Scroll/parallax library with in-view behavior. Inspect version-specific APIs, preserve normal navigation and avoid competing smooth-scroll engines. |
| 10 | [CSS scroll snap](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_snap) | Real native snapping, scroll containers, alignment and padding. Use for keyboard/touch-friendly galleries with bounded snapping. |
| 11 | [IntersectionObserver](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) | Efficient asynchronous visibility thresholds. Activate scenes on entry, stage resources and sleep offscreen processes. |
| 12 | [GSAP Observer](https://gsap.com/docs/v3/Plugins/Observer/) | Normalized wheel/touch/pointer deltas and direction; useful for purposely gesture-controlled worlds. Offer a direct route/action and leave ordinary document scrolling intact where appropriate. |
| 13 | [Scroll-driven Blender camera path — July 2026](https://tympanus.net/codrops/2026/07/07/building-a-scroll-driven-3d-gallery-using-a-blender-camera-path-with-three-js-and-gsap/) | Export an authored curve, reconstruct it with Three.js, target a normalized camera parameter and smooth it via GSAP. Adapt for circular gallery or spatial story. |
| 14 | [Scroll-revealed WebGL gallery — Feb 2026](https://tympanus.net/codrops/2026/02/02/building-a-scroll-revealed-webgl-gallery-with-gsap-three-js-astro-and-barba-js/) | DOM-aligned WebGL textures, GSAP ScrollSmoother and shader entrances, then image-to-detail route transitions. Keep visual position and layout measurements synchronized. |
| 15 | [Infinite scroll gallery — July 2026](https://tympanus.net/codrops/2026/07/30/building-an-infinite-gsap-scroll-gallery-with-parallax-and-flip-transitions/) | Modular scroller, per-item parallax, wrapping and FLIP transitions. Build looped browsing while ensuring links and keyboard movement retain meaningful order. |
| 16 | [The Spark creator case](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) | Chapters own measured scroll intervals, load in stages, coordinate overlay narrative and velocity-driven audio. Principal chapter gates tested previously. |
| 17 | [The Monolith creator case](https://tympanus.net/codrops/2025/11/29/building-the-monolith-composable-rendering-systems-for-a-13-scene-webgl-epic/) | Thirteen-scene visual story with composable renderer systems. Design scene-local assets under a shared master progress and transition controller. |
| 18 | [Trionn architecture](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/) | Synchronized timeline, 3D, smoother and responsive scenes. Build a coherent press-to-enter and scroll-driven spatial relationship. |
| 19 | [Jellico scroll architecture](../browser-study.md#jellico--primary-reference) | Sticky section progress controls object camera/pose, palette and icon while local gestures still deform the object. Preserve independent pointer and page state. |
| 20 | [SVG mask scroll transitions](https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/) | Staggered rectangles or columns in a generated vector mask, reversing precisely with scroll. Build an original responsive directional wipe. |

## Transfer into the skill

Choose native scroll, CSS timelines, GSAP or section observers based on required continuous/discrete behavior. For camera journeys, define progress ranges, camera keyframes/curves and overlay state explicitly. Use one time source, measure after layout, support resize, reverse, anchor jumps and reduced motion, and avoid introducing decorative empty scroll distances. Scene transitions and ordinary navigation should remain functional when graphics are loading.
