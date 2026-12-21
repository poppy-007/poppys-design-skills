import { gsap } from "./runtime.mjs";
import { clamp, reduced } from "./motion.mjs";
export const palettes = [
  { bg: "#172236", fg: "#f6f0e4", accent: "#a9f5bc", secondary: "#b0a6fa" },
  { bg: "#722e44", fg: "#fff0db", accent: "#ffd47a", secondary: "#fca6b0" },
  { bg: "#1e4e53", fg: "#effcef", accent: "#f3d0ff", secondary: "#9de1de" },
];
export function perceptual(a, b, p) {
  return (
    "color-mix(in oklab, " + a + " " + (100 - clamp(p) * 100) + "%, " + b + ")"
  );
}
export function colorVariables(element, from, to, p) {
  for (const token of Object.keys(from)) {
    element.style.setProperty("--" + token, from[token]);
    element.style.setProperty(
      "--" + token,
      perceptual(from[token], to[token], p),
    );
  }
}
export function themeController(
  element,
  initial,
  { onFrame = () => {}, onCommit = () => {} } = {},
) {
  let tween,
    progress = { value: 0 };
  const state = { ...initial };
  function paint() {
    for (const token in state)
      element.style.setProperty("--" + token, state[token]);
    onFrame(state);
  }
  paint();
  return {
    to(next, seconds = 0.55) {
      tween?.kill();
      const from = { ...state };
      // Resolve intermediate CSS colors before retargeting to avoid nested color-mix chains.
      const sample = element.ownerDocument.createElement("span");
      sample.hidden = true;
      element.append(sample);
      for (const token of Object.keys(from)) {
        sample.style.color = from[token];
        from[token] = getComputedStyle(sample).color || from[token];
      }
      sample.remove();
      progress.value = 0;
      tween = gsap.to(progress, {
        value: 1,
        duration: reduced() ? 0 : seconds,
        onUpdate() {
          // CSS interpolates OKLab to sRGB; resolve current color before interruption.
          for (const token in next)
            state[token] = perceptual(from[token], next[token], progress.value);
          paint();
        },
        onComplete() {
          Object.assign(state, next);
          paint();
          onCommit(next);
        },
      });
      return tween;
    },
    finish() {
      tween?.progress(1);
    },
    dispose() {
      tween?.kill();
    },
  };
}
export function faviconManager(doc = document) {
  const existing = doc.querySelector('link[rel="icon"]'),
    created = !existing;
  const link = existing || doc.createElement("link");
  const attrs = ["href", "type", "sizes"].map((k) => [k, link.getAttribute(k)]),
    title = doc.title;
  if (created) {
    link.rel = "icon";
    doc.head.append(link);
  }
  const canvas = doc.createElement("canvas");
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext("2d");
  let last = "",
    lastType = "",
    disposed = false;
  function assign(href, type) {
    if (disposed || href === last) return;
    last = href;
    lastType = type;
    link.type = type;
    link.setAttribute("href", href);
    link.setAttribute("sizes", "32x32");
    if (link.getAttribute("href") !== href)
      throw Error("Favicon assignment failed");
  }
  function svg(color, shape = "circle", background = "#172236") {
    const escape = (v) => String(v).replace(/[&<>"']/g, "");
    const shapes = {
      circle: '<circle cx="16" cy="16" r="10"/>',
      diamond: '<path d="M16 2 30 16 16 30 2 16Z"/>',
      flower:
        '<path d="M16 2 Q24 3 23 12 Q32 13 29 20 Q25 27 18 23 Q13 31 6 26 Q1 20 8 15 Q1 7 9 4Q14 2 16 2Z"/>',
    };
    const image =
      '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="' +
      escape(background) +
      '"/><g fill="' +
      escape(color) +
      '">' +
      (shapes[shape] || shapes.circle) +
      "</g></svg>";
    assign("data:image/svg+xml," + encodeURIComponent(image), "image/svg+xml");
    return last;
  }
  function bitmap(draw) {
    ctx.clearRect(0, 0, 32, 32);
    draw(ctx);
    assign(canvas.toDataURL("image/png"), "image/png");
    return last;
  }
  return {
    link,
    get href() {
      return last;
    },
    get type() {
      return lastType;
    },
    svg,
    bitmap,
    title(value) {
      doc.title = value;
    },
    restore() {
      last = "";
      for (const [key, value] of attrs)
        value === null
          ? link.removeAttribute(key)
          : link.setAttribute(key, value);
      doc.title = title;
    },
    dispose() {
      this.restore();
      if (created) link.remove();
      disposed = true;
    },
  };
}
export function progressIcon(icon, value, accent = "#a9f5bc") {
  const p = clamp(value);
  return icon.bitmap((c) => {
    c.fillStyle = "#172236";
    c.fillRect(0, 0, 32, 32);
    c.beginPath();
    c.arc(16, 16, 12, -Math.PI / 2, -Math.PI / 2 + p * 2 * Math.PI);
    c.lineWidth = 5;
    c.strokeStyle = accent;
    c.stroke();
    c.fillStyle = accent;
    c.fillRect(14, 14, 4, 4);
  });
}
export function badgeIcon(icon, count) {
  return icon.bitmap((c) => {
    c.fillStyle = "#172236";
    c.fillRect(0, 0, 32, 32);
    c.fillStyle = "#a9f5bc";
    c.fillRect(4, 8, 20, 16);
    c.fillStyle = "#f85c58";
    c.beginPath();
    c.arc(23, 9, 9, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "white";
    c.font = "bold 12px sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(count > 9 ? "9+" : String(count), 23, 9);
  });
}
export function idleIcon(icon, { delay = 4000 } = {}) {
  let timer;
  function sleep() {
    icon.svg("#c1c4ee", "flower");
    icon.title("Away · Motion Lab");
  }
  function wake() {
    clearTimeout(timer);
    icon.svg("#a9f5bc", "diamond");
    icon.title("Motion Lab");
    if (!document.hidden) timer = setTimeout(sleep, delay);
  }
  function visibility() {
    document.hidden ? sleep() : wake();
  }
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pointerdown", wake);
  wake();
  return {
    sleep,
    wake,
    dispose() {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pointerdown", wake);
      icon.dispose();
    },
  };
}
