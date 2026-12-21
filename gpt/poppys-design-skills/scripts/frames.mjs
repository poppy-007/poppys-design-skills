#!/usr/bin/env node
// Motion capture for cloning an animation (references/motion-clone.md): measure how a reference moves,
// write the numbers down, rebuild, then measure the clone the same way and compare.
//
//   node frames.mjs track <url|file.html> --track ".hero h1,.hero .btn" [--trigger load|scroll|hover|click|none]
//                   [--target "<selector>"] [--duration 2000] [--size 1440x900] [--out .iwm/motion/ref]
//       records every tracked element every frame (position, size, opacity, scale, rotation) from the trigger,
//       then writes track.json, spec.md (start, duration, from -> to, best-fit easing per property) and a frame sheet
//   node frames.mjs video <file.mp4|.webm|.gif> [--fps 12] [--start 0] [--end 3] [--crop w:h:x:y] [--out .iwm/motion/ref]
//       frames and a labelled sheet from a screen recording (needs ffmpeg); read the timings off the sheet
//   node frames.mjs compare <ref/track.json> <clone/track.json> [--tolerance 80]
//       per element and property: start and duration difference (ms), easing family, overshoot; PASS within tolerance
// Capture reference and clone with the same size, trigger, target and duration, or the comparison measures the setup.
// Workflow informed by Reanimate (MIT, github.com/NiazMorshed2007/reanimate); written for this skill.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { launchChromium, serve } from "./browser-runtime.mjs";

const [cmd, ...rest] = process.argv.slice(2);
const opt = (n, d) => { const i = rest.indexOf("--" + n); return i >= 0 ? rest[i + 1] : d; };
const valued = new Set(["track", "trigger", "target", "duration", "size", "out", "fps", "start", "end", "crop", "tolerance", "chrome", "wait"]);
const pos = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && valued.has(rest[i - 1].slice(2))));
const out = opt("out", ".iwm/motion/ref");

const EASES = { // CSS easings as cubic-beziers, plus a spring-like overshoot check done separately
  linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], "ease-in": [0.42, 0, 1, 1], "ease-out": [0, 0, 0.58, 1], "ease-in-out": [0.42, 0, 0.58, 1],
  "out-quint (0.23,1,0.32,1)": [0.23, 1, 0.32, 1], "out-expo (0.16,1,0.3,1)": [0.16, 1, 0.3, 1], "in-out-quart (0.77,0,0.175,1)": [0.77, 0, 0.175, 1], "power2.out (0.33,1,0.68,1)": [0.33, 1, 0.68, 1],
};
function bez([x1, y1, x2, y2], x) { // y at x for a CSS cubic-bezier
  let lo = 0, hi = 1, t = x; for (let k = 0; k < 30; k++) { t = (lo + hi) / 2; const bx = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3; if (bx < x) lo = t; else hi = t; }
  return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3;
}
function analyse(samples, props = ["x", "y", "w", "h", "opacity", "scale", "rotate"]) {
  const rows = [];
  for (const p of props) {
    const v = samples.map((s) => [s.t, s[p]]).filter(([, y]) => Number.isFinite(y)); if (v.length < 3) continue;
    const first = v[0][1], last = v[v.length - 1][1], eps = p === "opacity" || p === "scale" ? 0.005 : p === "rotate" ? 0.2 : 0.5;
    const i0 = v.findIndex(([, y]) => Math.abs(y - first) > eps); if (i0 < 0) continue;
    let i1 = v.length - 1; while (i1 > i0 && Math.abs(v[i1][1] - last) <= eps) i1--;
    const start = v[Math.max(0, i0 - 1)][0], end = v[Math.min(v.length - 1, i1 + 1)][0], span = last - first;
    if (Math.abs(span) <= eps) { rows.push({ prop: p, start: Math.round(start), duration: Math.round(end - start), from: +first.toFixed(3), to: +last.toFixed(3), easing: "returns to start (loop or bounce)", overshoot: 0 }); continue; }
    const seg = v.filter(([t]) => t >= start && t <= end).map(([t, y]) => [(t - start) / (end - start || 1), (y - first) / span]);
    const overshoot = Math.max(0, ...seg.map(([, y]) => y - 1)) * 100;
    // fit start, duration and curve together: slow tails (out-quint, out-expo) look finished long before they are
    const vis = end - start, norm = v.map(([t, y]) => [t, Math.min((y - first) / span, 1)]);
    let best = null;
    for (const [name, b] of Object.entries(EASES)) for (let s = start - 48; s <= start + 8; s += 8) for (let D = vis * 0.8; D <= vis * 2.6; D += vis / 40) {
      let a = 0; for (const [t, y] of norm) { const x = (t - s) / D; a += (y - (x <= 0 ? 0 : x >= 1 ? 1 : bez(b, x))) ** 2; }
      const err = Math.sqrt(a / norm.length); if (!best || err < best.err) best = { name, err, s, D };
    }
    rows.push({ prop: p, start: Math.round(overshoot > 2 ? start : best.s), duration: Math.round(overshoot > 2 ? vis : best.D), visible: Math.round(vis), from: +first.toFixed(3), to: +last.toFixed(3), easing: overshoot > 2 ? `spring-like (overshoot ${overshoot.toFixed(0)}%)` : best.name, fit: +best.err.toFixed(3), overshoot: +overshoot.toFixed(1) });
  }
  return rows;
}

