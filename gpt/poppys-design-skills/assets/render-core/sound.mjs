// render-core/sound.mjs: small synthesised interaction sounds, no audio files. Off until the
// visitor turns it on (and only ever after a gesture), one master bus through a compressor and a
// gentle low-pass so nothing clips or hisses, and a rate limit so a fast drag can't machine-gun.
//
//   const sfx = createSound();
//   button.onclick = () => sfx.toggle();          // wire to a visible mute button with aria-pressed
//   sfx.play('poke', { pitch: 1.1 });             // poke pop plop swap tick click whoosh success error hum
//   sfx.hum(true, { pitch: .8 });                 // an optional bed tone, e.g. while dragging

export function createSound({ volume = 0.7, maxPerSecond = 14 } = {}) {
  let ctx = null, bus = null, noise = null, on = false, hum = null;
  const recent = [];
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.15;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    bus = ctx.createGain(); bus.gain.value = volume;
    bus.connect(comp).connect(lp).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const ch = noise.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  function slot() {
    const t = ctx.currentTime;
    while (recent.length && recent[0] < t - 1) recent.shift();
    if (recent.length >= maxPerSecond) return null;
    recent.push(t); return t + 0.005;
  }
  function env(g, t, peak, a, d) { g.setValueAtTime(0, t); g.linearRampToValueAtTime(peak, t + a); g.exponentialRampToValueAtTime(Math.max(1e-4, peak * 0.004), t + a + d); }
  function tone(t, { f, to, dur, peak = 0.2, type = 'sine', at = 0, attack = 0.006 }) {
    const o = ctx.createOscillator(), g = ctx.createGain(); const s = t + at;
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + dur * 0.8);
    env(g.gain, s, peak, attack, dur); o.connect(g).connect(bus); o.start(s); o.stop(s + attack + dur + 0.05);
  }
  function puff(t, { f, to, dur, peak = 0.12, q = 1.4, at = 0 }) {
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); const s = t + at;
    src.buffer = noise; bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f, s); if (to) bp.frequency.exponentialRampToValueAtTime(to, s + dur);
    env(g.gain, s, peak, 0.004, dur); src.connect(bp).connect(g).connect(bus); src.start(s, Math.random() * 0.5); src.stop(s + dur + 0.05);
  }
  const VOICES = {
    poke: (t, p) => { tone(t, { f: 300 * p, to: 120 * p, dur: 0.15 }); tone(t, { f: 110 * p, to: 92 * p, dur: 0.12, peak: 0.08, at: 0.04 }); },
    pop: (t, p) => { tone(t, { f: 180 * p, to: 640 * p, dur: 0.12 }); puff(t, { f: 2400 * p, dur: 0.05, peak: 0.08, q: 2 }); },
    plop: (t, p) => { tone(t, { f: 520 * p, to: 150 * p, dur: 0.2 }); },
    swap: (t, p) => { tone(t, { f: 260 * p, to: 420 * p, dur: 0.12, peak: 0.12 }); tone(t, { f: 420 * p, to: 640 * p, dur: 0.12, peak: 0.1, at: 0.09 }); },
    tick: (t, p) => { tone(t, { f: 1800 * p, dur: 0.025, peak: 0.06, type: 'triangle' }); },
    click: (t, p) => { puff(t, { f: 3200 * p, dur: 0.03, peak: 0.1, q: 3 }); tone(t, { f: 900 * p, to: 500 * p, dur: 0.04, peak: 0.06 }); },
    whoosh: (t, p) => { puff(t, { f: 400 * p, to: 2600 * p, dur: 0.35, peak: 0.1, q: 0.8 }); },
    success: (t, p) => { [523, 659, 784].forEach((f, i) => tone(t, { f: f * p, dur: 0.22, peak: 0.09, at: i * 0.07 })); },
    error: (t, p) => { tone(t, { f: 220 * p, to: 180 * p, dur: 0.18, peak: 0.12, type: 'triangle' }); tone(t, { f: 200 * p, to: 160 * p, dur: 0.2, peak: 0.1, type: 'triangle', at: 0.12 }); },
  };
  return {
    get on() { return on; },
    toggle(force) {
      on = force ?? !on;
      if (on) { if (!ctx) build(); if (ctx.state === 'suspended') ctx.resume(); bus.gain.setTargetAtTime(volume, ctx.currentTime, 0.03); }
      else if (ctx) { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.03); if (hum) this.hum(false); }
      return on;
    },
    play(name, { pitch = 1 } = {}) {
      if (!on || !ctx || !VOICES[name]) return;
      const t = slot(); if (t == null) return;
      VOICES[name](t, pitch * (0.96 + Math.random() * 0.08));
    },
    hum(state, { pitch = 1 } = {}) {
      if (!ctx) return;
      if (state && on && !hum) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 78 * pitch; g.gain.value = 0; o.connect(g).connect(bus); o.start(); g.gain.setTargetAtTime(0.06, ctx.currentTime, 0.1); hum = { o, g }; }
      else if (!state && hum) { const h = hum; hum = null; h.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); h.o.stop(ctx.currentTime + 0.5); }
    },
    voices: Object.keys(VOICES),
  };
}
