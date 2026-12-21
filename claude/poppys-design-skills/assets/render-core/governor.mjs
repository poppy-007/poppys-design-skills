// render-core/governor.mjs: keeps a heavy scene smooth on any device.
// Watches frame times; lowers render resolution when frames are slow, raises it when there is
// headroom, and hands over to a fallback when even the lowest resolution can't keep up.
// Publishes its state on window.__iwmQuality so check-page and replay can report it.
//
//   const gov = createGovernor({ apply: (s) => gpu.setScale(s), onFallback: () => useFlat() });
//   function frame(now) { gov.tick(now); ... }

export function createGovernor({
  apply = () => {},
  onFallback = () => {},
  target = 55,          // fps we aim for
  floor = 24,           // below this at the minimum scale for `patience` seconds -> fallback
  min = 0.4, max = 1, start = 1,
  step = 0.15,
  patience = 2.5,       // seconds of sustained trouble before a fallback
  settle = 0.6,         // seconds between changes, so it doesn't hunt
  software = false,     // pass gpu.caps.software: start low on software renderers
} = {}) {
  let scale = software ? Math.max(min, 0.5) : start;
  let ema = 1000 / 60, last = 0, since = 0, troubled = 0, fellBack = false, frames = 0;
  const state = { scale, fps: 60, fellBack, changes: 0, software };
  if (typeof window !== 'undefined') window.__iwmQuality = state;
  apply(scale);

  function tick(now) {
    if (!last) { last = now; return state; }
    const dt = Math.min(250, now - last); last = now;
    if (dt <= 0) return state;
    // hidden tabs and the first frames after load are noisy; skip them
    if (typeof document !== 'undefined' && document.hidden) return state;
    frames++;
    ema += (dt - ema) * 0.08;
    const fps = 1000 / ema;
    state.fps = Math.round(fps);
    if (fellBack || frames < 20) return state;
    since += dt / 1000;
    if (fps < floor && scale <= min + 1e-3) troubled += dt / 1000; else troubled = Math.max(0, troubled - dt / 2000);
    if (troubled > patience) { fellBack = true; state.fellBack = true; onFallback(state); return state; }
    if (since < settle) return state;
    if (fps < target - 8 && scale > min) { scale = Math.max(min, scale - step); since = 0; state.changes++; apply(scale); }
    else if (fps > target + 3 && scale < max) { scale = Math.min(max, scale + step / 2); since = 0; state.changes++; apply(scale); }
    state.scale = +scale.toFixed(2);
    return state;
  }
  return { tick, state, get scale() { return scale; }, reset() { fellBack = false; state.fellBack = false; troubled = 0; frames = 0; } };
}