async function sheet(images, labels, file, cols = 6) {
  const browser = await launchChromium({ chrome: opt("chrome", process.env.CHROME_PATH) });
  const page = await browser.newPage({ viewport: { width: 1800, height: 1000 } });
  const html = `<!doctype html><body style="margin:0;background:#111;color:#ddd;font:12px system-ui"><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px">${images.map((f, i) => `<figure style="margin:0"><img style="width:100%;display:block;background:#222" src="data:image/${f.endsWith(".png") ? "png" : "jpeg"};base64,${fs.readFileSync(f).toString("base64")}"><figcaption style="padding:2px 0">${labels[i]}</figcaption></figure>`).join("")}</div></body>`;
  await page.setContent(html); await page.waitForTimeout(200);
  await page.locator("body > div").first().screenshot({ path: file }); await browser.close(); // crop to the grid, no empty canvas
}

async function track() {
  const target = pos[0], sel = opt("track"); if (!target || !sel) { console.error('usage: frames.mjs track <url|file.html> --track "<selectors>" [--trigger load] [--duration 2000]'); process.exit(2); }
  const [w, h] = opt("size", "1440x900").split("x").map(Number), dur = +opt("duration", 2000), trig = opt("trigger", "load"), tgt = opt("target", sel.split(",")[0]);
  let srv = null, url = target; if (!/^https?:/.test(target)) { srv = await serve(target); url = srv.url; }
  const browser = await launchChromium({ chrome: opt("chrome", process.env.CHROME_PATH) });
  fs.mkdirSync(path.join(out, "frames"), { recursive: true });
  const recorder = ({ sels, dur }) => new Promise((res) => {
    const els = sels.map((s) => [s, document.querySelector(s)]); const t0 = performance.now(), samples = Object.fromEntries(sels.map((s) => [s, []]));
    const read = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); let scale = 1, rotate = 0;
      if (cs.transform && cs.transform !== "none") { const m = new DOMMatrixReadOnly(cs.transform); scale = Math.hypot(m.a, m.b); rotate = Math.atan2(m.b, m.a) * 180 / Math.PI; }
      let op = 1; for (let a = e; a; a = a.parentElement) op *= +getComputedStyle(a).opacity;
      return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height, opacity: op, scale, rotate }; };
    const tick = () => { const t = performance.now() - t0; for (const [s, e] of els) if (e) samples[s].push({ t: +t.toFixed(1), ...read(e) }); if (t < dur) requestAnimationFrame(tick); else res(samples); };
    tick();
  });
  async function run(withShots) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const sels = sel.split(",").map((s) => s.trim());
    const nav = page.goto(url, { waitUntil: trig === "load" ? "commit" : "networkidle" }).catch(() => {});
    if (trig === "load") { await page.waitForSelector(sels[0], { state: "attached", timeout: 15000 }).catch(() => {}); } else { await nav; await page.waitForTimeout(+opt("wait", 800)); }
    const box = await page.locator(tgt).first().boundingBox().catch(() => null);
    if (trig === "scroll") await page.evaluate(() => scrollTo(0, 0));
    const rec = withShots ? null : page.evaluate(recorder, { sels, dur });
    if (trig === "hover" && box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
    if (trig === "click" && box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    if (trig === "scroll") await page.evaluate(async ({ tgt, dur }) => { const e = document.querySelector(tgt), end = e ? e.getBoundingClientRect().top + scrollY - innerHeight * 0.2 : innerHeight; const t0 = performance.now();
      await new Promise((r) => { const f = () => { const p = Math.min(1, (performance.now() - t0) / (dur * 0.6)); scrollTo(0, end * p); p < 1 ? requestAnimationFrame(f) : r(); }; f(); }); }, { tgt, dur });
    if (withShots) { const shots = [], t0 = Date.now(); let i = 0; while (Date.now() - t0 < dur) { const t = Date.now() - t0, f = path.join(out, "frames", `f${String(i++).padStart(3, "0")}.jpg`); await page.screenshot({ path: f, type: "jpeg", quality: 70 }); shots.push([f, t]); } await page.close(); return shots; }
    const samples = await rec; await page.close(); return samples;
  }
  const samples = await run(false);
  const shots = await run(true);
  await browser.close(); srv?.server.close();
  const spec = Object.fromEntries(Object.entries(samples).map(([s, v]) => [s, v.length ? analyse(v) : null]));
  fs.writeFileSync(path.join(out, "track.json"), JSON.stringify({ url: target, size: [w, h], trigger: trig, target: tgt, duration: dur, samples, spec }, null, 1));
  const md = [`# Motion spec: ${target}`, "", `Trigger **${trig}**${trig === "load" ? "" : ` on \`${tgt}\``}, ${w}×${h}, ${dur}ms. t = 0 is the trigger.`, "", "| Element | Property | Start ms | Duration ms | From → to | Easing (best fit) |", "|---|---|---|---|---|---|"];
  for (const [s, rows] of Object.entries(spec)) { if (!rows) { md.push(`| \`${s}\` | not found | | | | |`); continue; } if (!rows.length) md.push(`| \`${s}\` | (no motion) | | | | |`); for (const r of rows) md.push(`| \`${s}\` | ${r.prop} | ${r.start} | ${r.duration} | ${r.from} → ${r.to} | ${r.easing}${r.fit != null ? ` (fit ${r.fit})` : ""} |`); }
  md.push("", "Stagger = the difference between start times of sibling rows. Fit under 0.03 is a close match; a poor fit means a custom curve or a spring: read the frames.");
  fs.writeFileSync(path.join(out, "spec.md"), md.join("\n") + "\n");
  await sheet(shots.map(([f]) => f), shots.map(([, t]) => `${t} ms`), path.join(out, "sheet.png"));
  console.log(md.join("\n") + `\n\nwrote ${out}/track.json, spec.md, sheet.png (${shots.length} frames; screenshot timing is approximate, the track is per frame)`);
}

