#!/usr/bin/env node
// Fidelity loop: put a build next to a reference at the same sizes and scroll positions,
// score how close they are, and say where they differ. Use it when the ask is "this level" or
// "like this site": build, run match, fix the biggest difference, run again.
//
//   node match.mjs --ref https://example.com --build index.html
//   node match.mjs --ref shots/ --build http://localhost:5173 --at "top,#features,#pricing,0.95"
//
//   --ref    a URL, or a folder of reference screenshots (taken elsewhere, e.g. in a real browser
//            when this machine can't reach the site). Files pair with positions in name order.
//   --build  a URL or an .html file (served from its folder)
//   --sizes  1440x900,390x844     --at  top,<selector>,<0..1 of the page>,...   --wait 1500 (ms)
//   --out    match/ (sheet.png, pairs, report.json)
// Scores are a guide, not a verdict: they read structure, palette, contrast and detail at
// thumbnail scale. Look at sheet.png and judge material, shape, motion and type yourself.

import fs from "node:fs";
import path from "node:path";
import { launchChromium, serve } from "./browser-runtime.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : d; };
const ref = opt("ref"), build = opt("build");
if (!ref || !build) { console.error("usage: node match.mjs --ref <url|shots-dir> --build <url|file.html> [--sizes 1440x900,390x844] [--at top,#id,0.5] [--wait 1500] [--out match]"); process.exit(2); }
const sizes = opt("sizes", "1440x900,390x844").split(",").map((s) => s.split("x").map(Number));
const at = opt("at", "top,0.25,0.5,0.75").split(",");
const wait = +opt("wait", 1500);
const out = opt("out", "match");
fs.mkdirSync(out, { recursive: true });

const isUrl = (s) => /^https?:/.test(s);

const browser = await launchChromium({chrome:opt("chrome",process.env.CHROME_PATH),softwareGPU:args.includes("--software-gpu")});
const local = isUrl(build) ? null : await serve(build);
const buildUrl = local ? local.url : build;

async function shoot(url, [w, h], tag) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(wait);
  const files = [];
  for (let i = 0; i < at.length; i++) {
    const a = at[i];
    await page.evaluate(async (a) => {
      if (a === "top") scrollTo(0, 0);
      else if (/^[0-9.]+$/.test(a)) scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * +a);
      else document.querySelector(a)?.scrollIntoView({ block: "start" });
    }, a);
    await page.waitForTimeout(wait);
    const f = path.join(out, `${tag}-${w}-${i}.png`);
    await page.screenshot({ path: f });
    files.push(f);
  }
  await page.close();
  return files;
}

const pairs = [];
const refShots = !isUrl(ref) ? fs.readdirSync(ref).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort().map((f) => path.join(ref, f)) : null;
let k = 0;
for (const size of sizes) {
  const b = await shoot(buildUrl, size, "build");
  const r = refShots ? b.map(() => refShots[k++]).filter(Boolean) : await shoot(ref, size, "ref");
  r.forEach((rf, i) => pairs.push({ size: size.join("x"), at: at[i], ref: rf, build: b[i] }));
  if (refShots && k >= refShots.length) break;
}

if (!pairs.length) { await browser.close(); local?.close(); throw new Error("No matching reference screenshots."); }

