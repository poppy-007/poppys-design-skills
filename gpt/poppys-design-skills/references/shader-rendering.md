# WebGL, GLSL, signed distance fields and custom rendering

For Apple-style refracting UI controls, use the exact official [Liquid Glass UI kit](liquid-glass.md). For a ready moving or textured background (mesh gradient, grain, dithering, god rays, paper), use [Paper Shaders](paper-shaders.md) before writing GLSL. This guide covers custom scene, object and material rendering, including glass optics for original objects.

See [Form Lab](module-lab.md) for runnable modules, integration contracts, test evidence and limitations.

Use this guide for programmable shader art, procedural effects, original 2D/3D SDFs, raymarching, custom materials, rendering pipelines and shader-based interactions. Relevant references include Jellico (1), Blobmixer (3), Allsorts (5), WebGL Fluid Simulation (9), Lusion (10), Phantom (12), Igloo (19), CineShader (40), Neal's Lab (41), Bubble Metaballs (42), Shader Park (43), WebGL Style Library (44), Hypercube (45), SDF Lens Blur (46) and Painting with Math (47). Specialist source lists: [modern WebGL2/WebGPU](deep-research/modern-webgl.md), [GLSL](deep-research/glsl.md), [SDFs](deep-research/sdf.md).

## Choose a graphics pipeline

For a rendered object or scene that carries a page, start from the tested engine in `assets/render-core/` ([render engine](render-engine.md)): GPU core, post chain, governor, seven materials, shape baker, soft body, face, object stage and a Three.js stage. This page explains the techniques underneath for when you write your own.

| Technique | Appropriate problem | Input and result |
|---|---|---|
| Fullscreen fragment shader | Procedural textures, liquid/organic masks, waves, noise, gradients, 2D SDF, raymarching | Per-pixel coordinate plus uniform state produces a color or intermediate field |
| Mesh vertex and fragment materials | Products, stylized worlds, deformation of authored geometry | Vertex attributes, transforms, normals and UVs feed a material/shading model |
| GPU instancing/point cloud | Many similar objects or particles | Per-instance transform, style/ID, GPU state or CPU physics result |
| Framebuffer/texture simulation | Fluids, diffusion, persistent trails, growth and GPU particles | Read previous state, write next state in a separate target, then composite |
| WebGPU compute and rendering | High-throughput compute, custom analytic rendering, large scalable simulations | WGSL or TSL with checked capabilities and ordinary WebGL/DOM fallback where appropriate |

Raw WebGL2 is appropriate when the user explicitly asks for it or controlling the pipeline matters. Use Three.js for scene management, meshes, lights, cameras, asset loading and picking when it helps. React Three Fiber fits an existing React application. GLSL is the WebGL shader language; WebGPU uses WGSL or a system such as Three.js TSL. Inspect the project's actual versions and capabilities. When designing a custom shader, write and test the math, compile it and render it in the required runtime.

## Raw WebGL2 scene setup

Create a WebGL2 context, compile a vertex and fragment shader with diagnostic logs, link the program, bind a VAO, and allocate only the resources needed. A fullscreen triangle can be emitted with `gl_VertexID` and no vertex attributes. Use `#version 300 es` as the first line for WebGL2 source, `in`/`out`, explicit fragment output and `texture()` sampling. The supplied [minimal WebGL2 runner](../assets/creative-core/webgl2.mjs) is an optional dependency-free starting point for original fragment effects. It owns compilation, screen triangle, resizing, explicit draw/dispose and uniform location access; the caller owns time/input, lifecycle and context restoration.

Contract for an interactive shader:

- Pass `uResolution` in drawing-buffer pixels, `uTime` in wrapped/relative seconds, `uPointer` in a consistent normalized coordinate space and `uProgress`/theme uniforms if they serve the design. Convert CSS pointer coordinates against actual canvas bounds, flip y when mapping to GL's bottom-left y convention, and update resolution after resizing. Use `gl_FragCoord.xy` for pixel space and aspect-correct positions for geometry.
- Use the CSS size for DOM layout and separately set drawing-buffer dimensions to CSS size multiplied by bounded DPR; call `viewport`. Resize framebuffer attachments with their respective resolutions. Keep colors in a coherent color space and choose tone mapping/transfer where relevant.
- Detect compile/link failures and unsupported formats with actual runtime diagnostics. If WebGL2 fails, preserve a useful SVG, static artwork or Canvas fallback. Implement context lost/restore if an effect is long-lived. Avoid collecting framebuffers or listeners every frame. Dispose programs, textures, buffers and render targets after teardown.

