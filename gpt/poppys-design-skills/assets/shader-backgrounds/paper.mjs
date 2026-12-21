// Moving shader backgrounds for plain pages, on Paper Shaders (Apache-2.0, Lost Coast Labs, vendored in
// ../vendor/paper-shaders/). ADD-ON: use only when the brief asks for a moving or textured background
// (see references/paper-shaders.md). One per view.
//
//   import { mountPaper, paperShaders } from "./paper.mjs";
//   const bg = await mountPaper(document.querySelector(".hero"), "mesh-gradient", { preset: "Beach", speed: 0.25 });
//   bg.update({ colors: ["#0b132b", "#1c2541", "#5bc0be"] });   bg.pause(); bg.play(); bg.destroy();
//
// The element gets the canvas behind its own content (Paper's stylesheet: isolation + canvas at z-index -1).
// Give the element a CSS background too: it is what shows with no WebGL2, before the first frame, and in print.
// Reduced motion: the shader renders one still frame (speed 0) and follows changes to the setting.
// Off screen or in a hidden tab the shader stops drawing by itself (Paper's IntersectionObserver).
import SPEC from "./spec.mjs";

const VENDOR = new URL("../vendor/paper-shaders/paper-shaders.mjs", import.meta.url).href;
let lib = null;
const load = (url) => (lib ??= import(url || VENDOR));

/** Every shader with its description and preset names. */
export const paperShaders = () => Object.entries(SPEC).map(([name, s]) => ({ name, description: s.d, presets: s.p.map((p) => p.name), image: "u_image" in s.u }));

const hasWebGL2 = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };

async function toImage(src) {
  if (!src) return undefined;
  if (src instanceof HTMLImageElement) { if (!src.complete) await src.decode().catch(() => {}); return src; }
  const img = new Image(); img.crossOrigin = "anonymous"; img.src = src;
  await img.decode(); return img;
}

async function uniformsFor(P, name, params) {
  const s = SPEC[name], u = {};
  for (const [uni, [kind, key, map]] of Object.entries(s.u)) {
    const v = params[key];
    if (kind === "colors") u[uni] = (v || []).map(P.getShaderColorFromString);
    else if (kind === "count") u[uni] = (v || []).length;
    else if (kind === "color") u[uni] = P.getShaderColorFromString(v);
    else if (kind === "enum") u[uni] = P[map][v] ?? 0;
    else if (kind === "noise") u[uni] = P.getShaderNoiseTexture();
    else if (kind === "bool") u[uni] = Boolean(v);
    else if (uni === "u_image") {
      let src = v;
      // Liquid Metal and Gem Smoke trace a shape out of the picture first, as the React components do
      if (src && name === "liquid-metal") src = URL.createObjectURL((await P.toProcessedLiquidMetal(src)).pngBlob);
      if (src && name === "gem-smoke") src = URL.createObjectURL((await P.toProcessedGemSmoke(src)).pngBlob);
      u[uni] = await toImage(src || P.emptyPixel);
    } else u[uni] = v;
  }
  if (name === "paper-texture") u.u_noiseTexture = P.getShaderNoiseTexture();
  for (const k of Object.keys(u)) if (u[k] === undefined) delete u[k];
  // textures must have pixels before the first draw
  await Promise.all(Object.values(u).filter((x) => x instanceof HTMLImageElement && !x.complete).map((x) => x.decode().catch(() => {})));
  return u;
}

/**
 * Mount a shader behind an element's content.
 * @param {HTMLElement} el      sized element (the canvas fills it)
 * @param {string} name         shader name, e.g. "mesh-gradient", "grain-gradient", "dithering" (paperShaders() lists them)
 * @param {object} params       { preset: "Beach", ...any parameter of that shader, speed, frame }
 * @param {object} [opts]       { maxPixelCount = 1920*1080*2, minPixelRatio = 1.5, reducedMotion = "auto" | "ignore", vendor,
 *                              contextAttributes (e.g. { preserveDrawingBuffer: true } to read pixels in tests) }
 */
export async function mountPaper(el, name, params = {}, opts = {}) {
  const s = SPEC[name];
  if (!s) throw new Error(`Unknown Paper shader "${name}". Known: ${Object.keys(SPEC).join(", ")}`);
  const preset = s.p.find((p) => p.name.toLowerCase() === String(params.preset || "default").toLowerCase()) || s.p[0];
  let current = { ...preset.params, ...params }; delete current.preset;
  if (!hasWebGL2()) { el.classList.add("paper-fallback"); return { fallback: true, update() {}, pause() {}, play() {}, destroy() { el.classList.remove("paper-fallback"); } }; }
  const P = await load(opts.vendor);
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => opts.reducedMotion !== "ignore" && mq.matches;
  let paused = false;
  const speed = () => (paused || still() ? 0 : current.speed ?? 0);
  const mount = new P.ShaderMount(el, P[s.f], await uniformsFor(P, name, current), opts.contextAttributes, speed(), current.frame ?? 0,
    opts.minPixelRatio ?? 1.5, opts.maxPixelCount ?? 1920 * 1080 * 2, "u_image" in s.u ? ["u_image"] : []);
  const onMotion = () => mount.setSpeed(speed());
  mq.addEventListener("change", onMotion);
  el.dataset.paperShaderName = name;
  return {
    fallback: false,
    mount,
    async update(next) { current = { ...current, ...next }; mount.setUniforms(await uniformsFor(P, name, current)); mount.setSpeed(speed()); if (next.frame != null) mount.setFrame(next.frame); },
    pause() { paused = true; mount.setSpeed(0); },
    play() { paused = false; mount.setSpeed(speed()); },
    destroy() { mq.removeEventListener("change", onMotion); mount.dispose(); el.querySelector(":scope > canvas")?.remove(); delete el.dataset.paperShaderName; },
  };
}
