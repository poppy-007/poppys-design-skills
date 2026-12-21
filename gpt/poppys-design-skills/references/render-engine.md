# Render engine

`assets/render-core/` is the skill's engine for pages where a rendered object or scene carries the experience: a character, a product, a material, a world. It exists so a build reaches the level of hand-made award sites (multi-pass GPU rendering, real materials, shapes baked from any drawing, soft bodies, a story that drives the whole page) without rewriting a renderer each time. Nothing in it is specific to one look. Jelly is one material out of seven; a mascot is one use of the stage.

Use it when the brief's signature interaction is a rendered object or scene. Don't use it for an Operate page, a dashboard or a Read page: there the [design floor](design-floor.md) and [motion craft](motion-craft.md) are the whole job.

## Pick the path

| The subject is | Use |
|---|---|
| One to eight soft, glossy, glassy or liquid objects that morph, split, react and carry a face | **Object stage** (`stage.mjs`): an SDF raymarcher with baked shapes, materials, soft body, face and post |
| Real models, products, rooms, PBR surfaces, HDR lighting, glTF | **Three.js stage** (`three-stage.mjs`, starter `three-starter.html`) |
| A full-screen procedural image, a background field, a custom effect | **GPU core** (`gpu.mjs` + `post.mjs`) with your own fragment shader |
| UI chrome that must look like the same material as the scene | **CSS twin** (`material-ui.css`): `.mat.mat-jelly`, `glass`, `liquid`, `metal`, `pearl`, `frosted`, `candy`, `well` |

All of them use the same governor, the same story controller and the same sound kit, so they combine.

## The modules

| File | What it does |
|---|---|
| `gpu.mjs` | WebGL2 context, programs, render targets (float when supported), UBOs, 2D and 3D textures, full-screen passes, DPR cap, resize, context-loss rebuild, `caps.software` |
| `post.mjs` | Post chain: bright pass, bloom, tone map, grade (exposure, contrast, saturation, vignette, grain), FXAA |
| `governor.mjs` | Quality governor: watches fps, lowers and raises render scale, falls back below a floor. Sets `window.__iwmQuality` for the page check |
| `materials.glsl.mjs` | Seven materials in GLSL with Beer-Lambert absorption, refraction of the real page behind, Fresnel, a studio environment and highlights. `matPreset(kind, tint)` and `shadeMat(...)` |
| `material-ui.css` | The same materials for HTML controls, token-driven (`--mat-tint`, `--mat-ink`), with reduced-motion and forced-colours paths. Colours live in a `:root` token block |
| `text-texture.mjs` | Puts real page text into the scene (so an object can sit in front of and bend a headline) while the DOM keeps the accessible copy. Change the words with `set()`, never by re-creating it |
| `bake.mjs` | Shape baker: SVG path, glyph, canvas drawing or emoji to a 2D SDF (exact EDT) to an extruded 3D SDF, packed into one 3D atlas. Finds a face anchor per shape |
| `softbody.mjs` | Spring body for poke, stretch, tear into pieces, merge, hop and shake, with events for sound and mood |
| `mascot.mjs` | Face: blink, six moods, look-at, as a GLSL decal and as SVG |
| `stage.mjs` | Object stage combining all of the above; `flatStandIn()` for the fallback |
| `story.mjs` | Story controller: active section, progress, theme per section with eased colours, CSS variables, theme-color, favicon, the anchor rect of the section's seat, the boundary between two sections for liquid edges, `liquidWipe()` |
| `sound.mjs` | Small Web Audio synth (poke, pop, plop, swap, tick, click, whoosh, success, error, hum). Off until the user turns it on |
| `three-stage.mjs` | Three.js r187 renderer with RoomEnvironment, ACES, glTF + Draco/KTX2/Meshopt, bloom, SMAA, OutputPass and the governor |
| `lab.html` | Shape and material lab with **Check all**. `?nofallback` keeps rendering on a software GPU |
| `verify.mjs` | Node tests for the baker, soft body, governor and face. Run after changing any of them |

In a plain HTML page, copy the files you use next to the page (they import each other relatively) and load the entry with `<script type="module">`.

## The object stage in 30 lines

```js
import { createObjectStage, blobShape, flatStandIn } from './render-core/stage.mjs';
import { createStory } from './render-core/story.mjs';

const stage = await createObjectStage(canvas, {
  shapes: [blobShape, { path: 'M12 2l3 7h7l-6 4 2 8-6-5-6 5 2-8-6-4h7z' }, { text: '&', font: '900 80px Fraunces' }],
  material: 'glass', tint: '#3d7bff', room: '#eef3ff', face: false,
  onFallback: () => flatStandIn(document.querySelectorAll('.seat'), { material: 'glass' }),
});
const story = createStory({ themes: { calm: { bg: '#eef3ff', ink: '#0b1b3d', obj: '#3d7bff' }, warm: { bg: '#fff1e6', ink: '#3d1a00', obj: '#ff7a1a' } } });
stage.bindPointer(document.querySelector('.seat'));

requestAnimationFrame(function frame(now) {
  const s = story.update();
  stage.setTheme({ tint: s.theme.hex.obj });            // eased
  stage.setTheme({ room: s.theme.hex.bg }, true);        // instant: the page colour under it
  if (s.edge) stage.setEdge(s.edge.y, s.edge.below.bg);  // liquid boundary between sections
  if (s.anchorRect) { const r = s.anchorRect; stage.place(r.left + r.width / 2, r.top + r.height / 2, r.height / 3); }
  stage.frame(now);
  requestAnimationFrame(frame);
});
```

