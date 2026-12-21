import { gsap } from "./runtime.mjs";
import { clamp } from "./motion.mjs";
export function pathMorph(path, end) {
  return gsap.to(path, {
    morphSVG: { shape: end, type: "rotational" },
    duration: 1,
    ease: "power2.inOut",
    paused: true,
  });
}
export function strokeReveal(paths) {
  return gsap.fromTo(
    paths,
    { drawSVG: "0%" },
    {
      drawSVG: "100%",
      duration: 1,
      stagger: 0.14,
      ease: "none",
      paused: true,
      immediateRender: true,
    },
  );
}
export function pathTravel(element, path) {
  return gsap.to(element, {
    motionPath: {
      path,
      align: path,
      alignOrigin: [0.5, 0.5],
      autoRotate: true,
    },
    duration: 1,
    paused: true,
    ease: "none",
  });
}
export function radialPath({
  cx = 160,
  cy = 100,
  r = 56,
  lobes = 7,
  amplitude = 15,
  phase = 0,
  points = 96,
} = {}) {
  return (
    Array.from({ length: points }, (_, i) => {
      const a = (i * 2 * Math.PI) / points,
        rr = r + amplitude * Math.cos(lobes * a + phase);
      return (
        (i ? "L" : "M") +
        (cx + rr * Math.cos(a)).toFixed(2) +
        " " +
        (cy + rr * Math.sin(a)).toFixed(2)
      );
    }).join(" ") + "Z"
  );
}
export function vectorField(path, config) {
  return {
    update(p) {
      path.setAttribute(
        "d",
        radialPath({
          ...config,
          amplitude: 6 + 25 * clamp(p),
          phase: p * Math.PI * 2,
        }),
      );
    },
  };
}
export function gradientLens(gradient) {
  return (x, y) => {
    gradient.setAttribute("cx", clamp(x) * 100 + "%");
    gradient.setAttribute("cy", clamp(y) * 100 + "%");
  };
}
export function maskReveal(rect, p, { width = 320 } = {}) {
  rect.setAttribute("width", String(clamp(p) * width));
}
export function displacement(filter, p) {
  filter.setAttribute("scale", String(72 * clamp(p)));
}
export function waveMesh(paths, p) {
  paths.forEach((path, i) => {
    const y = 26 + i * 12,
      t = p * Math.PI * 2 + i * 0.24;
    path.setAttribute(
      "d",
      "M0 " +
        y +
        " C80 " +
        (y + 40 * Math.sin(t)) +
        " 240 " +
        (y - 40 * Math.sin(t)) +
        " 320 " +
        y,
    );
  });
}
