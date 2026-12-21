// render-core/mascot.mjs: give any object a face that feels alive. Blinks on an irregular
// schedule, looks at the pointer with lag, and switches moods (neutral, happy, unsure, surprised,
// sleepy, wink) with eased transitions. Draw it in a shader (MASCOT_GLSL, as a decal on the
// front of an SDF) or as SVG over DOM (svgFace) for mascots on plain pages.
//
//   const face = createFace({ mood: 'neutral' });
//   face.lookAt(nx, ny);        // -1..1, where the pointer is relative to the face
//   face.setMood('happy', 1.2); // seconds to hold before returning to neutral (omit to keep)
//   face.update(dt);            // -> face.uniforms: { uFace: [open, happy, size, lookX], uFace2: [lookY, unsure, wink, 0] }

export const MOODS = {
  neutral:   { open: 1, happy: 0, size: 1, unsure: 0, wink: 0 },
  happy:     { open: 1, happy: 1, size: 1, unsure: 0, wink: 0 },
  unsure:    { open: 0.8, happy: 0, size: 0.95, unsure: 1, wink: 0 },
  surprised: { open: 1, happy: 0, size: 1.3, unsure: 0, wink: 0 },
  sleepy:    { open: 0.35, happy: 0, size: 1, unsure: 0, wink: 0 },
  wink:      { open: 1, happy: 0, size: 1, unsure: 0, wink: 1 },
};

export function createFace({ mood = 'neutral', blinkEvery = [2, 5], reduced = false, rand = Math.random } = {}) {
  const cur = { ...MOODS[mood] }, look = { x: 0, y: 0, tx: 0, ty: 0 };
  let target = MOODS[mood], hold = 0, base = mood, t = 0, nextBlink = 1 + rand() * 2, blink = 0;
  const uniforms = { uFace: [1, 0, 1, 0], uFace2: [0, 0, 0, 0] };
  return {
    uniforms,
    get mood() { return Object.keys(MOODS).find((k) => MOODS[k] === target); },
    setMood(m, seconds) { if (!MOODS[m]) return; target = MOODS[m]; hold = seconds || 0; if (!seconds) base = m; },
    lookAt(x, y) { look.tx = Math.max(-1, Math.min(1, x)); look.ty = Math.max(-1, Math.min(1, y)); },
    blink() { blink = 0.001; },
    update(dt) {
      t += dt;
      if (hold > 0) { hold -= dt; if (hold <= 0) target = MOODS[base]; }
      const k = reduced ? 1 : 1 - Math.exp(-dt * 10);
      for (const key of Object.keys(cur)) cur[key] += (target[key] - cur[key]) * k;
      const lk = reduced ? 1 : 1 - Math.exp(-dt * 6);
      look.x += (look.tx - look.x) * lk; look.y += (look.ty - look.y) * lk;
      // blink: quick close, slightly slower open; sometimes a double blink
      if (!reduced) {
        if (blink === 0 && t > nextBlink) blink = 0.001;
        if (blink > 0) { blink += dt; if (blink > 0.18) { blink = 0; nextBlink = t + blinkEvery[0] + rand() * (blinkEvery[1] - blinkEvery[0]); if (rand() < 0.2) nextBlink = t + 0.25; } }
      }
      const lid = blink > 0 ? (blink < 0.07 ? blink / 0.07 : 1 - (blink - 0.07) / 0.11) : 0;
      uniforms.uFace[0] = cur.open * (1 - lid); uniforms.uFace[1] = cur.happy; uniforms.uFace[2] = cur.size; uniforms.uFace[3] = look.x;
      uniforms.uFace2[0] = look.y; uniforms.uFace2[1] = cur.unsure; uniforms.uFace2[2] = cur.wink;
      return uniforms;
    },
  };
}

// GLSL decal: call with q = the hit point in the object's own space (xy), at = where the eyes sit,
// r = eye radius, facing = how much the surface faces the viewer (n.z). Returns
// vec2(coverage 0..1 of eye ink, shine 0..1 for the highlight).
export const MASCOT_GLSL = /* glsl */ `
uniform vec4 uFace;   // open, happy, size, lookX
uniform vec4 uFace2;  // lookY, unsure, wink, unused
float eyeInk(vec2 c, float r, float open, float happy){
  float oval = length(c/vec2(.8, max(.06, open))) - r;          // a bead, squashed by the lid
  vec2 a = c - vec2(0, -r*.55);                                  // a happy arc: ^
  float arc = max(abs(length(a) - r*.95) - r*.24, -(c.y + r*.05));
  return mix(oval, arc, happy);
}
vec2 mascotFace(vec2 q, vec2 at, float r, float facing){
  r *= uFace.z;
  vec2 look = vec2(uFace.w, uFace2.x)*r*.45;
  float ink = 1e3, shine = 0.;
  for(int s = -1; s <= 1; s += 2){
    float side = float(s);
    vec2 c = q - at - vec2(side*r*1.85, 0) - look;
    float open = uFace.x*(side > 0. ? 1. - uFace2.z*.92 : 1.)*(1. - uFace2.y*.35*(side > 0. ? 1. : -.4));
    float rr = r*(1. + uFace2.y*.12*side);
    float happy = max(uFace.y, side > 0. ? uFace2.z : 0.);
    ink = min(ink, eyeInk(c, rr, open, happy));
    // two highlights: a big one up-left, a small one down-right; hidden when the eye is an arc
    float h1 = 1. - smoothstep(rr*.2, rr*.3, length(c - vec2(-.3, .42)*rr));
    float h2 = 1. - smoothstep(rr*.08, rr*.14, length(c - vec2(.28, -.3)*rr));
    shine = max(shine, max(h1, h2*.8)*(1. - happy)*step(.35, open));
  }
  float aa = r*.07 + 1e-4;   // fixed edge width: decals are often shaded inside branches, where fwidth is undefined
  float cov = (1. - smoothstep(-aa, aa, ink))*smoothstep(.25, .55, facing);
  return vec2(cov, shine*cov);
}`;

// SVG face for DOM mascots (a logo blob, a helper character, an empty state).
export function svgFace(u, { r = 6, gap = 11, ink = '#1a1014' } = {}) {
  const [open, happy, size, lx] = u.uFace, [ly, unsure, wink] = u.uFace2;
  const eye = (side) => {
    const cx = side * gap / 2 + lx * r * 0.45, cy = -ly * r * 0.45, rr = r * size * (1 + unsure * 0.12 * side);
    const o = open * (side > 0 ? 1 - wink * 0.92 : 1);
    const hp = Math.max(happy, side > 0 ? wink : 0);
    if (hp > 0.5) return `<path d="M${cx - rr} ${cy + rr * 0.2} Q${cx} ${cy - rr * 1.2} ${cx + rr} ${cy + rr * 0.2}" fill="none" stroke="${ink}" stroke-width="${rr * 0.45}" stroke-linecap="round"/>`;
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rr * 0.8}" ry="${Math.max(0.4, rr * o)}" fill="${ink}"/>` + (o > 0.35 ? `<circle cx="${cx - rr * 0.3}" cy="${cy - rr * 0.42}" r="${rr * 0.25}" fill="#fff"/>` : '');
  };
  return `<g class="face">${eye(-1)}${eye(1)}</g>`;
}
