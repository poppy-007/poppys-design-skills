# Browser research notebook and continuation checkpoint

Last updated 2026-12-18. This is the persistent record of the browser-study task and evidence behind the living [reference atlas](reference-atlas.md). Target: 58 distinct experiences, including the original Jellico site and 5 discovery galleries. Open each site, observe the actual loading and entry sequence, navigate its normal visitor journey, exercise representative public interactions, and inspect the public front-end structure, assets or author sources. Compare UI behavior with the likely rendering mechanism and identify what is actually verified.

## Evidence convention

- **Tested:** A principal interactive behavior was triggered and a visual or DOM outcome was observed. Additional untested controls are identified where relevant.
- **Partial visit:** The page was opened and browser structure or preliminary input was seen, but a loader, entry gate, missing asset, capability or incomplete tour prevented a meaningful feature test.
- **Capability fallback:** The site displayed explicit rendering compatibility guidance; the unsupported behavior remains untested on this browser.
- **Documented:** Implementation supported by public source or creator case study. This is separate from browser verification.
- **Pending:** Live browser research remains. The atlas may already contain design observations and published sources. Do not promote a documented or suggested mechanism into a confirmed site-specific implementation merely because the visuals look similar.

## Research checkpoint

The reference library covers all 58 targets, including 53 individual experiences and five galleries. All 58 now have a directly observed principal interaction after successful retries of the earlier loader and compatibility failures. The Next step column preserves specific follow-up opportunities, including secondary interactions, later chapters and individual cases that were not exhausted. The Chrome and in-app environments were used across the study; in-app WebGPU eventually ran Allsorts. For the next research session, prioritize an interaction according to the skill's actual use case, record any new evidence and update the corresponding atlas entry and recipe.

| Atlas # | Site | Current browser evidence | Next step |
|---:|---|---|---|
| 1 | Jellico | Tested in earlier browser session; public renderer, fallback and CSS inspected | Preserve as primary reference. |
| 2 | Noomo Labs | Tested — completed hold to enter, customized jellyfish, scrolled into type and tile composition | Further AR/3D/AI/XR chapter controls. |
| 3 | Blobmixer | Tested — drag, next preset, Remix, noise Distort value and URL update | Additional material and lighting parameters if needed. |
| 4 | Squishy Lab | Tested — select shape, glitter, hold-to-squish | Direct canvas drag and reset; avoid CAPTCHA-gated generation. |
| 5 | Allsorts | Tested in in-app browser — pile creation, burst, gather, drag, random sweets, Riso rendering and 320-body word formation | Other physics forces, Draw and composition controls as needed; Chrome showed a capability fallback. |
| 6 | Novacellix | Tested — pointer movement/drag, visible displaced cells and overlay structure | Try navigation buttons/learn more. |
| 7 | Growing Rocks | Tested — hold at stone, moss growth, select Coral, hold, pink growth and theme change | Quartz/settings/quality if needed. |
| 8 | Stas Bondar | Tested scroll — long page, animated loader, text reveal, menu/sound present | Continue through cases and physics typography. |
| 9 | WebGL Fluid Simulation | Tested — drag, random splats, pause | Parameter variation and restart if needed. |
| 10 | Lusion | Tested — canvas hero, pointer refraction trail, expanded menu, scroll into next section | Further project details and footer. |
| 11 | Oryzo AI | Tested initial scroll and hero visual; features not exercised | Test features, coaster controls, message tool without sending externally. |
| 12 | Phantom Studios | Tested — warped draggable grid, Experience filter, list and About route | Particle face in later sections. |
| 13 | KODE Immersive | Tested — entered, scroll themes, scratch marks, interactive 3D service object and Next | Further chapters and AR UI if needed. |
| 14 | Emotion Agency | Tested — returned after loader, dark-mode toggle changed the visual world and scroll transformed hero typography/logo | Continue later chapters and project transitions. |
| 15 | Ronin161 | Tested — character pose on hover, Bang Bang route and gallery | Further project route and About if needed. |
| 16 | Dogstudio | Tested — scroll, persistent dog scales, project hover switches light/content, animated menu | Detail cases as needed. |
| 17 | ToyFight | Tested basic scroll — advanced to 2,203px past work cards/latest/footer | Explore services/work and effect panel. |
| 18 | Unseen Studio | Tested — silent entry, watery 3D hero, project transition/filter and menu | World route and individual cases. |
| 19 | Igloo | Tested — illuminated brick separation, scroll camera and icy portfolio transitions, audio control | Later particle/social scene. |
| 20 | Ink Games | Tested scroll to 3,414px, rotating game panels, sticky nav and full canvas | Try further chapter transitions and hover. |
| 21 | Organimo | Tested — loaded product world, scroll camera, currency menu, shop transition and purchase option UI | Affirm and further story chapters. |
| 22 | The Spark | Tested — two hold gates, scroll-driven Chapter 01, chapter progress, Chapter 02 and sound toggle | Further chapter gates if studying long-form storytelling. |
| 23 | Monolith | Tested — click spark, scroll about 4,257 CSS pixels through cosmic scene, fixed canvas and companion sound canvas | Scroll later chapters if needed. |
| 24 | Aimee’s Papercraft World | Tested — torn-paper entry, seasonal world rotation, volume slider, Info and return | Individual decorative hotspots if needed. |
| 25 | Ponpon Mania | Tested — hero, 3D chapter carousel, chapter 3 loaded; wheel and drag advanced comic panels and progress | Other comic chapters if needed. |
| 26 | Mola Zone | Tested — entered world, scrolled and dragged world, started lane-based minigame and score advanced | More individual hotspots if needed. |
| 27 | Bruno Simon | Tested — started full world, drove car, collided with letter sculpture, opened map and hovered hotspot; animated tab title | Additional world areas if needed. |
| 28 | Weisdevice | Tested — full boot, entered without sound, orbit, theme, camera control and screen change | More portfolio sign/window controls if needed. |
| 29 | Jay | Tested — shader warmup, playable world, WASD/Space, options menu, camera switch and respawn | Trophy/jetpack mechanic and more hotspots. |
| 30 | Patatap | Tested — after loading, space changed palette, D and F created overlapping circle/bands | Audio waveform not separately captured. |
| 31 | Mechanical Watch | Tested — exploded/reassembled watch, paused, orbited model | Other mechanism-specific diagrams. |
| 32 | Rauno Craft | Tested — gallery scroll, Graph Slider prototype, synchronized SVG marker and label | Other components on demand. |
| 33 | Super Favicon | Tested — maximized 32×32 canvas, navigated with keyboard to game of life and title/icon changed | Other game/pixel editor options if needed. |
| 34 | Studiogusto | Tested — animated showreel, responsive logo/cursor, Works transition, list view, Brand Film filter, idle title and icon-link changes | Further footer and case-study transitions. |
| 35 | Trionn | Tested — closed visitor announcement, held in hero, saw glowing visual and scroll progress; three canvases after load | Test several later project/scroll scene boundaries. |
| 36 | Hertzwerk | Tested — entered, changed all three moods, dragged, paused playback, scrolled through circle masks and opened menu | Further Services route. |
| 37 | Maxima Therapy | Tested — loaded illustrated carousel, advanced to Workforce, scrolled through content reveals, opened Programs and navigated to Adaptive Skills | Isolated button morph and sticker physics variants. |
| 38 | Roman Jean-Elie | Tested — home/WHO letter mask, all three career hovers, work preview, Dior case, return and Contact | Additional cases if needed. |
| 39 | Clay Boan | Tested — animated type over 3D dog, scroll and tilted cards, Apple case opened and scrolled | About and Boanyard interactions on demand. |
| 40 | CineShader | Tested — real-time cinema with Domain Warping shader, drag, gallery/editor route controls and template metadata | Compile or switch template, inspect preview once editor finishes animating. |
| 41 | Neal Gysemans | Tested — native scroll into orbital rings, manual Field/ASCII Dither mode, twist 75%, force toggle, reset | Exercise isometric SVG studies if additional depth needed. |
| 42 | Interactive Bubble Metaballs | Tested — cursor movement, glossy metaball neck and lighting changes observed | Source-backed shader breakdown complete at recipe level. |
| 43 | Shader Park | Tested — edited GLSL SDF and shading; preview changed size and color | Additional editor examples as needed. |
| 44 | WebGL Style Library | Tested — all three styles, opened panel, warmth slider and share URL | Additional presets and export code. |
| 45 | Hypercube | Tested — dragged scene, shape/bevel, constructor and Learn explanations | More preset/export and presentation actions. |
| 46 | SDF Lens Blur | Tested — pointer blur and four variants | Done for principal mechanism. |
| 47 | Painting with Math | Tested — step/run slider, ray diagram and technical sections | Further examples as needed. |
| 48 | Random Colour | Tested — reload selected a noticeably different RGB body color; original generated PNG icon verified in public HTML | Done for principal behavior. |
| 49 | Color Name | Tested — browsed red/blue pages and saw page-wide palette change; original color-specific SVG icon verified in public HTML | Done for principal behavior. |
| 50 | FlappyFavi | Tested — Space started the game, accessible start instruction disappeared and icon payload changed | Additional gameplay unnecessary for icon mechanism. |
| 51 | FavIconX | Tested — ran sample 40%, title/style, animated ring/color and reset | Done for principal behavior. |
| 52 | Favicon.im | Tested — selected Progress Ring and Notification Badge, observed preview and frame status, restored icon | Done for principal behavior. |
| 53 | SVG Mask Scroll Transitions | Tested — horizontal, random and column grid scroll/reverse; vertical page also visited; generated masks inspected | Further vertical verification if needed. |
| 54 | Codrops Playground | Tested — browsed posts, shader tag, scrolled result articles | Source article/demos per reference. |
| 55 | Mesh3D | Tested — advanced filter taxonomy, Raymarching selected and result count changed | Use specific detail records for corroboration. |
| 56 | Lusion Labs | Tested — loaded particle hero, list/grid, scroll and hover preview | Further category filters and individual experiments on demand. |
| 57 | GSAP Showcase | Tested — carousel played, gallery scrolling and SVG Animation filter returned different cards | Search/plugin categories on demand. |
| 58 | Shadertoy | Tested — search metaballs, opened live shader and playback/inputs UI | Respect each author’s license when studying examples. |

