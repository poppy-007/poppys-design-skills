// render-core/stage.mjs: a ready "signature object" for any page. One sphere-traced object made
// from baked shapes (an SVG logo, icons, glyphs, drawings) that morphs between them, wears a
// material (jelly, glass, liquid, metal, pearl, frosted, candy), bends the real page and text
// behind it, can squish, tear and merge, can have a face, and keeps itself smooth with a quality
// governor and a fallback. Built on gpu, post, governor, bake, materials, softbody and mascot.
//
//   const stage = await createObjectStage(canvas, {
//     shapes: [{ draw: blob }, { svg: logoSvg }, { text: 'A', font: '900 200px Bagel' }],
//     material: 'glass', tint: '#7b4dff', room: '#f3eee6',
//     face: false, softbody: true, maxPieces: 6, drops: 4,
//   });
//   stage.place(x, y, radiusPx);         // CSS px, each frame or when layout changes
//   stage.morphTo(2, 0.8);               // to shape 2 over 0.8 s
//   stage.setTheme({ tint, room, wordColour });
//   stage.attachWord(el);                // that element's text renders behind, bent by the object
//   stage.bindPointer(el);               // poke / stretch / tear / merge on that element
//   requestAnimationFrame(function f(t) { stage.frame(t); requestAnimationFrame(f); });

import { createGPU } from './gpu.mjs';
import { createPost } from './post.mjs';
import { createGovernor } from './governor.mjs';
import { bakeAtlas, BAKED_GLSL } from './bake.mjs';
import { MATERIALS, MAT, linear } from './materials.glsl.mjs';
import { createSoftBody, SOFTBODY_GLSL } from './softbody.mjs';
import { createFace, MASCOT_GLSL, svgFace } from './mascot.mjs';
import { textTexture, TEXT_SAMPLE } from './text-texture.mjs';

export const blobShape = { draw: (ctx, n) => { ctx.beginPath(); ctx.ellipse(n / 2, n / 2, n * 0.42, n * 0.38, 0, 0, Math.PI * 2); ctx.fill(); } };

const MAXP = 8, MAXD = 6;

