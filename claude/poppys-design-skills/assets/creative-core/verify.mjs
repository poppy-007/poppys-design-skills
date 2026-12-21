import assert from "node:assert/strict";
import { signedArea } from "./physics.mjs";
import {
  division,
  disks,
  contact,
  dist,
  pool,
  fabric,
  membrane,
} from "./systems.mjs";
import { swarm, fracture } from "./fields.mjs";
import { ink } from "./fluid.mjs";
import { shell, knot, vessel, jewel, branches, blossom } from "./objects.mjs";
const h = 1 / 120,
  up = { x: 400, y: 240, down: false },
  grab = { ...up, down: true },
  pull = { x: 650, y: 120, down: true };
function run(sys, n, p = up) {
  for (let i = 0; i < n; i++) sys.step(h, p);
  for (const q of sys.points || [])
    for (const v of Object.values(q))
      if (typeof v === "number") assert.ok(Number.isFinite(v));
}
for (const s of [
  fabric(),
  fabric({ rows: 1, cols: 33, spacing: 17 }),
  membrane(),
]) {
  const pins = s.points.filter((q) => !q.invMass),
    before = JSON.stringify(pins);
  run(s, 1, grab);
  run(s, 90, pull);
  run(s, 360);
  assert.equal(JSON.stringify(pins), before);
  const err = Math.max(
    ...s.links
      .filter((l) => l[3] === 1)
      .map(([a, b, d]) => Math.abs(dist(a, b) - d)),
  );
  console.log("edge error", err);
  assert.ok(err < 2.5);
  if (s.A) assert.ok(Math.abs(signedArea(s.points) / s.A - 1) < 0.002);
}
const d = division();
for (let i = 0; i < 4; i++) {
  run(d, 2, grab);
  run(d, 30, { ...pull, y: 70 + i * 90 });
  run(d, 24);
  assert.equal(d.points.length, i + 2);
}
while (d.points.length > 1) {
  const q = d.points.at(-1);
  run(d, 1, { x: q.x, y: q.y, down: true });
  run(d, 3, grab);
  run(d, 24);
  assert.ok(!d.points.includes(q));
  assert.ok(Math.abs(d.points.reduce((m, a) => m + a.mass, 0) - 1) < 1e-8);
}
const pile = disks(),
  [a, b] = pile.points;
a.vx = 70;
b.vx = -95;
a.vy = 62;
const momentum = () => a.vx / a.invMass + b.vx / b.invMass,
  m = momentum();
contact(a, b, 1, 0, 1);
assert.ok(Math.abs(momentum() - m) < 1e-6 && a.spin !== 0);
run(pile, 1000);
assert.ok(pile.points.every((q) => q.y + q.r < 444));
const water = pool();
run(water, 60, { ...grab, y: 360 });
run(water, 800);
assert.ok(Math.abs(water.boat.y - 236) < 5 && Math.max(...water.y) < 5);
for (const mode of ["flock", "formation", "orbit", "vortex"]) {
  const s = swarm(mode);
  run(s, 80, pull);
  run(s, 350);
  assert.ok(
    s.points.every((a) => a.x >= 8 && a.x <= 792 && a.y >= 8 && a.y <= 472),
  );
  if (mode === "formation")
    assert.ok(s.points.every((q) => Math.hypot(q.tx - q.x, q.ty - q.y) < 1));
}
const shards = fracture([
  [
    [313, 304],
    [376, 312],
    [456, 381],
  ],
]);
run(shards, 50, grab);
run(shards, 300);
assert.ok(Math.abs(shards.points[0].y - shards.points[0].ty) < 0.01);
const fluid = ink();
const [initial, after] = fluid.project();
assert.ok(after < initial);
run(fluid, 120, pull);
assert.ok(fluid.dye.every((v) => Number.isFinite(v) && v >= 0 && v <= 1));
for (const make of [shell, knot, jewel, vessel]) {
  const m = make();
  assert.ok(
    m.positions.every(Number.isFinite) &&
      m.indices.length % 3 === 0 &&
      Math.max(...m.indices) < m.positions.length / 3,
  );
}
assert.equal(branches({ depth: 8 }).length, 511);
const path = blossom();
assert.ok(path(0) !== path(1) && !path(0.5).includes("NaN"));
console.log(
  "Simulation and geometry checks passed. Divergence RMS",
  initial,
  "->",
  after,
);
import { lightTrail } from "./trails.mjs";
const trace = lightTrail();
trace.step(0.02, grab);
assert.equal(trace.history.length, 1);
trace.step(2, null);
assert.equal(trace.history.length, 0);
