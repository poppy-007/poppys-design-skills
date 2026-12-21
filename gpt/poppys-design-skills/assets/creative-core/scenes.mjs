import { lightTrail } from "./trails.mjs";
import {
  clamp,
  tau,
  fabric,
  membrane,
  disks,
  pool,
  division,
} from "./systems.mjs";
import { fracture, swarm } from "./fields.mjs";
import { ink } from "./fluid.mjs";
import {
  blossom,
  vessel,
  jewel,
  knot,
  shell,
  facets,
  branches,
} from "./objects.mjs";
import { closedSmoothPath } from "./geometry.mjs";
import { createEffect, finishes, filters } from "./materials.mjs";
export const entries = [
  ["cloth", "Woven sail", "Drag the cloth. Release it into the wind."],
  ["rope", "Slack line", "Catch the cable and pull it taut."],
  ["soft", "Star cushion", "Pull a lobe and watch the outline recover."],
  ["disks", "Rolling stack", "Lift a disc and drop it onto the pile."],
  [
    "split",
    "Cell division",
    "Pull from the middle. Drag a small cell back to fuse.",
  ],
  ["float", "Wave tank", "Press the float down or ripple the surface."],
  ["ink", "Ink current", "Paint a slow arc through the dye."],
  ["flock", "Murmuration", "Hold to steer the flock."],
  ["orbit", "Orbital field", "Drag the gravity well."],
  ["vortex", "Magnetic storm", "Hold below center to attract, above to repel."],
  ["formation", "Particle rose", "Sweep the petals apart and release."],
  [
    "shards",
    "Breaking point",
    "Hold to shatter the tiles. Release to rebuild.",
  ],
  ["vessel", "Studio vessel", "Drag to turn. Move vertically to tip."],
  ["jewel", "Brilliant cut", "Drag to inspect the facets."],
  ["shell", "Spiral shell", "Turn the shell to see the open lip."],
  ["knot", "Trefoil", "Drag to follow the woven surface."],
  ["tree", "Wind study", "Move sideways for wind and up to spread."],
  ["svg", "Petal study", "Drag right to morph the SVG into a heart."],
  ["chrome", "Quicksilver", "Turn the sculpture through the studio lights."],
  ["glass", "Optical glass", "Tilt the lens across the landscape."],
  ["pearl", "Thin film", "Rotate the surface to shift the spectrum."],
  ["dissolve", "Ember edge", "Sweep right to erode the surface."],
  ["print", "Newsprint", "Drag horizontally to change the dot pitch."],
  ["mirage", "Heat haze", "Drag the warm air across the horizon."],
  ["ember", "Smoke & fire", "Drag the base of the procedural flame."],
  ["water", "Ripple lens", "Move the center of the ripples."],
  ["bloom", "Afterglow", "Drag the highlight across the setting sun."],
  ["trail", "Light traces", "Draw a line and let its echoes fade."],
  [
    "prism",
    "Kinetic prism",
    "Drag to turn the prism and scatter the tiles. Release to rebuild.",
  ],
];
const mint = "#91f4d1",
  cream = "#fff5da",
  peach = "#ff9765",
  lav = "#b4adff",
  night = "#111725";