async function video() {
  const file = pos[0]; if (!file || !fs.existsSync(file)) { console.error("usage: frames.mjs video <file.mp4|.webm|.gif> [--fps 12] [--start 0] [--end 3] [--crop w:h:x:y]"); process.exit(2); }
  const fps = +opt("fps", 12), dir = path.join(out, "frames"); fs.mkdirSync(dir, { recursive: true });
  const vf = [opt("crop") && `crop=${opt("crop")}`, `fps=${fps}`, "scale=480:-2"].filter(Boolean).join(",");
  const a = ["-loglevel", "error", "-y", ...(opt("start") ? ["-ss", opt("start")] : []), ...(opt("end") ? ["-to", opt("end")] : []), "-i", file, "-vf", vf, "-q:v", "4", path.join(dir, "f%03d.jpg")];
  try { execFileSync("ffmpeg", a, { stdio: "inherit" }); } catch { console.error("ffmpeg failed or is not installed (https://ffmpeg.org; winget install ffmpeg / brew install ffmpeg)."); process.exit(1); }
  const frames = fs.readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort().map((f) => path.join(dir, f));
  const t0 = +(opt("start", 0)) * 1000;
  for (let i = 0; i < frames.length; i += 48) await sheet(frames.slice(i, i + 48), frames.slice(i, i + 48).map((_, k) => `${Math.round(t0 + (i + k) * 1000 / fps)} ms`), path.join(out, `sheet-${i / 48 + 1}.png`), 8);
  console.log(`wrote ${frames.length} frames and ${Math.ceil(frames.length / 48)} sheet(s) in ${out}. Read every sheet: note for each element the first and last frame where it changes, and whether it overshoots.`);
}

function compare() {
  const [a, b] = pos; if (!a || !b) { console.error("usage: frames.mjs compare ref/track.json clone/track.json [--tolerance 80]"); process.exit(2); }
  const R = JSON.parse(fs.readFileSync(a, "utf8")), C = JSON.parse(fs.readFileSync(b, "utf8")), tol = +opt("tolerance", 80);
  if (R.size.join() !== C.size.join() || R.trigger !== C.trigger) console.log(`note: captured differently (ref ${R.size.join("x")} ${R.trigger}, clone ${C.size.join("x")} ${C.trigger}); fix the capture first`);
  const keys = Object.keys(R.spec); let fails = 0;
  const cKeys = Object.keys(C.spec);
  console.log("| Element | Property | Start Δ ms | Duration Δ ms | Easing ref / clone | Result |\n|---|---|---|---|---|---|");
  keys.forEach((k, i) => { const rr = R.spec[k] || [], cc = C.spec[k] || C.spec[cKeys[i]] || [];
    for (const r of rr) { const c = cc.find((x) => x.prop === r.prop);
      if (!c) { fails++; console.log(`| \`${k}\` | ${r.prop} | missing in clone | | ${r.easing} / – | FAIL |`); continue; }
      const ds = c.start - r.start, dd = c.duration - r.duration, fam = (e) => e.split(" ")[0].replace(/\(.*/, "");
      const ok = Math.abs(ds) <= tol && Math.abs(dd) <= tol && (fam(r.easing) === fam(c.easing) || (r.easing.startsWith("spring") === c.easing.startsWith("spring") && !r.easing.startsWith("spring") && /out/.test(r.easing) && /out/.test(c.easing)));
      if (!ok) fails++; console.log(`| \`${k}\` | ${r.prop} | ${ds > 0 ? "+" : ""}${ds} | ${dd > 0 ? "+" : ""}${dd} | ${r.easing} / ${c.easing} | ${ok ? "PASS" : "FAIL"} |`); } });
  console.log(`\n${fails ? fails + " row(s) off" : "all rows within"} ±${tol}ms and easing family.`); process.exit(fails ? 1 : 0);
}

({ track, video, compare }[cmd] || (() => { console.error("usage: frames.mjs track|video|compare …"); process.exit(2); }))();