function fragment(atlas) {
  return /* glsl */ `#version 300 es
precision highp float; precision highp sampler3D;
in vec2 vUv; out vec4 o;
uniform vec2 uResolution;
uniform vec2 uPos; uniform float uScale, uTime, uMorph, uWob, uZoom, uFaceOn, uWordOn, uShadow;
uniform int uFrom, uTo, uPieceN, uKind;
uniform vec4 uPiece[${MAXP}]; uniform vec4 uDrop[${MAXD}];
uniform vec3 uTint, uRoom, uRoom2, uWordCol, uRoomB;
uniform vec3 uEdge;   // x: boundary y in buffer px, y: wave amplitude px, z: 1 when a boundary is on screen
uniform vec4 uEyeA, uEyeB;       // xy anchor, z radius
uniform vec2 uRot;
uniform sampler2D uWord; uniform vec4 uWordRect;
${BAKED_GLSL(atlas)}
${SOFTBODY_GLSL}
${MASCOT_GLSL}
${TEXT_SAMPLE}
vec3 iwmBackdrop(vec2 px){
  vec2 uv = px/uResolution;
  vec3 room = uRoom;
  if(uEdge.z > .5){   // a liquid boundary between two sections: above it the old colour, below it the new
    float ey = uEdge.x + uEdge.y*(sin(px.x*.0045 + uTime*1.4)*.7 + sin(px.x*.011 - uTime*.9)*.3);
    room = mix(uRoomB, uRoom, smoothstep(ey - 1., ey + 1., px.y));
  }
  vec3 c = mix(mix(room, vec3(1), .28), room, smoothstep(0., 1.15, length(uv - vec2(.5, .62))));
  if(uWordOn > 0.) c = mix(c, uWordCol, textMask(uWord, uWordRect, px)*uWordOn);
  vec2 s = (px - uPos - vec2(0, -1.12*uScale))/(uScale*vec2(1.05, .15));
  c *= 1. - uShadow*.2*exp(-dot(s, s)*1.5);
  return c;
}
${MATERIALS}
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.)/k; return min(a, b) - h*h*k*.25; }
vec3 local(vec3 p){ p.xz = rot(uRot.x)*p.xz; p.yz = rot(uRot.y)*p.yz; return softBody(p); }
float bodyD(vec3 p){
  vec3 q = local(p)/uZoom;
  float m = smoothstep(0., 1., uMorph);
  float d = mix(baked(uFrom, q), baked(uTo, q), m);
  d = mix(d, baked(0, q) + .04, .5*sin(3.14159*m)*float(uFrom != uTo));   // balls up mid-change
  d += uWob*.008*sin(5.*q.x + uTime*2.)*sin(5.*q.y - uTime*1.7);
  return d*uZoom*softBodyScale();
}
int gWho;
float mapD(vec3 p){
  float d = bodyD(p); gWho = -1;
  for(int i = 0; i < ${MAXP}; i++){ if(i >= uPieceN) break; vec4 k = uPiece[i]; float kd = length(p - k.xyz) - k.w; if(kd < d) gWho = i; d = smin(d, kd, .42*k.w + .08); }
  return d;
}
float sceneD(vec3 p){ float d = mapD(p); for(int i = 0; i < ${MAXD}; i++){ if(uDrop[i].w <= 0.) continue; d = min(d, length(p - uDrop[i].xyz) - uDrop[i].w); } return d; }
vec3 nrm(vec3 p){ vec2 e = vec2(.012, 0);   // about half a voxel: smooths the baked field's trilinear facets
  return normalize(vec3(sceneD(p+e.xyy)-sceneD(p-e.xyy), sceneD(p+e.yxy)-sceneD(p-e.yxy), sceneD(p+e.yyx)-sceneD(p-e.yyx))); }
vec3 shade(vec3 p, vec3 rd, vec2 px){
  vec3 n = nrm(p);
  float th = clamp(-mapD(p - n*.45)/.45, 0., 1.);
  Mat m = matPreset(uKind, uTint);
  vec3 c = shadeMat(m, n, rd, th, px, uScale, uRoom);
  mapD(p);
  if(uFaceOn > .5){
    vec2 f;
    if(gWho < 0){ vec3 q = local(p)/uZoom; vec4 e = mix(uEyeA, uEyeB, smoothstep(0., 1., uMorph)); f = mascotFace(q.xy, e.xy, e.z, n.z); }
    else { vec4 k = uPiece[gWho]; f = mascotFace((p - k.xyz).xy, vec2(0, .2*k.w), .15*k.w, n.z); }
    c = mix(c, vec3(.02, .015, .02) + pow(max(dot(reflect(-keyLight(), n), -rd), 0.), 50.)*.4, f.x) + f.y*.9;
  }
  return c;
}
void main(){
  vec2 px = gl_FragCoord.xy;
  vec3 col = iwmBackdrop(px);
  vec2 q = (px - uPos)/uScale;
  float reach = 1.9*uZoom + max(uStretch.z, 0.)*1.6;
  for(int i = 0; i < ${MAXP}; i++){ if(i >= uPieceN) break; reach = max(reach, length(uPiece[i].xy) + uPiece[i].w + .3); }
  for(int i = 0; i < ${MAXD}; i++) if(uDrop[i].w > 0.) reach = max(reach, length(uDrop[i].xy) + .15);
  if(length(q) < reach){
    vec3 ro = vec3(q, 4.), rd = vec3(0, 0, -1);
    float t = 0., best = 9., tb = 0., aa = 1.2/uScale; bool hit = false;
    for(int i = 0; i < 96; i++){
      float d = sceneD(ro + rd*t);
      if(d < best){ best = d; tb = t; }
      if(d < .0006){ hit = true; break; }
      t += d*.8; if(t > 8.) break;
    }
    if(hit) col = shade(ro + rd*t, rd, px);
    else if(best < aa) col = mix(col, shade(ro + rd*tb, rd, px), 1. - best/aa);
  }
  o = vec4(col, 1.);
}`;
}

