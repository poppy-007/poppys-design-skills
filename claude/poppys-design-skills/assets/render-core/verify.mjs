// node verify.mjs: checks the pure parts of render-core (distance math, soft body, governor).
// The GPU parts are checked in a browser by lab.html (Check all) and scripts/replay.mjs.
import assert from 'node:assert/strict';
import { edt, sdf2D, extrude, packAtlas } from './bake.mjs';
import { createSoftBody } from './softbody.mjs';
import { createGovernor } from './governor.mjs';
import { createFace } from './mascot.mjs';

// distance transform: a single on-cell at the centre of 9x9
{
  const w = 9, g = new Float64Array(w * w).fill(1e20); g[4 * w + 4] = 0;
  const d = edt(g, w, w);
  assert.equal(d[4 * w + 4], 0); assert.equal(d[4 * w + 7], 9); assert.equal(d[0], 32);
}
// signed field of a disc: negative inside, positive outside, about the radius at the centre
{
  const n = 64, m = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) m[y * n + x] = Math.hypot(x - 31.5, y - 31.5) < 20 ? 1 : 0;
  const s = sdf2D(m, n, n);
  assert.ok(s[32 * n + 32] < -18 && s[32 * n + 32] > -21, 'centre depth ' + s[32 * n + 32]);
  assert.ok(s[0] > 20, 'corner outside');
  assert.ok(Math.abs(s[32 * n + 52]) < 1.5, 'edge near zero ' + s[32 * n + 52]);
  // gradient magnitude ~1 away from the medial axis
  const g = s[32 * n + 45] - s[32 * n + 44]; assert.ok(Math.abs(g - 1) < 0.15, 'unit gradient ' + g);
  for (const profile of ['pillow', 'flat']) {
    const v = extrude(s, n, 32, { profile });
    const mid = v[(16 * n + 32) * n + 32], top = v[(31 * n + 32) * n + 32], out = v[(16 * n + 2) * n + 2];
    assert.ok(mid < 0, profile + ' inside at centre'); assert.ok(top > 0, profile + ' outside above'); assert.ok(out > 0, profile + ' outside at corner');
  }
  const a = packAtlas([extrude(s, n, 8), extrude(s, n, 8), extrude(s, n, 8)], n, 8);
  assert.equal(a.w, 3 * n); assert.equal(a.h, n); assert.equal(a.data.length, 3 * n * n * 8);
  assert.equal(a.data[(4 * a.h + 32) * a.w + n + 32], extrude(s, n, 8)[(4 * n + 32) * n + 32]);
}
// soft body: tear, orbit, merge, events, finite state
{
  const ev = [];
  const b = createSoftBody({ onEvent: (e) => ev.push(e.type) });
  assert.equal(b.pointerDown(0.2, 0), 'body');
  for (let i = 1; i <= 20; i++) { b.pointerMove(0.2 + i * 0.1, 0); b.step(1 / 120); }
  assert.ok(ev.includes('stretch') && ev.includes('tear'), 'tore: ' + ev);
  b.pointerUp();
  for (let i = 0; i < 600; i++) b.step(1 / 120);
  assert.equal(b.state.pieces.length, 1);
  const p = b.state.pieces[0]; assert.ok(Math.hypot(p.x, p.y) > 1.4, 'piece went to orbit');
  assert.equal(b.pointerDown(p.x, p.y), 'piece'); b.pointerMove(0.1, 0.1); for (let i = 0; i < 60; i++) b.step(1 / 120); b.pointerUp();
  for (let i = 0; i < 120; i++) b.step(1 / 120);
  assert.ok(ev.includes('merge')); assert.equal(b.state.pieces.length, 0);
  b.poke(); for (let i = 0; i < 2400; i++) b.step(1 / 120);
  for (const v of [b.state.squash, b.state.stretch.amount, b.state.tilt]) assert.ok(Number.isFinite(v));
  assert.ok(Math.abs(b.state.squash - 1) < 0.01, 'settles');
  b.split(8); assert.equal(b.pieces.length, 6, 'respects maxPieces');
}
// governor: slow frames lower the scale, then fall back; fast frames raise it
{
  let scale = 1, fell = false;
  const g = createGovernor({ apply: (s) => (scale = s), onFallback: () => (fell = true), patience: 1, settle: 0.2 });
  let t = 0; for (let i = 0; i < 400; i++) { t += 80; g.tick(t); }      // 12.5 fps
  assert.ok(scale <= 0.41, 'scaled down to ' + scale); assert.ok(fell, 'fell back');
  const g2 = createGovernor({ apply: (s) => (scale = s), start: 0.5, settle: 0.1 });
  t = 0; for (let i = 0; i < 600; i++) { t += 8; g2.tick(t); }        // 125 fps
  assert.ok(scale >= 0.99, 'scaled up to ' + scale);
}
// face: blinks happen, moods ease, look follows
{
  let r = 0; const f = createFace({ rand: () => (r = (r * 9301 + 49297) % 233280) / 233280 });
  let closed = false; for (let i = 0; i < 600; i++) { const u = f.update(1 / 60); if (u.uFace[0] < 0.2) closed = true; }
  assert.ok(closed, 'blinked');
  f.setMood('happy'); for (let i = 0; i < 60; i++) f.update(1 / 60); assert.ok(f.uniforms.uFace[1] > 0.95);
  f.lookAt(1, -1); for (let i = 0; i < 120; i++) f.update(1 / 60); assert.ok(f.uniforms.uFace[3] > 0.95 && f.uniforms.uFace2[0] < -0.95);
}
console.log('render-core verify: all checks passed');
