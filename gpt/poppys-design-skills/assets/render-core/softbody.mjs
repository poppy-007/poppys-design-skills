// render-core/softbody.mjs: a squishy object you can poke, stretch, tear pieces off and merge
// back, with events. Pure state and integration at a fixed step; any renderer can draw it
// (SDF smooth-union, SVG blobs, DOM). Units are "body units": the body's radius is about 1.
//
//   const body = createSoftBody({ maxPieces: 6, onEvent: (e) => sound[e.type]?.() });
//   body.pointerDown(u.x, u.y)  // u in body units, from the body's centre, +y up
//   body.pointerMove(u.x, u.y); body.pointerUp();
//   body.step(dt);              // or body.advance(elapsed) for the fixed 120 Hz stepper
//   body.state -> { stretch:{x,y,amount}, squash, offset:{x,y}, tilt, pieces:[{id,x,y,r,held}] }
//   events: poke, stretch, tear, merge, settle

function spring(s, target, dt, k, c) { s.v += (k * (target - s.x) - c * s.v) * dt; s.x += s.v * dt; }

export function createSoftBody({
  maxPieces = 6,
  tearAt = 1.45,          // pull distance (body units) at which a piece comes off
  mergeWithin = 1.2,      // drop a piece this close to the centre and it melts back in
  pieceRadius = 0.3,
  stiffness = 260, damping = 7,   // the body's wobble
  orbit = (i) => { const a = -0.6 + i * 1.05; return [Math.cos(a) * 1.85, Math.sin(a) * 1.35 + 0.1]; },
  onEvent = () => {},
  hz = 120,
} = {}) {
  const st = { amount: { x: 0, v: 0 }, squash: { x: 1, v: 0 }, ox: { x: 0, v: 0 }, oy: { x: 0, v: 0 }, tilt: { x: 0, v: 0 }, dir: [1, 0] };
  const pieces = [];
  let drag = null, nextId = 1, acc = 0, quiet = 0;
  const state = { stretch: { x: 1, y: 0, amount: 0 }, squash: 1, offset: { x: 0, y: 0 }, tilt: 0, pieces: [] };
  const emit = (type, extra = {}) => onEvent({ type, ...extra });

  function pick(x, y) { return pieces.find((p) => !p.dying && Math.hypot(x - p.x, y - p.y) < p.r * 1.5); }
  const api = {
    state, pieces,
    pointerDown(x, y) {
      const p = pick(x, y);
      if (p) { p.held = true; p.tx = x; p.ty = y; drag = { piece: p, moved: 0, t: now() }; return 'piece'; }
      if (Math.hypot(x, y) < 1.5) { drag = { gx: x, gy: y, moved: 0, t: now() }; return 'body'; }
      return null;
    },
    pointerMove(x, y) {
      if (!drag) return;
      if (drag.piece) { drag.piece.tx = x; drag.piece.ty = y; drag.moved = 1; return; }
      const dx = x - drag.gx, dy = y - drag.gy, len = Math.hypot(dx, dy);
      drag.moved = Math.max(drag.moved, len);
      if (len > 1e-4) st.dir = [dx / len, dy / len];
      st.amount.x = Math.min(len * 0.55, 0.9); st.amount.v = 0;
      st.ox.x = dx * 0.18; st.oy.x = dy * 0.18;
      if (len > 0.2 && !drag.stretched) { drag.stretched = true; emit('stretch'); }
      if (len > tearAt && pieces.filter((p) => !p.dying).length < maxPieces) {
        const p = { id: nextId++, x: drag.gx + dx * 0.9, y: drag.gy + dy * 0.9, vx: 0, vy: 0, r: pieceRadius, held: true, tx: x, ty: y, dying: false };
        pieces.push(p); st.amount.v = -6; emit('tear', { piece: p });
        drag = { piece: p, moved: 1, t: drag.t };
      }
    },
    pointerUp() {
      if (!drag) return;
      if (drag.piece) {
        const p = drag.piece; p.held = false;
        if (Math.hypot(p.x, p.y) < mergeWithin) { p.dying = true; api.poke(0.8, false); emit('merge', { piece: p }); }
      } else if (drag.moved < 0.05 && now() - drag.t < 350) api.poke(1);
      drag = null;
    },
    poke(strength = 1, announce = true) { st.squash.v += strength * 6; if (announce) emit('poke'); },
    shake(strength = 1) { st.tilt.v += strength * 7; },
    hop(strength = 1) { st.oy.v += strength * 4; st.squash.v += strength * 3; },
    split(n = 1) { for (let i = 0; i < n && pieces.length < maxPieces; i++) { const [hx, hy] = orbit(pieces.length); const p = { id: nextId++, x: hx * 0.4, y: hy * 0.4, vx: hx * 2, vy: hy * 2, r: pieceRadius, held: false, dying: false }; pieces.push(p); emit('tear', { piece: p }); } },
    mergeAll() { let any = false; for (const p of pieces) if (!p.dying) { p.dying = true; any = true; } if (any) { api.poke(0.8, false); emit('merge', {}); } },
    get dragging() { return !!drag; },
    step(dt) {
      if (!drag || drag.piece) spring(st.amount, 0, dt, stiffness, damping);
      spring(st.squash, 1, dt, 320, 9);
      if (!drag || drag.piece) { spring(st.ox, 0, dt, 140, 12); spring(st.oy, 0, dt, 140, 10); }
      spring(st.tilt, 0, dt, 180, 6);
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        if (p.dying) { p.x *= 0.88; p.y *= 0.88; p.r *= 0.93; if (p.r < 0.04) pieces.splice(i, 1); continue; }
        const [hx, hy] = p.held ? [p.tx, p.ty] : orbit(i);
        const k = p.held ? 600 : 30, c = p.held ? 40 : 3.2;
        const sx = { x: p.x, v: p.vx }, sy = { x: p.y, v: p.vy };
        spring(sx, hx, dt, k, c); spring(sy, hy, dt, k, c);
        p.x = sx.x; p.vx = sx.v; p.y = sy.x; p.vy = sy.v;
      }
      const moving = Math.abs(st.amount.v) + Math.abs(st.squash.v) + Math.abs(st.tilt.v) > 0.02;
      if (!moving && quiet === 0) { quiet = 1; emit('settle'); } else if (moving) quiet = 0;
      state.stretch.x = st.dir[0]; state.stretch.y = st.dir[1]; state.stretch.amount = Math.max(-0.35, st.amount.x);
      state.squash = st.squash.x; state.offset.x = st.ox.x; state.offset.y = st.oy.x; state.tilt = st.tilt.x;
      state.pieces = pieces.map(({ id, x, y, r, held }) => ({ id, x, y, r, held }));
      return state;
    },
    advance(elapsed) { acc = Math.min(acc + Math.max(0, elapsed), 8 / hz); while (acc >= 1 / hz) { api.step(1 / hz); acc -= 1 / hz; } return state; },
  };
  return api;
}
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

// Pack pieces into a vec4 array for a shader: xy position, z depth, w radius.
export function piecesToVec4(pieces, max = 8, out = new Float32Array(max * 4)) {
  out.fill(0); pieces.slice(0, max).forEach((p, i) => out.set([p.x, p.y, 0, p.r], i * 4)); return out;
}

// GLSL: the stretch/squash transform matching this state, for any SDF body.
export const SOFTBODY_GLSL = /* glsl */ `
uniform vec3 uStretch;  // xy direction, z amount
uniform float uSquash;
vec3 softBody(vec3 p){
  float s = 1. + uStretch.z; vec2 dir = uStretch.xy;
  float along = dot(p.xy, dir); vec2 across = p.xy - dir*along;
  p.xy = dir*(along/s) + across*sqrt(s);
  p.y /= max(.6, 2. - uSquash); p.xz *= mix(1., 2. - uSquash, .5);
  return p;
}
float softBodyScale(){ return 1./(1. + max(uStretch.z, 0.)*.6 + abs(1. - uSquash)*.5); }`;
