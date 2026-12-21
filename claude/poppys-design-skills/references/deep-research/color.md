# 20 references — dynamic color systems and palette-driven motion

Checked 2026-12-19. Use for palettes that react to user input, material state, selected chapters, images, sound or preference. One semantic state should update DOM, SVG, WebGL materials and favicon consistently. See [dynamic color recipe](../interaction-recipes.md#dynamic-color-theming-and-favicon).

| Rank | Reference | Mechanism and experiment |
|---:|---|---|
| 1 | [Color.js](https://colorjs.io/docs/) | CSS color-space parsing, conversion, gamut mapping, interpolation and contrast. Build a controlled theme transition with usable sRGB fallback. |
| 2 | [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) | Seed-based color quantization, HCT tonal palettes and dynamic role generation. Generate coherent light/dark role tokens from a selected brand color. |
| 3 | [Adobe Leonardo](https://leonardocolor.io/) | Generate adaptive colors from desired contrast relationships. Vary background and thematic accents while preserving a usable text/controls palette. |
| 4 | [Culori](https://culorijs.org/) | JavaScript color conversions, interpolation, gamut and manipulation. Synchronize DOM/CSS colors and shader uniforms in explicit spaces. |
| 5 | [CSS Color 4](https://www.w3.org/TR/css-color-4/) | Definitions for RGB, Lab/LCH, Oklab/OKLCH, gamma and gamut. Verify mathematically meaningful conversions and interpolation. |
| 6 | [OKLCH — MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch) | Perceptual lightness/chroma/hue coordinates. Build dynamic palettes with bounded chroma and consistent intended lightness; test actual mapped colors. |
| 7 | [CSS color-mix](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color-mix) | Native interpolation of colors in chosen spaces. Use for state-driven surfaces, accents and hover tones. |
| 8 | [CSS relative colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Colors/Using_relative_colors) | Derive channels from existing colors. Build a reusable accent system whose dependent icon/surface values follow a single seed token. |
| 9 | [CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties) | Semantic theme variables, inheritance and fallback. Keep tokens consistent across page sections, vector components and canvas updates. |
| 10 | [CSS color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme) | Inform browser-controlled surfaces and controls of available schemes. Combine with actual custom palette and explicit user preference. |
| 11 | [prefers-color-scheme — MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme) | Respond to system preference and update meaningful UI/theme defaults. Respect a deliberate user theme choice. |
| 12 | [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) | Animate snapshots across DOM states, including state-driven color swaps and wipe effects. Feature-detect and commit the theme deterministically if unsupported. |
| 13 | [Radix Colors](https://www.radix-ui.com/colors) | Curated semantic color scales with light/dark and alpha counterparts. Use as a coherent baseline for interactive controls and state variants. |
| 14 | [chroma.js](https://gka.github.io/chroma.js/) | Color scales, interpolation, luminance, contrast and conversions. Build visual mapping of a live numeric parameter without producing illegible UI. |
| 15 | [Color Thief](https://lokeshdhakar.com/projects/color-thief/) | Image-derived dominant color/palette extraction. Apply image colors to a controlled theme, retaining a neutral text token and appropriate contrast. Handle image access limitations. |
| 16 | [W3C contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | Evaluate foreground/background readability through settled and intermediate theme states. Use actual computed color/opacity and compositing when checking. |
| 17 | [Jellico live architecture](../browser-study.md#jellico--primary-reference) | A common active palette drives global section colors, SVG, 3D material and generated favicon. Test an original palette controller on scroll, reverse and child interaction. |
| 18 | [Blobmixer](https://www.14islands.com/work/blobmixer) | Material presets change shader/PBR visual and background coherently, with editable values and share state. Test transitions between distinct material environments. |
| 19 | [Studiogusto case](https://tympanus.net/codrops/2023/04/25/case-study-studiogusto/) | Color-wipe route transition, contrast-sensitive identity and idle browser icon. Make actual route/palette commits synchronized with entry and exit visuals. |
| 20 | [Hertzwerk](https://mesh3d.gallery/website/hertzwerk) · [live study](../browser-study.md) | Music mood selections changed sphere materials, background colors, frequency and timer during the previous live visit. Use mood identity and analyzed audio energy as separate inputs to visual palette and shader response. |

## Transfer into the skill

Define semantic roles and derive them from a source of truth rather than scattering arbitrary hex values. Choose explicit color spaces for CSS and rendering. Convert encoded sRGB values to linear light for lighting arithmetic, choose coherent tone mapping and output transfer, and check both static and animated color contrast. Separate `themeId` from interpolated visual values; apply favicon changes at meaningful boundaries. A theme change can drive shader material, SVG path/fill, background, header and UI simultaneously, with native fallback and persisted preference.