function polygon(c, ps, fill, stroke = fill, width = 1) {
  c.beginPath();
  ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.stroke();
}
function dot(c, x, y, r, style) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = style;
  c.fill();
}
function line(c, x, y, u, v, color, w) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}
function fractureTiles() {
  const ps = [];
  for (let j = -4; j < 4; j++)
    for (let i = -4; i < 4; i++) {
      const x = i * 40 + 400,
        y = j * 40 + 240;
      if (Math.abs(i + 0.5) + Math.abs(j + 0.5) > 5) continue;
      ps.push(
        [
          [x, y],
          [x + 40, y],
          [x, y + 40],
        ],
        [
          [x + 40, y],
          [x + 40, y + 40],
          [x, y + 40],
        ],
      );
    }
  return ps;
}
const sims = {
  cloth: fabric,
  rope: () => fabric({ rows: 1, cols: 33, spacing: 17 }),
  soft: () => membrane(),
  disks,
  split: division,
  float: pool,
  ink,
  shards: () => fracture(fractureTiles()),
  ...Object.fromEntries(
    ["flock", "orbit", "formation", "vortex"].map((id) => [
      id,
      () => swarm(id),
    ]),
  ),
};
const meshes = { vessel, jewel, shell, knot };
export const prism = `
float model(vec3 p){
 p.xz=rotate(uPointer.x*1.3+uTime*.26)*p.xz;
 p.xy=rotate(.34+uPointer.y)*p.xy;
 // Rounded hexagonal prism with a hollow core.
 vec2 q=abs(p.xy);
 float outer=max(q.x,dot(q,vec2(.5,.8660254)))-.74;
 vec2 a=vec2(outer,abs(p.z)-.24);
 float body=length(max(a,0.))+min(max(a.x,a.y),0.)-.095;
 return max(body,.32-length(p.xy));
}`;
export function scene(id, gpu) {
  const sys = sims[id]?.(),
    mesh = meshes[id]?.(),
    path = id === "svg" ? blossom() : null;
  const composite = id === "prism";
  const source = composite ? scene("shards", gpu) : null;
  const backing = composite ? document.createElement("canvas") : null;
  if (backing) {
    backing.width = 800;
    backing.height = 480;
  }
  const effect = composite
    ? createEffect(gpu, "glass", { model: prism })
    : [...finishes, ...filters].includes(id)
      ? createEffect(gpu, id)
      : null;
  const small = id === "ink" ? document.createElement("canvas") : null;
  let image, ctx;
  if (small) {
    small.width = sys.w;
    small.height = sys.h;
    ctx = small.getContext("2d");
    image = ctx.createImageData(sys.w, sys.h);
  }
  let time = 0,
    x = 0,
    y = 0;
  const trail = id === "trail" ? lightTrail() : null;
  return {
    sys,
    effect,
    step(h, p) {
      time += h;
      if (id === "orbit" && !p.down) {
        x = y = 0;
      }
      if (p.down) {
        x = (p.x - 400) / 240;
        y = (240 - p.y) / 240;
      }
      sys?.step(h, p);
      source?.step(h, p);
      trail?.step(
        h,
        p.down
          ? p
          : {
              x: 400 + 210 * Math.cos(time * 2.4),
              y: 240 + 130 * Math.sin(time * 4.8),
            },
      );
    },
    render(c, svg) {
      c.save();
      c.fillStyle = night;
      c.fillRect(0, 0, 800, 480);
      c.lineJoin = "round";
      c.lineCap = "round";
      if (effect) {
        if (source) {
          source.render(backing.getContext("2d"), svg);
          effect.upload(backing);
        }
        if (!effect.draw({ time, x, y })) throw Error("WebGL context lost");
        c.drawImage(gpu, 0, 0, 800, 480);
      } else if (mesh) {
        const faces = facets(
          mesh,
          time * 0.33 + 0.4 + x * 2,
          -0.26 + y * 1.8,
          id === "shell" || id === "knot" ? 121 : 150,
        );
        for (const { a, b, d, light } of faces) {
          const l = clamp(light * 0.5 + 0.5, 0, 1);
          const hue = { shell: 6, knot: 238, jewel: 180, vessel: 25 }[id];
          const color =
            "hsl(" + (hue + 38 * l) + " 83% " + (18 + 65 * l) + "%)";
          polygon(c, [a, b, d], color, color, 0.8);
        }
      } else if (id === "svg") {
        const d = path(clamp(0.23 + 0.57 * x, 0, 1));
        svg.setAttribute("d", d);
        c.translate(400, 240);
        const shape = new Path2D(d);
        for (let i = 0; i < 11; i++) {
          c.rotate(0.051 + y * 0.024);
          c.scale(0.92, 0.92);
          c.fillStyle = i % 2 ? night : mint;
          c.fill(shape);
        }
      } else if (id === "tree") {
        for (const { x: a, y: b, u, v, n } of branches({
          wind: 1.52 * x + 0.28 * Math.sin(time * 2),
          spread: 0.5 + y * 0.21,
        })) {
          line(c, a, b, u, v, n > 2 ? cream : mint, n * 1.3 + 0.7);
          if (!n) dot(c, u, v, 3.7, peach);
        }
      } else if (id === "trail") {
        trail.draw(c);
      } else if (small) {
        sys.dye.forEach((d, i) => {
          image.data[4 * i] = 17 + 238 * d * d;
          image.data[4 * i + 1] = 23 + 220 * Math.sqrt(d);
          image.data[4 * i + 2] = 37 + 215 * d ** 0.34;
          image.data[4 * i + 3] = 255;
        });
        ctx.putImageData(image, 0, 0);
        c.drawImage(small, 0, 0, 800, 480);
      } else if (id === "float") {
        const coords = Array.from(sys.y, (v, i) => [i * sys.dx, 242 + v]);
        for (let i = 7; i >= 0; i--)
          polygon(
            c,
            [...coords.map(([x, y]) => [x, y + i * 12]), [800, 480], [0, 480]],
            "hsl(223 60% " + (53 - i * 3) + "%)",
            lav,
          );
        const { x: a, y: b } = sys.boat;
        polygon(
          c,
          [
            [a - 65, b - 9],
            [a + 65, b - 9],
            [a + 33, b + 31],
            [a - 33, b + 31],
          ],
          peach,
        );
        polygon(
          c,
          [
            [a - 3, b - 104],
            [a - 3, b - 18],
            [a - 62, b - 18],
          ],
          cream,
        );
        polygon(
          c,
          [
            [a + 5, b - 77],
            [a + 5, b - 18],
            [a + 47, b - 18],
          ],
          mint,
        );
      } else {
        const ps = sys.points;
        if (id === "cloth") {
          for (let i = 0; i < ps.length - sys.cols; i++) {
            const j = i % sys.cols;
            if (j === sys.cols - 1) continue;
            const k = i + sys.cols;
            const row = Math.floor(i / sys.cols);
            const dark = (Math.floor(j / 2) + Math.floor(row / 2)) % 2;
            polygon(
              c,
              [ps[i], ps[i + 1], ps[k + 1], ps[k]].map((q) => [q.x, q.y]),
              dark ? lav : cream,
              night,
              0.9,
            );
          }
        } else if (id === "rope") {
          for (const [a, b, , strength] of sys.links)
            if (strength === 1) line(c, a.x, a.y, b.x, b.y, peach, 13);
          for (const a of ps) dot(c, a.x, a.y, a.invMass ? 3 : 12, cream);
        } else if (id === "soft") {
          const outline = new Path2D(closedSmoothPath(ps));
          c.fillStyle = peach;
          c.fill(outline);
          c.clip(outline);
          for (let j = 0; j < 45; j++)
            line(c, 0, j * 14 - 180, 800, j * 14 + 140, cream, 4);
        } else if (id === "disks") {
          line(c, 35, 445, 765, 445, lav, 3);
          ps.forEach(({ x, y, r, angle }, i) => {
            dot(c, x, y, r, [peach, mint, lav, cream][i % 4]);
            dot(c, x, y, r * 0.35, night);
            line(
              c,
              x,
              y,
              x + Math.cos(angle) * r * 0.82,
              y + Math.sin(angle) * r * 0.82,
              night,
              4,
            );
          });
        } else if (id === "split") {
          ps.forEach(({ x, y, mass, id }) => {
            const r = Math.sqrt(mass) * 105;
            dot(c, x, y, r, id ? lav : mint);
            dot(c, x, y, r * 0.74, night);
            dot(c, x, y, r * 0.38, id ? lav : mint);
          });
        } else if (id === "shards") {
          ps.forEach((a, i) => {
            c.save();
            c.translate(a.x, a.y);
            c.rotate(a.angle);
            polygon(
              c,
              a.vertices,
              [mint, lav, peach, cream][i % 4],
              night,
              1.2,
            );
            c.restore();
          });
        } else {
          if (id === "orbit") dot(c, 400 + x * 240, 240 - y * 240, 12, peach);
          ps.forEach((a, i) => {
            const col = [mint, lav, cream, peach][i % 4];
            if (id === "flock") {
              c.save();
              c.translate(a.x, a.y);
              c.rotate(Math.atan2(a.vy, a.vx));
              polygon(
                c,
                [
                  [12, 0],
                  [-8, 6],
                  [-4, 0],
                  [-8, -6],
                ],
                col,
              );
              c.restore();
            } else {
              line(
                c,
                a.x,
                a.y,
                a.x - a.vx * 0.035,
                a.y - a.vy * 0.035,
                col,
                1.5,
              );
              dot(c, a.x, a.y, 2.3, col);
            }
          });
        }
      }
      c.restore();
    },
    dispose() {
      effect?.dispose();
      source?.dispose();
    },
  };
}
