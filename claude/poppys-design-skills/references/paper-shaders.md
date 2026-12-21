# Shader backgrounds with Paper Shaders (add-on)

Use only when the brief or the user asks for a moving or textured background, and the kind of business allows it ([visual library](visual-library.md): shaders belong on tech, software, gaming, music and studio pages, not on a bakery or a law firm). One shader per view. The page must read perfectly with the shader turned off.

Paper Shaders (https://shaders.paper.design, Lost Coast Labs, **Apache-2.0**: free in commercial sites with no visible credit) are 29 zero-dependency WebGL2 shaders built for backgrounds and textures. They pause themselves off screen and in hidden tabs, cap their pixel count, and look designed out of the box. The vanilla library is vendored (one ES module, 0.0.84, unmodified, with its LICENSE and NOTICE) so plain pages work offline.

```
assets/shader-backgrounds/demo.html     # pick shader + preset + speed live, copy the call (serve the skill folder)
node <skill-dir>/scripts/refs.mjs ui find "gradient" --lib paper-shaders
node <skill-dir>/scripts/refs.mjs ui get paper-shaders/mesh-gradient --out vendor      # plain page
node <skill-dir>/scripts/refs.mjs ui get paper-shaders/mesh-gradient --react           # React
```

## Which one

| Want | Shader (preset) | Notes |
|---|---|---|
| Soft brand-colour hero | `mesh-gradient` (Default, Beach, Ink), `static-mesh-gradient` (Sunset, Sea) | Static versions cost nothing after the first frame |
| Grain and print feel | `grain-gradient` (Wave, Dots, Ripple, Blob), `paper-texture` | Good for editorial, music, fashion |
| Retro, pixel, product-tech | `dithering` (Warp, Ripple, Swirl), `halftone-dots`, `halftone-cmyk`, `image-dithering` | The last three need an image |
| Light and energy | `god-rays`, `smoke-ring`, `pulsing-border` (a glowing frame for one card) | Dramatic; keep it behind one heading |
| Organic motion | `warp` (Live Ink, Kelp), `swirl`, `metaballs`, `neuro-noise`, `voronoi`, `simplex-noise`, `perlin-noise` | Slow speeds read as premium, fast as a screensaver |
| Patterns | `dot-grid`, `dot-orbit`, `waves`, `spiral`, `color-panels` | Static ones are ideal section textures |
| Treat a photo or logo | `fluted-glass`, `water`, `lens-distortion`, `liquid-metal`, `gem-smoke` | Liquid metal and gem smoke take a logo shape |

## Plain page

```html
<section class="hero">…headline…</section>
<script type="module">
  import { mountPaper } from "./vendor/paper.mjs";
  const bg = await mountPaper(document.querySelector(".hero"), "mesh-gradient",
    { preset: "Beach", colors: ["#0b132b", "#1c2541", "#3a506b", "#5bc0be"], speed: 0.25 });
  // bg.update({ speed: 0 }), bg.pause(), bg.play(), bg.destroy()
</script>
```

`mountPaper(el, name, params, opts)` puts the canvas behind the element's own content (the element becomes an isolated stacking context). Params are the shader's own (colors, distortion, swirl, shape…) on top of a named preset. It handles:

- **Reduced motion:** renders one still frame (speed 0) and follows the setting if it changes.
- **No WebGL2:** adds `paper-fallback` to the element and draws nothing, so **always give the element a CSS background** (gradient or colour from the same palette). That is also what shows before the first frame and in print.
- **Cost:** `maxPixelCount` 1920×1080×2 by default, `minPixelRatio` 1.5; lower them for full-screen heroes on phones. Paper stops drawing off screen by itself.
- **Images:** pass `image: "url"` for image shaders; it waits for the picture to decode. Liquid metal and gem smoke trace the shape first, as the React components do (liquid metal from an image isn't verified in a plain page yet; its shape modes are).

Tested in Chrome with a software GPU: 23 procedural shaders render, static ones stay still, pause stops frames, reduced motion holds one frame, the no-WebGL path shows the CSS fallback, no horizontal scroll at 390. Image shaders (halftone, fluted glass, water, dithering) render from a picture.

## React

`npm i @paper-design/shaders-react@0.0.84` and **pin it** (0.0.x ships breaking changes). Spread a preset and override: `<MeshGradient {...meshGradientPresets[2].params} speed={0.2} />`. In React, handle reduced motion yourself (`speed={reduce ? 0 : 0.2}`).

## Rules

- Text over a shader gets a scrim (a gradient from the page colour) or sits on a solid panel; check contrast on the brightest frame, not the average.
- Speed 0.1 to 0.4 for backgrounds. Anything that draws the eye away from the headline is too fast.
- Colours from the page's tokens, 2 to 4 of them. No purple-to-blue by reflex ([design floor](design-floor.md)).
- One live shader per view; WebGL contexts are limited (about 16 per page). Use static shaders or a still frame for section textures further down.
- Check it with `check-page.mjs` (frame rate, software-GPU warning) and look at the reduced-motion screenshot.
- Credit is optional; the vendored LICENSE and NOTICE stay beside the file when it is copied into a project.
