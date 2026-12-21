import { tau, clamp } from "./systems.mjs";
import {
  alignClosedRing,
  closedSmoothPath,
  interpolateRing,
  polarRing,
  resampleClosedRing,
} from "./geometry.mjs";
// Triangle buffers are flat arrays, indexed in counterclockwise or clockwise order per surface.
export function surface(
  map,
  cols = 64,
  rows = 24,
  { wrapU = true, wrapV = false } = {},
) {
  const positions = [],
    indices = [],
    width = cols + Number(!wrapU);
  for (let j = 0; j < rows + Number(!wrapV); j++)
    for (let i = 0; i < width; i++) positions.push(...map(i / cols, j / rows));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = j * width + i,
        b = j * width + ((i + 1) % width),
        k = ((j + 1) % (rows + Number(!wrapV))) * width,
        c = k + i,
        d = k + ((i + 1) % width);
      indices.push(a, b, c, b, d, c);
    }
  return {
    positions: new Float32Array(positions),
    indices: new Uint32Array(indices),
  };
}
// Ring profile entries are radius, vertical position, optional angular offset.
export function lathe(profile, segments = 48) {
  return surface(
    (u, v) => {
      const [r, y, s = 0] = profile[Math.round(v * (profile.length - 1))],
        a = tau * u + s;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    },
    segments,
    profile.length - 1,
  );
}
export const vessel = (width = 1) =>
  lathe([
    [0, -1.36],
    [0.29, -1.36],
    [0.29, -0.83],
    [0.34, -0.77],
    [0.76 * width, -0.51],
    [0.81 * width, -0.39],
    [0.81 * width, 0.99],
    [0.76 * width, 1.13],
    [0.62 * width, 1.17],
    [0, 1.17],
  ]);
export const jewel = (cuts = 10) =>
  lathe(
    [
      [0, -0.82],
      [0.67, -0.82],
      [1.22, -0.27, Math.PI / cuts],
      [1.22, -0.19, Math.PI / cuts],
      [0, 1.17],
    ],
    cuts,
  );
export function shell(turns = 2.6) {
  return surface(
    (u, v) => {
      const a = turns * tau * u,
        b = v * tau,
        r = Math.exp((u - 1) * 2.45),
        rib = 1 + 0.056 * Math.cos(a * 12),
        k = r * (1.08 + 0.63 * rib * Math.cos(b));
      return [
        k * Math.cos(a) + 0.17,
        k * Math.sin(a),
        r * (0.63 * rib * Math.sin(b) + 0.44),
      ];
    },
    155,
    22,
    { wrapU: false, wrapV: true },
  );
}
export function knot(thickness = 0.24) {
  return surface(
    (u, v) => {
      const a = u * tau,
        b = v * tau,
        r = 1 + 0.38 * Math.cos(a * 3) + thickness * Math.cos(b);
      return [
        r * Math.cos(a * 2),
        r * Math.sin(a * 2),
        0.48 * Math.sin(a * 3) + thickness * Math.sin(b),
      ];
    },
    144,
    18,
    { wrapV: true },
  );
}
export function facets(mesh, yaw, pitch, scale = 142, origin = [400, 240]) {
  const cs = Math.cos(yaw),
    sn = Math.sin(yaw),
    c = Math.cos(pitch),
    s = Math.sin(pitch),
    ps = [];
  for (let i = 0; i < mesh.positions.length; i += 3) {
    const x = mesh.positions[i],
      y = mesh.positions[i + 1],
      z = mesh.positions[i + 2],
      u = x * cs + z * sn,
      v = z * cs - x * sn;
    ps.push([
      origin[0] + scale * u,
      origin[1] + scale * (y * c - v * s),
      v * c + y * s,
    ]);
  }
  const faces = [];
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const a = ps[mesh.indices[i]],
      b = ps[mesh.indices[i + 1]],
      d = ps[mesh.indices[i + 2]];
    const x = b[0] - a[0],
      y = b[1] - a[1],
      z = (b[2] - a[2]) * scale,
      u = d[0] - a[0],
      v = d[1] - a[1],
      w = (d[2] - a[2]) * scale;
    const nx = y * w - z * v,
      ny = z * u - x * w,
      nz = x * v - y * u;
    if (Math.abs(nz) < 0.001) continue;
    const light =
      (Math.sign(nz) * (-0.42 * nx - 0.69 * ny + 0.56 * nz)) /
      Math.hypot(nx, ny, nz);
    faces.push({ a, b, d, z: a[2] + b[2] + d[2], light });
  }
  return faces.sort((a, b) => a.z - b.z);
}
export function branches({
  depth = 8,
  wind = 0,
  spread = 0.52,
  x = 400,
  y = 443,
  length = 107,
} = {}) {
  const lines = [];
  function grow(x, y, len, a, n) {
    const angle = a + wind * 0.14 * Math.sin(y * 0.022 + wind) + 0.025 * wind;
    const u = x + Math.sin(angle) * len,
      v = y - Math.cos(angle) * len;
    lines.push({ x, y, u, v, n });
    if (n) {
      grow(u, v, len * 0.74, angle - spread, n - 1);
      grow(u, v, len * 0.77, angle + spread * 0.86, n - 1);
    }
  }
  grow(x, y, length, 0, clamp(depth | 0, 0, 12));
  return lines;
}
export function vectorMorph(from, to, count = 96) {
  const a = resampleClosedRing(from, count),
    b = alignClosedRing(a, resampleClosedRing(to, count));
  return (t) => closedSmoothPath(interpolateRing(a, b, clamp(t, 0, 1)));
}
export const blossom = () =>
  vectorMorph(
    polarRing({ radius: 129, lobes: 8, amplitude: 48, count: 160 }),
    Array.from({ length: 144 }, (_, i) => {
      const u = (tau * i) / 144;
      return {
        x: 10 * Math.pow(Math.sin(u), 3) * 16,
        y:
          -(
            13 * Math.cos(u) -
            5 * Math.cos(2 * u) -
            2 * Math.cos(3 * u) -
            Math.cos(4 * u)
          ) * 10,
      };
    }),
  );