Portable references: [WebGL2 Fundamentals](https://webgl2fundamentals.org/), [WebGL2 rendering to a texture](https://webgl2fundamentals.org/webgl/lessons/webgl-render-to-texture.html), [WebGL2 framebuffers](https://webgl2fundamentals.org/webgl/lessons/webgl-framebuffers.html), [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), [Three.js](https://threejs.org/docs/).

## Prototype custom 2D SDF shapes

A distance field supplies a scalar distance from a point to a shape boundary, with a sign that distinguishes the interior. A pixel shader can compose shapes with Boolean and smooth operations, turn distances into bands/strokes, animate parameters, create pointer-adaptive blur, and compute soft antialiased edges from local derivatives.

```glsl
float circleDistance(vec2 p, vec2 center, float radius) {
    return length(p - center) - radius;
}

float roundedBoxDistance(vec2 p, vec2 halfSize, float radius) {
    vec2 q = abs(p) - halfSize + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

float smoothUnion(float a, float b, float width) {
    if (width <= 0.00001) return min(a, b);
    float h = clamp(0.5 + 0.5 * (b-a)/width, 0.0, 1.0);
    return mix(b, a, h) - width*h*(1.0-h);
}

float edgeCoverage(float distance) {
    float aa = max(fwidth(distance), 0.0001);
    return 1.0 - smoothstep(-aa, aa, distance);
}
```

For an original SDF cursor shape, calculate each local distance after applying the appropriate translation and rotation. Use `min(a,b)` for union, `max(a,b)` for intersection, `max(a,-b)` for subtraction. Smooth blending can make a tethered satellite merge visually with a primary disk, and releasing or moving its center can separate the field. To draw an outline, turn `abs(distance)-strokeWidth/2` into coverage. To make a lens effect, vary the antialias/softness region with the pointer distance. For soft masks use the field as blend coverage for two original images/materials rather than applying costly blur over each DOM element. Validate the field at known interior/surface/exterior points.

## 3D SDF and raymarching from first principles

Write local shape primitives (sphere, rounded box, capsule, torus, ellipsoid approximation), operations and a repeat/twist/rotation pipeline as small independent shader functions. In a scene function sample primitives in object-local coordinates. A uniform positive scale `s` can preserve distance with `s * sd(p / s)`. Nonuniform scale, morphs, noise and domain distortions generally affect the distance bound; use a conservative step or known Lipschitz adjustment. Maintain a material ID/weight with the winning/blended distance if different objects need different shading.

```glsl
float sphere(vec3 p, float radius) { return length(p) - radius; }

float capsule(vec3 p, vec3 a, vec3 b, float radius) {
    vec3 ab = b - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
    return length(p - a - ab * t) - radius;
}
```

A practical original raymarch volume uses a screen ray based on camera position, forward/right/up basis, aspect ratio and field of view. March from the positive exterior toward the first surface within a bounded interval until `abs(d) <= epsilon`, increasing `t` by a conservative fraction of the field's distance. Handle a ray starting inside separately (e.g. march toward an exit based on absolute distance where valid); never assume arbitrary noise-deformed signed values are safe step lengths. A full screen raymarcher should stop at maximum range and a bounded iteration count. Early clip with a known scene volume or bounding box if possible. Surface normals use finite differences of the scene field, e.g. sample `d(p+eps*x)-d(p-eps*x)` along each axis and normalize. Use a miss color when the ray never reaches a surface.

A simple camera expression, assuming `uv` is centered and aspect-correct:

```glsl
vec3 forward = normalize(target - eye);
vec3 right = normalize(cross(forward, worldUp));
vec3 up = cross(right, forward);
vec3 direction = normalize(forward + uv.x * right + uv.y * up);
```

Choose a nonparallel world-up vector and scale `uv` according to wanted FOV. Use normalized direction in world units. The supplied [original fluid-shape raymarch demo shader](../assets/creative-core/metaball-shader.mjs) uses moving sphere primitives, smooth union, analytic normal estimation, diffuse/specular lighting, rim, and a theme uniform. It is an example of a mathematical mechanism adaptable to another subject, with no dependency on a reference site's assets.

For authored shapes like Jellico's 64³ distance volumes, bake a signed-distance grid from a model, normalize sample coordinates into the field's volume box, use trilinear texture sampling, and account for world scale/voxel units. Large deformations may need an analytic correction or wider conservative tracing. In WebGL2, 3D textures have explicit storage formats and filtering constraints; test your target formats. Keep topology, physics ownership and existing child IDs outside the shader. A smooth union creates a visually smooth neck while the simulation governs actual splitting and merging. See [custom physics](custom-physics.md).

## Original material systems and surface character

Build a specific material language for the subject rather than default glossy blobs. Vary surface shape, lighting, color response, roughness, scattering, grain and highlights coherently. Use a purposeful world palette and an independent material-parameter schema.

| Visual intent | Mechanism |
|---|---|
| Translucent gel | Reflective Fresnel rim (e.g. Schlick approximation), broad highlights, approximate thickness/transmission, color gradient through depth and soft shading |
| Polished metal | View-dependent microfacet/PBR or reflected procedural environment; strong controlled roughness, dark/light environment separation |
| Paper or wood | Texture/grain in object coordinates, rough diffuse lighting, subtle edge color, fine bump or displacement at bounded amplitude |
| Holographic/iridescent | View angle and normal modulate an original spectral-inspired gradient; keep saturation/contrast art directed |
| Pixel art/risograph | Render full scene then quantize a small palette, apply ordered dithering/halftone/noise and pixel-size controls |
| Liquid glass and heat haze | Render background to a texture, sample displaced UVs using normals or a distortion field; optionally add limited chromatic separation and edge tint |
| Living surface | Project a brush from pointer hit to object UV, accumulate a growth field, use it for material/height/instances with bounded growth over time |

Use displacement in the vertex shader if you have sufficient mesh tessellation. Derive or recompute normals when displacement changes lighting. For mesh-based custom materials, Three.js can manage lighting/geometry/texture sources; shader injection or ShaderMaterial changes the actual renderer. In raw GLSL you own the shading and coordinate transforms. Avoid claiming physically accurate transmission, subsurface scattering or global illumination when they are artistic approximations. Preserve useful lighting/contrast under all palette variants.

## Multipass, persistent simulation and GPU input

Design passes as a directed dependency graph. Example:

```text
gesture samples -> splat / force pass
                    -> simulation step (read A, write B; swap)
                    -> shaded scene target (color + optional depth)
                    -> distortion / bloom / palette / grain
                    -> final canvas -> semantic DOM overlay
```

For a feedback field, allocate two compatible textures/framebuffers. Render each update into the output target while sampling only the input; swap roles after rendering. Check framebuffer completeness, filtering extensions/texture formats, and viewport sizes. Reading a texture attached to the draw framebuffer creates undefined feedback. Clear/seed both targets on initialization and resize; limit simulation resolution separately from display resolution. Use `dt`-based dissipation, bounded force/splat strength and finite velocities. Determine whether a CPU solver, texture-based GPGPU or WebGPU compute is simplest for the body count/algorithm. When using GPU state, avoid per-frame CPU readback unless required for a local result.

Input source examples: transform normalized canvas pointer into a plane or raycast hit and convert to texture UV; map scroll through a finite normalized timeline; seed random parameters; conditionally create emission or attractors on contact. Uniform updates must reflect live values rather than restarting the shader every cursor move. DOM-overlay pointer regions should prevent the graphics from swallowing normal controls.

## Shader authoring and debugging workflow

1. Compile a simple solid color before adding complexity to verify context, vertex and fragment I/O. Add aspect coordinates, then render the distance field or UV debug colors. Inspect values around boundaries, dynamic range and texture orientation.
2. Add one primitive, then combinations, then repeat/warp and lighting. Visualize surface normal, depth or ray steps as separate debug modes. Keep each feature independently switchable while building.
3. Feed a real pointer or scroll uniform, test opposite boundaries, resize during input, release and reset. Add parameters through a small schema with explicit ranges and units; use deterministic seeds for shareable variations. If editing shader text at runtime, compile new source first and retain the previous good program when compilation fails.
4. Measure drawing resolution, sample count, shader step counts and frame time. Start from a deliberate budget, adapt quality based on measured sustained load and avoid oscillation. Stop unnecessary animation when hidden/settled, and test the fallback.
5. Verify actual frame output and compile/link status. A valid-looking shader string or black canvas is insufficient. Test on intended GPU tier where possible, inspect console logs, and verify resource cleanup/context restoration. Document required features and fallback when a GPU variant cannot be tested.
