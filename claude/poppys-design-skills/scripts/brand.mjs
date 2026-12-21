#!/usr/bin/env node
// Brand capture: read an existing brand from its live site (or a local build) so a redesign or client page
// starts from the real colours, type, radii and buttons instead of a dealt world (references/brand-capture.md).
//
//   node brand.mjs <url | file.html> [--pages /pricing,/about] [--out .iwm/brand] [--width 1440]
//
// Writes <out>/brand.json (measured facts), <out>/brand.md (a readable summary to confirm with the user),
// <out>/tokens.css (a draft in this skill's token names, ready for tokens.mjs export) and hero screenshots.
// Values are computed styles from a real browser, not guesses. Proprietary fonts are named, never copied:
// pick a free fallback and say so. Needs Playwright (see browser-runtime.mjs).
// Approach informed by Hue (MIT, github.com/dominikmartn/hue); written for this skill.
import fs from "node:fs";
import path from "node:path";
import { launchChromium, serve } from "./browser-runtime.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : d; };
const valued = new Set(["pages", "out", "width", "chrome"]);
const target = args.find((a, i) => !a.startsWith("--") && !(i > 0 && valued.has(args[i - 1].slice(2))));
if (!target) { console.error("usage: node brand.mjs <url|file.html> [--pages /pricing,/about] [--out .iwm/brand]"); process.exit(2); }
const out = opt("out", ".iwm/brand"), width = +opt("width", 1440);

