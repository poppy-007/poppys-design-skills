// UI sound add-on (references/ui-sound.md). Off until the visitor turns it on, one visible toggle,
// remembered per visitor, never plays on load or while the tab is hidden.
// Sounds: Bencho's 30 Web Audio sounds (MIT, assets/vendor/bencho-sounds), no audio files.
//
//   import { createUISound } from "./ui-sound.mjs";
//   const sound = createUISound({ toggle: document.querySelector("#sound") });
//   sound.bind(document.querySelector("#save"), "paid");        // plays on click, when sound is on
//   sound.play("tick", { pitch: 1 + i * 0.06 });                  // a rising row
//
// Roles (pick one sound per role and keep it for the whole site):
//   select tick · glint · clack     toggle latch        success paid · landed    error buzz · bump
//   notify beacon · perk · hail     move whisk · glide · step · drift · toss      remove crinkle · plop
import { play as rawPlay, SOUND_NAMES } from "../vendor/bencho-sounds/sounds.mjs";

export { SOUND_NAMES };

export function createUISound({ toggle = null, storageKey = "iwm-sound", volume = 0.6, defaultOn = false, confirm = "latch" } = {}) {
  const read = () => { try { const v = localStorage.getItem(storageKey); return v === null ? null : v === "1"; } catch { return null; } };
  const write = (v) => { try { localStorage.setItem(storageKey, v ? "1" : "0"); } catch {} };
  let on = read() ?? defaultOn;
  const last = new Map();
  const offs = [];

  function sync() {
    if (!toggle) return;
    toggle.setAttribute("aria-pressed", String(on));
    if (!toggle.getAttribute("aria-label") && !toggle.textContent.trim()) toggle.setAttribute("aria-label", "Sound");
    toggle.dataset.sound = on ? "on" : "off";
  }
  function play(name, o = {}) {
    if (!on || document.hidden || !SOUND_NAMES.includes(name)) return;
    const now = performance.now();
    if (now - (last.get(name) || 0) < (o.gap ?? 60)) return; // a held key or a fast drag doesn't machine-gun
    last.set(name, now);
    rawPlay(name, { volume: volume * (o.volume ?? 1), pitch: o.pitch ?? 1 });
  }
  function set(v) { on = !!v; write(on); sync(); if (on && confirm) { last.clear(); play(confirm); } }
  function bind(el, name, event = "click", o) {
    if (!el) return () => {};
    const h = () => play(name, o);
    el.addEventListener(event, h);
    const off = () => el.removeEventListener(event, h);
    offs.push(off); return off;
  }
  if (toggle) {
    const h = () => set(!on);
    toggle.addEventListener("click", h);
    offs.push(() => toggle.removeEventListener("click", h));
    sync();
  }
  return { play, set, get: () => on, bind, destroy: () => offs.splice(0).forEach((f) => f()) };
}
