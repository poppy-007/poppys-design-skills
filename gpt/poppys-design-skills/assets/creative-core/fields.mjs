import { randomSource, tau, clamp } from "./systems.mjs";
export function swarm(
  mode,
  { count = mode === "flock" ? 96 : 550, seed = 42, targets } = {},
) {
  const rng = randomSource(seed);
  const points = Array.from({ length: targets?.length ?? count }, (_, i) => {
    const a = rng() * tau,
      r = 80 + rng() * 124;
    const u = (i / count) * tau,
      rose = 165 * Math.cos(3 * u);
    const { x, y } = targets?.[i] || {
      x: 400 + rose * Math.cos(u),
      y: 240 + rose * Math.sin(u),
    };
    const formed = mode === "formation";
    return {
      x: formed ? x : 400 + r * Math.cos(a),
      y: formed ? y : 240 + r * Math.sin(a),
      tx: x,
      ty: y,
      vx: -Math.sin(a) * 92,
      vy: Math.cos(a) * 92,
    };
  });
  let t = 0;
  return {
    points,
    step(h, p) {
      t += h;
      for (const a of points) {
        const dx = (p.down ? p.x : 400) - a.x,
          dy = (p.down ? p.y : 240) - a.y;
        const d2 = dx * dx + dy * dy + 625;
        let x = 0,
          y = 0,
          drag = 0.2,
          limit = 590;
        if (mode === "flock") {
          let n = 0;
          limit = 155;
          drag = 0.65;
          for (const b of points) {
            const u = b.x - a.x,
              v = b.y - a.y,
              r = u * u + v * v;
            if (r > 8400 || a === b) continue;
            const gain = r < 625 ? -19000 / (r + 10) : 1.7;
            x += u * gain + 2 * (b.vx - a.vx);
            y += v * gain + 2 * (b.vy - a.vy);
            n++;
          }
          x = x / (n || 1) + dx * (p.down ? 3 : 0.53) - dy * 0.5;
          y = y / (n || 1) + dy * (p.down ? 3 : 0.53) + dx * 0.5;
        } else if (mode === "formation") {
          const k = p.down ? 1250000 / d2 : 0;
          x = (a.tx - a.x) * 56 - dx * k;
          y = (a.ty - a.y) * 56 - dy * k;
          drag = 6;
        } else if (mode === "orbit") {
          const k = 1300000 / d2 ** 1.5;
          x = dx * k;
          y = dy * k;
          drag = 0;
        } else {
          const k = ((p.down && p.y < 240 ? -1 : 1) * 180000) / d2;
          const swirl = 710 / Math.sqrt(d2);
          x = k * dx - swirl * dy + 96 * Math.sin(0.04 * a.y + t);
          y = k * dy + swirl * dx + 96 * Math.cos(0.04 * a.x + t);
          drag = 1.6;
        }
        a.ax = x;
        a.ay = y;
        a.decay = Math.exp(-drag * h);
        a.limit = limit;
      }
      for (const q of points) {
        q.vx = clamp((q.vx + q.ax * h) * q.decay, -q.limit, q.limit);
        q.vy = clamp((q.vy + q.ay * h) * q.decay, -q.limit, q.limit);
        q.x += q.vx * h;
        q.y += q.vy * h;
        if (q.x < 8 || q.x > 792) q.vx *= -0.72;
        if (q.y < 8 || q.y > 472) q.vy *= -0.72;
        q.x = clamp(q.x, 8, 792);
        q.y = clamp(q.y, 8, 472);
      }
    },
  };
}
// Animate an existing triangle list as independently ballistic shards.
export function fracture(triangles, { gravity = 630, rebuild = 9 } = {}) {
  const points = triangles.map((vertices) => {
    const x = vertices.reduce((s, q) => s + q[0], 0) / 3,
      y = vertices.reduce((s, q) => s + q[1], 0) / 3;
    return {
      vertices: vertices.map(([u, v]) => [u - x, v - y]),
      x,
      y,
      tx: x,
      ty: y,
      vx: 0,
      vy: 0,
      angle: 0,
      spin: 0,
    };
  });
  let held = false;
  return {
    points,
    step(h, p) {
      for (const a of points) {
        if (p.down && !held) {
          const dx = a.x - p.x,
            dy = a.y - p.y,
            k = 37000 / (dx * dx + dy * dy + 2500);
          a.vx = dx * k;
          a.vy = dy * k - 125;
          a.spin = (a.tx - 400) * 0.06;
        }
        if (p.down) a.vy += gravity * h;
        else {
          const f = Math.exp(-2 * rebuild * h);
          a.vx = (a.vx + h * rebuild ** 2 * (a.tx - a.x)) * f;
          a.vy = (a.vy + h * rebuild ** 2 * (a.ty - a.y)) * f;
          a.spin = (a.spin - h * rebuild ** 2 * a.angle) * f;
        }
        a.x += h * a.vx;
        a.y += h * a.vy;
        a.angle += h * a.spin;
        if (a.y < 25) {
          a.y = 25;
          a.vy *= -0.54;
        }
        if (a.y > 452) {
          a.y = 452;
          a.vy *= -0.52;
        }
        if (a.x < 25 || a.x > 775) {
          a.x = clamp(a.x, 25, 775);
          a.vx *= -0.64;
        }
      }
      held = p.down;
    },
  };
}