function probe() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { if (!c || c === "transparent") return null; cx.clearRect(0, 0, 1, 1); cx.fillStyle = "rgba(0,0,0,0)"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data; return a < 200 ? null : "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join(""); };
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.1; };
  const fam = (s) => s.fontFamily.split(",")[0].replace(/["']/g, "").trim();
  const tally = (m, k, w = 1) => k && m.set(k, (m.get(k) || 0) + w);
  const top = (m, n = 8) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ({ value: k, weight: Math.round(v) }));
  const o = { url: location.href, title: document.title };
  const bs = getComputedStyle(document.body), hs = getComputedStyle(document.documentElement);
  o.ground = rgb(bs.backgroundColor) || rgb(hs.backgroundColor) || "#ffffff";
  o.ink = rgb(bs.color);
  o.bodyFont = { family: fam(bs), size: parseFloat(bs.fontSize), lineHeight: bs.lineHeight, weight: bs.fontWeight };
  // headings
  o.headings = [...document.querySelectorAll("h1,h2,h3")].filter(vis).slice(0, 12).map((h) => { const s = getComputedStyle(h); return { tag: h.tagName.toLowerCase(), text: h.textContent.trim().slice(0, 60), family: fam(s), size: parseFloat(s.fontSize), weight: s.fontWeight, tracking: s.letterSpacing, lineHeight: s.lineHeight, transform: s.textTransform, color: rgb(s.color) }; });
  // colours by visible area (surfaces) and by text length (ink)
  const surf = new Map(), ink = new Map(), accents = new Map();
  for (const e of document.querySelectorAll("body *")) {
    if (!vis(e)) continue; const s = getComputedStyle(e), r = e.getBoundingClientRect();
    tally(surf, rgb(s.backgroundColor), Math.min(r.width * r.height, innerWidth * innerHeight) / 1000);
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join("");
    if (own) tally(ink, rgb(s.color), own.length);
  }
  for (const a of document.querySelectorAll("a, button, [role=button]")) { if (!vis(a)) continue; const s = getComputedStyle(a); tally(accents, rgb(s.color), 1); tally(accents, rgb(s.backgroundColor), 3); }
  o.surfaces = top(surf); o.inks = top(ink); o.accents = top(accents, 10);
  // buttons and controls
  const ctl = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return { text: (e.textContent || e.value || "").trim().slice(0, 30), bg: rgb(s.backgroundColor), color: rgb(s.color), border: s.borderTopWidth !== "0px" ? `${s.borderTopWidth} ${rgb(s.borderTopColor) || ""}`.trim() : null, radius: s.borderTopLeftRadius, height: Math.round(r.height), padX: s.paddingLeft, size: parseFloat(s.fontSize), weight: s.fontWeight, family: fam(s), transform: s.textTransform, shadow: s.boxShadow !== "none" ? s.boxShadow : null }; };
  const btns = [...document.querySelectorAll("button, a[class*=btn], a[class*=button], [role=button], input[type=submit]")].filter(vis).filter((e) => { const s = getComputedStyle(e); return rgb(s.backgroundColor) || s.borderTopWidth !== "0px"; });
  o.buttons = btns.slice(0, 10).map(ctl);
  o.inputs = [...document.querySelectorAll("input:not([type=hidden]):not([type=submit]):not([type=checkbox]):not([type=radio]), select, textarea")].filter(vis).slice(0, 5).map(ctl);
  // radii and shadows on card-like boxes
  const radii = new Map(), shadows = new Map(), gaps = new Map();
  for (const e of document.querySelectorAll("body *")) {
    if (!vis(e)) continue; const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.width > 120 && r.height > 80 && parseFloat(s.borderTopLeftRadius) > 0) tally(radii, s.borderTopLeftRadius);
    if (s.boxShadow !== "none" && r.width > 60) tally(shadows, s.boxShadow);
    if (/flex|grid/.test(s.display) && s.columnGap !== "normal" && parseFloat(s.columnGap) > 0) tally(gaps, s.columnGap);
  }
  o.radii = top(radii, 6); o.shadows = top(shadows, 4); o.gaps = top(gaps, 6);
  // the site's own custom properties
  o.customProps = {};
  for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; }
    for (const r of rules) if (r.selectorText && /^(:root|html)$/.test(r.selectorText.trim())) for (const p of r.style) if (p.startsWith("--") && Object.keys(o.customProps).length < 120) o.customProps[p] = r.style.getPropertyValue(p).trim(); }
  o.fontsLoaded = [...new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, "")))];
  o.icons = (() => { const svgs = [...document.querySelectorAll("svg")].filter((s) => { const r = s.getBoundingClientRect(); return r.width >= 10 && r.width <= 32 && vis(s); });
    const sw = new Map(); for (const s of svgs) { const p = s.querySelector("[stroke-width]") || s; const w = parseFloat(p.getAttribute("stroke-width") || getComputedStyle(p).strokeWidth); const vb = s.viewBox?.baseVal?.height || 24; if (w) tally(sw, (w * s.getBoundingClientRect().height / vb).toFixed(2) + "px"); }
    return { count: svgs.length, strokes: top(sw, 4), filled: svgs.filter((s) => !s.querySelector("[stroke]") && !s.getAttribute("stroke")).length }; })();
  o.motion = (() => { const d = new Map(), ez = new Map(); for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } for (const r of rules) { const t = r.style?.transitionDuration, e = r.style?.transitionTimingFunction; const t0 = t && t.split(/,(?![^(]*\))/)[0].trim(); if (t0 && !/^0m?s$/.test(t0)) { tally(d, t0); if (e) tally(ez, e.split(/,(?![^(]*\))/)[0].trim()); } } } if (!d.size) { for (const el of [...document.querySelectorAll("a, button, [role=button], input, [class*=card], [class*=btn], nav *")].slice(0, 400)) { const cs = getComputedStyle(el); const t0 = cs.transitionDuration.split(/,(?![^(]*\))/)[0].trim(); if (t0 && !/^0m?s$/.test(t0)) { tally(d, t0); tally(ez, cs.transitionTimingFunction.split(/,(?![^(]*\))/)[0].trim()); } } } // vars, @media and shorthands resolved
    return { durations: top(d, 4), easings: top(ez, 4) }; })();
  return o;
}

