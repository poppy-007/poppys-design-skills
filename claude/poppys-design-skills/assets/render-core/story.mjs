// render-core/story.mjs: one controller for a page that changes with scroll. Sections declare a
// theme; the controller works out where the reader is, blends the theme across section edges,
// and hands ONE state object to everything that should follow it: CSS variables, the browser's
// theme colour, the favicon, a WebGL scene, SVG. Plus liquid section edges and a liquid colour
// wipe for theme changes that aren't scroll-driven.
//
//   const story = createStory({ themes: { pink: { bg: '#ffb8d1', ink: '#4a0f2b', accent: '#ff4f8b' }, ... },
//                               favicon: (t) => `<svg ...fill="${t.accent}"/>` });
//   // in your one rAF loop:
//   const s = story.update();   // s.id, s.index, s.progress, s.theme.hex.bg, s.theme.lin.bg, s.velocity, s.anchor
//
// Sections: <section data-theme="pink" data-anchor=".seat"> ; anchor = the element an object should sit on.

const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const toLin = (c) => c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const rgbToHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const mixRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const smooth = (t) => t * t * (3 - 2 * t);

export function createStory({
  root = document,
  selector = '[data-theme]',
  themes,
  blendZone = 0.18,      // fraction of the viewport over which colours cross-fade at an edge
  line = 0.5,            // the reading line, as a fraction of viewport height
  cssPrefix = '--story-',
  favicon = null,        // (themeHex) => svg string
  themeColorKey = 'bg',
  write = true,          // write CSS vars / meta / favicon
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
} = {}) {
  let sections = [...root.querySelectorAll(selector)];
  const rgb = Object.fromEntries(Object.entries(themes).map(([k, t]) => [k, Object.fromEntries(Object.entries(t).map(([n, v]) => [n, hexToRgb(v)]))]));
  let lastY = scrollY, vel = 0, lastFav = '', lastMeta = '';
  const meta = document.querySelector('meta[name="theme-color"]') || Object.assign(document.head.appendChild(document.createElement('meta')), { name: 'theme-color' });
  const link = document.querySelector('link[rel="icon"]') || Object.assign(document.head.appendChild(document.createElement('link')), { rel: 'icon' });
  const state = { id: null, index: 0, progress: 0, el: null, anchor: null, anchorRect: null, velocity: 0, theme: { hex: {}, lin: {} }, blend: 0 };

  function update(dt = 1 / 60) {
    const vh = innerHeight, mid = vh * line;
    // reads first
    const rects = sections.map((s) => s.getBoundingClientRect());
    let i = rects.findIndex((r) => r.top <= mid && r.bottom > mid);
    if (i < 0) i = mid < rects[0]?.top ? 0 : sections.length - 1;
    const r = rects[i], el = sections[i];
    const progress = Math.max(0, Math.min(1, (mid - r.top) / Math.max(1, r.height)));
    const anchorSel = el.dataset.anchor;
    const anchor = anchorSel ? el.querySelector(anchorSel) : null;
    const anchorRect = anchor ? anchor.getBoundingClientRect() : null;
    vel += ((scrollY - lastY) / Math.max(dt, 1e-3) - vel) * 0.2; lastY = scrollY;
    // blend toward the neighbour when the reading line is near an edge
    const zone = vh * blendZone;
    let other = i, t = 0;
    if (i + 1 < sections.length && r.bottom - mid < zone) { other = i + 1; t = 0.5 - (r.bottom - mid) / zone / 2; }
    else if (i > 0 && mid - r.top < zone) { other = i - 1; t = 0.5 - (mid - r.top) / zone / 2; }
    t = reduced ? 0 : smooth(Math.max(0, Math.min(0.5, t)) * 2) / 2;
    const a = rgb[el.dataset.theme] || Object.values(rgb)[0], b = rgb[sections[other].dataset.theme] || a;
    for (const key of Object.keys(a)) { const c = mixRgb(a[key], b[key] || a[key], t); state.theme.hex[key] = rgbToHex(c); state.theme.lin[key] = toLin(c); }
    // the section boundary currently on screen (for a liquid edge in a WebGL backdrop)
    let edge = null;
    for (let j = 1; j < sections.length; j++) if (rects[j].top > 0 && rects[j].top < vh) { const above = rgb[sections[j - 1].dataset.theme], below = rgb[sections[j].dataset.theme]; if (above && below) edge = { y: rects[j].top, above: Object.fromEntries(Object.entries(above).map(([k, c]) => [k, rgbToHex(c)])), below: Object.fromEntries(Object.entries(below).map(([k, c]) => [k, rgbToHex(c)])) }; break; }
    // the colour filling the screen where there is no edge: the section at the top of the viewport
    const topIdx = rects.findIndex((q) => q.bottom > 0);
    const screen = rgb[sections[Math.max(0, edge ? sections.indexOf(sections.find((s, j) => j > 0 && rects[j].top > 0 && rects[j].top < vh)) - 1 : topIdx)]?.dataset.theme];
    Object.assign(state, { id: el.id || el.dataset.theme, index: i, progress, el, anchor, anchorRect, velocity: vel, blend: t, edge, screen: screen ? Object.fromEntries(Object.entries(screen).map(([k, c]) => [k, rgbToHex(c)])) : null });
    // writes after
    if (write) {
      const rs = document.documentElement.style;
      for (const [k, v] of Object.entries(state.theme.hex)) rs.setProperty(cssPrefix + k, v);
      const themeHex = rgbToHex(a[themeColorKey] || Object.values(a)[0]);
      if (themeHex !== lastMeta) { meta.content = themeHex; lastMeta = themeHex; }
      if (favicon && el.dataset.theme !== lastFav) { lastFav = el.dataset.theme; link.type = 'image/svg+xml'; link.href = 'data:image/svg+xml,' + encodeURIComponent(favicon(Object.fromEntries(Object.entries(a).map(([k, c]) => [k, rgbToHex(c)])))); }
    }
    return state;
  }
  return { update, state, refresh() { sections = [...root.querySelectorAll(selector)]; } };
}

