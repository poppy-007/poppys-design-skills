// render-core/text-texture.mjs: put real page text inside a WebGL scene so objects can bend it,
// while the DOM keeps the accessible copy. The element's own computed font, weight, colour and
// size are used, so the texture matches the type system; it redraws on resize and font load.
//
//   const word = textTexture(gpu, document.querySelector('.hero-word'), { hideDom: true });
//   // shader: sample word.tex at (px - rect.xy)/rect.zw ; word.rect() gives buffer-px rect
//   word.set('Analyst');

export function textTexture(gpu, el, { hideDom = true, pad = 0.1, maxSide = 2048 } = {}) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const tex = gpu.texture(canvas.width ? canvas : null, { w: 1, h: 1, mipmap: true });
  let text = el.textContent.trim();
  let box = { x: 0, y: 0, w: 1, h: 1 };
  if (hideDom) { el.style.color = 'transparent'; el.style.webkitTextStrokeColor = 'transparent'; }

  let dead = false;
  function draw() {
    if (dead) return;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const scale = Math.min(2, maxSide / Math.max(1, r.width * (1 + pad * 2)));
    canvas.width = Math.max(2, Math.round(r.width * (1 + pad * 2) * scale));
    canvas.height = Math.max(2, Math.round(r.height * (1 + pad * 2) * scale));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * scale}px ${cs.fontFamily}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff'; // tint in the shader, so one texture serves every theme
    if ('letterSpacing' in ctx) ctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : `${parseFloat(cs.letterSpacing) * scale}px`;
    const w = ctx.measureText(text).width, fit = Math.min(1, (canvas.width * 0.98) / Math.max(1, w));
    ctx.save(); ctx.translate(canvas.width / 2, canvas.height / 2); ctx.scale(fit, fit); ctx.fillText(text, 0, 0); ctx.restore();
    tex.update(canvas);
    box = { padX: r.width * pad, padY: r.height * pad };
  }
  const ro = new ResizeObserver(draw); ro.observe(el);
  document.fonts?.ready.then(draw);
  draw();

  return {
    tex,
    set(t) { if (t === text) return; text = t; el.textContent = t; draw(); }, // change the words: reuse, never re-attach
    // [x, y, w, h] in drawing-buffer px, bottom-left origin, including padding
    rect() {
      const r = el.getBoundingClientRect(), d = gpu.size.dpr;
      const x = (r.left - box.padX) * d, w = (r.width + box.padX * 2) * d, h = (r.height + box.padY * 2) * d;
      const y = gpu.size.h - (r.bottom + box.padY) * d;
      return [x, y, w, h];
    },
    dispose() { dead = true; ro.disconnect(); tex.dispose(); if (hideDom) el.style.color = ''; },
  };
}

// GLSL helper: sample the text at buffer px given the rect from rect().
export const TEXT_SAMPLE = /* glsl */ `
float textMask(sampler2D t, vec4 rect, vec2 px){
  vec2 uv = (px - rect.xy)/rect.zw;
  if(any(lessThan(uv, vec2(0))) || any(greaterThan(uv, vec2(1)))) return 0.;
  return texture(t, vec2(uv.x, 1. - uv.y)).a;
}`;
