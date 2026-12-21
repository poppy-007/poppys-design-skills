import { gsap } from "./runtime.mjs";
import { clamp, reduced } from "./motion.mjs";
export function point(element, event) {
  const bounds = element.getBoundingClientRect();
  return {
    x: clamp((event.clientX - bounds.left) / bounds.width),
    y: clamp((event.clientY - bounds.top) / bounds.height),
  };
}
export function pointerSurface(
  element,
  { move = () => {}, start = () => {}, end = () => {}, hover = false } = {},
) {
  let id = null;
  const down = (e) => {
    if (id !== null) return;
    id = e.pointerId;
    if (e.isTrusted) element.setPointerCapture(id);
    start(point(element, e), e);
    move(point(element, e), e);
  };
  const motion = (e) => {
    if (id === e.pointerId || (hover && id === null))
      move(point(element, e), e);
  };
  const release = (e) => {
    if (id !== e.pointerId) return;
    id = null;
    end(e.type === "pointercancel" || e.type === "lostpointercapture", e);
  };
  function leave(e) {
    if (id === null && hover) end(false, e);
  }
  const listeners = {
    pointerdown: down,
    pointermove: motion,
    pointerup: release,
    pointercancel: release,
    lostpointercapture: release,
    pointerleave: leave,
  };
  for (const [type, callback] of Object.entries(listeners))
    element.addEventListener(type, callback);
  return () => {
    for (const [type, callback] of Object.entries(listeners))
      element.removeEventListener(type, callback);
    id = null;
  };
}
export function magnet(surface, target, { strength = 55 } = {}) {
  const x = gsap.quickTo(target, "x", {
      duration: reduced() ? 0 : 0.3,
      ease: "power3.out",
    }),
    y = gsap.quickTo(target, "y", {
      duration: reduced() ? 0 : 0.3,
      ease: "power3.out",
    });
  const dispose = pointerSurface(surface, {
    hover: true,
    move(p) {
      x((p.x - 0.5) * strength * 2);
      y((p.y - 0.5) * strength * 2);
    },
    end() {
      x(0);
      y(0);
    },
  });
  return {
    finish() {
      x.tween.progress(1);
      y.tween.progress(1);
    },
    dispose() {
      dispose();
      x.tween.kill();
      y.tween.kill();
    },
  };
}
export function holdAction(
  button,
  { milliseconds = 850, onProgress = () => {}, onCommit = () => {} } = {},
) {
  let active = false,
    complete = false,
    startAt = 0,
    frame,
    timer;
  const commit = () => {
    if (active && !complete) {
      complete = true;
      onProgress(1);
      onCommit();
    }
  };
  const tick = (now) => {
    if (!active) return;
    const p = clamp((now - startAt) / milliseconds);
    onProgress(p);
    if (p === 1) {
      commit();
      return;
    }
    frame = requestAnimationFrame(tick);
  };
  const start = () => {
    if (active) return;
    active = true;
    complete = false;
    startAt = performance.now();
    timer = setTimeout(commit, milliseconds);
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    active = false;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    if (!complete) onProgress(0);
  };
  const keydown = (e) => {
    if (e.code === "Space" || e.code === "Enter") {
      e.preventDefault();
      start();
    }
  };
  const keyup = (e) => {
    if (e.code === "Space" || e.code === "Enter") {
      e.preventDefault();
      stop();
    }
  };
  const map = {
    pointerdown: start,
    pointerup: stop,
    pointercancel: stop,
    pointerleave: stop,
    keydown,
    keyup,
    blur: stop,
  };
  for (const [type, cb] of Object.entries(map))
    button.addEventListener(type, cb);
  return {
    dispose() {
      stop();
      for (const [type, cb] of Object.entries(map))
        button.removeEventListener(type, cb);
    },
  };
}
export function pinchRotate(surface, onChange, { min = 0.7, max = 3 } = {}) {
  const pointers = new Map();
  let base = null,
    scale = 1,
    angle = 0;
  function pair() {
    const [a, b] = [...pointers.values()];
    return {
      distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
      angle: Math.atan2(b.y - a.y, b.x - a.x),
    };
  }
  const down = (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (e.isTrusted) surface.setPointerCapture(e.pointerId);
    if (pointers.size === 2) base = { ...pair(), scale, rotation: angle };
  };
  const move = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size !== 2 || !base) return;
    const p = pair();
    scale = clamp((base.scale * p.distance) / base.distance, min, max);
    const diff = p.angle - base.angle;
    angle = base.rotation + Math.atan2(Math.sin(diff), Math.cos(diff));
    onChange(scale, angle);
  };
  const up = (e) => {
    pointers.delete(e.pointerId);
    base = pointers.size === 2 ? { ...pair(), scale, rotation: angle } : null;
  };
  const map = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    pointercancel: up,
    lostpointercapture: up,
  };
  for (const [k, v] of Object.entries(map)) surface.addEventListener(k, v);
  return {
    zoom(factor) {
      scale = clamp(scale * factor, min, max);
      onChange(scale, angle);
    },
    reset() {
      scale = 1;
      angle = 0;
      onChange(scale, angle);
    },
    dispose() {
      for (const [k, v] of Object.entries(map))
        surface.removeEventListener(k, v);
      pointers.clear();
    },
  };
}
export async function scopedTransition(root, mutate) {
  if (typeof root.startViewTransition === "function" && !reduced()) {
    const transition = root.startViewTransition(mutate);
    await transition.finished;
    return "element ViewTransition";
  }
  if (typeof document.startViewTransition === "function" && !reduced()) {
    const transition = document.startViewTransition(mutate);
    await transition.finished;
    return "document ViewTransition";
  }
  mutate();
  return "immediate fallback";
}
