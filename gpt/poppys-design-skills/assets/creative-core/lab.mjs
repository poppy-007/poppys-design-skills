import { entries, scene } from "./scenes.mjs";
import { createFixedStepper } from "./physics.mjs";
import { clamp } from "./systems.mjs";
const $ = (s) => document.querySelector(s),
  screen = $("#screen"),
  c = screen.getContext("2d", { willReadFrequently: true });
const svg = $("path"),
  gpu = document.createElement("canvas");
gpu.width = 600;
gpu.height = 360;
const fmt = (i) => String(i + 1).padStart(2, "0");
let current,
  sim,
  clock,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
  testing = false,
  last = 0,
  active = null;
const p = { x: 400, y: 240, down: false };
const home = () => {
  active = null;
  Object.assign(p, { x: 400, y: 240, down: false });
};
const nav = $("nav");
const buttons = entries.map(([id, title], i) => {
  const group = {
    0: "Physics",
    12: "Objects",
    18: "Materials",
    22: "Effects",
    28: "Combined",
  }[i];
  if (group) {
    const h = document.createElement("h2");
    h.textContent = group;
    nav.append(h);
  }
  const b = document.createElement("button");
  b.innerHTML = "<span>" + fmt(i) + "</span>" + title;
  b.onclick = () => openScene(i);
  nav.append(b);
  return b;
});
function render() {
  sim.render(c, svg);
  $("#status").textContent =
    current === 4
      ? sim.sys.points.length +
        (sim.sys.points.length === 1 ? " body" : " bodies") +
        " · mass " +
        sim.sys.points.reduce((m, q) => m + q.mass, 0).toFixed(4)
      : "ARROW KEYS TO MOVE   /   SPACE TO RELEASE";
}
function pause(value) {
  paused = value;
  $("#pause").textContent = paused ? "Play" : "Pause";
  last = 0;
}
function openScene(i) {
  if (testing) return;
  current = (i + entries.length) % entries.length;
  const [id, title, tip] = entries[current];
  $("#panel").hidden = false;
  $("#report").hidden = true;
  $("#check").textContent = "Check all";
  $("h1").textContent = title;
  $("#tip").textContent = tip;
  $("#index").textContent = fmt(current) + " / " + entries.length;
  buttons.forEach((b, i) =>
    b.setAttribute("aria-pressed", String(i === current)),
  );
  buttons[current].scrollIntoView({ block: "nearest", inline: "nearest" });
  sim?.dispose();
  sim = null;
  home();
  svg.removeAttribute("d");
  last = 0;
  c.fillStyle = "#111725";
  c.fillRect(0, 0, 800, 480);
  try {
    sim = scene(id, gpu);
    clock = createFixedStepper((dt) => sim.step(dt, p), {
      hz: id === "ink" ? 60 : 120,
    });
    render();
  } catch (e) {
    $("#status").textContent = e.message + " · Choose another experiment.";
    console.error(e);
  }
}
function frame(now) {
  if (sim && !testing && !paused && !document.hidden && $("#report").hidden) {
    try {
      if (last) clock.advance((now - last) / 1000);
      render();
    } catch (e) {
      pause(true);
      $("#status").textContent = e.message;
    }
    last = now;
  }
  requestAnimationFrame(frame);
}
function move(e) {
  if (active !== e.pointerId) return;
  const r = screen.getBoundingClientRect();
  p.x = clamp((800 * (e.clientX - r.left)) / r.width, 0, 800);
  p.y = clamp((480 * (e.clientY - r.top)) / r.height, 0, 480);
  if (!testing && sim && (paused || e.type === "pointerdown")) {
    clock.advance(paused ? 0.05 : clock.dt);
    render();
  }
}
screen.onpointerdown = (e) => {
  if (active !== null) return;
  active = e.pointerId;
  p.down = true;
  if (e.isTrusted) screen.setPointerCapture(active);
  move(e);
};
screen.onpointermove = move;
function release(e) {
  if (e && e.pointerId !== active) return;
  p.down = false;
  active = null;
}
screen.onlostpointercapture =
  screen.onpointercancel =
  screen.onpointerup =
    release;