// metrics + sheet, computed in a page with canvases
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const data = (f) => `data:image/${path.extname(f).slice(1).replace("jpg", "jpeg")};base64,${fs.readFileSync(f).toString("base64")}`;
const result = await page.evaluate(async (pairs) => {
  const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const W = 96, H = 60;
  function pixels(img) { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.drawImage(img, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; }
  const lum = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  function stats(d) {
    let L = 0, S = 0, E = 0; const g = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) { g[i] = lum(d, i * 4); L += g[i]; const mx = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), mn = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); S += mx ? (mx - mn) / mx : 0; }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; E += Math.abs(g[i + 1] - g[i - 1]) + Math.abs(g[i + W] - g[i - W]); }
    let v = 0; const m = L / (W * H); for (const q of g) v += (q - m) ** 2;
    return { g, lum: m, sat: S / (W * H), edges: E / (W * H), contrast: Math.sqrt(v / (W * H)) };
  }
  function ssim(a, b) { // mean SSIM over 8x8 windows on luma
    const C1 = 6.5, C2 = 58.5; let sum = 0, n = 0;
    for (let y = 0; y + 8 <= H; y += 4) for (let x = 0; x + 8 <= W; x += 4) {
      let ma = 0, mb = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { ma += a[(y + j) * W + x + i]; mb += b[(y + j) * W + x + i]; } ma /= 64; mb /= 64;
      let va = 0, vb = 0, cv = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const p = a[(y + j) * W + x + i] - ma, q = b[(y + j) * W + x + i] - mb; va += p * p; vb += q * q; cv += p * q; } va /= 63; vb /= 63; cv /= 63;
      sum += ((2 * ma * mb + C1) * (2 * cv + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2)); n++;
    }
    return sum / n;
  }
  function palette(d, k = 5) { // k-means in RGB, seeded by luminance order
    const pts = []; for (let i = 0; i < W * H; i += 3) pts.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
    pts.sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]));
    let cs = Array.from({ length: k }, (_, j) => pts[Math.floor((j + 0.5) * pts.length / k)].slice());
    for (let it = 0; it < 8; it++) { const acc = cs.map(() => [0, 0, 0, 0]); for (const p of pts) { let bi = 0, bd = 1e9; cs.forEach((c, j) => { const dd = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (dd < bd) { bd = dd; bi = j; } }); const a = acc[bi]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; } cs = acc.map((a, j) => (a[3] ? [a[0] / a[3], a[1] / a[3], a[2] / a[3], a[3] / pts.length] : [...cs[j].slice(0, 3), 0])); }
    return cs;
  }
  function palDist(a, b) { let s = 0, w = 0; for (const c of a) { let bd = 1e9; for (const q of b) bd = Math.min(bd, Math.hypot(c[0] - q[0], c[1] - q[1], c[2] - q[2])); s += bd * c[3]; w += c[3]; } return s / Math.max(w, 1e-6); }
  const rows = [];
  for (const p of pairs) {
    const [ri, bi] = await Promise.all([load(p.refData), load(p.buildData)]);
    const rd = pixels(ri), bd = pixels(bi), rs = stats(rd), bs = stats(bd);
    const s = ssim(rs.g, bs.g), pd = (palDist(palette(rd), palette(bd)) + palDist(palette(bd), palette(rd))) / 2;
    const hints = [];
    if (bs.edges < rs.edges * 0.7) hints.push("build has less detail: flatter surfaces, fewer highlights or smaller type");
    if (bs.edges > rs.edges * 1.4) hints.push("build is busier than the reference");
    if (bs.contrast < rs.contrast * 0.75) hints.push("build has lower contrast: deeper shadows, brighter highlights, darker ink");
    if (bs.contrast > rs.contrast * 1.35) hints.push("build is harsher in contrast");
    if (Math.abs(bs.sat - rs.sat) > 0.12) hints.push(bs.sat < rs.sat ? "build is less saturated" : "build is more saturated");
    if (Math.abs(bs.lum - rs.lum) > 25) hints.push(bs.lum < rs.lum ? "build is darker overall" : "build is lighter overall");
    if (pd > 40) hints.push("palette differs noticeably");
    if (s < 0.35) hints.push("layout/structure differs at this position (composition, object size or placement)");
    const score = Math.round(100 * (0.45 * Math.max(0, s) + 0.25 * Math.max(0, 1 - pd / 120) + 0.15 * Math.max(0, 1 - Math.abs(bs.edges - rs.edges) / Math.max(rs.edges, 1)) + 0.15 * Math.max(0, 1 - Math.abs(bs.contrast - rs.contrast) / Math.max(rs.contrast, 1))));
    rows.push({ size: p.size, at: p.at, score, ssim: +s.toFixed(3), palette: Math.round(pd), detail: [+rs.edges.toFixed(1), +bs.edges.toFixed(1)], contrast: [Math.round(rs.contrast), Math.round(bs.contrast)], hints });
  }
  // sheet
  const cw = 560, gap = 16; const imgs = await Promise.all(pairs.map(async (p) => [await load(p.refData), await load(p.buildData)]));
  const hts = imgs.map(([a]) => Math.round(cw * a.height / a.width));
  const c = document.createElement("canvas"); c.width = cw * 2 + gap * 3; c.height = hts.reduce((s, h) => s + h + 44, 40);
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#111"; x.font = "bold 18px system-ui";
  x.fillText("Reference", gap, 26); x.fillText("Build", cw + gap * 2, 26);
  let y = 40; imgs.forEach(([a, b], i) => { x.font = "13px system-ui"; x.fillStyle = "#555"; x.fillText(`${rows[i].size} · ${rows[i].at} · score ${rows[i].score}`, gap, y + 16); x.drawImage(a, gap, y + 24, cw, hts[i]); x.drawImage(b, cw + gap * 2, y + 24, cw, Math.round(cw * b.height / b.width)); y += hts[i] + 44; });
  return { rows, sheet: c.toDataURL("image/png") };
}, pairs.map((p) => ({ ...p, refData: data(p.ref), buildData: data(p.build) })));

fs.writeFileSync(path.join(out, "sheet.png"), Buffer.from(result.sheet.split(",")[1], "base64"));
const overall = Math.round(result.rows.reduce((s, r) => s + r.score, 0) / Math.max(1, result.rows.length));
const report = { ref, build, overall, rows: result.rows };
fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(`match · overall ${overall}/100 · ${result.rows.length} pair(s) · sheet: ${path.resolve(out, "sheet.png")}`);
for (const r of result.rows) console.log(`  ${r.size} ${r.at}: ${r.score} (structure ${r.ssim}, palette Δ${r.palette})${r.hints.length ? " · " + r.hints.join("; ") : ""}`);
console.log("\nNow open sheet.png and judge what numbers can't: material depth, shape quality, type, motion timing. Fix the largest gap, run again.");
await browser.close(); local?.close();