## Jellico — primary reference

**Live observation:** The page was explored in Chrome and the in-app browser earlier. Six child jellies were detached, a child was moved back toward its parent and merged, scroll page sections interacted with jelly camera/position/shape and colors, and the dynamic icon reflected changes in the parent palette. The site has distinct roles and visual changes coordinated with scroll. Soft SVG interface elements echo the main 3D geometry.

**Public implementation evidence:** [Main bundle](https://jellico.vercel.app/assets/index-Bk7vxgwL.js), [stylesheet](https://jellico.vercel.app/assets/index-CJJ4PjVG.css), [Canvas 2D fallback](https://jellico.vercel.app/assets/flat-BJu8l3KU.js). The implementation uses React/TypeScript, GSAP 3.15.1, WebGL 2 and GLSL. Inspect the main rendering path for volume distance fields of 64×64×64, raymarching, volume sampling, transforms and material gradients. Physics advances at a fixed 240 Hz using spring-like response while the renderer consumes resulting transforms. A custom sticky scroll controller maps content progress and synchronizes camera/shape/theme. An SVG favicon is regenerated from the active palette. Canvas 2D provides the fallback route.

**Architecture extracted for future projects:**

```mermaid
flowchart LR
  A[Pointer and scroll] --> B[Gesture and story controller]
  B --> C[Physics and object state]
  C --> D[WebGL SDF scene]
  B --> E[Theme and section state]
  E --> D
  E --> F[DOM and dynamic SVG]
  E --> G[SVG favicon]
  C --> H[Canvas 2D fallback]
```

The key relation is physical simulation versus rendering. A jelly can stretch, spawn and rejoin because object state is explicit and the smooth field naturally connects nearby volumes. A palette update is a single state event shared by the visible surfaces and browser chrome. Scroll progresses through authored sections while pointer gestures update local physical state. Use [the interaction recipes](interaction-recipes.md) for independent implementations of the spring, topology and field operators.

## Verified live study notes

### Allsorts (5) — WebGPU retry and simulation

- The first desktop-browser attempt showed an explicit browser-compatibility fallback. The in-app browser eventually loaded the candy scene after a single-candy loading visual. Initial material shading briefly showed black artifacts, but selecting Pile generated a correctly rendered cluster of sugar-textured pink candies. Play > Burst scattered individually animated bodies through depth; Gather moved them back into a pile. Direct drag displaced a candy from the cluster. The Play menu also exposed Meteor, Spread, Drop, Magnet, Gravity and Shake; these additional controls were visible but not individually exercised.
- Sweets > Random changed the type selection and count from 50 to 23, producing differently colored ring candies. Under Look, Riso applied a visibly grainy print treatment to the same 3D composition and the URL became `?n=23&filter=riso`. Make > Word opened the text field; typing `PLAY` and confirming raised the count to 320, initially scattered the bodies, then resolved them into a readable four-letter candy arrangement. The interaction can be generalized with shape/text samples as target points, a collision solver, force modes, and a renderer-independent look state. The exact assignment strategy for this site remains unverified. [Project feature](https://tympanus.net/codrops/discover/allsorts/).

### Hertzwerk (36), Maxima Therapy (37), Roman Jean-Elie (38), Clay Boan (39) — loader retries

- **Hertzwerk:** Enter revealed a grid, large center sphere and two satellite spheres, changing frequency readout and playback duration. Cool used a dark green and orange material, Happy shifted the scene to magenta/purple and restarted the clock; Focus displayed golden highlights and a new frequency. Drag altered the presentation of the spheres. Pause changed to Play and the timer stayed at 00:04:840 through scroll. Wheel progressed from the sphere scene to masked circular photography of the team, then the studio's Flow section with wave-like lines. Menu expanded to two columns of routes around a circular logo. A reusable model would expose track identity, analyzed spectral bands, elapsed audio time, material palette and scene progress as shared state. [Technical profile](https://mesh3d.gallery/website/hertzwerk).
- **Maxima:** Initial yellow illustrated Early Intervention hero finished loading. Arrow interaction advanced the program carousel through a panel split into green and pink illustrations, then Workforce Development. Scrolling changed the hero into a purple sky with white clouds and a pinned orange program panel; following sections revealed services, photography, large staggered text and a cactus sticker. Programs opened a skewed white panel over a tinted backdrop, with thumbnail preview alongside the four routes. Adaptive Skills was selected and the page changed to its green animated illustrated landscape with the corresponding age range. The exact square-to-circle CTA path and each sticker impulse were not isolated in this visit; the [developer article](https://tympanus.net/codrops/2026/04/06/building-the-maxima-therapy-website-react-gsap-and-dabbling-with-ai/) provides MorphSVG/Matter.js implementation context.
- **Roman Jean-Elie:** The in-app viewport accepted the scene and loaded a red illuminated room with a moving silhouette. About first expanded a full rectangle, then revealed the scene through giant WHO letter cutouts. Hovering Cinema, Theater and Code changed the color, explanatory paragraph and scene/character animations, including horse and flying silhouettes. Work transitioned through the shared rectangular portal into a split project list, with hover preview beside Dior. Clicking Dior triggered a vertical strip wipe to a full case showing the project stack (Next.js/GSAP); closing reversed the transition and restored Work. Contact used another shared mask transition to a MEET ME layout and changed mail text on hover. [Developer case study](https://tympanus.net/codrops/2025/11/27/letting-the-creative-process-shape-a-webgl-portfolio/).
- **Clay Boan:** Loader completed into a dark 3D dog-head composition with a white medieval-style CLAY logotype. Pointer movement changed the head pose/presentation and the lettering's small flourishes. Scrolling transitioned to white editorial content and large alternating tilted media cards, which visibly changed angle with progress; Apple typography mixed a custom drawn initial with conventional text. Clicking the card navigated to `/work/apple`; case header, credits and product imagery appeared, and scroll continued through the case's media. At the case state, the public DOM contained five SVG elements and no canvas; route-specific rendering allows a lightweight editorial case after the GPU-powered hero. [Developer case study](https://tympanus.net/codrops/2025/10/14/the-underdogs-crown-clay-boans-3d-playground-of-design-motion-and-gsap-magic/).

### The Spark (22), Aimee's Papercraft World (24), Studiogusto (34) — successful loader retries

- **The Spark:** In-app browser completed the data-package entry after holding Start. A second hold at the title activated a blue rotating energy ring and lightning, with a chapter counter and fixed CRT scanline HUD. Wheel input moved the camera into the city and brought a panda and star character forward. After reaching the chapter boundary another hold enabled Chapter 02. The sound toggle visibly selected OFF. Implement this type of narrative as a staged preload/ready/hold/playing/chapter-end state machine, with scroll-scrubbed scene progress and fixed overlay. [Engineering case study](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/).
- **Papercraft World:** Enter separated four textured torn-paper quadrants to reveal a continuous 3D seasonal diorama with winter cabin, lanterns, plants, instruments and character. Wheel input rotated the viewpoint horizontally through the seasonal scenes, rather than scrolling ordinary document content. The bottom volume slider moved from the minimum to roughly three quarters; Info displayed a paper-themed About Me view and Close restored the world. Continued wheel input framed a different wall/story. Use a curved camera path around a compact scene, independently model sound and overlays, and apply consistent roughness, paper texture and layered shadows. [Creator repository](https://github.com/andrewwoan/aimee-weis-papercraft-world), [creator article](https://tympanus.net/codrops/2026/05/30/the-future-of-emotional-technology-comfort-websites-for-growth-and-self-awareness/).
- **Studiogusto:** After the loading wipe, full-bleed changing footage sat behind the oversized wordmark. A deforming circular mark moved around and overlapped the typography; its contrast changed with the visual composition. Wheel scrolled the hero away. Works navigated to a 50-project index; choosing List converted cards into rows, and Brand Film filtered the counter to 01 and the Modulnova project. During inactivity the browser accessibility tree reported the title `Zzzz`; later pointer interaction restored `Studiogusto - Works`. The DOM contained static and data-image icon links, with a changed static icon path after activity. Browser wrappers can add icon links, so the original idle animation's exact frames are corroborated by the [author case study](https://tympanus.net/codrops/2023/04/25/case-study-studiogusto/), while the idle title transition and filter outcome are directly observed.

### Blobmixer (3)

- Opened the homepage and waited for the percent loader. Canvas occupied 1920×855 in the observed desktop viewport. An iridescent, continuously deforming object sat in front of a cyan background, with large typography rendered across the visual.
- Dragged the object, activated the next-preset control, and saw the material/background shift toward purple during the transition with a changed silhouette. Opened Remix and expanded the Blob Mixer panel. Sections included post-processing, Blob Material, Blob Noise, Blob Surface Noise, Blob Geometry, spotlights and environment.
- Expanded Blob Noise and changed Distort. Its URL updated with `distort=0.5` alongside a serialized set of geometry/material/lighting/camera parameters. This is direct evidence of a shareable configuration state. Noise controls exposed frequency, speed and pole amount. Use preset objects, a typed parameter state, shader/mesh uniforms and URL encoding with defaults/clamping.
- Source: [creator description](https://www.14islands.com/work/blobmixer), [technical profile](https://www.mesh3d.gallery/website/blobmixer).

### Squishy Lab (4)

- The scrollable page mixes a tactile hero card, daily dumpling, 3D playground, shape picker, material controls, facial moods and lettering. Canvas was 780×526 at desktop. Public DOM exposes keyboard Space to hold, Escape to reset, and canvas drag instructions.
- Selected Jelly cube and Glitter. The shape and finish selection changed, and the display confirmed Jelly cube / super soft / slow return / glitter. Held the squish control for approximately one second. The site has 16 models and custom text/emoji/PNG controls. The AI creation panel requires human verification and was not exercised.
- Use a selectable shape/material model, deformation controller and continuous visual recovery; distinguish the simulation target and accessible controls. [Source](https://github.com/Daniele-Cangi/squishy-lab).

### Novacellix (6)

- Live fullscreen canvas, purple/pink cell field, central headline, floating navigation (Innovations, Approach, Research) and translucent bottom information. Pointer drag/movement resulted in a visibly clear displacement area amid the cell-like marks. The HTML overlays remain legible independent of the canvas.
- Creator documents repelling colliders, Three.js, Rapier and visual processing inspired by gradient maps. Use physics bodies or analytic pointer repulsion and shader-based color/composition. [Case study](https://tympanus.net/codrops/2025/09/11/when-cells-collide-the-making-of-an-organic-particle-experiment-with-rapier-three-js/).

### Growing Rocks (7)

- After the loader, a rotating rock appeared in a full canvas with three small preview presets, large preset label, quality and sound controls. Holding the mouse about 1.7 seconds produced a circular green moss region with a white grid-like brush trace and decorative flowers. Selecting Coral changed the world/background and the main rock's colors. Holding again produced pink coral growth and butterfly-like details.
- The hidden settings DOM exposes brush lifetime and brush size, Transform/New stone/Clear/Rotate, Moss/Coral/Quartz, sound volume, cursor-ring and grid color, opacity/density, wobble, flow speed, stretch, ripple, and lighting properties. The `H` settings-key attempt was made, but the displayed settings remained hidden in the recorded state, so that key result is unverified.
- Directly observed behavior suggests surface-coordinate brush accumulation with color/material and geometry/particle updates. WebGL 2/custom shaders documented in the [technical profile](https://mesh3d.gallery/experiment/growing-rocks). Use raycasting, local UV/world brush masks, growth events with lifetime, preset-driven renderer/material state and feedback rings. Exact internal mask representation remains unconfirmed.

### Stas Bondar (8)

- Animated red/black entry sequence, large outline wordmark, fixed menu and contact controls. After waiting for the loader, a wheel gesture progressed approximately 2,383 CSS pixels into a long page (about 12,825px tall). A biography block revealed words in red and darker hues, preserving the overall typography visual.
- Two canvases were mounted; the visible canvas matched the viewport. Public author breakdown documents Astro, Three.js, GSAP and physics-based animation. Use scroll-linked typography reveals, per-word state and a separate render loop for simulations. Additional case-page and physics interactions remain to be tested. [Case study](https://tympanus.net/codrops/2025/03/25/stas-bondar-25-the-code-techniques-behind-a-next-level-portfolio/).

### WebGL Fluid Simulation (9)

- Fullscreen canvas. Drag produced flowing colored trails; clicked Random splats and toggled Paused. The accessible checkbox changed from 0 to 1 and the visible flow froze. The dat.GUI panel shows quality, simulation resolution, density diffusion, velocity diffusion, pressure, vorticity, splat radius, shading, colorful mode, bloom, sunrays and capture.
- Source provides GPU advection/pressure/curl pipeline with framebuffer passes. A drag injects local force and dye concentration; simulation persists and evolves after pointer release. [Source](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation).

### Oryzo AI (11)

- Intro menu exposes Intro, Features, Product, Contact. Initial scrolling advanced document progress while a rendered coaster dominated the view and text/sections transitioned. Six canvas elements appeared, including a large viewport canvas and smaller feature canvases. Page DOM described wearable visual, smart flip encryption and grip technology. The fictional product nature is revealed in the site's footer copy.
- Study coordinated product pose/camera transitions, shared scene plus local simulations and text sequencing. Published design feature credits WebGL and GSAP. [Feature](https://rickcreates.com/design/r/2026-04-13-oryzo-ai).

### The Monolith Project (23)

- Viewed loading graphic, waited until the red spark appeared, clicked the spark, and saw a red sphere with illustrated orbiting bodies emerge. Scrolled about 4,257 CSS pixels across the approximately 21,925px document while the main canvas stayed viewport-sized. Cosmic Origins progress, credits, toggle audio and fullscreen affordances were visible. A small secondary 40×40 canvas accompanied the sound control.
- The published 13-scene architecture uses Three.js, custom GLSL and GSAP; build a scene lifecycle and shared compositor, separate native scroll range from fixed presentation, and let each scene consume section progress. [Case study](https://tympanus.net/codrops/2025/11/29/building-the-monolith-composable-rendering-systems-for-a-13-scene-webgl-epic/).

### Trionn (35)

- Inspected the geometric loader with progress. A promotional popup briefly captured the initial click and scroll; dismissed it. Hero shows a low-lit line-built logo, orange highlights and explicit Hold to Blast instruction. Held the pointer in the central scene, saw a changed glowing scene, and wheel-scrolled to about 1,549px. Three canvases were mounted (including a high-DPR viewport canvas), supporting distinct visual layers. Footer/product integration requires further tour.
- Creator documents GSAP, Three.js, Lenis, Web Audio, scene warming, a gallery helix/grid timeline, raycasting, and a rounded-rectangle SDF masking shader. Separate the narrative timeline, per-card state, and GPU renderer. [Case study](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/).

### Roman Jean-Elie (38)

- The original viewport ratio showed an explicit window adjustment message. At 1440×900 the welcome started, then navigation and About UI became accessible. Clicked About; the URL became `#about` and a red rectangle transition appeared. The final intricate mask and hover timeline were not completely observed. Viewport override restored afterward.
- Author explains MorphSVG interpolation of rectangle and letter cutout paths, using even-odd fill, then the plugin's Canvas rendering callback for performance. [Case study](https://tympanus.net/codrops/2025/11/27/letting-the-creative-process-shape-a-webgl-portfolio/).

### CineShader (40)

- After loader, the cinema displayed Domain Warping, a luminous sheet whose light/reflection influenced the surrounding hall. Dragged inside the scene, then opened Gallery and Editor. Gallery showed sorting choices, shader project cards/skeletons; editor accessibility tree describes Ripple/Raymarch/Turbulence Noise templates, selectable person/car/none, shader code area, preview/compile/restart/pause/quality. App explicitly states WebGL 2 default with WebGL 1 fallback. Editing/compiling remains to be tested.
- Reusable procedural shader editor concept: compile candidate GLSL safely in a local renderer, keep previous valid program on error, map standardized uniforms/time, expose quality and pause, and save local editor state. [Technical profile](https://www.mesh3d.gallery/website/cineshader).

### Neal Gysemans Shader Lab (41)

- The upper intro precedes a sticky shader canvas. Scrolled into the orbital rings phase; the progress indicator read roughly `0.99/2.00` and the monolith had become rings around a sphere. Activated Jump to live controls, selected `03 Field`, switched `ASCII Dither`, changed Domain twist from 18% to 75%, toggled Force from Attract to Repel, and reset. Control DOM confirmed the changed selections.
- Page identifies GLSL ES 1.00, no npm 3D dependency, native scroll and smooth min. It also explains chamfered-box SDF, orbital rings, procedural elevation, damped cursor force and four isometric SVG studies (breakers, monogram, stacked plates, detent). The user can scroll, orbit on drag, change pipeline and pause. The canvas rendering resolution was much lower than its CSS display size, reducing shader cost. [Live technical lab](https://nealgysemans.be/en/lab/).

### Interactive Bubble Metaballs (42)

- A black one-screen composition with glowing purple blobs over large contrasting serif typography. Moving the pointer changed the position/lighting and smooth connecting neck of the two bodies. Single fullscreen canvas and minimal article/source links.
- Published tutorial models spheres via SDF, raymarches, estimates normals and blends the field. This demonstrates a continuous implicit surface that can separate as centers move apart, which is useful for Jelly-like morphing. [Tutorial](https://tympanus.net/codrops/2025/06/09/how-to-create-interactive-droplet-like-metaballs-with-three-js-and-glsl/), [source](https://github.com/koji014/interactive-droplets).

### Color-derived favicons (48–49)

- Prior ordinary HTTP response inspection verified that Color Name red and blue pages have the same percent-encoded SVG geometry with respective `#FF0000` and `#0000FF` fills. Random Colour response provided a generated RGB-specific PNG favicon filename. These were direct public HTML findings; live tab icon comparison remains to be tested.
- Browser automation may wrap a tab's favicon with its own SVG marker (`data-codex-favicon-*`). When that is present, do not mistake it for a site's native update. Prefer inspecting the public response or creator code and observe the visible icon in a normal tab when possible. [Random Colour maker](https://studio.yeahright.org/_projects/faviconner/), [Color Name red](https://www.color-name.com/red.color), [blue](https://www.color-name.com/blue.color).
- Live follow-up: Random Colour loaded a flat page in RGB(134,139,183); reloading changed it to RGB(53,135,50) with visibly different background. Color Name's red page had a tinted red hero and red swatch/photos; navigating to the blue page changed all those color cues. The blue page's DOM original SVG favicon and secondary PNG were present. The 416-character SVG icon matched the previously verified per-page approach.

### Emotion Agency (14)

- Waited for the progress screen to finish. The scene loaded a lavender environment with reflective water, jagged rocks, moving foliage/particles and a large agency mark composed of particles. The low-light/dark checkbox changed from 0 to 1, and the environment became richly dark purple with changed lighting and visible particle/text color effects. Scrolling changed the visual composition and particle mark even while document scrollY remained 0, evidence the experience uses an internal scroll progression rather than relying solely on document position.
- The site uses a viewport-sized scene canvas and multiple smaller UI canvases. Derive world and UI color from one theme authority, map input scroll to internal progress if a custom narrative genuinely needs it, and preserve direct navigation. The live behavior complements the [developer case study](https://tympanus.net/codrops/2026/12/18/emotion-agency/).

### ToyFight (17) and Ink Games (20)

- ToyFight's page scrolled through the original-studio promise, featured images, latest entries and footer; wheel advanced 0→1,710→2,203px. Persistent Services, Work, Connect and Store menu, separate visual effect panel controls. This establishes the page structure/scroll interaction, while character/effect details need further testing. [Case study](https://tympanus.net/codrops/2024/06/11/case-study-toyfight-2024/).
- Ink Games scrolled to roughly 3,414px through game narrative and rotating 3D panels, with a fixed canvas sized 1905×855. Persistent Games/Studio/Support nav overlays the scene; subsequent cards and Ink ID action are in content. The graphic panes appear at different projected angles, showing synchronized camera/scroll movement. [One-canvas architecture](https://tympanus.net/codrops/2025/11/21/one-canvas-to-rule-them-all-how-ink-games-new-site-handles-complex-3d/).

### Miniature favicon games and progress (33, 50–52)

- Super Favicon: simulated browser chrome appears inside the page with maximize/minimize/title controls. Maximized the pixel display, revealing a 32×32 canvas scaled up without interpolation. Space/Right/Space navigated to `?game=life`, the displayed simulation animated, and document title became `[1] ドットライフ`. The browser icon payload length changed too; the simulated tab visual mirrored it. Independent in-page display and document title are a strong usability pattern for tiny graphical feedback. [Project source](https://github.com/onishi/super-favicon).
- FlappyFavi: initial score cards and press-Space instruction. Space began the game and the start message disappeared. Icon payload size changed after game input. The score remained zero in this short test. Use a simple gameplay loop with jump impulse, gravity/obstacles and collision, updating the tab icon/state independently. [Creator](https://mewtru.com/flappyfavi).
- FavIconX: loaded the vanilla `faviconx.js` and CodeMirror editor. Clicked the published sample rather than altering the embedded code: title changed to `[40%] - FavIconX`. Ran shape and animation examples, read intermediate `[68%]` during transition, activated gradient then Reset and title returned to `FavIconX`. Documented API supports circle/doughnut/square, configurable colors/border/shadow, animation speed, callback, progress and completion/failure states. [Live demo and API](https://nicolasbize.com/faviconx/).
- Favicon.im: activated Progress Ring (status `running progress`, frame 167; enlarged 128px preview of the 16px icon), Notification Badge showed a red badge on the preview, then restored the original. Worker + OffscreenCanvas mechanism described by the developer, with frames serialized into PNG for tab rendering. [Live demo and technical article](https://favicon.im/en/blog/animated-favicon-live-demo).

### Noomo Labs (2)

- A completed loader revealed a jellyfish in front of reflective tile geometry, a hold instruction and a progress meter. Releasing early reset progress. A sustained hold (approximately 28 seconds in this slow browser session) completed entry, scattered the tiles and introduced the main welcome scene and chapter markers. The elapsed time is an observation on this machine; it is not the authored duration.
- Opened the jellyfish customization control. Material/palette choices, a color matrix and range controls appeared. A modified greenish transparent, patterned material was visible during the subsequent scroll scene. Scroll advanced the progress rail and placed oversized type behind the jellyfish and flying panels. The later named chapter controls were not individually verified.
- Reuse an explicit held-progress state with cancellation and accessible alternative, a material editor mapping typed values to shader/material properties, and a scroll timeline with scene-local composition. [Creator case](https://noomoagency.com/insights/noomo-labs-immersive-3d-website).

### Lusion (10)

- Waited for the hero: metallic plus-shaped objects in white, deep blue and black inside a rounded landscape window, with ordinary navigation and large typographic content above. Moving/dragging across the region produced a long refractive multicolor trail across both the canvas and surrounding page. The visual responds to pointer trajectory even when it crosses the hero boundary.
- Opened Menu. A stacked overlay of Home, About Us, Projects, Contact, newsletter field and Labs card progressively appeared. Closed menu and scrolled into the oversized introductory type while the header and pointer effect persisted. This verifies a composited pointer layer, hero scene and DOM controls operating together.
- Suggested implementation: pointer velocity and a dissipative trail field drive screen-space refraction with channel offsets; a scene canvas is clipped independently of its visual effects. Use explicit open/close menu focus and scroll state. Refer to the Lusion source feature in the atlas.

### Igloo (19)

- Waited until the ice landscape and igloo were fully visible. Pointer near the igloo and downward scrolling revealed bright seams, raised ice bricks, fog/chromatic displacement and a camera pullback. Subsequent scrolling transformed the scene into isolated ice sculptures, with scrambled labels and portfolio callouts that appeared near them. The sound control changed from speaker-on to a muted speaker icon, then was clicked again before closing.
- The scene used a nearly empty accessibility tree despite visible canvas text. Provide semantic HTML equivalents for controls and critical content when adapting the technique. The creator confirms a surface distance/direction field, animated particles, VDB-derived 3D volume data, Three.js with BVH, Svelte, GSAP and shader-driven glyph scrambling. The later social/particle scene remains untested. [Creator case](https://www.awwwards.com/igloo-inc-case-study.html).

### Shader Park (43) and WebGL Style Library (44)

- Shader Park GLSL editor: waited for the initial code. Temporarily changed the default sphere radius to 0.42 and gave the shaded output a turquoise color. Auto Update was active; after compiling the visible preview sphere grew and changed color. This verifies edit-to-compile-to-preview without saving anything externally. Use previous-valid-program recovery and shader compile logs in an independent editor. [Shader Park documentation](https://docs.shaderpark.com/references/).
- WebGL Style Library: waited for 100% and clicked Tap to Start. Mercuria displayed smooth merged metallic spheres and its live telemetry described fragment-only raymarching. Opened Style/Vibes; drag Warmth from 0 to 0.933 changed the cool blue background and blobs to warm copper and encoded that parameter in the URL hash. Controls expose chaos, speed, density, warmth, presets, gamma/exposure and other advanced values per scene.
- Selected Abyss then Brushfield, observing their distinct live renders and pipeline statistics. Abyss uses noise-displaced icosphere, glowing particles, bloom and Bayer dithering/scanlines. The site reported approximately 80k triangles and 8k points in its active telemetry. Brushfield used a stylized mountain geometry with 500 triangles, Kuwahara/Sobel, posterized color and paper grain. Site identifies Three.js r160, GLSL and Tweakpane, and exposes buttons for copying module code and share links. Mercuria/Abyss ran at about 2 FPS in this environment, Brushfield around 21 FPS, underscoring the need for adaptive render resolution and restrained raymarch/post-process costs. [Live library](https://webgl-style-library.vercel.app/).

### Hypercube (45)

- Initial single canvas shows a golden polyhedral glass sculpture with repeating, luminous interior plane patterns, a field of points and turquoise aurora. Drag changed object orientation. Opened the constructor, switched icosahedron to cube, and dragged bevel from its cube default to about 0.054. The rendered object became a rectangular glass sculpture with a visibly wide rounded edge. Constructor has shape size, IOR, color, scale, grid, iridescence mode/strength/hue, interior controls, bloom, aurora, particle count, camera FOV/orbit and presentation mode.
- Learn tab documents per-pixel sphere tracing and SDF gradient normals, Snell refraction and Schlick Fresnel, internal repeating plane proximity, HDR bright pass and multi-level blur with ACES tone mapping. The default 4096 particles store position and age in a 64×64 RGBA32F texture with shader ping-pong; the six aurora ribbons use layered fBm. The camera uses a damped spring and slow drift.
- Reuse physically inspired glass, low-cost proxy geometry and shader interior, GPU state textures, parameter schema and visual education beside the live result. [Public source](https://github.com/outhead/hypercube).

### SDF Lens Blur (46) and SVG mask transitions (53)

- SDF Lens Blur: a sharp white rounded rectangle on black changed into a broad diffuse region around the pointer while far edges stayed crisp. Selected all four variants: filled circle, a thin curved/open geometry and a light-background composition with black circle/triangle. The effect is space-dependent smoothing of a 2D distance field. [Tutorial](https://tympanus.net/codrops/2024/06/12/shape-lens-blur-effect-with-sdfs-and-webgl/).
- SVG transitions: opened Horizontal Blinds and wheel-scrolled into the first full image and progress rail, then switched Random Grid and advanced into the second image. Read live DOM: three svg elements, three mask elements, 255 mask rects at scrollY 3371. Clicked Vertical Blinds and Column Grid. The latter transitioned into its second section; upward scroll reversed progress with partially revealed rectangular cells at the right. Vertical variant navigation succeeded but its completed animation was not separately confirmed. Structure: scroll ranges drive fixed full-viewport imagery, separate semantic headings and progress bars; SVG rectangle dimensions/position and stagger implement the reveal. [Tutorial](https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/).

### Painting with Math (47)

- Long educational article explaining camera ray construction, SDF/lighting, smooth-union, transform and repetition, fractals, fBm/noise derivatives, terrain and sky. Clicked Next Step in the initial ray visualization, moving from 0 to 1, then dragged slider to 11. Orange rays extended from the camera toward the blue sphere, with the numeric step and visual updated. The article explicitly describes Three.js/R3F planeGeometry with a shader as its presentation surface.
- Lesson pattern: expose a deterministic numerical model, a scrubber, restart and visible outcomes; keep explanation and shader code adjacent so model progression is inspectable. [Article](https://blog.maximeheckel.com/posts/painting-with-math-a-gentle-study-of-raymarching/).

### Mechanical Watch (31)

- The long technical reading experience has 93 canvases in the DOM and roughly 75k CSS pixels of document height. Its public scripts are /js/base.js and /js/watch.js. Individual chapters cover the spring, gears, escapement, balance, plate, date, winding and scale.
- Initial model slider moved fully right and separated the dial, multicolor gears and mechanical plates. Pause toggled from pause to play; dragging the model changed the camera orientation while it remained exploded. Dragging slider fully left assembled the watch again. This verifies independent orbit, playback and assembly-state controls. Content advertises a global pause option for the numerous demos and chapter-specific parameters, including spring winding/snapping, gear speed and keyless works.
- Reuse an explicit part hierarchy with each component's base transform and explode offset, deterministic phase/gear ratios and independent orbit state. Use lazy viewport rendering and global pause for a content-heavy article. [Interactive article](https://ciechanow.ski/mechanical-watch/).

### Rauno Craft (32)

- Scrolled the three-column mosaic of motion thumbnails and prototype links. Opened Graph Slider after its delayed navigation; it has a working SVG graph and technical explanation below. Dragged the endpoint marker toward the middle-left, changed time label 8:35 AM to 7:51 AM, moved the vertical indicator and converted the future area of the chart to gray.
- Author uses a shared SVG path definition plus CSS offset-path / offset-distance for the marker. The vertical indicator derives x from the marker's actual geometry so it stays aligned along a curved path, while an inset clip-path reveals the colored graph over a gray duplicate. This is a useful pattern for product analytics, media progress and other non-linear scrubbable data. [Graph Slider](https://rauno.me/craft/graph-slider).

### Discovery galleries (54–58)

- Codrops Playground: scrolled its long article list and clicked the shaders tag. It opened a filtered catalog of 11 entries at the time, including procedural graphic textures, shape morph portfolios, cloth, ASCII/dither and datamosh. Preview cards link to tutorial/case articles and often a demo or repository. Use tag categories for a fresh source explanation before implementing a technique. [Playground](https://tympanus.net/codrops/category/playground/).
- Mesh3D: opened Websites dropdown and All websites; More filters exposes tone, subject, 3D role, interaction, technique, technology and page weight. Selected Raymarching; count changed from 553 to 15. Filtered results displayed new previews. This taxonomy helps systematically discover references by intended interaction (drag/orbit, cursor-reactive, scroll, playable, configurator) and technique (noise, particles, shaders, physics, simulation, raymarching). Counts are observed snapshots. [Mesh3D](https://www.mesh3d.gallery/).
- Lusion Labs: waited through black start until particle background/title appeared. Switched Grid to List, scrolled and hovered the Particle Love row. The hovered row brightened, arrow appeared and a centered colorful particle preview overlaid a subdued list. Categories included All, Experiment, Game, Installation, Web, Tools and Configurator. Pointer trail exhibited a refractive chromatic effect similar to main Lusion site. Switched back to grid. [Lusion Labs](https://labs.lusion.co/).
- GSAP Showcase: hero features a moving showreel carousel, followed by scrolling green announcement bar and cream-background gallery. Scroll reached multi-column preview cards that expose GSAP plugin chips and maker names. Clicked SVG Animation category; it became selected and result cards changed. Other filters include Scroll Animation, UI Interactions, Text Animation, Reduced Motion and WebGL. [GSAP Showcase](https://gsap.com/showcase/).
- Shadertoy: automatic site verification resolved; search for metaballs returned 432 entries at time of test, with Popular/Newest/Love/Hot sort, license and feature filters. Opened the first live shader, observed its smoothly animated colored blobs, environment image, code editor, frame telemetry and four input channel slots; clicked playback and Shader Inputs controls. The particular shader is copyright-restricted. Preserve a link only and use independent math and suitably licensed examples for implementation. [Search](https://www.shadertoy.com/results?query=metaballs) · [Viewed example](https://www.shadertoy.com/view/ld2GRz).

### Ponpon Mania (25)

- Loaded pastel illustrated hero with oversized character-shaped scene mask, foreground clouds, particles, character art, nav and Read Now. Declined optional cookie prompt and activated Read Now; the next view was a record sleeve carousel with frontal active cover, angled neighbors and a floating playback-style chapter control. Next button shifted the active cover and scene background from orange/pink to violet; further navigation selected the third chapter. Selecting its play button began a chapter-branded transition and loader. The third chapter then fully loaded, showing black-and-white panels on an orange background with animated line work. Wheel input moved the comic horizontally from the opening panels into the next pages and the bottom progress bar advanced. Dragging horizontally advanced further to the final panel and completed the bar. The same chapter content supports direct manipulation and scroll. 
- Use original layered illustration, active chapter state plus a circular carousel transform, shared background palette, and transitions between scene packages. [Creator case](https://tympanus.net/codrops/2025/10/07/ponpon-mania-how-webgl-and-gsap-bring-a-comic-sheeps-dream-to-life/).

### Molazone (26)

- The black-and-white ornamental loader reached its Enter state and was activated. The hero then showed a stylized toon-shaded rider and motorcycle in a desert with very clear outlines, audio status and persistent navigation. Wheel input and horizontal drag rotated the world past the rider, activated dust puffs, and brought landmarks and round hotspots into view. A hotspot click was attempted during motion but only the changing world/camera was confirmed.
- Play entered a rear-follow-camera riding game with painted lane markings, arrows instruction, Quit and current/best scores. Right and Left input was sent, score advanced from 5 to 14 and the environment progressed to a moody red/orange forest with dark silhouettes. Quit produced an overlay. This confirms that the site uses an interactive game mode as part of the same world. Creator describes the world mounted along a large disc with motorcycle as the visual anchor, authored Blender/Procreate art, and Three.js toon shading. [Creator interview](https://www.commarts.com/webpicks/molazone).

### Bruno Simon (27) and Weisdevice (28), first pass

- Bruno's isolated diorama appeared after a glowing-ring loader. A red car, bench, lamp and pink tree appeared with a Click to Start instruction. Clicked an accessibility button and opened a home information panel with tab selectors, a hamburger and map icon. Document title visibly updated with a moving car/tree emoji sequence. A full world driving test remains.
- Weisdevice boot screen displayed themed progress, retro Windows-style diagnostic text and icons, Enter (no music) and Enter controls that were disabled while loading. Theme, music and camera buttons were already present in DOM; main interaction remains to be tested.

### Bruno Simon, Weisdevice, Jay and Patatap — follow-up (27–30)

- Bruno: waited for the full start scene and pressed the car. The glowing ring expanded into the full world. Up and Right moved and turned the vehicle, the camera tracked it, and the nearby 3D letter sculpture separated as the car reached it. Opened the map, which showed roads, land, the car representation and diamond hotspots. Hovering one revealed Social. A connected badge and other vehicle name flags appeared. The main mechanisms are player input, vehicle physics, collision response, world-space navigation and presence cues. [Creator source](https://github.com/brunosimon/folio-2025).
- Weisdevice: loader reached 13/13. Entered without music. The boot window receded as a perspective plane to reveal a pastel low-poly floating island, with cacti, retro electronics and navigation signposts. Dragging orbited the island. Toggling sun to moon darkened the background, scene lighting and button palette. Bottom camera arrow changed from orbit view to a close-up of the retro device, whose screen text glitched and changed to Welcome. Restored the light theme. [Creator case](https://tympanus.net/codrops/2025/10/22/weisdevice-crafting-a-glitched-out-world-between-2d-3d-and-sound/).
- Jay: waited as the UI progressed from world loading to shader compilation, then enabled Play. Entered and watched platforms grow into a stair-like career timeline above reflective water, with company names, interactive obstacles and coins. After the WASD Move, Shift Run, Space Jump instructions appeared, sent movement and jump input; camera and character positions changed. Opened options, switched Wide to Chase camera (confirmed by accessibility label) and pressed Respawn. The close view revealed the small blocky character, pedestal and other props. Use shader prewarming, staged scene construction, input and camera modes, persistent achievement state and independently accessible information. Jetpack and trophy collection remain untested. [Live portfolio](https://jayransijn.com/).
- Patatap: return visit showed ready key instructions. After A/S, the background changed and hint cleared. Space initiated another 26-sound bank loader; after it resolved the background was pink. D triggered a large vivid pink circle and F added five white horizontal bars while the circle remained visible. This demonstrates simultaneous keyboard-triggered vector shapes and palette/sound-bank switching. Audio output was not separately recorded. The public project credits Two.js. [Live instrument](https://patatap.com/?kiosk=true).

### Immersive studio follow-up in the in-app browser (12–13, 15–16, 18, 21)

- Phantom Studios: after the loader, a wall of warped black project tiles appeared with different artwork, metadata and a persistent floating nav. Declined the cookie prompt. Dragging the canvas moved the wall across both axes, changing the highlighted and visible work. Filter opened a translucent dark layer over the blurred canvas with zone, feature, region and partner controls. Chose Experience; the wall repopulated with matching projects. Switched grid to list and navigated to About, whose ordinary document scroll and horizontal imagery appeared. The particle face was not independently exercised. [Creator case](https://tympanus.net/codrops/2025/06/30/invisible-forces-the-making-of-phantom-lands-interactive-grid-and-3d-face-particle-system/).
- KODE: clicked Enter after the intro resolved. A transparent angular orange hero mark distorted the giant text behind it; the scroll counter and sound status persisted. Wheel transitioned from orange to white editorial text, scratch area, then orange service section. Scratch area showed orange marks from pointer motion; scroll input itself also affects composition, so an exact scratch-mask state was not established. Next changed the service number 001 to 002 and copy. Held/dragged the huge dark faceted star and observed pose/orientation and surface deformation change. [Creator case](https://tympanus.net/codrops/2025/06/16/inside-the-frontier-of-ai-webxr-real-time-3d-crafting-kode-immersive/).
- Ronin: after pale logo/noise reveal, a large blue-gray toon-shaded animated figure appears over a list of multi-colored project names. Moving over the project list changed character pose and local cursor effects. Selected Bang Bang; the route transitioned to a dark project scene with colored figure and overlay text. Clicked Gallery; the dark translucent background retained the blurred character while large side-by-side media and a thin progress line appeared. [Creator case](https://tympanus.net/codrops/2024/02/20/case-study-ronin161s-portfolio-2024/).
- Dogstudio: hero combines persistent 3D dog, flying foliage and large type. After scrolling into projects the dog became smaller and centrally posed. Hover over Kennedy Center switched highlighted name and the scene from red/gold Royal Opera to teal lighting, background imagery and corresponding description. Menu enlarged/rotated the same dog and revealed the studio/cases/careers/values/contact panel. This is direct evidence of shared scene state responding to both scroll and navigation/hover. [Creator interview](https://www.commarts.com/webpicks/dogstudio).
- Unseen: silent entry from the eyes-mark intro revealed a pastel arcade of arches, a reflective watery floor and a pearl-like sphere. View our work routed into a two-column project gallery with a translucent background scene/grain and title. Experiment filter changed 20-item gallery to a 6-item subset after transition; visible cards included Blossom and Cellular. Opened the full menu and observed serif link typography and changing active presentation. [Studio](https://unseen.co/).
- Organimo: completed geometrical loader and saw dramatically lit product atop rocks. Scrolling drove the camera past the rocks toward a pink reflective ocean, floating shells, bubbles, fish and staircase with product copy and Shop Now. Expanded the header currency menu and entered the shop route via a white branded transition. Product page used a media carousel, subscribe/one-time option selection, fixed purchase bar and illustrated sections on scroll. Selected one-time radio for local UI verification without adding to cart or purchasing. The main architecture separates immersive brand storytelling and ordinary commerce UI. [Technical profile](https://www.mesh3d.gallery/website/organimo).

### Initial loader observations — superseded by successful follow-ups above

- Earlier visits exposed the entry stages: Ronin161 noisy red/blue particles and mounted canvas; Dogstudio dark entrance and preloaded project headings; Unseen branded eyes/text introduction; Organimo geometric gold loader and audio unlock; The Spark retro terminal and 30% asset loading; Aimee navigation timeout; Patatap's 0/26 sound-bank loader. Subsequent successful passes tested principal behavior on each site, as recorded above. Seeing a UI behind an overlay is insufficient evidence that it works.

## How to continue a browser research pass

1. Read the checkpoint and the matching numbered atlas entry. Open the canonical live URL in a real browser and check for loader, gate, compatibility message and cookie overlay. Wait for meaningful readiness; use observed Enter controls when available.
2. Record site structure and visible controls: navigation, page/scene sections, scroll container, sticky/fixed canvas, HTML/SVG overlays, loading UI, themes, audio and main CTA. Identify accessible actions; record baseline viewport/scroll and relevant component bounding boxes.
3. Test the core interaction by meaningful input (wheel forward/back, drag/release, click/toggle, hover/focus, keyboard, parameter sliders, reset), then observe changes. Avoid unsupported guesses and external submissions. If a gesture is ambiguous, look for site instructions. Verify state instead of assuming a click succeeded.
4. Inspect public DOM, computed style, canvas counts/sizes, original public favicon links, script URLs, developer case studies and open-source examples. Identify the probable mapping from input to state to renderer. For exact shader/solver claims read the relevant public implementation or the author's explanation. Label a candidate reconstruction as a suggested technique.
5. Record precise results and limitations in this notebook, update the atlas row and update the recipes if a new reusable technique was learned. Mark a site tested only if a principal feature was observed, partial if merely loaded, and blocked if the browser reports an explicit limitation. Leave a concrete next action in the checkpoint when stopping.
