import { projectDistance, projectArea, signedArea } from "./physics.mjs";
import { polarRing } from "./geometry.mjs";
export const tau = Math.PI * 2,
  clamp = (x, l, h) => Math.max(l, Math.min(h, x)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function randomSource(seed = 42) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
const particle = (x, y, invMass = 1) => ({ x, y, vx: 0, vy: 0, invMass });
const closest = (ps, p) =>
  ps.reduce((best, q) => (dist(q, p) < dist(best, p) ? q : best));
function integrate(q, ax, ay, h, drag, limit = 1300) {
  const f = Math.exp(-drag * h);
  q.vx = clamp((q.vx + h * ax) * f, -limit, limit);
  q.vy = clamp((q.vy + h * ay) * f, -limit, limit);
  q.x += q.vx * h;
  q.y += q.vy * h;
}
// Arbitrary point graph. Springs to rest positions are optional and distinct from edge constraints.
export function lattice(
  points,
  edges,
  { area = false, gravity = 900, restore = 0, wind = 0, passes = 8 } = {},
) {
  const rest = points.map((q) => ({ ...q })),
    A = area ? signedArea(points) : 0;
  const links = edges.map(([i, j, k = 1]) => [
    points[i],
    points[j],
    dist(points[i], points[j]),
    k,
  ]);
  const free = points.filter((q) => q.invMass > 0);
  let grip = null,
    t = 0;
  return {
    points,
    links,
    A,
    step(h, p) {
      t += h;
      grip = p.down ? grip || closest(free, p) : null;
      points.forEach((q, i) => {
        if (!q.invMass) return;
        q.oldX = q.x;
        q.oldY = q.y;
        integrate(
          q,
          wind * Math.sin(4 * t + q.y * 0.018) + restore * (rest[i].x - q.x),
          gravity + restore * (rest[i].y - q.y),
          h,
          restore ? 6 : 1.4,
        );
      });
      for (let j = 0; j < passes; j++) {
        if (grip) {
          let f = Math.min(0.26, 2 / Math.max(1, dist(grip, p)));
          grip.x += (p.x - grip.x) * f;
          grip.y += (p.y - grip.y) * f;
        }
        for (const link of links) projectDistance(...link);
        if (area) projectArea(points, A, 0.65);
      }
      for (const q of free) {
        q.vx = clamp((q.x - q.oldX) / h, -1400, 1400);
        q.vy = clamp((q.y - q.oldY) / h, -1400, 1400);
      }
    },
  };
}
export function fabric({
  cols = 21,
  rows = 14,
  spacing = 21,
  options = {},
} = {}) {
  const points = [],
    edges = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      let n = points.length;
      points.push(
        particle(
          400 + (i - (cols - 1) / 2) * spacing,
          rows === 1 ? 108 : 64 + j * spacing,
          !(j === 0 && (i === 0 || i === cols - 1 || (rows > 1 && i % 5 === 0)))
            ? 1
            : 0,
        ),
      );
      if (i) edges.push([n, n - 1]);
      if (j) edges.push([n, n - cols]);
      if (i && j)
        edges.push([n, n - cols - 1, 0.035], [n - 1, n - cols, 0.035]);
      if (i > 1) edges.push([n, n - 2, 0.1]);
    }
  if (rows === 1)
    points.forEach(
      (q, i) => (q.y += 194 * Math.sin((i * Math.PI) / (cols - 1))),
    );
  return { ...lattice(points, edges, { wind: 420, ...options }), cols, rows };
}
export function membrane(
  ring = polarRing({
    x: 400,
    y: 240,
    radius: 144,
    amplitude: 30,
    lobes: 5,
    count: 60,
  }),
) {
  const ps = ring.map((q) => particle(q.x, q.y));
  return lattice(
    ps,
    ps.flatMap((q, i) => [
      [i, (i + 1) % ps.length],
      [i, (i + 3) % ps.length, 0.3],
    ]),
    { gravity: 0, area: true, restore: 62 },
  );
}
// Solid disks, axial rotation, Coulomb-limited tangent impulse. Null b means a stationary wall.
export function contact(
  a,
  b,
  nx,
  ny,
  overlap,
  restitution = 0.34,
  friction = 0.38,
) {
  if (overlap < 0) return;
  const wa = a.invMass,
    wb = b?.invMass || 0,
    den = wa + wb;
  if (!den) return;
  const fix = (0.78 * Math.max(0, overlap - 0.01)) / den;
  a.x -= nx * fix * wa;
  a.y -= ny * fix * wa;
  if (b) {
    b.x += nx * fix * wb;
    b.y += ny * fix * wb;
  }
  const vx = (b?.vx || 0) - a.vx,
    vy = (b?.vy || 0) - a.vy,
    vn = nx * vx + ny * vy;
  if (vn >= 0) return;
  const j = (-(1 + (vn < -32 ? restitution : 0)) * vn) / den;
  const slip = -ny * vx + nx * vy - a.spin * a.r - (b ? b.spin * b.r : 0);
  const s = clamp(-slip / (3 * den), -j * friction, j * friction);
  const ix = j * nx - s * ny,
    iy = j * ny + s * nx;
  a.vx -= ix * wa;
  a.vy -= iy * wa;
  a.spin -= (2 * s * wa) / a.r;
  if (b) {
    b.vx += ix * wb;
    b.vy += iy * wb;
    b.spin -= (2 * s * wb) / b.r;
  }
}
export function disks({ count = 28, gravity = 1150 } = {}) {
  const rng = randomSource(),
    points = Array.from({ length: count }, (_, i) => {
      const r = 24 + rng() * 13;
      return {
        ...particle(
          105 + (i % 9) * 73 + (i % 2) * 7,
          340 - Math.floor(i / 9) * 76,
          900 / r ** 2,
        ),
        r,
        spin: 0,
        angle: rng() * tau,
      };
    });
  let grip;
  return {
    points,
    step(h, p) {
      grip = p.down ? grip || closest(points, p) : null;
      for (const a of points) {
        const k = a === grip ? 256 : 0;
        integrate(
          a,
          k * (p.x - a.x),
          gravity + k * (p.y - a.y),
          h,
          k ? 22 : 0.15,
        );
        a.angle += h * a.spin;
        a.spin *= Math.exp(-0.42 * h);
      }
      for (let n = 0; n < 7; n++)
        points.forEach((a, i) => {
          for (let j = 0; j < i; j++) {
            const b = points[j],
              d = dist(a, b);
            if (d < a.r + b.r)
              contact(
                a,
                b,
                d ? (b.x - a.x) / d : 1,
                d ? (b.y - a.y) / d : 0,
                a.r + b.r - d,
              );
          }
          contact(a, null, 0, 1, a.y + a.r - 443);
          contact(a, null, -1, 0, 36 + a.r - a.x);
          contact(a, null, 1, 0, a.x + a.r - 764);
          contact(a, null, 0, -1, a.r - a.y);
        });
    },
  };
}
// Each press on the parent starts at most one new body. A detached child must be brought home.
export function division({
  fraction = 0.18,
  minMass = 0.16,
  split = 138,
  merge = 82,
} = {}) {
  if (!(fraction > 0 && fraction < 1 && merge < split))
    throw RangeError("Invalid split parameters");
  const parent = { ...particle(400, 240), id: 0, mass: 1 },
    points = [parent];
  let next = 1,
    grip = null,
    armed = false,
    last = false;
  return {
    points,
    step(h, p) {
      if (p.down && !last) {
        grip = closest(points, p);
        armed = grip === parent && parent.mass > minMass;
      }
      if (!p.down) {
        grip = null;
        armed = false;
      }
      last = p.down;
      if (armed && dist(p, parent) > split) {
        const mass = parent.mass * fraction;
        parent.mass -= mass;
        grip = { ...particle(p.x, p.y), id: next++, mass };
        points.push(grip);
        armed = false;
      }
      if (grip && grip !== parent && dist(p, parent) < merge) {
        const m = grip.mass + parent.mass;
        for (const key of ["vx", "vy"])
          parent[key] = (parent[key] * parent.mass + grip[key] * grip.mass) / m;
        parent.mass = m;
        points.splice(points.indexOf(grip), 1);
        grip = null;
      }
      for (const q of points) {
        const home = q === parent,
          k = home ? 120 : 0,
          g = q === grip ? (home ? 18 : 450) : 0;
        integrate(
          q,
          k * (400 - q.x) + g * (p.x - q.x),
          k * (240 - q.y) + g * (p.y - q.y),
          h,
          home ? 15 : g ? 27 : 7,
        );
        const r = 105 * Math.sqrt(q.mass);
        q.x = clamp(q.x, r, 800 - r);
        q.y = clamp(q.y, r, 480 - r);
      }
    },
  };
}
// Damped finite-difference wave equation coupled to a vertically displaced float.
export function pool({ count = 101, speed = 320 } = {}) {
  const y = new Float64Array(count),
    v = y.slice(),
    dx = 800 / (count - 1),
    mid = Math.floor(count / 2);
  const boat = particle(400, 168);
  return {
    y,
    v,
    boat,
    dx,
    step(h, p) {
      if (speed * h > dx) throw RangeError("Decrease wave timestep");
      for (let i = 1; i < count - 1; i++) {
        const f = p.down ? Math.exp(-(((i * dx - p.x) / 54) ** 2)) : 0;
        v[i] +=
          h *
          ((speed / dx) ** 2 * (y[i - 1] + y[i + 1] - 2 * y[i]) -
            2.2 * v[i] -
            9 * y[i] +
            f * 130 * (p.y - 242 - y[i]));
      }
      const depth = clamp(boat.y + 38 - 242 - y[mid], 0, 76);
      integrate(
        boat,
        0,
        760 -
          24 * depth +
          (p.down && Math.abs(p.x - 400) < 80 ? 90 * (p.y - boat.y) : 0),
        h,
        4,
      );
      boat.y = clamp(boat.y, 50, 410);
      v[mid] += h * depth * 6;
      for (let i = 1; i < count - 1; i++) y[i] += v[i] * h;
    },
  };
}