export async function createObjectStage(canvas, {
  shapes = [blobShape], n = 64, depth = 40, profile = 'pillow',
  material = 'jelly', tint = '#ff4f8b', room = '#ffb8d1', room2 = null, wordColour = '#ffffff',
  face = false, softbody = true, maxPieces = 6, drops = 0,
  bloom = { threshold: 0.92, strength: 0.35 }, grade = {}, maxDpr = 1.75,
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  onFallback = () => document.documentElement.classList.add('iwm-flat'),
  fallback = true,          // false keeps rendering however slow (tests, screenshots)
  onEvent = () => {},
} = {}) {
  const gpu = createGPU(canvas, { maxDpr });
  const atlas = await bakeAtlas([blobShape, ...shapes.filter((s) => s !== blobShape)], { n, d: depth, profile });
  const vol = gpu.texture3D(atlas.data, atlas.w, atlas.h, atlas.d);
  const prog = gpu.program(fragment(atlas), { label: 'stage' });
  const post = createPost(gpu, { bloom, grade, linearScene: true });
  const gov = createGovernor({ apply: (s) => gpu.setScale(s), floor: fallback ? 24 : -1, onFallback: () => { canvas.style.visibility = 'hidden'; onFallback(); }, software: gpu.caps.software });
  const body = createSoftBody({ maxPieces, onEvent });
  const faceState = createFace({ reduced });
  const st = {
    x: innerWidth / 2, y: innerHeight / 2, r: 120, from: 0, to: 0, morph: 1, morphDur: 0.75, morphT: 0,
    kind: MAT[material] ?? 0, tint: linear(tint), room: linear(room), room2: linear(room2 || mixHex(room, '#ffffff', 0.45)), wordCol: linear(wordColour),
    targetTint: null, edge: [0, 0, 0], roomB: linear(room), wordOn: 0, wordTarget: 0, time: 0, last: 0, rotX: 0, rotY: 0, lookX: 0, lookY: 0, paused: false, zoom: 1, shadow: 1,
  };
  let wordEl = null;
  const blank = gpu.texture(new Uint8Array(4), { w: 1, h: 1 });
  const pieceBuf = new Float32Array(MAXP * 4), dropBuf = new Float32Array(MAXD * 4);
  let word = null;
  const eye = (i) => { const a = atlas.anchors[i] || { x: 0, y: 0.1, depth: 0.3 }; return [a.x * 1.0, a.y, Math.max(0.05, Math.min(0.1, a.depth * 0.32)), 0]; };
  // shape index in the caller's list -> atlas slot (slot 0 is always the plain blob)
  const slotOf = (i) => (shapes[i] === blobShape ? 0 : 1 + shapes.slice(0, i).filter((s) => s !== blobShape).length);

  const api = {
    gpu, post, governor: gov, body, face: faceState, atlas,
    place(x, y, radiusPx) { st.x = x; st.y = y; st.r = radiusPx; },
    morphTo(i, seconds = 0.75) { const s = slotOf(i); if (s === st.to && st.morph >= 1) return; st.from = st.morph >= 1 ? st.to : st.from; st.to = s; st.morph = reduced ? 1 : 0; st.morphDur = seconds; },
    get shape() { return st.to; },
    setMaterial(name) { st.kind = MAT[name] ?? st.kind; },
    setTheme({ tint: t, room: r, room2: r2, wordColour: w } = {}, instant = false) {
      const tgt = { tint: t && linear(t), room: r && linear(r), room2: (r2 || r) && linear(r2 || mixHex(r, '#ffffff', 0.45)), wordCol: w && linear(w) };
      for (const k of Object.keys(tgt)) if (!tgt[k]) delete tgt[k];
      if (instant || reduced) { Object.assign(st, tgt); if (st.targetTint) for (const k of Object.keys(tgt)) delete st.targetTint[k]; }
      else st.targetTint = { ...(st.targetTint || {}), ...tgt };
    },
    // a wavy boundary in the backdrop where one section's colour meets the next (y in CSS px)
    setEdge(y, belowHex, amplitudePx = 14) {
      if (y == null) { st.edge = [0, 0, 0]; return; }
      st.edge = [gpu.size.h - y * gpu.size.dpr, amplitudePx * gpu.size.dpr * (reduced ? 0.4 : 1), 1]; st.roomB = linear(belowHex);
    },
    attachWord(el, opts) { if (word && el === wordEl) { word.set(el.textContent.trim()); return word; } word?.dispose(); wordEl = el; word = el ? textTexture(gpu, el, opts) : null; st.wordTarget = el ? 1 : 0; return word; }, // same element again = new words, same texture
    showWord(on) { st.wordTarget = on ? 1 : 0; },
    pause(p = true) { st.paused = p; },
    set shadow(v) { st.shadow = v; },
    set zoom(v) { st.zoom = v; },
    // pointer: wire soft-body gestures to an element covering the object
    bindPointer(el) {
      const toBody = (e) => [(e.clientX - st.x) / st.r, -(e.clientY - st.y) / st.r];
      el.addEventListener('pointerdown', (e) => { const [x, y] = toBody(e); if (body.pointerDown(x, y)) { el.setPointerCapture(e.pointerId); e.preventDefault(); } });
      el.addEventListener('pointermove', (e) => { const [x, y] = toBody(e); body.pointerMove(x, y); });
      const up = () => body.pointerUp(); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      addEventListener('pointermove', (e) => { const [x, y] = toBody(e); faceState.lookAt(x / 3, y / 3); st.lookX = Math.max(-1, Math.min(1, x / 3)); st.lookY = Math.max(-1, Math.min(1, y / 3)); }, { passive: true });
      el.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
        if (e.shiftKey) (body.pieces.length < maxPieces ? body.split(1) : body.mergeAll()); else body.poke(1);
      });
    },
    frame(now) {
      const dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 0; st.last = now;
      gov.tick(now);
      if (gov.state.fellBack || gpu.lost) return;
      if (!st.paused && !reduced) st.time += dt;
      gpu.resize();
      body.advance(dt);
      faceState.update(dt);
      if (st.morph < 1) { st.morph = Math.min(1, st.morph + dt / st.morphDur); if (st.morph >= 1) st.from = st.to; }
      const k = 1 - Math.exp(-dt * 5);
      if (st.targetTint) for (const key of ['tint', 'room', 'room2', 'wordCol']) { const t = st.targetTint[key]; if (t) st[key] = st[key].map((v, i) => v + (t[i] - v) * k); }
      st.wordOn += (st.wordTarget - st.wordOn) * (reduced ? 1 : k * 2);
      st.rotX += (st.lookX * 0.35 + body.state.tilt * 0.04 - st.rotX) * k * 2; st.rotY += (-st.lookY * 0.25 - st.rotY) * k * 2;
      const bs = body.state;
      pieceBuf.fill(0); bs.pieces.slice(0, MAXP).forEach((p, i) => pieceBuf.set([p.x, p.y, 0, p.r], i * 4));
      dropBuf.fill(0);
      for (let i = 0; i < Math.min(drops, MAXD); i++) { const a = i * 1.7 + st.time * (0.25 + i * 0.04); dropBuf.set([Math.cos(a) * (1.75 + i * 0.12), Math.sin(a * 1.3) * 1.05 + 0.15, Math.sin(a) * 0.5, 0.04 + (i % 3) * 0.02], i * 4); }
      const d = gpu.size.dpr;
      const [bx, by] = gpu.toBuffer(st.x + bs.offset.x * st.r, st.y - bs.offset.y * st.r);
      const ea = eye(st.from), eb = eye(st.to);
      gpu.pass(prog, {
        target: post.input,
        textures: { uBaked: vol, uWord: word?.tex || blank },
        uniforms: {
          uPos: [bx, by], uScale: st.r * d, uTime: st.time, uMorph: st.morph, uWob: reduced || st.paused ? 0 : 1, uZoom: st.zoom * 1.25, uShadow: st.shadow,
          uFrom: { int: st.from }, uTo: { int: st.to }, uKind: { int: st.kind }, uPieceN: { int: Math.min(MAXP, bs.pieces.length) },
          uPiece: { vec4: pieceBuf }, uDrop: { vec4: dropBuf },
          uTint: st.tint, uRoom: st.room, uRoom2: st.room2, uWordCol: st.wordCol, uRoomB: st.roomB, uEdge: st.edge,
          uEyeA: ea, uEyeB: eb, uFaceOn: face ? 1 : 0, uRot: [st.rotX, st.rotY],
          uStretch: [bs.stretch.x, bs.stretch.y, bs.stretch.amount], uSquash: bs.squash,
          uFace: faceState.uniforms.uFace, uFace2: faceState.uniforms.uFace2,
          uWordOn: word ? st.wordOn : 0, uWordRect: word ? word.rect() : [0, 0, 1, 1],
        },
      });
      post.run({ time: st.time });
    },
    dispose() { word?.dispose(); gpu.dispose(); },
  };
  return api;
}

function mixHex(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// When the scene can't run (no WebGL 2, lost context, governor fell back) the character must
// still be there. flatStandIn puts a CSS-material twin (material-ui.css) with the same SVG face
// into each seat, so the fallback page keeps its subject instead of going empty.
//   flatStandIn(document.querySelectorAll('.spot'), { material: 'jelly' });
export function flatStandIn(seats, { material = 'jelly', face = true, ink = 'currentColor', className = 'iwm-standin' } = {}) {
  const u = { uFace: [1, 0, 1, 0], uFace2: [0, 0, 0, 0] };
  for (const seat of seats) {
    if (seat.querySelector('.' + className)) continue;
    const d = document.createElement('div');
    d.className = `${className} mat mat-${material}`;
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:absolute;inset:20%;border-radius:50% 50% 46% 46% / 56% 56% 44% 44%;display:grid;place-items:center;pointer-events:none';
    if (face) d.innerHTML = `<svg viewBox="-20 -12 40 24" width="34%" style="overflow:visible;color:${ink}">${svgFace(u, { ink: 'currentColor' })}</svg>`;
    seat.append(d);
  }
}