Sections carry `data-theme="calm"` and `data-anchor=".seat"`: the object goes where each section's seat is, so layout stays in CSS.

## Rules that make it look finished

1. **One frame loop.** Story, stage, tags and labels update in one `requestAnimationFrame`. No second loop, no GSAP ticker on top of it unless GSAP owns the clock and calls `stage.frame` itself.
2. **Room colour is instant, tint is eased.** The scene must match the page behind it on every frame, or the canvas shows a seam.
3. **Shapes are drawings, not code.** Give the baker an SVG path or a canvas drawing of the subject (a scale, a bar chart, a logo). Make strokes and bars thick (about 1/8 of the box): thin parts look like glass rods, not objects.
4. **Material from the brief.** Jelly for playful, glass for precise, metal for engineered, pearl for luxury, frosted for calm, liquid for flow, candy for toys. Use the CSS twin on two or three controls only (the primary button, the header), never every control.
5. **Text in the scene stays text.** Use `stage.attachWord(el)` for a headline the object bends; the DOM element keeps its words and is read by screen readers.
6. **Interaction has consequences.** Every gesture changes the body (stretch, tear, hop), the face (mood) and makes a sound when sound is on. Map events, not frames.
7. **Story owns the page.** Theme, favicon, theme-color, the nav's current link and section transitions come from `story.update()`, not from separate scroll listeners.
8. **Pinned scenes use CSS sticky** (`height: 280svh` section, `position: sticky` child) and measure progress from the section, not the sticky child.
9. **The fallback keeps the subject.** With no WebGL 2, a lost context or a governor fallback, call `flatStandIn()` so each seat gets the CSS twin with the same face, drop the transparent-section class and show the sections' own backgrounds. Check it with WebGL disabled (`--disable-webgl`).
10. **Reduced motion** stops idle wobble and drift, keeps state changes as instant cuts, and turns pinned sections into normal flow.
11. **Budget.** DPR cap 2, governor target 55 fps and floor 24, 64³ atlas per 8 shapes, one post chain. A software GPU runs at 10 to 15 fps at scale 0.4: judge looks on real hardware or with `?nofallback`.

## Match mode: building to a reference

When the user asks to build something at the level of a named site, or to match a reference, the reference is the measure:

1. Capture reference screens at fixed positions (`match.mjs --ref <url>` does it, or save them into a folder).
2. Write the brief from what the reference does (structure, motion, materials, interaction depth) and what this build must do differently (its own subject, name, palette, copy and drawings, unless the user owns the reference).
3. Build, then `node <skill-dir>/scripts/match.mjs --ref <url|dir> --build <url> --at "top,#a,#b"`. It scores structure (SSIM), palette distance, detail and contrast per position and writes `sheet.png`, the two side by side.
4. Open the sheet. Numbers can't judge material depth, shape quality, type or timing: look, fix the largest gap, run again.
5. Prove the interaction with `replay.mjs` (below), not by eye.

The palette score falls when the build deliberately uses its own colours. Read structure and the sheet for likeness, palette only when the user wants the same colours.

## Proving interactions: replay

`node <skill-dir>/scripts/replay.mjs <url> steps.json --size 1024x768 --out replay` drives the page with real input and fails on a broken expectation:

```json
[{ "wait": 2500 }, { "shot": "start" },
 { "drag": [".hero .seat@0.55,0.5", ".hero .seat@1.5,0.15"], "steps": 16, "shot": "tear" },
 { "expect": "window.__stage.body.state.pieces.length >= 1" },
 { "scroll": "#team" }, { "scrollBy": 600 }, { "wait": 2500 }, { "shot": "split" },
 { "click": "#yes" }, { "expect": "document.getElementById('result').textContent.startsWith('Sent')" }]
```

Keep the steps file in the project and re-run it after every change to the scene. It reports fps and the governor scale.

## Checks

- `node assets/render-core/verify.mjs` after changing the baker, soft body, governor or face.
- `lab.html` **Check all** after changing materials or the stage.
- `check-page.mjs` probes WebGL: renderer, software GPU, fps, governor state, lost contexts (FAIL), and a page with WebGL but no governor (WARN). On a software GPU, LCP is reported as a WARN because the GPU stalls the main thread.
- Full-page screenshots can't show a `position: fixed` canvas below the first screen. Judge the scene with replay or match shots.

## Known traps (each one was hit while building the engine)

| Symptom | Cause | Fix |
|---|---|---|
| The whole scene turns black with a giant mirrored word | A disposed texture was re-uploaded (a font-load callback after dispose), so the upload landed in the bound render target | Re-use the text texture with `set()`; the engine now ignores uploads after dispose |
| Terraced or faceted surfaces on baked shapes | SDF too coarse | Bake at 2× and downsample, normal epsilon about 0.012, depth 40 |
| `GL_INVALID_OPERATION` on a uniform | A boolean sent to a float uniform | Send numbers; `gpu.pass` converts booleans for `int` uniforms only |
| Buttons with invisible text | A one-class `.btn { background }` overrode the material | Material classes are two-class (`.mat.mat-jelly`); don't set `background-color: transparent` on them |
| Thin parts look like clear glass | Absorption too low for thin sections | Thicker drawings; jelly absorbs with a floor so thin parts keep colour |
| The page goes white when the governor falls back | Sections were transparent for the canvas | On fallback remove the canvas class and call `flatStandIn()` |
| Pinned section never progresses | Progress measured from the sticky child | Measure the section's rect |
