#!/usr/bin/env node
// Interaction replay: drive a page through real input (drag, tear, press, type, scroll) from a
// small script, take frames as it goes, and report frame rate, errors and the quality governor.
// Proves a signature interaction works and keeps working after changes.
//
//   node replay.mjs index.html steps.json [--size 1440x900] [--out replay]
//
// steps.json: a list of steps. Coordinates are px, or "selector@fx,fy" for a point inside an
// element (fx, fy in 0..1 of its box).
// [ { "wait": 1500 },
//   { "shot": "start" },
//   { "drag": ["#grab@0.6,0.5", "#grab@1.6,0.2"], "steps": 14, "shot": "tear" },
//   { "click": "#swap" }, { "type": ["#role", "lawyer"] }, { "key": "Enter" },
//   { "scroll": "#team" }, { "scrollBy": 600 }, { "shot": "team" },
//   { "expect": "document.querySelectorAll('.piece').length >= 1" } ]

import fs from "node:fs";
import path from "node:path";
import { launchChromium, serve } from "./browser-runtime.mjs";

const args=process.argv.slice(2);
const options=new Set(["--size","--out","--chrome"]);
const [target, stepsFile]=args.filter((a,i)=>!a.startsWith("--")&&!options.has(args[i-1]));
const opt = (n, d) => { const i = process.argv.indexOf("--" + n); return i >= 0 ? process.argv[i + 1] : d; };
if (!target || !stepsFile) { console.error("usage: node replay.mjs <file.html|url> <steps.json> [--size 1440x900] [--out replay]"); process.exit(2); }
const [W, H] = opt("size", "1440x900").split("x").map(Number);
const out = opt("out", "replay"); fs.mkdirSync(out, { recursive: true });
const steps = JSON.parse(fs.readFileSync(stepsFile, "utf8"));

const browser = await launchChromium({chrome:opt("chrome", process.env.CHROME_PATH),softwareGPU:args.includes("--software-gpu")});
const local = /^https?:/.test(target) ? null : await serve(target);
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(local ? local.url : target, { waitUntil: "domcontentloaded" });
await page.evaluate(() => { window.__frames = 0; (function f() { window.__frames++; requestAnimationFrame(f); })(); });
const t0 = Date.now();

async function point(spec) {
  if (Array.isArray(spec)) return spec;
  const m = /^(.*)@([\d.-]+),([\d.-]+)$/.exec(spec);
  const sel = m ? m[1] : spec, fx = m ? +m[2] : 0.5, fy = m ? +m[3] : 0.5;
  const b = await page.locator(sel).first().boundingBox();
  if (!b) throw new Error(`no element for ${sel}`);
  return [b.x + b.width * fx, b.y + b.height * fy];
}
const failures = []; const shots = [];
for (const [i, s] of steps.entries()) {
  try {
    if (s.wait) await page.waitForTimeout(s.wait);
    if (s.drag) { const [a, b] = [await point(s.drag[0]), await point(s.drag[1])]; await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b, { steps: s.steps || 12 }); if (s.shot) { await page.waitForTimeout(80); const f = path.join(out, `${String(i).padStart(2, "0")}-${s.shot}-held.png`); await page.screenshot({ path: f }); shots.push(f); } await page.mouse.up(); }
    if (s.move) { await page.mouse.move(...(await point(s.move)), { steps: s.steps || 8 }); }
    if (s.click) await page.locator(s.click).first().click();
    if (s.type) await page.locator(s.type[0]).first().fill(s.type[1]);
    if (s.key) await page.keyboard.press(s.key);
    if (s.scroll) await page.evaluate((q) => document.querySelector(q)?.scrollIntoView({ block: "start", behavior: "instant" }), s.scroll); // instant: a page with scroll-behavior:smooth would still be moving
    if (s.scrollBy) { await page.mouse.wheel(0, s.scrollBy); await page.waitForTimeout(400); }
    if (s.expect) { const ok = await page.evaluate((e) => !!eval(e), s.expect); if (!ok) failures.push(`step ${i}: expected ${s.expect}`); }
    if (s.shot && !s.drag) { await page.waitForTimeout(s.settle ?? 400); const f = path.join(out, `${String(i).padStart(2, "0")}-${s.shot}.png`); await page.screenshot({ path: f }); shots.push(f); }
  } catch (e) { failures.push(`step ${i}: ${e.message.split("\n")[0]}`); }
}
const secs = (Date.now() - t0) / 1000;
const info = await page.evaluate(() => ({ frames: window.__frames, quality: window.__iwmQuality || null }));
const report = { target, fps: Math.round(info.frames / secs), quality: info.quality, errors, failures, shots };
fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(`replay · ${steps.length} steps in ${secs.toFixed(1)}s · ~${report.fps} fps${info.quality ? ` · governor scale ${info.quality.scale}${info.quality.fellBack ? " FALLBACK" : ""}` : ""}`);
for (const f of failures) console.log("  FAIL " + f);
for (const e of errors.slice(0, 8)) console.log("  ERROR " + e);
console.log(`  frames: ${path.resolve(out)}`);
await browser.close(); local?.close();
process.exit(failures.length || errors.length ? 1 : 0);
