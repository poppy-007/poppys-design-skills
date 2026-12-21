import { clamp } from "./systems.mjs";
// Cell velocities in grid units per second, solid border, semi-Lagrangian advection.
export function ink({ w = 120, h = 72, iterations = 16 } = {}) {
  const N = w * h,
    grid = () => new Float32Array(N);
  let u = grid(),
    v = grid(),
    dye = grid(),
    a = grid(),
    b = grid(),
    c = grid();
  const pressure = grid(),
    div = grid();
  function sample(field, x, y) {
    x = clamp(x, 0.5, w - 1.5);
    y = clamp(y, 0.5, h - 1.5);
    const i = (x | 0) + (y | 0) * w,
      s = x % 1,
      t = y % 1;
    return (
      (1 - t) * ((1 - s) * field[i] + s * field[i + 1]) +
      t * ((1 - s) * field[i + w] + s * field[i + w + 1])
    );
  }
  function divergence() {
    let sum = 0;
    for (let y = 1; y < h - 1; y++)
      for (let i = y * w + 1; i < (y + 1) * w - 1; i++) {
        const value = u[i] - u[i - 1] + v[i] - v[i - w];
        div[i] = value;
        sum += value * value;
      }
    return Math.sqrt(sum / N);
  }
  function project() {
    const before = divergence();
    pressure.fill(0);
    for (let pass = 0; pass < iterations; pass++)
      for (let y = 1; y < h - 1; y++)
        for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) {
          const neighbors =
            4 - (x === 1) - (x === w - 2) - (y === 1) - (y === h - 2);
          pressure[i] =
            (pressure[i - 1] +
              pressure[i + 1] +
              pressure[i - w] +
              pressure[i + w] -
              div[i]) /
            neighbors;
        }
    for (let y = 1; y < h - 1; y++)
      for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) {
        if (x < w - 2) u[i] -= pressure[i + 1] - pressure[i];
        if (y < h - 2) v[i] -= pressure[i + w] - pressure[i];
      }
    return [before, divergence()];
  }
  function inject(x, y, vx, vy, r = 5) {
    for (
      let j = Math.max(1, Math.floor(y - 3 * r));
      j < Math.min(h - 2, y + 3 * r);
      j++
    )
      for (
        let i = Math.max(1, Math.floor(x - 3 * r));
        i < Math.min(w - 2, x + 3 * r);
        i++
      ) {
        const k = i + j * w,
          dx = i - x,
          dy = j - y,
          f = Math.exp(-(dx * dx + dy * dy) / (r * r));
        dye[k] = Math.min(1, dye[k] + f * 0.55);
        u[k] += f * vx;
        v[k] += f * vy;
      }
  }
  let t = 0,
    previous = null;
  inject(w * 0.42, h * 0.5, 65, -85, 9);
  inject(w * 0.57, h * 0.48, -34, 78, 8);
  return {
    w,
    h,
    get dye() {
      return dye;
    },
    get u() {
      return u;
    },
    get v() {
      return v;
    },
    inject,
    project,
    step(dt, p) {
      t += dt;
      inject(
        w * (0.5 + 0.18 * Math.cos(t * 2)),
        h * (0.53 + 0.13 * Math.sin(t * 3)),
        dt * 380 * Math.sin(t * 4),
        -dt * 420,
        3,
      );
      if (p.down) {
        const x = (p.x * w) / 800,
          y = (p.y * h) / 480;
        inject(
          x,
          y,
          clamp((x - (previous?.x ?? x)) * 12, -75, 75) + 4,
          clamp((y - (previous?.y ?? y)) * 12, -75, 75) - 5,
        );
        previous = { x, y };
      } else previous = null;
      const fade = Math.exp(-0.72 * dt);
      for (let y = 1; y < h - 1; y++)
        for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) {
          const sx = x - u[i] * dt,
            sy = y - v[i] * dt;
          a[i] = x === w - 2 ? 0 : sample(u, sx, sy) * fade;
          b[i] = y === h - 2 ? 0 : sample(v, sx, sy) * fade;
          c[i] = sample(dye, sx, sy) * fade;
        }
      [a, u, b, v, c, dye] = [u, a, v, b, dye, c];
      project();
    },
  };
}
