# Dynamic vector geometry and custom typography

See [Motion Lab](motion-lab.md) for 38 browser-tested studies and reusable ES modules for GSAP, scroll, SVG, color, favicons, gestures and advanced browser animation.

See [Form Lab](module-lab.md) for runnable modules, integration contracts, test evidence and limitations.

Use this guide for independently authored SVG components, geometric identities, procedural lettering, kinetic text, shape-changing icons, responsive illustrations, masks and typography-led page motion. Relevant atlas entries: Jellico (1), Stas Bondar (8), Roman Jean-Elie (38), Clay Boan (39), Neal's Lab (41), Rauno (32), and SVG Mask Scroll Transitions (53). The [20 dynamic SVG references](deep-research/dynamic-svg.md) expand the vector-specific evidence.

## Choose a representation

| Intent | Representation and technique |
|---|---|
| Responsive icon or emblem with a changing silhouette | SVG path with explicit control points, a parameterized contour, or aligned path morph |
| Elastic button, liquid tab indicator, animated underline | SVG generated from a spring-coupled set of points, or CSS transforms for unchanged geometry |
| Bespoke logotype, graphic headline or display lettering | Original vector glyph outlines, with explicit metrics and hole contours |
| Animated weight, width, slant or optical design | Variable OpenType font with the supported axes exposed by its actual font file |
| Moving characters, line reveals and dimensional words | Semantic HTML text with GSAP or CSS; handmade SVG for truly custom letter shapes; Canvas or GPU glyph atlas for many particles |
| Complex reveal of imagery or scene | SVG clipPath for binary cuts, mask for alpha/luminance, Canvas path composition for expensive geometry updates, or GPU SDF for soft edges |

Choose the coordinate system first. Design vector geometry in a fixed viewBox, define logical bounds and scale stroke widths intentionally (`vector-effect="non-scaling-stroke"` only where appropriate). For pointer-driven geometry, use the inverse screen transform of the actual SVG element, not viewport-pixel values. The same normalized model can drive an SVG, favicon, Canvas, or shader uniform. Avoid external SVG/framework dependencies when native SVG provides the needed renderer.

## Author geometry from its rules

Begin with a shape concept expressed as parameters, not an image of the finished shape. For example, an eight-petal mark has a center, radius, angular phase, lobe count, petal amplitude, and a local pointer attraction. A wave under a heading has an anchor baseline, width, amplitude, frequency and phase. For architectural lettering the geometry may derive from straight segments, circles, counters and consistent joins.

Sample a periodic polar contour: `theta = 2*pi*i/N`, `r = base + amplitude*cos(lobes*theta + phase)`. Convert polar coordinates to points, clamp the radius to prevent unintended self-intersection, smooth using Bézier or Catmull–Rom interpolation, and update `d` at render time. For dynamic deformation, preserve immutable rest positions, smoothly distribute a local force around the circumference, then rebuild the closed curve from its current points. Keep the point count stable and the simulation isolated from the path renderer. The supplied [closed-path helper](../assets/creative-core/geometry.mjs) implements a reusable circular contour and closed cubic path.

For shapes composed of lines and arcs, write parameterized `M`, `L`, `Q`, `C`, `A`, `Z` commands directly. Define curvature as an input rather than manually swapping between many path strings. Keep path IDs unique when rendering multiple instances. Keep decorative vector layers `aria-hidden` when equivalent semantic text exists, or supply a descriptive title for meaningful standalone illustrations.

### Native path morphing and topology

For a controlled shape family, generate matching path segments and interpolate the underlying numeric coordinates. When morphing between two arbitrary 2D outlines, inspect both paths: separate contours, align their winding, sample by normalized arc length, align start indices to minimize total travel, and map each outline to the same number of points. Morph corresponding coordinates and regenerate a smooth path. The helper includes arc-length resampling of closed point rings and cyclic alignment. It expects one contour at a time; outline curves can first be sampled using SVG path length APIs or an offline vector library.

