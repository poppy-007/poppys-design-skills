import { studies, frame } from "./studies.mjs";
import { gsap, ScrollTrigger } from "./runtime.mjs";
const $ = (s) => document.querySelector(s),
  stage = $("#stage"),
  nav = $("nav");
let current = 0,
  active,
  testing = false,
  group = "",
  scope;
const buttons = studies.map((study, i) => {
  if (group !== study.group) {
    group = study.group;
    const h = document.createElement("h2");
    h.textContent = group;
    nav.append(h);
  }
  const b = document.createElement("button");
  b.textContent = study.title;
  b.onclick = () => open(i);
  nav.append(b);
  return b;
});
function cleanup() {
  active?.dispose();
  active = null;
  scope?.revert();
  scope = null;
  stage.replaceChildren();
}
function open(i, { report = false } = {}) {
  if (testing && !report) return;
  if (!testing) $("#cards").replaceChildren();
  cleanup();
  current = (i + studies.length) % studies.length;
  const study = studies[current];
  $("main").hidden = false;
  $("#report").hidden = true;
  $("h1").textContent = study.title;
  $("#detail").textContent = study.detail;
  buttons.forEach((b, index) =>
    b.setAttribute("aria-pressed", String(index === current)),
  );
  if (!testing)
    buttons[current].scrollIntoView({ block: "nearest", inline: "nearest" });
  $("#status").textContent =
    study.group +
    " · " +
    (current + 1) +
    " / " +
    studies.length +
    " · GSAP " +
    gsap.version;
  try {
    scope = gsap.context(() => {
      active = study.mount(stage);
    }, stage);
  } catch (e) {
    $("#status").textContent = e.message;
    console.error(e);
  }
}
function snapshot() {
  const visual = stage.querySelector(".visual");
  if (!visual) return null;
  const clone = visual.cloneNode(true);
  if (visual.querySelector("canvas")) {
    const original = visual.querySelector("canvas"),
      copy = clone.querySelector("canvas");
    try {
      const img = document.createElement("img");
      img.src = active?.capture ? active.capture() : original.toDataURL();
      img.style.cssText = "width:100%;height:100%;object-fit:cover";
      copy.replaceWith(img);
    } catch {}
  }
  // Resize a full-size clone with a CSS transform so its original layout survives.
  const rect = visual.getBoundingClientRect();
  clone.style.width = rect.width + "px";
  clone.style.height = rect.height + "px";
  clone.style.transformOrigin = "top left";
  const sourceScroll = visual.querySelector(".scroller"),
    targetScroll = clone.querySelector(".scroller");
  const scrollTop = sourceScroll?.scrollTop || 0;
  const wrapper = document.createElement("div");
  wrapper.className = "snapshot";
  wrapper.append(clone);
  return {
    wrapper,
    fit() {
      const scale = wrapper.clientWidth / rect.width;
      clone.style.transform = "scale(" + scale + ")";
      wrapper.style.height = Math.round(rect.height * scale) + "px";
      if (sourceScroll && targetScroll) targetScroll.scrollTop = scrollTop;
    },
  };
}
async function run(single = false) {
  if (testing) return;
  testing = true;
  const original = current,
    results = [];
  const indices = single ? [current] : studies.map((_, i) => i);
  $("#run").disabled = true;
  stage.getRootNode().documentElement.scrollTop = 0;
  for (const i of indices) {
    open(i, { report: true });
    $("#run").textContent = "Checking " + (i + 1) + " / " + studies.length;
    await frame();
    let result, error;
    try {
      if (!active) throw Error("Mount failed");
      result = await active.test();
      await frame();
    } catch (e) {
      error = e.message;
      console.error(studies[i].id, e);
    }
    results.push({ i, result, error, preview: snapshot() });
  }
  cleanup();
  testing = false;
  current = original;
  $("main").hidden = true;
  $("#report").hidden = false;
  $("#cards").replaceChildren();
  for (const { i, result, error, preview } of results) {
    const card = document.createElement("div");
    card.className = "result " + (error ? "fail" : "pass");
    const b = document.createElement("button");
    b.className = "label";
    b.textContent = (error ? "× " : "✓ ") + studies[i].title;
    const small = document.createElement("small");
    small.textContent = error || result;
    b.append(small);
    b.onclick = () => open(i);
    if (preview) card.append(preview.wrapper);
    card.append(b);
    $("#cards").append(card);
    preview?.fit();
  }
  const passed = results.filter((r) => !r.error).length;
  $("#summary").textContent =
    passed +
    " / " +
    indices.length +
    " passed. Each experiment checked its rendered state and specific input behavior.";
  $("#run").textContent = "Check all";
  $("#run").disabled = false;
  window.scrollTo(0, 0);
}
$("#run").onclick = () => run();
$("#check-study").onclick = () => run(true);
$("#reset").onclick = () => open(current);
$("#previous").onclick = () => open(current - 1);
$("#next").onclick = () => open(current + 1);
$("#back").onclick = () => open(current);
addEventListener("pagehide", cleanup);
open(
  Math.max(
    0,
    studies.findIndex((s) => s.id === location.hash.slice(1)),
  ),
);