const hexToOklch = (hex) => { // for the draft tokens
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]), m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]), s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(a, b), H = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
  return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${C < 0.002 ? 0 : H.toFixed(1)})`;
};
const chroma = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return Math.max(r, g, b) - Math.min(r, g, b); };
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

let srv = null, url = target;
if (!/^https?:/.test(target)) { if (!fs.existsSync(target)) { console.error("not found: " + target); process.exit(2); } srv = await serve(target); url = srv.url; }
const browser = await launchChromium({ chrome: opt("chrome", process.env.CHROME_PATH) });
fs.mkdirSync(out, { recursive: true });
const pages = [url, ...String(opt("pages", "")).split(",").filter(Boolean).map((p) => new URL(p, url).href)];
const results = [];
for (const [i, u] of pages.entries()) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  try {
    await page.goto(u, { waitUntil: "networkidle", timeout: 30000 }).catch(() => page.goto(u, { timeout: 30000 }));
    await page.waitForTimeout(1200);
    const shot = path.join(out, `hero-${i}.png`); await page.screenshot({ path: shot });
    results.push({ ...(await page.evaluate(probe)), shot });
    console.log(`read ${u}`);
  } catch (e) { console.error(`could not read ${u}: ${String(e).slice(0, 120)}`); }
  await page.close();
}
await browser.close(); srv?.server.close();
if (!results.length) { console.error("Nothing read. If the site blocks headless browsers or needs a login, use its docs/help pages, the codebase's tokens, or 4-5 screenshots (references/brand-capture.md)."); process.exit(1); }

// merge pages: the home page leads, subpages add accents it doesn't show
const home = results[0], merge = (k) => { const m = new Map(); for (const r of results) for (const x of r[k] || []) m.set(x.value, (m.get(x.value) || 0) + x.weight); return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([value, weight]) => ({ value, weight })); };
const surfaces = merge("surfaces"), inks = merge("inks"), accentsAll = merge("accents");
const ground = home.ground, darkGround = lum(ground) < 0.2;
const ink = inks.find((x) => Math.abs(lum(x.value) - lum(ground)) > 0.4)?.value || home.ink;
const ratio = (c) => { const a = lum(c), b = lum(ground); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }; // WCAG contrast against the ground
const con = (c) => (darkGround ? lum(c) - lum(ground) : lum(ground) - lum(c)); // contrast on the ink side only; text on inverted sections drops out
// strong: a text colour with more contrast than the body ink (headings); muted: one with less
const strong = inks.find((x) => x.value !== ink && con(x.value) > con(ink) + 0.03 && chroma(x.value) < 40)?.value || null;
const muted = inks.find((x) => x.value !== ink && x.value !== strong && ratio(x.value) >= 3 && con(x.value) > 0 && con(x.value) < con(ink) - 0.03 && chroma(x.value) < 40)?.value || null;
const ground2 = surfaces.find((x) => x.value !== ground && Math.abs(lum(x.value) - lum(ground)) < 0.15 && chroma(x.value) < 40)?.value || ground;
const accent = [...home.buttons.map((b) => b.bg).filter(Boolean), ...accentsAll.map((x) => x.value)].find((c) => chroma(c) > 40) || accentsAll.find((x) => x.value !== ink && x.value !== ground)?.value || ink;
const accents = [...new Set(accentsAll.map((x) => x.value).filter((c) => chroma(c) > 40))].slice(0, 4);
const primary = home.buttons.find((b) => b.bg === accent) || home.buttons[0];
const accentInk = primary?.color || (lum(accent) > 0.4 ? "#111111" : "#ffffff");
const h1 = home.headings.find((h) => h.tag === "h1") || home.headings[0];
const radius = primary ? Math.min(parseFloat(primary.radius) || 0, 999) : parseFloat(home.radii[0]?.value) || 8;
const pill = primary && (parseFloat(primary.radius) >= primary.height / 2 - 1);
const brand = { source: pages, read: new Date().toISOString(), ground, ground2, ink, strong, muted, accent, accentInk, accents, darkGround,
  display: h1 ? { family: h1.family, size: h1.size, weight: h1.weight, tracking: h1.tracking, transform: h1.transform } : null,
  body: home.bodyFont, fontsLoaded: [...new Set(results.flatMap((r) => r.fontsLoaded))], buttons: home.buttons, inputs: home.inputs,
  radius: pill ? "pill" : radius, cardRadii: merge("radii").slice(0, 3), shadows: merge("shadows").slice(0, 3), gaps: merge("gaps").slice(0, 4),
  icons: home.icons, motion: home.motion, customProps: home.customProps, pages: results.map(({ customProps, ...r }) => r) };
fs.writeFileSync(path.join(out, "brand.json"), JSON.stringify(brand, null, 2));

const t = (c) => hexToOklch(c);
fs.writeFileSync(path.join(out, "tokens.css"), [
  `/* Draft tokens read from ${pages[0]} on ${brand.read.slice(0, 10)} by brand.mjs. Confirm with the user, then pin them in DESIGN.md. */`,
  ":root {",
  `  --color-paper: ${t(ground)};`, `  --color-paper2: ${t(ground2)};`, `  --color-ink: ${t(ink)};`, ...(strong ? [`  --color-ink-strong: ${t(strong)};`] : []), muted ? `  --color-muted: ${t(muted)};` : `  --color-muted: color-mix(in oklab, var(--color-ink) 72%, var(--color-paper));`,
  `  --color-line: color-mix(in oklab, var(--color-ink) 14%, var(--color-paper));`, `  --color-accent: ${t(accent)};`, `  --color-accent-ink: ${t(accentInk)};`,
  ...accents.filter((c) => c !== accent).slice(0, 2).map((c, i) => `  --color-accent-${i + 2}: ${t(c)};`),
  `  --font-display: "${brand.display?.family || brand.body.family}", serif;   /* if proprietary: name a free fallback here and keep the original in DESIGN.md */`,
  `  --font-body: "${brand.body.family}", sans-serif;`,
  `  --radius: ${pill ? "999px" : radius + "px"}; --radius-card: ${brand.cardRadii[0]?.value || "12px"};`,
  brand.motion.durations[0] ? `  --dur-short: ${brand.motion.durations[0].value}; --ease-out: ${brand.motion.easings[0]?.value || "ease-out"};` : "  /* no CSS transitions found: motion is yours to set from the brief */",
  `  color-scheme: ${darkGround ? "dark" : "light"};`, "}", ""].join("\n"));

const md = [`# Brand read: ${home.title || pages[0]}`, "", `Read from ${pages.join(", ")} at ${width}px on ${brand.read.slice(0, 10)}. Screenshots: ${results.map((r) => path.basename(r.shot)).join(", ")}.`, "",
  `- **Ground** ${ground}${ground2 !== ground ? `, second surface ${ground2}` : ""} (${darkGround ? "dark" : "light"} page). **Ink** ${ink}${strong ? `, **headings** ${strong}` : ""}, **muted** ${muted || "none found (mixed from ink)"}.`,
  `- **Accent** ${accent} on ${accentInk}${accents.length > 1 ? `; other accents seen: ${accents.filter((c) => c !== accent).join(", ")}` : ""}.`,
  h1 ? `- **Display** ${h1.family} ${h1.size}px weight ${h1.weight}, tracking ${h1.tracking}${h1.transform !== "none" ? `, ${h1.transform}` : ""}. **Body** ${brand.body.family} ${brand.body.size}px / ${brand.body.lineHeight}.` : `- **Body** ${brand.body.family} ${brand.body.size}px.`,
  `- **Fonts loaded:** ${brand.fontsLoaded.join(", ") || "none detected (system fonts)"}.`,
  primary ? `- **Primary button** ${primary.bg || "outline"} / ${primary.color}, radius ${primary.radius}${pill ? " (pill)" : ""}, ${primary.height}px tall, ${primary.padX} side padding, ${primary.size}px weight ${primary.weight}${primary.transform !== "none" ? ", " + primary.transform : ""}.` : "- **Buttons:** none found.",
  `- **Card radii** ${brand.cardRadii.map((x) => x.value).join(", ") || "none"}; **shadows** ${brand.shadows.length ? brand.shadows.map((x) => x.value).join(" | ") : "none (flat)"}; **gaps** ${brand.gaps.map((x) => x.value).join(", ") || "n/a"}.`,
  `- **Icons** ${home.icons.count} small SVGs${home.icons.strokes.length ? `, stroke ${home.icons.strokes.map((x) => x.value).join(" / ")} rendered` : ""}${home.icons.filled ? `, ${home.icons.filled} filled` : ""}.`,
  `- **Motion** ${brand.motion.durations.length ? `${brand.motion.durations.map((x) => x.value).join(", ")}; easing ${brand.motion.easings.map((x) => x.value).join(", ") || "default"}` : "no CSS transitions found (JS-driven or none)"}.`,
  `- **Custom properties** on :root: ${Object.keys(home.customProps).length}${Object.keys(home.customProps).length ? " (in brand.json; prefer the brand's own names when it has a token system)" : ""}.`,
  "", "Check before using: is this the brand or one campaign page? Light and dark both? Which accent is the brand and which is a promo? Play this back to the user in one short message and wait for a yes before restyling anything."].join("\n");
fs.writeFileSync(path.join(out, "brand.md"), md + "\n");
console.log(`\n${md}\n\nwrote ${out}/brand.json, brand.md, tokens.css`);