Counters and holes require individual contour handling. Match outer boundaries with outer boundaries and holes with holes; use `fill-rule="evenodd"` where appropriate. If the topology changes (for example one connected blob becoming two), use a mask/crossfade, an implicit field with smooth union, or a contour extraction algorithm with changing connectivity. Shrinking a contour to a legitimate degenerate state is possible if it keeps the result visually coherent. Many generic string tweens do not preserve contour correspondence. [GSAP MorphSVG](https://gsap.com/docs/v3/Plugins/MorphSVGPlugin/) is appropriate for arbitrary authored paths, with its alignment and rendering options chosen for the shape.

### Masks, paths and filters

- Use `<clipPath clipPathUnits="userSpaceOnUse">` when a hard silhouette crops a scene. Use a `<mask>` when a gradient or translucent shape affects visibility. Set the mask region explicitly when filters or displacement would extend its default bounds. `fill-rule` affects compound paths; clipping may require `clip-rule`.
- For a drawing reveal, compute length once after layout, then map progress to stroke dash offset. A path with rounded ends feels different from a sharp modular line. Coordinate drawing, fill and secondary accent with a single timeline. For text/letters, decide whether strokes follow a handwriting centerline or reveal an existing solid outline through a separate mask.
- Use `feGaussianBlur`, `feColorMatrix`, `feTurbulence` and `feDisplacementMap` for carefully sized, low-cost stylized effects. A typical goo demonstration blurs shapes then increases alpha contrast. Bound the filter area; a large animated blur can be costly versus a shader or simple path. CSS `clip-path` works for simpler shapes. Canvas `Path2D` with `evenodd` fill can draw highly detailed animated vector masks.
- To synchronize an interactive marker with a vector curve, use `getPointAtLength` after a normalized length mapping. If the slider represents x/time, find the corresponding x on the path or evaluate the actual mathematical graph. Keep the semantic value separate from visual progress.

Sources: [SVG path](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path), [SVGGeometryElement](https://developer.mozilla.org/en-US/docs/Web/API/SVGGeometryElement), [SVG masks](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/mask), [SVG filter primitives](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/filter).

## Design custom typography

Typography can be a signature interaction with its own geometry, spacing and motion language. Clarify whether the user needs a unique wordmark, a family of display glyphs, a font file, editorial hierarchy or a dynamic kinetic type component. A hero wordmark only needs the specified letters. A reusable typeface needs a defined character repertoire and font metrics.

### Original letterform construction

1. Decide the typographic character from the niche: narrow editorial, modular industrial, organic handwritten, high-contrast serif, geometric display or another clearly reasoned design. Create a small set of consistent formal rules for stroke relationships, corners, terminals and proportions.
2. Define an em grid and metrics. A common normalized em uses 1000 units; choose baseline, cap height, x-height, ascent/descent, stroke thickness, overshoot, and sidebearings deliberately. Build the requested letters from reusable straight/curved primitives or individually authored Bézier contours, enforcing consistency between related shapes.
3. Keep topology intentional: letters like O, A, B and P need counter contours. Preserve counter visibility when changing thickness or transforming shapes. Keep enough optical spacing at tight pairs; use actual advance widths/kerning if rendering repeatable text.
4. Produce true vector outlines for bespoke graphics. For a project requiring font files, generate a proper OpenType/WOFF2 artifact using tools such as [FontTools](https://fonttools.readthedocs.io/) and [FontForge](https://fontforge.org/docs/), including character-to-glyph mapping, advance width, line metrics, names, outlines and license. Test loading and spacing in normal browser text. Variable fonts require compatible masters, variation axes, matching topology and valid font tables; a collection of SVG letters alone is custom artwork.
5. Keep editable text separate from decorative outlined display artwork. Use appropriate shaping for languages with ligatures, contextual forms or combining marks. Preserve the actual text for search, accessibility and copy/paste.

For a modular letter generator, define each glyph as segments and/or outline contours in a common local box. Each glyph record contains `advance`, `contours` and optional kerning pair adjustments. Position glyphs on the baseline by summing advances and adjustments; apply a shared render transform over each local glyph. For dynamic variants, compute thickness or curvature from a bounded parameter and rebuild the contours. For a monoline design, round joins can be expressed using caps and explicit strokes; expand strokes to outlines when exporting as a font. Render with SVG `<g transform>` and `<path>` groups, or triangulate filled outlines for a GPU extrusion. This makes the lettering specific to the project's actual text and art direction.

### Variable and responsive type

Inspect the font's supported axes and range before animating. Standard registered axes include weight `wght`, width `wdth`, slant `slnt`, italic `ital`, and optical size `opsz`. A font may include custom four-character axis tags. Use `@font-face` with the correct declared ranges and use CSS font properties for standard axes when possible. For bespoke combinations, expose CSS custom properties and construct one `font-variation-settings` declaration, clamping to the real axes.

```css
.kinetic-title {
  --weight: 520;
  --width: 100;
  font-family: "Project Variable", sans-serif;
  font-variation-settings: "wght" var(--weight), "wdth" var(--width);
  font-size: clamp(2.5rem, 8vw, 9rem);
  line-height: 0.9;
  letter-spacing: -0.035em;
}
```

This assumes the supplied font supports those two axes. Motion can map pointer distance, gesture pressure or scroll progress to them. Width and weight changes can reflow adjacent text, so pin a correctly sized layout or animate a separate display layer when stable surrounding bounds matter. Wait for `document.fonts.ready` or a targeted `document.fonts.load()` before measuring glyphs and rebuilding line splits. Let actual content and screen size determine type scale. [Variable fonts guide](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Fonts/Variable_fonts).

### Kinetic lettering techniques

- **Line reveal:** split semantic headings into visual lines using GSAP SplitText or measured wrappers, clip each line, animate translate/opacity from a coherent direction, and restore/rebuild after a relevant width/font change. Keep a continuous accessible text equivalent.
- **Cursor-local deformation:** for each glyph or control point, compute a falloff such as `exp(-distance²/radius²)`. Multiply bounded displacement, rotation or supported axis variation by it. Use spring states or cached transforms; preserve legibility in rest and active states.
- **Word-to-world mask:** build large original glyph outlines in a mask. Animate matching portal geometry or reveal the letter mask over a shared 3D scene. Keep the background moving while the mask transitions. Provide proper routes beneath the visual transition, as in Roman's portable mechanism.
- **Physics typography:** draw letter targets using an actual font or custom outlines, sample filled interiors or contour points, assign particle/body targets, and permit burst/reassembly. See [custom physics](custom-physics.md). Avoid rendering thousands of glyph pieces as individual DOM nodes.
- **Glyphs as 3D materials:** create a single-channel SDF or multi-channel MSDF glyph atlas for stable sharp edges in a GPU scene. Use font glyph metrics, UV rectangles, advance widths, baseline and derivative-based antialiasing. For modest animated titles, HTML/SVG remains a simpler renderer.

## Verify vector and text outputs

Check the original glyph/shape at target sizes, initial and final path endpoints, clockwise/counterclockwise contours, holes, control point continuity, consistent strokes, multiple instances, and pointer mapping after resize. Test forward and reverse interpolation, worst deformation, rapid input changes, font fallback and font-load reflow, contrast, overflow/wrap, accessibility and reduced motion. For a reusable artifact, include a runnable example with actual editable geometry or axis parameters and verify the result differs visually when they change. A change to opacity alone does not establish a requested geometry morph.
