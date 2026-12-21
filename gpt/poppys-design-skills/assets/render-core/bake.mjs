// render-core/bake.mjs: the shape baker. Any SVG, icon, glyph, logo or canvas drawing becomes a
// 3D signed-distance volume that a shader can sphere-trace, morph, melt and blend, so brand marks
// and product silhouettes can be real objects, not only shapes you can write as maths.
//
//   const shapes = await bakeAtlas([
//     { svg: '<svg viewBox="0 0 24 24"><path d="..."/></svg>' },
//     { text: 'A', font: '900 200px "My Display"' },
//     { draw: (ctx, n) => { ctx.beginPath(); ctx.arc(n/2, n/2, n*.35, 0, 7); ctx.fill(); } },
//   ], { n: 64, profile: 'pillow' });
//   const vol = gpu.texture3D(shapes.data, shapes.w, shapes.h, shapes.d);
//   // GLSL: BAKED_GLSL(shapes) defines float baked(int slot, vec3 p), p in [-1,1]^3 shape space
//
// The distance math (edt, sdf2D, extrude, packAtlas) is pure and runs in Node for tests.

const INF = 1e20;
// Felzenszwalb & Huttenlocher squared distance transform, 1D.
function edt1d(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
// Squared Euclidean distance to the nearest "on" cell for a w*h grid (on = 0, off = INF).
export function edt(grid, w, h) {
  const out = Float64Array.from(grid);
  const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = out[y * w + x]; edt1d(f, h, d, v, z); for (let y = 0; y < h; y++) out[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = out[y * w + x]; edt1d(f, w, d, v, z); for (let x = 0; x < w; x++) out[y * w + x] = d[x]; }
  return out;
}
// Signed distance in cells: negative inside. mask: Uint8Array, 1 = inside.
export function sdf2D(mask, w, h) {
  const inside = new Float64Array(w * h), outside = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) { inside[i] = mask[i] ? INF : 0; outside[i] = mask[i] ? 0 : INF; }
  const dIn = edt(inside, w, h), dOut = edt(outside, w, h);
  const s = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) s[i] = mask[i] ? -(Math.sqrt(dIn[i]) - 0.5) : Math.sqrt(dOut[i]) - 0.5;
  return s;
}
// Extrude a 2D field (cells) into an n*n*d volume in shape units ([-1,1] across the tile).
// profile 'flat': a slab with a rounded bevel. 'pillow': thick in the middle, thin at the rim,
// like a jelly mould or an inflated icon.
export function extrude(s2, n, d, { depth = 0.42, bevel = 0.08, profile = 'pillow' } = {}) {
  const vol = new Float32Array(n * n * d), cell = 2 / n;
  let maxIn = 0; for (const v of s2) maxIn = Math.max(maxIn, -v * cell);
  for (let z = 0; z < d; z++) {
    const pz = ((z + 0.5) / d) * 2 - 1;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d2 = s2[y * n + x] * cell;
      let h = depth;
      if (profile === 'pillow') h = depth * Math.sqrt(Math.min(1, Math.max(0, -d2) / Math.max(1e-3, Math.min(maxIn, depth * 1.4)))) + bevel * 0.5;
      const dz = Math.abs(pz) - h;
      const a = d2 + bevel, b = dz + bevel;
      const outside = Math.hypot(Math.max(a, 0), Math.max(b, 0));
      vol[(z * n + y) * n + x] = (outside + Math.min(Math.max(a, b), 0) - bevel) * (profile === 'pillow' ? 0.85 : 1);
    }
  }
  return vol;
}
// Pack many n*n*d volumes into one 3D texture laid out as a grid of tiles in x/y.
export function packAtlas(volumes, n, d) {
  const count = volumes.length, cols = Math.min(count, Math.max(1, Math.floor(1024 / n))), rows = Math.ceil(count / cols);
  const w = cols * n, h = rows * n, data = new Float32Array(w * h * d).fill(1);
  volumes.forEach((vol, i) => {
    const ox = (i % cols) * n, oy = Math.floor(i / cols) * n;
    for (let z = 0; z < d; z++) for (let y = 0; y < n; y++) data.set(vol.subarray((z * n + y) * n, (z * n + y) * n + n), (z * h + oy + y) * w + ox);
  });
  return { data, w, h, d, n, cols, rows, count };
}