window.addEventListener("blur", () => release());
screen.onkeydown = (e) => {
  if (e.key === " ") {
    e.preventDefault();
    release();
    return;
  }
  if (!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  if (!p.down) {
    p.down = true;
    clock.advance(0.02);
  }
  p.x = clamp(
    p.x + 24 * ((e.key === "ArrowRight") - (e.key === "ArrowLeft")),
    0,
    800,
  );
  p.y = clamp(
    p.y + 24 * ((e.key === "ArrowDown") - (e.key === "ArrowUp")),
    0,
    480,
  );
  if (paused) {
    clock.advance(0.05);
    render();
  }
};
$("#pause").onclick = () => pause(!paused);
$("#reset").onclick = () => openScene(current);
$("#prev").onclick = () => openScene(current - 1);
$("#next").onclick = () => openScene(current + 1);
gpu.addEventListener("webglcontextlost", (e) => e.preventDefault());
gpu.addEventListener("webglcontextrestored", () => {
  if (sim?.effect) openScene(current);
});
// Compare a control and gesture at the same simulated time. Only the input differs.
function gesture(type, x, y) {
  const r = screen.getBoundingClientRect();
  screen.dispatchEvent(
    new PointerEvent(type, {
      pointerId: 7,
      clientX: r.left + (x * r.width) / 800,
      clientY: r.top + (y * r.height) / 480,
    }),
  );
}
const pixels = () => c.getImageData(0, 0, 800, 480).data;
function diff(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i += 4)
    if (
      Math.abs(a[i] - b[i]) +
        Math.abs(a[i + 1] - b[i + 1]) +
        Math.abs(a[i + 2] - b[i + 2]) >
      15
    )
      n++;
  return n;
}
function verify(id, thumb) {
  const test = scene(id, gpu);
  try {
    const idle = { x: 400, y: 240, down: false },
      dt = id === "ink" ? 1 / 60 : 1 / 120;
    const steps = Math.round(0.5 / dt);
    const step = (s, input) => {
      for (let j = 0; j < steps; j++) s.step(dt, input);
    };
    const draw = (s) => {
      s.render(c, svg);
      if (s.effect && s.effect.gl.getError()) throw Error("GL error");
      return pixels();
    };
    const init = draw(test);
    const initialPath = svg.getAttribute("d");
    step(test, idle);
    const control = draw(test);
    const active = scene(id, gpu);
    try {
      if (diff(init, draw(active))) throw Error("Reset mismatch");
      home();
      gesture("pointerdown", 400, 240);
      for (let j = 0; j < steps; j++) {
        const t = j / (steps - 1);
        gesture("pointermove", 400 + t * 172, 240 - t * 115);
        active.step(dt, p);
      }
      const after = draw(active),
        delta = diff(control, after);
      if (id === "svg" && svg.getAttribute("d") === initialPath)
        throw Error("Path unchanged");
      if (delta < 25) throw Error("No visible input response");
      if (id === "split" && active.sys.points.length !== 2)
        throw Error("Split failed");
      thumb.getContext("2d").drawImage(screen, 0, 0, thumb.width, thumb.height);
      gesture("pointerup", 572, 125);
      if (p.down) throw Error("Release failed");
      if (id === "split") {
        gesture("pointerdown", 572, 125);
        active.step(dt, p);
        gesture("pointermove", 400, 240);
        active.step(dt, p);
        gesture("pointercancel", 400, 240);
        if (active.sys.points.length !== 1 || p.down)
          throw Error("Rejoin failed");
      }
      step(active, p);
      draw(active);
      if (active.effect) {
        // Align four flat swatches with UV quadrants. Avoid comparing resampled halftone dots.
        const colors = ["#ff0000", "#00ff00", "#0000ff", "#ffffff"];
        for (let i = 0; i < 4; i++) {
          c.fillStyle = colors[i];
          c.fillRect((i % 2) * 400, (i >> 1) * 240, 400, 240);
        }
        const expected = pixels();
        active.effect.upload(screen);
        active.effect.draw({ amount: 0 });
        c.drawImage(gpu, 0, 0, 800, 480);
        const actual = pixels();
        if (active.effect.gl.getError()) throw Error("GL upload failed");
        for (let y = 30; y < 480; y += 60)
          for (let x = 50; x < 800; x += 100)
            for (let j = 0; j < 3; j++) {
              const k = (y * 800 + x) * 4 + j;
              if (Math.abs(actual[k] - expected[k]) > 2)
                throw Error("Texture orientation or color mismatch");
            }
      }
      return delta;
    } finally {
      active.dispose();
    }
  } finally {
    test.dispose();
    home();
    svg.removeAttribute("d");
  }
}
$("#check").onclick = async () => {
  if (testing) return;
  if (!$("#report").hidden) {
    openScene(current);
    return;
  }
  testing = true;
  $("#panel").inert = true;
  sim?.dispose();
  sim = null;
  $("#check").disabled = true;
  $("#cards").replaceChildren();
  $("#report").hidden = false;
  let pass = 0;
  for (const [i, [id, title]] of entries.entries()) {
    $("#summary").textContent = $("#check").textContent =
      "Checking " + fmt(i) + " / " + entries.length + "…";
    const b = document.createElement("button"),
      thumb = document.createElement("canvas"),
      label = document.createElement("span");
    thumb.width = 320;
    thumb.height = 192;
    b.append(thumb, label);
    $("#cards").append(b);
    b.onclick = () => openScene(i);
    await new Promise((r) => requestAnimationFrame(r));
    try {
      const delta = verify(id, thumb);
      label.textContent = "✓ " + title + " · " + delta.toLocaleString() + " px";
      pass++;
    } catch (e) {
      b.className = "fail";
      label.textContent = title + " · " + e.message;
      console.error(id, e);
    }
  }
  $("#panel").inert = false;
  $("#panel").hidden = true;
  $("#summary").textContent =
    pass +
    " / " +
    entries.length +
    " passed. Each count shows the pixels changed by the same drag compared with idle motion. Select a study to open it.";
  $("#check").textContent = "Back to lab";
  $("#check").disabled = false;
  testing = false;
  window.scrollTo(0, 0);
};
pause(paused);
openScene(
  Math.max(
    0,
    entries.findIndex(([id]) => id === location.hash.slice(1)),
  ),
);
requestAnimationFrame(frame);
