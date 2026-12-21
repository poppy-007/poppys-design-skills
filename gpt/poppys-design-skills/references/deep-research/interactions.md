# 20 references — gestures, micro-interactions and tactile components

Checked 2026-12-19. Use the mechanisms to build hover, press, hold, drag, flick, brush, pinch, reveal, reset and focus behavior that is genuinely stateful. [Motion guide](../motion-interaction.md).

| Rank | Reference | Mechanism and exercise |
|---:|---|---|
| 1 | [Pointer Events — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) | Unified mouse/pen/touch events, pointer IDs, pressure and cancel. Build a local gesture controller that works during drag/release and multi-input interruption. |
| 2 | [Pointer capture — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) | Continue receiving pointer movement after leaving the target. Handle lost capture and cancellation instead of leaving an interaction stuck. |
| 3 | [CSS touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action) | Coordinate a touch gesture with browser scrolling and zooming. Apply only the necessary axis restriction to the gesture surface. |
| 4 | [Motion gesture animations](https://motion.dev/docs/react-gestures) | Declarative hover, tap, focus, pan, drag and gesture state with interruption. Bind responsive motion values to custom visual parameters. |
| 5 | [Use Gesture — gestures](https://use-gesture.netlify.app/docs/gestures/) | Gesture recognizers, movement, distance, offsets, velocity and pinch. Use for freely manipulable components with independent motion logic. |
| 6 | [GSAP Draggable](https://gsap.com/docs/v3/Plugins/Draggable/) | Drag lifecycle, bounds, axis and hit testing with timeline integration. Build a constrained custom drag control with visible release feedback. |
| 7 | [Interact.js](https://interactjs.io/docs/) | Pointer actions, drag/resize, snapping, restriction, dropzones, modifiers and inertia. Useful for creative editing surfaces and manipulable UI. |
| 8 | [dnd kit](https://dndkit.com/) | Composable drag/drop sensors and collision/drop rules. Use accessible reordering for a gallery or design tool with original visual feedback. |
| 9 | [React Aria usePress](https://react-aria.adobe.com/usePress) | Normalize press activation through keyboard, mouse and touch; coordinate hover/press/disabled semantics. Use for unusual button surfaces. |
| 10 | [React Aria useMove](https://react-aria.adobe.com/useMove) | Accessible move handling across pointer and keyboard modalities. Implement a custom slider/orbit pan interaction with parity for keyboard. |
| 11 | [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API) | Native animation and timing objects with controllable play, pause, reverse and cancel. Efficient for local animation that does not need external orchestration. |
| 12 | [React Spring](https://www.react-spring.dev/) | Spring-driven values for declarative interactive surfaces. Preserve velocity when changing targets; choose actual mass/stiffness/damping. |
| 13 | [Josh Comeau — Spring Physics](https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/) | Interactive mass/tension/friction examples with real input and release. Tune a subtle spring and a deliberately elastic one; verify convergence. |
| 14 | [Josh Comeau — Squash and Stretch](https://www.joshwcomeau.com/animation/squash-and-stretch/) | Perceived material weight and direction-sensitive deforming UI; event-triggered response and spring variants. Create a press/impact animation with compensating axes. |
| 15 | [Rauno Craft](https://rauno.me/craft) | Diverse small high-craft component experiments. Previously tested graph-slider prototype; extract input-to-visual-value relationships and interruption handling. |
| 16 | [Mechanical Watch — Bartosz Ciechanowski](https://ciechanow.ski/mechanical-watch/) | Stateful diagram, explode/orbit/play controls and physical mechanisms. Create a custom interactive educational widget with a deterministic scrubber. |
| 17 | [Growing Rocks — technical profile](https://mesh3d.gallery/experiment/growing-rocks) | Hold-to-grow surface brush, presets, shader/particle feedback and controls. Previously live-tested; implement a brush that accumulates localized material. |
| 18 | [Blobmixer — 14islands](https://www.14islands.com/work/blobmixer) | Drag, material/noise parameters, selection and shareable presets. Use a bounded configuration model coupled to a custom renderer and visible output. |
| 19 | [Allsorts](https://tympanus.net/codrops/discover/allsorts/) | Direct physics drag/flick, force modes, composition targets and undo. Study reusable gesture-to-body intent without tying image filters to simulation. |
| 20 | [Mouse-following lens — 2026](https://tympanus.net/codrops/2026/08/25/building-a-mouse-following-square-lens-effect-with-three-js-and-glsl/) | Translate pointer into a shader-driven local reveal, distortion and RGB shift. Create responsive inspect/compare/spotlight interactions with an alternative slider or keyboard action. |

## Transfer into the skill

Separate gesture recognition, domain commit and animation response. Capture one pointer, normalize actual coordinates, retain movement/velocity samples, recognize meaningful thresholds, and terminate on release/cancel/blur. Implement click/keyboard/touch alternatives and independent reduced-motion policy. For an unusual effect, make the visual feedback continuously tied to input and separately verify release/reset under interruption.