// ---- browser side: masks from SVG, text, Path2D or a draw callback ----
function maskFromCanvas(c, n) {
  const px = c.getContext('2d').getImageData(0, 0, n, n).data, m = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) m[i] = px[i * 4 + 3] > 127 ? 1 : 0;
  return m;
}
function canvasN(n) { const c = document.createElement('canvas'); c.width = c.height = n; return c; }
async function maskOf(item, n, fit) {
  const c = canvasN(n), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000'; ctx.strokeStyle = '#000';
  const m = n * (1 - fit) / 2, size = n - m * 2;
  if (item.draw) item.draw(ctx, n);
  else if (item.text) {
    await document.fonts?.load(item.font || '900 100px sans-serif');
    ctx.font = item.font || '900 100px sans-serif';
    const t = ctx.measureText(item.text), w = t.actualBoundingBoxLeft + t.actualBoundingBoxRight, hh = t.actualBoundingBoxAscent + t.actualBoundingBoxDescent;
    const s = size / Math.max(w, hh);
    ctx.save(); ctx.translate(n / 2, n / 2); ctx.scale(s, s);
    ctx.fillText(item.text, -w / 2 + t.actualBoundingBoxLeft, hh / 2 - t.actualBoundingBoxDescent); ctx.restore();
  } else if (item.svg) {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(item.svg.includes('xmlns') ? item.svg : item.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
    await img.decode();
    const s = size / Math.max(img.width || n, img.height || n);
    ctx.drawImage(img, (n - (img.width || n) * s) / 2, (n - (img.height || n) * s) / 2, (img.width || n) * s, (img.height || n) * s);
  } else if (item.path) {
    const [vx, vy, vw, vh] = item.viewBox || [0, 0, 24, 24], s = size / Math.max(vw, vh);
    ctx.save(); ctx.translate(m + (size - vw * s) / 2 - vx * s, m + (size - vh * s) / 2 - vy * s); ctx.scale(s, s);
    const p = new Path2D(item.path); item.stroke ? (ctx.lineWidth = item.stroke, ctx.lineCap = ctx.lineJoin = 'round', ctx.stroke(p)) : ctx.fill(p, item.rule || 'nonzero'); ctx.restore();
  }
  // flip Y so +y is up in shape space
  const flipped = new Uint8Array(n * n), raw = maskFromCanvas(c, n);
  for (let y = 0; y < n; y++) flipped.set(raw.subarray((n - 1 - y) * n, (n - y) * n), y * n);
  return flipped;
}
// Halve a field's resolution (2x2 average) and soften it with one 3x3 pass: baking the mask at
// twice the size and coming down gives smooth, accurate edges without trilinear facets.
export function downsample(s2, n2) {
  const n = n2 / 2, out = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = 2 * y * n2 + 2 * x;
    out[y * n + x] = (s2[i] + s2[i + 1] + s2[i + n2] + s2[i + n2 + 1]) / 8; // average, and cells are twice as big
  }
  const soft = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let sum = 0, w = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = Math.min(n - 1, Math.max(0, x + dx)), yy = Math.min(n - 1, Math.max(0, y + dy)); const k = dx || dy ? 1 : 4; sum += out[yy * n + xx] * k; w += k; }
    soft[y * n + x] = sum / w;
  }
  return soft;
}
// Where a face should go on a shape: the deepest interior point, favouring the upper part.
// Returns {x, y, depth} in shape units ([-1,1]); depth is how far that point is from the edge.
export function faceAnchor(s2, n) {
  let best = -Infinity, bx = 0, by = 0, bd = 0; const cell = 2 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const depth = -s2[y * n + x] * cell; if (depth <= 0) continue;
    const py = (y + 0.5) * cell - 1, px = (x + 0.5) * cell - 1;
    const score = Math.min(depth, 0.32) + py * 0.18 - Math.abs(px) * 0.04;
    if (score > best) { best = score; bx = px; by = py; bd = depth; }
  }
  return { x: bx, y: by, depth: bd };
}
// Bake a list of shapes into one atlas, with a face anchor per shape.
export async function bakeAtlas(items, { n = 64, d = 40, fit = 0.8, ...opts } = {}) {
  const vols = [], anchors = [];
  for (const item of items) {
    const mask = await maskOf(item, n * 2, item.fit ?? fit);
    const s2 = downsample(sdf2D(mask, n * 2, n * 2), n * 2);
    anchors.push(item.face || faceAnchor(s2, n));
    vols.push(extrude(s2, n, d, { ...opts, ...item.extrude }));
  }
  return { ...packAtlas(vols, n, d), anchors };
}

// GLSL: sample slot `slot` at shape-space point p (xy in [-1,1], z in [-1,1]).
// Outside the tile it returns a conservative distance to the box plus the edge value.
export function BAKED_GLSL(atlas, name = 'uBaked') {
  return /* glsl */ `
uniform highp sampler3D ${name};
float baked(int slot, vec3 p){
  vec3 c = clamp(p, vec3(-.999), vec3(.999));
  float out_ = length(p - c);
  vec2 tile = vec2(float(slot % ${atlas.cols}), float(slot / ${atlas.cols}));
  vec2 uv = (tile*${atlas.n}.0 + (c.xy*.5 + .5)*(${atlas.n}.0 - 1.) + .5)/vec2(${atlas.w}.0, ${atlas.h}.0);
  float d = texture(${name}, vec3(uv, c.z*.5 + .5)).r;
  return out_ > 0. ? length(vec2(max(d, 0.), out_)) : d;
}`;
}