// Liquid section edges: a wavy SVG lip on top of each section, filled with that section's colour,
// that wobbles harder the faster the reader scrolls. Call edges.update(state.velocity, time).
export function liquidEdges(sections, { height = 48, colour = (s) => getComputedStyle(s).getPropertyValue('--sec-bg') || 'currentColor', reduced = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) {
  const lips = [...sections].slice(1).map((s) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 100 ${height}`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    Object.assign(svg.style, { position: 'absolute', left: 0, right: 0, top: `-${height - 1}px`, width: '100%', height: `${height}px`, pointerEvents: 'none', overflow: 'visible' });
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', colour(s).trim() || 'currentColor');
    svg.append(path); if (getComputedStyle(s).position === 'static') s.style.position = 'relative'; s.prepend(svg);
    return { s, path, amp: 0 };
  });
  return {
    update(velocity = 0, time = 0) {
      for (const l of lips) {
        const target = reduced ? 0.3 : Math.min(1, 0.25 + Math.abs(velocity) / 2500);
        l.amp += (target - l.amp) * 0.08;
        const pts = []; const n = 10;
        for (let i = 0; i <= n; i++) { const x = (i / n) * 100; const y = height * (0.55 - 0.4 * l.amp * Math.sin(i * 0.9 + time * (reduced ? 0 : 1.6)) * (0.6 + 0.4 * Math.sin(i * 2.3 + time * 0.7))); pts.push([x, y]); }
        let d = `M0 ${height} L0 ${pts[0][1]}`;
        for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += ` Q${x0} ${y0} ${(x0 + x1) / 2} ${(y0 + y1) / 2}`; }
        d += ` L100 ${pts[n][1]} L100 ${height} Z`;
        l.path.setAttribute('d', d);
      }
    },
  };
}

// A liquid wipe across the whole viewport, for a theme change that isn't scroll-driven (a role
// swap, a mode switch). The new colour floods in from one side with a wobbling front, then the
// page underneath takes the colour and the overlay leaves. Returns a promise.
export function liquidWipe(colour, { from = 'right', duration = 700, apply = () => {}, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) {
  if (reduced) { apply(); return Promise.resolve(); }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  Object.assign(svg.style, { position: 'fixed', inset: 0, width: '100vw', height: '100vh', zIndex: 5, pointerEvents: 'none' });
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('fill', colour); svg.append(path); document.body.append(svg);
  const t0 = performance.now(); let applied = false;
  return new Promise((res) => {
    (function frame(now) {
      const t = Math.min(1, (now - t0) / duration), e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      const front = -20 + e * 140, back = Math.max(-20, -20 + (e - 0.55) * 300);
      const edge = (k) => { const pts = []; for (let y = 0; y <= 100; y += 10) { const x = k + 6 * Math.sin(y * 0.09 + t * 9) * Math.sin(t * Math.PI); pts.push([from === 'right' ? 100 - x : x, y]); } return pts; };
      const f = edge(front), bk = edge(back).reverse();
      const d = 'M' + f.map(([x, y]) => `${x} ${y}`).join(' L') + ' L' + bk.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z';
      path.setAttribute('d', d);
      if (!applied && e > 0.5) { applied = true; apply(); }
      if (t < 1) requestAnimationFrame(frame); else { svg.remove(); res(); }
    })(t0);
  });
}
