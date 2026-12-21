#!/usr/bin/env node
// Page check for Poppy's Design Skills.
// Renders a page at four widths, saves full-page screenshots and reports
// FAIL (fix before hand-off) and WARN (fix or justify) findings against the
// design floor in references/design-floor.md and references/motion-craft.md.
//
// Usage:
//   node check-page.mjs <file.html | http://url> [--out check-shots] [--mode persuade|operate|read|experience, default: the page's surface brief, else persuade]
//                       [--widths 1440,1024,768,390] [--chrome /path/to/chrome] [--json]
//                       [--states worst,empty,one,many]  also load <page>?demo=<state> and check each (references/worst-case.md)
// Needs Playwright (npm i -D playwright, or a global install). Uses its bundled
// Chromium, or a system Chrome via --chrome / CHROME_PATH.

import fs from "node:fs";
import path from "node:path";
import { launchChromium, serve, resolveOptional } from "./browser-runtime.mjs";
import { surfaceModeFor } from "./context.mjs";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf("--" + name); return i >= 0 ? args[i + 1] : def; };
const flag = (name) => args.includes("--" + name);
const valued = new Set(["out", "mode", "widths", "chrome", "states"]);
const target = args.find((a, i) => !a.startsWith("--") && !(i > 0 && valued.has(args[i - 1].slice(2))));
if (!target) { console.error("usage: node check-page.mjs <file.html|url> [--out dir] [--mode persuade] [--widths 1440,1024,768,390]"); process.exit(2); }
const outDir = opt("out", "check-shots");
// Without --mode, use the mode recorded in the page's surface brief (.iwm/surfaces/, see references/project-context.md).
const briefMode = opt("mode") ? null : surfaceModeFor(target);
const mode = opt("mode", briefMode ? briefMode.mode : "persuade");
const widths = opt("widths", "1440,1024,768,390").split(",").map(Number);
const heights = { 1440: 900, 1280: 800, 1024: 768, 768: 1024, 390: 844 };

// Runs inside the page. Returns raw facts; judgments happen in Node.
function inspect([foldW, foldH]) {
  const out = {};
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
  const cache = new Map();
  const parse = (c) => { // normalises any CSS colour (oklab, color-mix, color()) through a canvas
    if (!c || c === "transparent") return null;
    if (cache.has(c)) return cache.get(c);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = "rgba(0,0,0,0)"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data; const v = a ? { r, g, b, a: a / 255 } : null;
    cache.set(c, v); return v; };
  const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const gradNoBase = new Set();
  function bgOf(el) {
    let layers = [];
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage && s.backgroundImage !== "none" && !s.backgroundImage.startsWith("linear-gradient") && !s.backgroundImage.startsWith("radial-gradient")) return null;
      const c = parse(s.backgroundColor);
      if (s.backgroundImage && s.backgroundImage !== "none" && !(c && c.a >= 1)) { gradNoBase.add(e); return null; } // a gradient with no solid colour under it: unmeasurable, not the parent's colour
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let base = { r: 255, g: 255, b: 255 };
    for (const c of layers.reverse()) base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) };
    return base;
  }
  // CSS text (same-origin sheets)
  let css = [];
  const walk = (rules, media = "") => { for (const r of rules) {
    if (r.styleSheet && r.type === 3) { try { walk(r.styleSheet.cssRules, media + (r.media && r.media.mediaText ? " " + r.media.mediaText : "")); } catch {} continue; }
    if (r.cssRules && r.media) walk(r.cssRules, media + " " + r.media.mediaText);
    else if (r.cssRules && r.type === 12) walk(r.cssRules, media + " supports");
    else if (r.type === 7) css.push({ sel: "@keyframes " + r.name, text: r.cssText, media });
    else if (r.selectorText !== undefined) css.push({ sel: r.selectorText, text: r.style.cssText, media, full: r.cssText });
    else if (r.cssText) css.push({ sel: "", text: r.cssText, media });
  } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch {} }
  out.css = css;
  out.title = document.title; out.lang = document.documentElement.lang;
  const meta = (n) => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content || "";
  out.meta = { description: meta("description"), ogTitle: meta("og:title"), ogImage: meta("og:image"), ogDescription: meta("og:description"), themeColor: meta("theme-color"), viewport: meta("viewport") };
  const icon = document.querySelector('link[rel~="icon"]'); out.favicon = icon ? icon.getAttribute("href") : "";
  out.overflow = document.documentElement.scrollWidth - innerWidth;
  out.bodyFont = parseFloat(getComputedStyle(document.body).fontSize);
  const visible = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const h1 = document.querySelector("h1");
  out.h1 = h1 ? { text: h1.innerText.trim().slice(0, 120), words: h1.innerText.trim().split(/\s+/).length, bottom: h1.getBoundingClientRect().bottom + scrollY, font: getComputedStyle(h1).fontFamily, wrap: getComputedStyle(h1).textWrap || getComputedStyle(h1).textWrapStyle || "" } : null;
  const actions = [...document.querySelectorAll("main a, main button, header a.cta, [class*=btn], [class*=button], button")].filter(visible);
  out.foldAction = actions.some((a) => { const r = a.getBoundingClientRect(); return r.top + scrollY < foldH && r.bottom + scrollY <= foldH; });
  out.imgsNoAlt = [...document.images].filter((i) => !i.hasAttribute("alt")).length;
  out.images = document.images.length + document.querySelectorAll("picture, video, canvas, svg[width][height], [data-visual]").length;
  const emoji = /\p{Extended_Pictographic}/u;
  out.emojiIcons = [...document.querySelectorAll("button, a, h1, h2, h3, li, [class*=icon]")].filter((e) => emoji.test(e.innerText || "")).map((e) => (e.innerText || "").trim().slice(0, 40)).slice(0, 5);
  out.placeholders = [...document.querySelectorAll("h1,h2,h3,h4,p,li,figcaption,span,td,button,a")].filter((e) => e.children.length === 0 && /\b(lorem ipsum|to be added|coming soon|tbd|photo here|image here|placeholder|insert (text|image))\b/i.test(e.innerText || "")).map((e) => e.innerText.trim().slice(0, 50)).slice(0, 5);
  out.dashes = [...document.querySelectorAll("h1,h2,h3,button,a,.lede,p")].filter((e) => /\u2014/.test(e.innerText || "")).map((e) => e.innerText.trim().slice(0, 50)).slice(0, 5);
  // text elements: contrast + eyebrow labels
  const texts = [...document.querySelectorAll("body *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1) && visible(e)).slice(0, 600);
  out.lowContrast = []; out.eyebrows = []; out.gradientText = []; out.greyOnColour = []; out.overImage = 0; out.cramped = [];
  const chroma = ({ r, g, b }) => (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
  const hsl = ({ r, g, b }) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)); let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: (h * 60 + 360) % 360, s: sat, l }; };
  for (const e of texts) {
    const s = getComputedStyle(e);
    const size = parseFloat(s.fontSize), weight = +s.fontWeight;
    if ((s.backgroundClip === "text" || s.webkitBackgroundClip === "text")) out.gradientText.push(e.innerText.trim().slice(0, 40));
    if (s.textTransform === "uppercase" && size <= 15 && parseFloat(s.letterSpacing) / size > 0.04) out.eyebrows.push(e.innerText.trim().slice(0, 40));
    const fg = parse(s.color), bg = bgOf(e);
    if (fg && !bg && !e.closest("[aria-hidden=true]")) out.overImage++;
    if (!fg || !bg || e.closest("[aria-hidden=true]")) continue;
    const fh = hsl(fg), bh = hsl(bg);
    if (chroma(fg) < 0.08 && chroma(fg) < chroma(bg) * 0.5 && chroma(bg) > 0.12 && fh.l > 0.25 && fh.l < 0.85) out.greyOnColour.push(e.innerText.trim().slice(0, 30));
    const ratio = contrast(fg, bg), large = size >= 24 || (size >= 18.66 && weight >= 700);
    if (ratio < (large ? 3 : 4.5)) out.lowContrast.push(`${e.innerText.trim().slice(0, 30)} (${ratio.toFixed(2)}:1)`);
  }
  out.lowContrast = [...new Set(out.lowContrast)].slice(0, 8);
  out.greyOnColour = [...new Set(out.greyOnColour)].slice(0, 5);
  // boxed text with almost no padding
  for (const e of document.querySelectorAll("main *, section *, article *, aside *")) {
    if (!visible(e) || out.cramped.length >= 5) continue;
    const s = getComputedStyle(e); const c = parse(s.backgroundColor); const pc = e.parentElement && parse(getComputedStyle(e.parentElement).backgroundColor);
    const boxed = (c && c.a > 0.5 && (!pc || Math.abs(c.r - pc.r) + Math.abs(c.g - pc.g) + Math.abs(c.b - pc.b) > 24)) || parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderLeftWidth) > 0;
    if (!boxed || !(e.innerText || "").trim() || e.matches("input,select,textarea,hr,img,svg,canvas,code,kbd")) continue;
    if (e.closest("[data-visual]") || e.querySelector("[data-visual]")) continue; // authored product shots and the tiles that crop them bleed on purpose
    const r = e.getBoundingClientRect(); if (r.width < 120 || r.height < 32) continue;
    const rg = document.createRange(); rg.selectNodeContents(e); const t = rg.getBoundingClientRect(); if (!t.width) continue;
    const pad = Math.round(Math.min(t.left - r.left, r.right - t.right, t.top - r.top, r.bottom - t.bottom));
    const name = `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : ""}`;
    if (pad >= 0 && pad < 6 && !out.cramped.some((x) => x.startsWith(name + " "))) out.cramped.push(`${name} (${pad}px from text to edge)`);
  }
  // page ground and accent, for AI-look palette detection
  const groundEl = [document.body, document.documentElement, document.querySelector("main"), document.querySelector("section")].find((x) => x && parse(getComputedStyle(x).backgroundColor)?.a >= 0.9);
  out.ground = groundEl ? parse(getComputedStyle(groundEl).backgroundColor) : { r: 255, g: 255, b: 255, a: 1 };
  out.groundHsl = hsl(out.ground);
  out.accents = [...document.querySelectorAll("a, button, [class*=btn], [class*=cta]")].filter(visible).slice(0, 40)
    .flatMap((a) => { const s = getComputedStyle(a); return [parse(s.backgroundColor), parse(s.color), parse(s.borderTopColor)]; })
    .filter((c) => c && c.a > 0.5).map(hsl).filter((x) => x.s > 0.6 && x.l > 0.45 && x.l < 0.75).map((x) => Math.round(x.h));
  out.displayItalic = [...document.querySelectorAll("h1 em, h1 i, h2 em, h2 i")].some((x) => getComputedStyle(x).fontStyle === "italic");
  out.displaySerif = h1 ? /serif/i.test(getComputedStyle(h1).fontFamily) && !/sans/i.test(getComputedStyle(h1).fontFamily.split(",").pop()) : false;
  out.eyebrows = [...new Set(out.eyebrows)].slice(0, 5);
  out.focusables = document.querySelectorAll("a[href],button,input,select,textarea,[tabindex]:not([tabindex='-1'])").length;
  // demo or developer controls left visible in the shipped UI
  out.scaffold = [...document.querySelectorAll("button, a, label, summary, [role=button], select")].filter(visible).map((e) => (e.innerText || e.getAttribute("aria-label") || "").trim())
    .filter((t) => /\b(demo states?|demo data|sample data|reset (sample|demo|data)|replay (loading|intro|animation)|debug|dev ?tools?|reduced motion\s*:|toggle skeleton|force (error|empty))\b/i.test(t)).slice(0, 4);
  // text that collides with other text in the first screen (cramped headers, overlapping labels)
  const srOnly = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const st = getComputedStyle(x), r = x.getBoundingClientRect(); if ((st.position === "absolute" || st.position === "fixed") && (r.width <= 2 || r.height <= 2 || /rect\(0/.test(st.clip) || st.clipPath.startsWith("inset(50%"))) return true; if (st.display === "contents") continue; } return false; };
  const leafs = [...document.querySelectorAll("body *")].filter((e) => visible(e) && !e.closest("[aria-hidden=true],thead,[role=columnheader]") && !e.matches("input,select,textarea,option,svg,svg *") && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1) && (e.innerText || "").trim().length > 1 && !srOnly(e))
    .map((e) => { const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); return { e, r }; })
    .filter(({ r }) => r.width > 4 && r.height > 4 && r.top < foldH && r.bottom > 0).slice(0, 300);
  out.collisions = [];
  for (let i = 0; i < leafs.length && out.collisions.length < 4; i++) for (let j = i + 1; j < leafs.length; j++) {
    const a = leafs[i], b = leafs[j]; if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (x > 2 && y > 2 && x * y > 0.35 * Math.min(a.r.width * a.r.height, b.r.width * b.r.height)) { out.collisions.push(`"${a.e.innerText.trim().slice(0, 20)}" × "${b.e.innerText.trim().slice(0, 20)}"`); break; }
  }
  out.gradNoBase = [...gradNoBase].filter((e) => (e.innerText || "").trim()).map((e) => (e.innerText || "").trim().slice(0, 30)).slice(0, 5);
  // hero paragraph length: the first paragraph after the h1, inside the first viewport
  const lede = h1 && [...document.querySelectorAll("p")].find((p) => visible(p) && (h1.compareDocumentPosition(p) & 4) && p.getBoundingClientRect().top + scrollY < foldH);
  out.ledeWords = lede ? lede.innerText.trim().split(/\s+/).length : 0;
  // heading levels that skip (h2 then h4)
  out.headingSkips = []; let prev = 0;
  for (const hd of document.querySelectorAll("h1,h2,h3,h4,h5,h6")) { if (!visible(hd)) continue; const lv = +hd.tagName[1]; if (prev && lv > prev + 1) out.headingSkips.push(`h${prev} → h${lv} at "${hd.innerText.trim().slice(0, 30)}"`); prev = lv; }
  // two or more filled (solid, contrasting) actions side by side in one group
  out.twoPrimaries = [];
  const filled = (a) => { const c = parse(getComputedStyle(a).backgroundColor), pc = bgOf(a.parentElement); return c && c.a >= 0.9 && pc && contrast(c, pc) > 1.6; };
  for (const g of new Set(actions.map((a) => a.parentElement))) { if (!g) continue; const kids = [...g.children].filter((k) => k.matches("a,button") && visible(k)); if (kids.length > 1 && kids.filter(filled).length > 1) out.twoPrimaries.push(kids.map((k) => k.innerText.trim().slice(0, 20)).join(" + ")); }
  out.twoPrimaries = out.twoPrimaries.slice(0, 3);
  // a sliver of the next section showing at the bottom of the first viewport
  const blocks = [...document.querySelectorAll("main > section, main > div, body > section, main > article")].filter(visible);
  const second = blocks.find((b) => b.getBoundingClientRect().top + scrollY > 40);
  out.peek = second ? Math.round(foldH - (second.getBoundingClientRect().top + scrollY)) : -1;
  // ---- detail checks adapted from Stageshow's film lines (MIT): stat-wrap, skeleton, tight-control, fat-row
  const nameOf = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : ""}`;
  // a big stat whose number and unit wrap onto two lines
  out.statWrap = [];
  for (const e of document.querySelectorAll("body *")) {
    if (out.statWrap.length >= 4 || !visible(e) || e.closest("svg,[aria-hidden=true] svg")) continue;
    const s = getComputedStyle(e), size = parseFloat(s.fontSize); if (size < 36) continue;
    const t = (e.innerText || "").replace(/\s+/g, " ").trim(); if (!/\d/.test(t) || t.length > 16 || !/\s|%|[a-z]/i.test(t)) continue;
    if ([...e.children].some((k) => parseFloat(getComputedStyle(k).fontSize) >= 36 && (k.innerText || "").trim() === t)) continue;
    const rg = document.createRange(); rg.selectNodeContents(e); const rects = [...rg.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
    const tops = [...new Set(rects.map((r) => Math.round(r.bottom / 4)))];
    if (tops.length > 1 && Math.max(...rects.map((r) => r.bottom)) - Math.min(...rects.map((r) => r.bottom)) > size * 0.6) out.statWrap.push(`${nameOf(e)} "${t}"`);
  }
  // a button sitting closer than 8px under the field, divider or card edge above it
  out.tightControl = [];
  for (const b of document.querySelectorAll("button, a[class*=btn], a[class*=button], [role=button], input[type=submit]")) {
    if (out.tightControl.length >= 4 || !visible(b)) continue;
    const br = b.getBoundingClientRect(); if (br.height < 20) continue;
    let prev = b.previousElementSibling, host = b;
    while (!prev && host.parentElement && host.parentElement.children.length === 1) { host = host.parentElement; prev = host.previousElementSibling; }
    if (!prev || !visible(prev) || !prev.matches("input,textarea,select,hr,[class*=field],[class*=input],[class*=card]")) continue;
    const pr = prev.getBoundingClientRect(); const gap = br.top - pr.bottom;
    const overlapX = Math.min(br.right, pr.right) - Math.max(br.left, pr.left);
    if (gap >= 0 && gap < 8 && overlapX > 0) out.tightControl.push(`${nameOf(b)} "${(b.innerText || b.value || "").trim().slice(0, 24)}" sits ${gap.toFixed(1)}px under ${nameOf(prev)}`);
  }
  // one-line list rows three times taller than their words
  out.fatRows = [];
  for (const list of document.querySelectorAll("ul, ol, tbody, [role=list], [class*=list], [class*=rows]")) {
    if (out.fatRows.length >= 3 || !visible(list)) continue;
    const kids = [...list.children].filter(visible); if (kids.length < 3) continue;
    let fat = 0, worst = 0;
    for (const k of kids) {
      const kr = k.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(k);
      const lines = [...rg.getClientRects()].filter((r) => r.width > 1); if (!lines.length) continue;
      const lh = Math.max(...lines.map((r) => r.height)); const oneLine = Math.max(...lines.map((r) => r.top)) - Math.min(...lines.map((r) => r.top)) < lh * 0.6;
      if (!oneLine || k.querySelector("img,video,canvas,picture,svg[width],button,input")) continue;
      const fs = parseFloat(getComputedStyle(k).fontSize); if (kr.height > Math.max(3 * fs * 1.3, 60) && kr.height < 400) { fat++; worst = Math.max(worst, Math.round(kr.height)); }
    }
    if (fat >= 2 && fat >= kids.length / 2) out.fatRows.push(`${nameOf(list)}: ${fat} of ${kids.length} one-line rows are up to ${worst}px tall`);
  }
  return out;
}

// skeleton or shimmer placeholders still on screen once loading should be over
function skeletonProbe() {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 8 && r.height > 2 && s.visibility !== "hidden" && s.display !== "none" && parseFloat(s.opacity) > 0.2 && !e.closest("[hidden]"); };
  const nm = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : ""}`;
  return [...new Set([...document.querySelectorAll("[class*=skeleton],[class*=shimmer],.sk,[data-skeleton]")].filter(vis).map(nm))].slice(0, 4);
}

// phone feel, RTL, icon weight and copy signs (references/mobile-native.md, worst-case.md; signs adapted from unslop, CC BY 4.0)
function extraProbe() {
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== "hidden" && s.display !== "none" && parseFloat(s.opacity) > 0.05; };
  const nm = (e) => `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : e.className && typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : ""}`;
  const o = {};
  o.smallInputs = [...new Set([...document.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]):not([type=submit]):not([type=button]):not([type=color]):not([type=file]), select, textarea")].filter(vis).filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => `${nm(e)} ${parseFloat(getComputedStyle(e).fontSize)}px`))].slice(0, 4);
  o.fixedBottom = [...document.querySelectorAll("body *")].filter((e) => { const s = getComputedStyle(e); if (!/fixed|sticky/.test(s.position)) return false; const r = e.getBoundingClientRect(); return r.width > innerWidth * 0.5 && r.bottom >= innerHeight - 2 && r.top > innerHeight * 0.5 && vis(e); }).map(nm).slice(0, 3);
  // right-to-left text in a left-to-right context, and letter spacing on Arabic
  const rtlRe = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/; o.rtl = []; o.arabicTracking = [];
  for (const e of document.querySelectorAll("h1,h2,h3,h4,p,li,a,button,span,td,label")) {
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    if (!own || !rtlRe.test(own) || !vis(e)) continue;
    const s = getComputedStyle(e); if (s.direction !== "rtl" && !e.closest("[dir=auto]") && !e.closest("bdi") && o.rtl.length < 3) o.rtl.push(`"${own.slice(0, 24)}"`);
    if (/[\u0600-\u06FF]/.test(own) && parseFloat(s.letterSpacing) > 0.2 && o.arabicTracking.length < 3) o.arabicTracking.push(`"${own.slice(0, 24)}" ${s.letterSpacing}`);
  }
  // icon stroke weight as rendered (stroke-width × rendered size / viewBox size)
  const strokes = [];
  for (const svg of document.querySelectorAll("svg")) {
    const r = svg.getBoundingClientRect(); if (r.width < 10 || r.width > 32 || !vis(svg) || svg.closest("[data-visual],canvas")) continue;
    const p = svg.querySelector("path,line,circle,rect,polyline,polygon"); if (!p) continue; const s = getComputedStyle(p);
    if (s.stroke === "none" || !parseFloat(s.strokeWidth)) continue;
    const vb = svg.viewBox?.baseVal?.height || r.height; strokes.push(+(parseFloat(s.strokeWidth) * r.height / vb).toFixed(2));
  }
  o.iconStrokes = strokes.length >= 3 ? { min: Math.min(...strokes), max: Math.max(...strokes), n: strokes.length } : null;
  // copy signs
  const heads = [...document.querySelectorAll("h1,h2,h3")].filter(vis);
  o.heavyHeads = heads.filter((h) => +getComputedStyle(h).fontWeight >= 800).map((h) => `"${h.innerText.trim().slice(0, 30)}" ${getComputedStyle(h).fontWeight}`).slice(0, 3);
  o.shout = heads.filter((h) => /!/.test(h.innerText)).map((h) => `"${h.innerText.trim().slice(0, 40)}"`).slice(0, 3);
  const copy = [...document.querySelectorAll("h1,h2,h3,p,li,a,button")].filter(vis).map((e) => e.innerText).join(" \n ");
  o.hype = [...new Set((copy.match(/\b(supercharge[sd]?|seamless(ly)?|unlock(s|ing)?|revolutioni[sz]e[sd]?|game[- ]?changer|next[- ]level|cutting[- ]edge|effortless(ly)?|unleash(es)?|elevate your|empower(s|ing)? you)\b/gi) || []).map((w) => w.toLowerCase()))].slice(0, 5);
  o.trustClaims = [...new Set(copy.match(/\b(trusted|loved|used|chosen)\s+by\s+(over\s+)?[\d.,]+\s*[kKmM]?\+?\s*(teams|companies|users|customers|people|developers|businesses|brands)/gi) || [])].slice(0, 3);
  const h1 = heads.find((h) => h.tagName === "H1");
  const badge = h1 && (h1.previousElementSibling || h1.parentElement?.previousElementSibling);
  o.heroBadge = badge && vis(badge) && badge.innerText.trim().length < 48 && /^(✨|🚀|new\b|introducing|announcing|beta\b|now (live|available)|v\d)/i.test(badge.innerText.trim()) ? badge.innerText.trim().slice(0, 40) : null;
  return o;
}

// worst-case data states (references/worst-case.md): the page reads ?demo=<state>
function stateProbe() {
  const text = document.body.innerText || "";
  return { len: text.length, hash: [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7),
    raw: [...new Set(text.match(/\b(NaN|undefined|\[object Object\]|Infinity)\b|(^|\s)null(\s|$)/g) || [])].map((x) => x.trim()).slice(0, 4),
    plural: [...new Set(text.match(/\b1 (items|members|users|days|results|files|comments|people|messages|orders|tasks|seats|reviews)\b|\b0 (item|member|user|day|result|file|comment|message|order|task)\b/gi) || [])].slice(0, 3),
    broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getBoundingClientRect().width > 0).map((i) => (i.getAttribute("src") || "").slice(0, 60)).slice(0, 3) };
}

let srv = null, url = target;
if (!/^https?:/.test(target)) { if (!fs.existsSync(target)) { console.error("not found: " + target); process.exit(2); } srv = await serve(target); url = srv.url; }
const exe = opt("chrome", process.env.CHROME_PATH);
const browser = await launchChromium({chrome:exe});
fs.mkdirSync(outDir, { recursive: true });

const fails = [], warns = [], notes = [];
const F = (id, msg) => fails.push(`FAIL ${id}  ${msg}`);
const W = (id, msg) => warns.push(`WARN ${id}  ${msg}`);
let first = null;
const consoleErrors = new Set();
const gsapWarns = new Set();
let reducedGsap = null;

let deep = null;
let mob = null, extra = null;

// ---- smooth scroll (Lenis) probe: installed before the page runs, so it can
// wrap every Lenis instance's raf and count calls per frame (references/smooth-scroll.md)
const smoothProbe = () => {
  const st = (window.__smoothCheck = { instances: [], calls: [] });
  const hook = (inst) => {
    if (!inst || typeof inst !== "object" || inst.__cpHooked || typeof inst.raf !== "function") return;
    inst.__cpHooked = true; st.instances.push(inst);
    const raf = inst.raf;
    inst.raf = (t) => { st.calls.push([performance.now(), t]); return raf.call(inst, t); };
  };
  let L; Object.defineProperty(window, "Lenis", { configurable: true, get: () => L, set(v) {
    L = typeof v === "function" ? new Proxy(v, { construct(T, a, nt) { const i = Reflect.construct(T, a, nt); hook(i); return i; } }) : v; } });
  let X; Object.defineProperty(window, "__lenis", { configurable: true, get: () => X, set(v) { X = v; hook(v); } });
};
async function smoothPass(page, w, h) {
  const base = await page.evaluate(() => {
    const out = { lenis: !!window.lenisVersion, version: window.lenisVersion || null };
    // general: sticky elements that can't pin, anchors hidden under a fixed header
    out.stuckSticky = [];
    for (const e of document.querySelectorAll("body *")) {
      if (getComputedStyle(e).position !== "sticky") continue;
      for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (a === document.body && getComputedStyle(document.documentElement).overflowY === "visible") continue; // body overflow goes to the viewport
        if (/hidden|auto|scroll/.test(s.overflowY) || /hidden|auto|scroll/.test(s.overflowX)) { if (/hidden/.test(s.overflowY + s.overflowX) || a.scrollHeight <= a.clientHeight + 1) { out.stuckSticky.push(`${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/)[0] : ""} inside ${a.tagName.toLowerCase()}${a.className && typeof a.className === "string" ? "." + a.className.trim().split(/\s+/)[0] : ""} (overflow ${s.overflowY})`); } break; }
      }
    }
    const header = [...document.querySelectorAll("header, nav, [role=banner]")].find((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return (s.position === "fixed" || s.position === "sticky") && r.top <= 1 && r.height > 24 && r.width > innerWidth * 0.5; });
    const anchors = [...document.querySelectorAll('a[href^="#"]')].filter((a) => a.getAttribute("href").length > 1 && document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))));
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const margins = anchors.some((a) => parseFloat(getComputedStyle(document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)))).scrollMarginTop) > 0);
    out.anchorUnderHeader = header && anchors.length && pad < header.getBoundingClientRect().height * 0.8 && !margins ? { header: Math.round(header.getBoundingClientRect().height), pad } : null;
    if (!out.lenis) return out;
    let css = false;
    for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (/lenis-(smooth|stopped|autoToggle)/.test(r.cssText)) { css = true; break; } } catch {} if (css) break; }
    out.css = css;
    const st = window.__smoothCheck || { instances: [] };
    const roots = st.instances.filter((i) => !i.options?.wrapper || i.options.wrapper === window || i.options.wrapper === document.documentElement || i.options.wrapper === document.body);
    out.hooked = st.instances.length; out.roots = roots.length;
    const i = roots[0] || st.instances[0];
    if (i) {
      out.reduced = i.options?.respectReducedMotion !== false;
      out.autoRaf = !!i.options?.autoRaf;
      const subs = i.emitter?.events?.scroll || [];
      out.stSynced = !window.ScrollTrigger || subs.includes(window.ScrollTrigger.update);
      out.st = !!window.ScrollTrigger;
      out.gsap = !!window.gsap;
    }
    return out;
  });
  if (!base.lenis || !base.hooked) return base;
  // a real wheel glide: sample scrollY every frame and count raf calls per frame
  await page.evaluate(() => { window.scrollTo(0, 0); window.__lenis?.reset?.(); window.__smoothCheck.calls.length = 0; });
  await page.waitForTimeout(250);
  await page.mouse.move(Math.round(w / 2), Math.round(h / 2));
  const sampler = page.evaluate(() => new Promise((resolve) => { const ys = []; const t0 = performance.now(); const tick = () => { ys.push(window.scrollY); if (performance.now() - t0 < 1400) requestAnimationFrame(tick); else resolve(ys); }; requestAnimationFrame(tick); }));
  await page.waitForTimeout(60);
  for (let k = 0; k < 3; k++) { await page.mouse.wheel(0, 240); await page.waitForTimeout(16); }
  const ys = await sampler;
  const calls = await page.evaluate(() => window.__smoothCheck.calls.slice());
  // frames: calls within 4ms belong to one frame
  let doubled = 0, clocks = 0;
  for (let k = 1; k < calls.length; k++) if (calls[k][0] - calls[k - 1][0] < 4) { doubled++; if (Math.abs(calls[k][1] - calls[k - 1][1]) > 2) clocks++; }
  const moved = ys[ys.length - 1] - ys[0];
  const steps = new Set(ys.map((y) => Math.round(y))).size;
  let backwards = 0; for (let k = 1; k < ys.length; k++) if (ys[k] < ys[k - 1] - 1) backwards++;
  await page.evaluate(() => window.scrollTo(0, 0));
  return { ...base, glide: { moved: Math.round(moved), steps, backwards, frames: ys.length }, doubled, clocks, rafCalls: calls.length };
}

// ---- GSAP probe (references/gsap-engineering.md): runs in the page after the scroll-through
const gsapProbe = () => {
  const g = window.gsap; if (!g) return null;
  const ST = window.ScrollTrigger || (g.core?.globals?.() || {}).ScrollTrigger;
  const out = { version: g.version, markers: document.querySelectorAll(".gsap-marker-start, .gsap-marker-scroller-start").length, st: 0 };
  if (!ST) return out;
  const all = ST.getAll(); out.st = all.length;
  const label = (t) => { const e = t.trigger; return e ? e.tagName.toLowerCase() + (e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : "") : (t.vars.id || "trigger"); };
  out.nested = all.filter((t) => t.animation && t.animation.parent && t.animation.parent !== g.globalTimeline && !t.animation.parent.scrollTrigger).map(label);
  out.both = all.filter((t) => t.vars.scrub && t.vars.toggleActions && t.vars.toggleActions !== "play").map(label);
  // container animations: linear, and actually moving
  const cas = [...new Set(all.map((t) => t.vars.containerAnimation).filter(Boolean))];
  out.caEase = cas.filter((a) => { const e = a.vars.ease ?? a.vars.defaults?.ease; return e !== "none" && e !== "linear"; }).length;
  // pinned or scrubbed scenes whose animation changes nothing on screen
  const els = (a) => { const t = a.getChildren ? a.getChildren(true, true, false).flatMap((c) => c.targets()) : a.targets(); return t.filter((x) => x instanceof Element).slice(0, 12); };
  const snap = (list) => list.map((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), s.transform, s.opacity, s.clipPath, e.getAttribute("d")].join("|"); }).join(";");
  out.dead = [];
  for (const t of all) {
    const a = t.animation; if (!a || !(t.pin || t.vars.scrub || cas.includes(a))) continue;
    const list = els(a); if (!list.length) continue;
    const p = a.progress(); a.progress(0); const s0 = snap(list); a.progress(1); const s1 = snap(list); a.progress(p);
    if (s0 === s1) out.dead.push(label(t));
  }
  // refresh order with pins: getAll() order should follow page position
  const pins = all.filter((t) => t.pin);
  if (pins.length) {
    const y = (t) => t.trigger ? t.trigger.getBoundingClientRect().top + scrollY : t.start;
    const seq = all.filter((t) => !t.vars.containerAnimation).map(y);
    out.order = seq.some((v, k) => k && v < seq[k - 1] - 4);
  }
  // stale positions: what a fresh refresh would change
  const before = all.map((t) => [t.start, t.end]);
  ST.refresh();
  out.stale = [...new Set(all.filter((t, k) => Math.abs(t.start - before[k][0]) > 4 || Math.abs(t.end - before[k][1]) > 4).map(label))].slice(0, 4);
  return out;
};
const gsapReducedProbe = () => {
  const g = window.gsap; if (!g) return null;
  const ST = window.ScrollTrigger || (g.core?.globals?.() || {}).ScrollTrigger;
  const active = g.globalTimeline.getChildren(true, true, false).filter((a) => a.isActive() && a.duration() > 0.2 && a.targets().some((x) => x instanceof Element)).length;
  const scrub = ST ? ST.getAll().filter((t) => t.vars.scrub && t.animation).length : 0;
  return { active, scrub };
};
async function findAxe() { return resolveOptional("axe-core/axe.min.js"); }
async function deepPass(page) {
  const d = {};
  // scroll through the whole page, then look for text that is still invisible (a reveal that never fired)
  d.unrevealed = await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.7)) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 140)); }
    await new Promise((r) => setTimeout(r, 900)); scrollTo(0, 0); await new Promise((r) => setTimeout(r, 200));
    const faded = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (+s.opacity < 0.15 || s.visibility === "hidden") return true; } return false; };
    return [...document.querySelectorAll("main h1, main h2, main h3, main p, main li, section h2, section p")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (e.innerText || "").trim().length > 3 && !e.closest("[aria-hidden=true],[hidden],dialog:not([open]),[popover]") && faded(e); }).map((e) => e.innerText.trim().slice(0, 30)).slice(0, 5);
  });
  d.perf = await page.evaluate(() => new Promise((resolve) => {
    let lcp = 0, cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) lcp = Math.max(lcp, e.startTime); }).observe({ type: "largest-contentful-paint", buffered: true }); } catch {}
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
    setTimeout(() => {
      const res = performance.getEntriesByType("resource"), nav = performance.getEntriesByType("navigation")[0];
      const bytes = res.reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), nav ? nav.transferSize || nav.encodedBodySize || 0 : 0);
      const big = res.filter((r) => r.initiatorType === "img" && (r.encodedBodySize || 0) > 500000).map((r) => `${r.name.split("/").pop().slice(0, 40)} ${Math.round(r.encodedBodySize / 1024)}KB`);
      const oversized = [...document.images].filter((i) => i.naturalWidth && i.clientWidth && i.naturalWidth > i.clientWidth * 2.6).map((i) => `${(i.currentSrc || i.src).split("/").pop().slice(0, 40)} (${i.naturalWidth}px shown at ${i.clientWidth}px)`).slice(0, 4);
      const lazyHero = [...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight && i.loading === "lazy").length;
      resolve({ lcp: Math.round(lcp), cls: +cls.toFixed(3), kb: Math.round(bytes / 1024), big, oversized, lazyHero });
    }, 600);
  }));
  d.gsap = await page.evaluate(gsapProbe).catch((e) => ({ error: String(e).slice(0, 120) }));
  // WebGL: which renderer, how smooth, and whether a quality governor / fallback is in place (render-core)
  d.gpu = await page.evaluate(async () => {
    const gls = [...document.querySelectorAll("canvas")].map((c) => { try { return c.getContext("webgl2") || c.getContext("webgl"); } catch { return null; } }).filter(Boolean);
    if (!gls.length) return null;
    const gl = gls[0], dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    const fps = await new Promise((res) => { let n = 0; const t0 = performance.now(); (function f() { n++; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : res(Math.round(n / 2)); })(); });
    const q = window.__iwmQuality ? { ...window.__iwmQuality } : null;
    const lost = gls.some((g) => g.isContextLost());
    return { count: gls.length, renderer, software: /swiftshader|llvmpipe|software|basic render/i.test(renderer), fps, quality: q, lost };
  }).catch(() => null);
  await page.evaluate(() => scrollTo(0, 0));
  d.smooth = await smoothPass(page, page.viewportSize().width, page.viewportSize().height);
  // keyboard walk
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  const seen = [], noRing = new Set(); let trapped = false;
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const f = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e); const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none" || e.matches(":focus-visible") && s.outlineStyle !== "none";
      if (!e.dataset.cpk) e.dataset.cpk = String((window.__cpk = (window.__cpk || 0) + 1));
      return { key: e.dataset.cpk, id: e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + ((e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 24) ? ` "${(e.innerText || e.getAttribute("aria-label")).trim().slice(0, 24)}"` : ""), ring }; });
    if (!f) { if (seen.length) break; else continue; }
    if (!f.ring) noRing.add(f.id);
    if (seen.length >= 3 && seen.slice(-3).every((x) => x === f.key)) { trapped = f.id; break; }
    if (seen.length && seen[0] === f.key) break; // wrapped around to the first stop
    seen.push(f.key);
  }
  d.keys = { reached: new Set(seen).size, noRing: [...noRing].slice(0, 5), trapped };
  d.skipLink = await page.evaluate(() => !!document.querySelector('a[href^="#"]:first-of-type') && /skip|main|content/i.test(document.querySelector('a[href^="#"]')?.innerText || ""));
  // hover contrast on actions
  d.hoverLow = [];
  const targets = await page.$$("main a, main button, header a, header button");
  for (const el of targets.slice(0, 14)) {
    try {
      if (!(await el.isVisible())) continue;
      await el.hover({ timeout: 800 }); await page.waitForTimeout(260);
      const r = await el.evaluate((e) => {
        const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
        const parse = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "rgba(0,0,0,0)"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data; return a ? { r, g, b, a: a / 255 } : null; };
        const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        let bg = null; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== "none") return null; const c = parse(s.backgroundColor); if (c && c.a > 0.9) { bg = c; break; } }
        bg ||= { r: 255, g: 255, b: 255 }; const fg = parse(getComputedStyle(e).color); if (!fg || !(e.innerText || "").trim()) return null;
        const [x, y] = [lum(fg), lum(bg)].sort((p, q) => q - p); const size = parseFloat(getComputedStyle(e).fontSize);
        return { ratio: (x + 0.05) / (y + 0.05), need: size >= 24 ? 3 : 4.5, text: e.innerText.trim().slice(0, 24) };
      });
      if (r && r.ratio < r.need) d.hoverLow.push(`"${r.text}" ${r.ratio.toFixed(2)}:1 on hover`);
    } catch {}
  }
  await page.mouse.move(0, 0);
  // axe-core when installed
  const axe = await findAxe();
  if (axe) {
    try {
      await page.addScriptTag({ path: axe });
      d.axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] })).violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help })));
    } catch (e) { d.axeError = String(e).slice(0, 120); }
  }
  return d;
}

for (const w of [1280, ...widths]) {
  const h = heights[w] || Math.round(w * 0.62);
  const page = await browser.newPage({ viewport: { width: w, height: h }, colorScheme: flag("dark") ? "dark" : "light" });
  page.on("console", (m) => m.type() === "error" && !/^Failed to load resource/.test(m.text()) && consoleErrors.add(m.text().slice(0, 160)));
  page.on("console", (m) => m.type() === "warning" && /GSAP|Missing plugin|registerPlugin|Invalid property|Invalid scope/.test(m.text()) && gsapWarns.add(m.text().slice(0, 160)));
  await page.addInitScript(smoothProbe);
  page.on("pageerror", (e) => consoleErrors.add(String(e).slice(0, 160)));
  page.on("response", (r) => r.status() >= 400 && consoleErrors.add(`HTTP ${r.status()} for ${r.url().slice(0, 140)}`));
  await page.goto(url, { waitUntil: "networkidle" }).catch(() => page.goto(url));
  await page.waitForTimeout(900);
  const facts = await page.evaluate(inspect, [w, h]);
  // give a slow load up to 4s more before calling a skeleton stuck
  facts.skeletons = await page.evaluate(skeletonProbe);
  for (let t = 0; facts.skeletons.length && t < 4; t++) { await page.waitForTimeout(1000); facts.skeletons = await page.evaluate(skeletonProbe); }
  if (w === 1280) {
    first = facts;
    if (opt("states")) first.textHash = (await page.evaluate(stateProbe).catch(() => ({}))).hash;
    if (mode === "persuade" && facts.h1 && facts.h1.bottom > h) F("fold", `headline is not fully visible at 1280x800 (bottom at ${Math.round(facts.h1.bottom)}px)`);
    if (mode === "persuade" && !facts.foldAction) F("fold", "no primary action fully visible at 1280x800");
  } else {
    await page.screenshot({ path: path.join(outDir, `${w}.png`), fullPage: true });
    if (facts.overflow > 1) F("overflow", `horizontal overflow of ${facts.overflow}px at ${w}px wide`);
    if (w <= 430 && mode === "persuade" && !facts.foldAction) W("fold", `no primary action in the first phone screen (${w}x${h}); put the main button (or a sticky one) above the fold on phones too`);
    for (const c of facts.collisions || []) W("collision", `text overlaps other text at ${w}px: ${c}`);
    if (w <= 430 && !mob) mob = await page.evaluate(extraProbe).catch(() => null);
    if (w === Math.max(...widths)) for (const k of ["lowContrast", "eyebrows", "gradientText", "greyOnColour", "overImage", "cramped"]) first[k] = facts[k];
  }
  // deep pass on the widest view: performance, keyboard, hover contrast, axe
  if (w === Math.max(...widths)) { deep = await deepPass(page); extra = await page.evaluate(extraProbe).catch(() => null); }
  // reduced motion pass on the widest view
  if (w === Math.max(...widths)) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload(); await page.waitForTimeout(500);
    reducedGsap = await page.evaluate(gsapReducedProbe).catch(() => null);
    await page.screenshot({ path: path.join(outDir, `${w}-reduced-motion.png`) });
  }
  await page.close();
}
// worst-case data states: the same page with ?demo=<state>
const stateRuns = [];
for (const st of String(opt("states", "")).split(",").map((s) => s.trim()).filter(Boolean)) {
  for (const w of [...new Set([Math.min(...widths), Math.max(...widths)])]) {
    const h = heights[w] || Math.round(w * 0.62), u = new URL(url); u.searchParams.set("demo", st);
    const page = await browser.newPage({ viewport: { width: w, height: h } }); const errs = new Set();
    page.on("pageerror", (e) => errs.add(String(e).slice(0, 120))); page.on("console", (m) => m.type() === "error" && !/^Failed to load resource/.test(m.text()) && errs.add(m.text().slice(0, 120)));
    await page.goto(u.href, { waitUntil: "networkidle" }).catch(() => page.goto(u.href)); await page.waitForTimeout(700);
    const fx = await page.evaluate(inspect, [w, h]), sp = await page.evaluate(stateProbe);
    await page.screenshot({ path: path.join(outDir, `state-${st}-${w}.png`), fullPage: true });
    stateRuns.push({ st, w, overflow: fx.overflow, collisions: fx.collisions || [], errs: [...errs], ...sp }); await page.close();
  }
}
await browser.close();
srv?.server.close();

// ---- judgments
const f = first, css = f.css;
for (const e of consoleErrors) F("console", e);
if (!f.lang) F("head", "<html> has no lang");
if (!f.title) F("head", "no <title>");
if (!f.meta.description) F("head", "no meta description");
if (!f.meta.viewport) F("head", "no viewport meta");
if (!f.meta.ogTitle || !f.meta.ogImage) W("head", "missing og:title / og:image (link previews)");
if (!f.meta.themeColor) W("head", "no theme-color meta");
if (!f.favicon || f.favicon === "data:,") W("head", "no real favicon");
if (f.bodyFont < 16) F("type", `body font-size ${f.bodyFont}px is under 16px`);
if (f.imgsNoAlt) F("a11y", `${f.imgsNoAlt} <img> without alt`);
for (const t of f.lowContrast) F("contrast", t);
for (const t of f.eyebrows) F("eyebrow", `tracked-capitals label: "${t}"`);
for (const t of f.emojiIcons) F("icons", `emoji used as an icon or label: "${t}"`);
for (const t of f.gradientText) W("gradient-text", `"${t}"`);
for (const t of f.greyOnColour) W("grey-on-colour", `neutral grey text on a coloured surface: "${t}"; tint it from the surface hue or use the surface's ink`);
for (const t of f.cramped) W("cramped", `text within 6px of its box edge: ${t}`);
if (f.overImage) W("text-over-image", `${f.overImage} text element(s) sit on an image or gradient; contrast can't be measured, so check each has a scrim or solid ground`);
{ const g = f.groundHsl, warmCream = g.l > 0.88 && g.l < 0.985 && g.h >= 25 && g.h <= 65 && g.s > 0.15;
  const nearBlack = f.ground && Math.max(f.ground.r, f.ground.g, f.ground.b) < 28, neon = f.accents.length > 0;
  if (warmCream && (f.displaySerif || f.displayItalic)) W("ai-look", "warm cream ground with a serif display: AI look #1 (design-brief.md § 4). Keep it only if the brief's world calls for it");
  else if (warmCream) W("ai-look", "warm cream page ground, the most common generated palette; confirm the brief's world asks for it");
  if (nearBlack && neon) W("ai-look", `near-black ground with a saturated accent (hue ${f.accents[0]}): AI look #2 (design-brief.md § 4); confirm the world asks for it`); }
for (const t of f.placeholders || []) W("copy", `placeholder text left in the page: "${t}" (fill it or remove the block)`);
for (const t of f.dashes) W("copy", `em dash in display copy: "${t}"`);
for (const t of f.gradNoBase || []) W("contrast", `"${t}" sits on a gradient with no solid background-color under it; add one (the gradient's darkest stop) so contrast can be checked and holds if the gradient fails`);
if (mode === "persuade" && f.ledeWords > 16) W("copy", `hero paragraph is ${f.ledeWords} words; one sentence of about 12 words reads at a glance`);
for (const t of f.headingSkips || []) W("a11y", `heading level skips: ${t}`);
for (const t of f.scaffold || []) W("scaffold", `demo or developer control visible in the UI: "${t.slice(0, 40)}"; move it behind a URL flag (?demo=empty) or a hidden panel`);
for (const t of f.twoPrimaries || []) W("hierarchy", `two filled actions side by side (${t}); keep one filled primary and make the other an outline or text link`);
for (const t of f.statWrap || []) W("stat-wrap", `a big number and its unit wrap onto two lines: ${t}; keep the pair on one line (white-space: nowrap, size the number to its tile, or move the unit into the lead line) (bento-grids.md § 1)`);
for (const t of f.skeletons || []) W("skeleton", `skeleton/shimmer placeholder still visible after the page settled: ${t}; resolve it into content, or turn a stuck load into the error state with Retry (loading-states.md)`);
for (const t of f.tightControl || []) W("tight-control", `${t}; a button keeps 8 to 12px from the field, line or card edge above it (ui-detail-craft.md § 2)`);
for (const t of f.fatRows || []) W("fat-row", `${t}; a one-line row is its words plus 8 to 12px of padding, add rows rather than air (ui-detail-craft.md § 2)`);
if (mode === "persuade" && f.peek > 0 && f.peek < 72) W("fold", `the next section shows a ${f.peek}px sliver at the bottom of the first screen; either end the hero cleanly or show a deliberate, readable peek`);
if (f.h1 && f.h1.words > 9 && mode === "persuade") W("copy", `headline is ${f.h1.words} words; aim for 7 or fewer`);
if (f.h1 && !/balance|pretty/.test(f.h1.wrap)) W("type", "h1 has no text-wrap: balance");
const sysFonts = /^(ui-sans-serif|system-ui|-apple-system|blinkmacsystemfont|segoe ui|arial|helvetica|roboto|sans-serif|georgia|times new roman|serif)$/i;
if (f.h1) { const fam = f.h1.font.split(",")[0].replace(/["']/g, "").trim(); if (sysFonts.test(fam)) W("type", `display face is a system font (${fam}); source and self-host one that fits`); }

const all = css.map((r) => r.full || r.text).join("\n");
// CSSOM serialises "transition: all .3s" as "transition: 0.3s"
if (/transition(-property)?\s*:\s*all\b/i.test(all) || /transition\s*:\s*[\d.]+m?s(\s+[\w-]+(\([^)]*\))?)*\s*(;|$|,)/im.test(all)) F("motion", "transition: all (name the properties)");
for (const r of css) {
  const m = (r.text.match(/transition(?:-property)?\s*:\s*([^;]+)/i) || [])[1] || "";
  if (/\b(width|height|top|left|right|bottom|margin|padding)\b/.test(m)) F("motion", `layout property transitioned in "${r.sel}": ${m.trim().slice(0, 60)}`);
  if (r.sel.startsWith("@keyframes") && /\{[^}]*\b(width|height|top|left)\s*:/.test(r.text)) F("motion", `${r.sel} animates a layout property`);
}
const animates = /transition|animation|@keyframes/i.test(all) || /gsap|requestAnimationFrame/.test(all);
if (animates && !css.some((r) => /prefers-reduced-motion/.test(r.media))) F("motion", "animations without a prefers-reduced-motion rule");
if (f.focusables && !/:focus-visible/.test(all)) F("focus", "no :focus-visible style");
if (!/:disabled|\[disabled\]|aria-disabled/.test(all)) W("states", "no disabled styling anywhere");
if (/(width\s*:\s*100vw)/.test(all)) W("overflow", "100vw width (use 100% with overflow-x: clip)");
if (/overflow-x\s*:\s*hidden/.test(all)) W("overflow", "overflow-x: hidden (use clip so sticky still works)");

// tokens: literal colours / fonts outside :root and theme blocks
const isTokenBlock = (s) => /^(:root|html|\[data-theme[^\]]*\]|:root\[[^\]]*\]|\.theme-[\w-]+)$/.test(s.trim());
let colourLits = 0, fontLits = 0; const litSel = new Set();
for (const r of css) {
  if (!r.sel || r.sel.startsWith("@") || isTokenBlock(r.sel)) continue;
  const decls = r.text.split(";").filter((d) => !/^\s*--/.test(d));
  for (const d of decls) {
    if (/(#[0-9a-f]{3,8}\b|rgba?\(\s*\d|hsla?\(\s*\d|oklch\(\s*[\d.])/i.test(d) && !/var\(/.test(d.split(":")[1] || "")) { colourLits++; litSel.add(r.sel); }
    if (/font-family\s*:\s*\S/.test(d) && !/var\(|inherit|initial/.test(d)) { fontLits++; litSel.add(r.sel); }
  }
}
if (colourLits) F("tokens", `${colourLits} literal colour(s) outside the token block (e.g. ${[...litSel].slice(0, 3).join(", ")})`);
if (fontLits) F("tokens", `${fontLits} literal font-family outside the token block`);

// spacing scale + column gaps
const off = new Set(), gaps = new Set();
for (const r of css) {
  if (!r.sel || r.sel.startsWith("@")) continue;
  for (const m of r.text.matchAll(/(?:^|;\s*)(padding|margin|gap|column-gap|row-gap)[\w-]*\s*:\s*([^;]+)/g)) {
    for (const px of m[2].matchAll(/(-?\d+(?:\.\d+)?)px/g)) { const v = Math.abs(+px[1]); if (v > 2 && v % 4) off.add(`${m[1]}:${px[0]} (${r.sel.slice(0, 30)})`); }
    if (/gap/.test(m[1]) && /grid-template-columns/.test(r.text)) gaps.add(m[2].trim());
  }
}
if (off.size) W("spacing", `${off.size} value(s) off the 4px scale, e.g. ${[...off].slice(0, 3).join("; ")}`);
if (gaps.size > 2) W("rhythm", `${gaps.size} different grid column gaps (${[...gaps].join(", ")}); use one`);
const hue = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.15) return -1; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
for (const g of all.matchAll(/(?:linear|radial|conic)-gradient\(([^;]+)/g)) {
  const hs = [...g[1].matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g)].map((m) => hue(+m[1], +m[2], +m[3])).filter((h) => h >= 0);
  if (hs.some((h) => h >= 255 && h <= 300) && hs.some((h) => h >= 200 && h <= 300) && hs.length > 1) { W("slop", "purple/blue gradient"); break; }
}
if (deep) {
  const p = deep.perf;
  const softGL = deep.gpu?.software;
  if (p.lcp > 4000 && !softGL) F("perf", `largest contentful paint ${p.lcp}ms locally (aim under 2500ms)`);
  else if (p.lcp > 2500) W("perf", `largest contentful paint ${p.lcp}ms locally (aim under 2500ms)${softGL ? "; measured on a software GPU, which stalls the main thread: re-check on real hardware" : ""}`);
  if (deep.gpu) {
    const g = deep.gpu, q = g.quality;
    notes.push(`webgl: ${g.count} context(s), ${g.software ? "software renderer" : "GPU"} (${g.renderer.slice(0, 60)}), ${g.fps} fps${q ? `, governor scale ${q.scale}${q.fellBack ? ", FALLBACK active" : ""}` : ", no quality governor"}`);
    if (g.lost) F("webgl", "a WebGL context is lost and the page did not recover; handle webglcontextlost/restored (render-core/gpu.mjs does)");
    if (!q && g.fps < 30) W("webgl", `the WebGL scene runs at ${g.fps} fps here and has no quality governor or fallback; slow devices will stutter. Use render-core/governor.mjs (createGovernor) or the object stage, and give it a fallback`);
    else if (!q) W("webgl", "WebGL scene without a quality governor (window.__iwmQuality); add render-core/governor.mjs so weak GPUs lower resolution or fall back instead of stuttering");
    if (q?.fellBack) notes.push("webgl: the governor fell back during the run, so later screenshots may mix the scene and the fallback; check the fallback looks finished (force it with the page's own switch)");
    notes.push("webgl: full-page screenshots cannot show a position:fixed canvas below the first screen; judge the scene section by section with replay.mjs or match.mjs");
  }
  if (p.cls > 0.25) F("perf", `layout shift ${p.cls} (aim under 0.1)`); else if (p.cls > 0.1) W("perf", `layout shift ${p.cls} (aim under 0.1): reserve space for images, fonts and embeds`);
  if (p.kb > 3000) W("perf", `page transferred ${p.kb}KB; aim under 1500KB for a landing page`);
  for (const b of p.big) W("perf", `image over 500KB: ${b}; serve AVIF/WebP at the displayed size`);
  for (const o of p.oversized) W("perf", `image much larger than shown: ${o}; add srcset/sizes`);
  if (p.lazyHero) W("perf", `${p.lazyHero} image(s) in the first viewport use loading="lazy"; the hero image should load eagerly with fetchpriority="high"`);
  if (deep.keys.trapped) F("keyboard", `focus gets stuck (keyboard trap) on ${deep.keys.trapped}`);
  if (deep.keys.reached === 0 && f.focusables > 0) F("keyboard", "Tab reaches no focusable element");
  for (const n of deep.keys.noRing) F("keyboard", `no visible focus indicator on ${n}`);
  if (!deep.skipLink && deep.keys.reached > 12) W("keyboard", `${deep.keys.reached} tab stops before the end and no skip link`);
  for (const t of deep.hoverLow) F("contrast", t);
  if (deep.unrevealed?.length) F("reveal", `${deep.unrevealed.length}+ text block(s) still invisible after scrolling the whole page (e.g. "${deep.unrevealed[0]}"); content must be visible by default, with motion only adding to it`);
  if (deep.axe) notes.push(`axe-core WCAG 2.2 AA scan: ${deep.axe.length} rule(s) violated`);
  if (deep.axe) for (const v of deep.axe) (v.impact === "critical" || v.impact === "serious" ? F : W)("axe", `${v.id} (${v.impact}, ${v.n}×): ${v.help}`);
  else notes.push(deep.axeError ? "axe-core failed: " + deep.axeError : "axe-core not installed: npm i -D axe-core for a full WCAG scan");
  notes.push(`perf (local, uncached): LCP ${p.lcp}ms, CLS ${p.cls}, ${p.kb}KB; keyboard: ${deep.keys.reached} tab stops`);
}

// GSAP (references/gsap-engineering.md)
for (const t of gsapWarns) (/Missing plugin|registerPlugin/.test(t) ? F : W)("gsap", `GSAP warned: ${t}`);
if (deep?.gsap && !deep.gsap.error) {
  const g = deep.gsap;
  if (g.markers) F("gsap", `ScrollTrigger markers are visible (${g.markers}); remove markers: true`);
  if (g.nested?.length) F("gsap", `scrollTrigger on a tween inside a timeline (${g.nested.join(", ")}); move it to the timeline or a top-level tween`);
  if (g.both?.length) W("gsap", `scrub and toggleActions on the same trigger (${g.both.join(", ")}); scrub wins, pick one`);
  if (g.caEase) F("gsap", `${g.caEase} containerAnimation tween(s) without ease: "none"; scroll and horizontal position drift apart`);
  if (g.dead?.length) F("gsap", `pinned/scrubbed scene changes nothing between start and end (${g.dead.join(", ")}); check the tween values (x vs xPercent, a distance clamped to 0)`);
  if (g.order) W("gsap", "ScrollTriggers with pins refresh out of page order; create them top to bottom or call ScrollTrigger.sort() after creating them");
  if (g.stale?.length) W("gsap", `trigger positions were stale until a refresh (${g.stale.join(", ")}); call ScrollTrigger.refresh() after fonts, images or data change layout, and size images`);
  notes.push(`gsap: ${g.version}, ${g.st} ScrollTrigger(s)`);
}
if (reducedGsap && (reducedGsap.active || reducedGsap.scrub)) W("gsap", `with prefers-reduced-motion on, GSAP still runs ${reducedGsap.active} tween(s) and ${reducedGsap.scrub} scrubbed scene(s); branch with gsap.matchMedia() and set final states`);

// smooth scroll (references/smooth-scroll.md)
if (deep?.smooth) {
  const sm = deep.smooth;
  for (const t of sm.stuckSticky || []) W("sticky", `position: sticky can't pin: ${t}; use overflow: clip on the ancestor`);
  if (sm.anchorUnderHeader) W("anchors", `in-page links land under the ${sm.anchorUnderHeader.header}px fixed header; set scroll-padding-top on html (or scroll-margin-top on targets)`);
  if (sm.lenis) {
    if (!sm.css) F("smooth", "Lenis is loaded without lenis.css; add the stylesheet (vendor/lenis/lenis.css or import 'lenis/dist/lenis.css')");
    if (mode === "operate" || mode === "read") W("smooth", `Lenis on a ${mode} page; tools and long reading feel laggy with smoothing, keep native scroll unless the brief asks`);
    if (!sm.hooked) notes.push("smooth: Lenis found but its instance isn't reachable; expose it as window.__lenis (smoothScroll() does) so the driver and glide checks can run");
    else {
      if (sm.roots > 1) F("smooth", `${sm.roots} Lenis instances on the page scroll; keep one`);
      if (sm.clocks > 2) F("smooth", `two frame drivers call lenis.raf with different clocks (${sm.clocks} doubled frames); keep exactly one: the GSAP ticker or autoRaf`);
      else if (sm.doubled > 4) W("smooth", `lenis.raf ran twice in ${sm.doubled} frames; keep exactly one driver`);
      if (sm.gsap && sm.autoRaf && sm.clocks) F("smooth", "GSAP is on the page and Lenis also has autoRaf: true; set autoRaf: false and drive it from gsap.ticker");
      if (sm.reduced === false) F("smooth", "respectReducedMotion is off; leave it at its default (floor rule 11)");
      if (sm.st && !sm.stSynced) W("smooth", "ScrollTrigger is on the page but not subscribed to Lenis scroll; add lenis.on('scroll', ScrollTrigger.update) (ignore if you sync through useLenis)");
      if (sm.glide) {
        if (sm.glide.moved < 40) F("smooth", `a wheel scroll moved the page ${sm.glide.moved}px; Lenis isn't advancing (no driver, or the page doesn't scroll natively)`);
        else if (sm.glide.steps < 6) W("smooth", `the wheel scroll jumped in ${sm.glide.steps} steps instead of gliding`);
        if (sm.glide.backwards > 1) W("smooth", `the page moved backwards ${sm.glide.backwards} times during one wheel scroll; something is fighting Lenis (a second driver, a router, or a script writing scrollTop)`);
      }
      notes.push(`smooth: Lenis ${sm.version}, ${sm.rafCalls} raf calls, wheel glide ${sm.glide?.moved}px over ${sm.glide?.steps} positions`);
    }
  }
}
// ---- phone feel (references/mobile-native.md)
const vp = f.meta.viewport || "";
if (/user-scalable\s*=\s*(no|0)\b|maximum-scale\s*=\s*1(\.0+)?\b/i.test(vp)) F("zoom", `viewport meta disables zoom ("${vp}"); remove user-scalable/maximum-scale and give inputs 16px text instead`);
for (const t of mob?.smallInputs || []) W("phone", `input text under 16px at 390 (${t}); iOS zooms in on focus and stays zoomed: font-size max(16px, 1rem)`);
if (/(?:^|[\s:(,])100vh\b/.test(all) && !/\b100[sdl]vh\b/.test(all)) W("phone", "100vh with no svh/dvh: on phones it is taller than the visible screen; min-height: 100svh for heroes, 100dvh for app shells");
const liftHover = css.filter((r) => /:hover/.test(r.sel) && !/hover/.test(r.media) && /transform|translate|scale|box-shadow|\btop\b/.test(r.text)).map((r) => r.sel);
if (liftHover.length) W("phone", `${liftHover.length} hover rule(s) that move or lift outside @media (hover: hover) (e.g. ${liftHover.slice(0, 2).join("; ").slice(0, 80)}); on touch they stick after a tap`);
if (f.focusables && !/tap-highlight-color/.test(all)) W("phone", "no -webkit-tap-highlight-color rule: phones flash grey over every tap; set it transparent on html and style :active");
if (/env\(\s*safe-area-inset/.test(all) && !/viewport-fit\s*=\s*cover/.test(vp)) W("phone", "env(safe-area-inset-*) used but the viewport meta has no viewport-fit=cover, so the insets are 0");
if (mob?.fixedBottom?.length && !/safe-area-inset-bottom/.test(all)) W("phone", `fixed bottom bar (${mob.fixedBottom.join(", ")}) with no env(safe-area-inset-bottom) padding; it sits under the home indicator`);
// ---- other signs (unslop, CC BY 4.0; design-floor.md § 3)
const ex = extra || {};
for (const t of ex.rtl || []) W("rtl", `right-to-left text in a left-to-right context: ${t}; set dir="rtl" (or dir="auto") and lang on its container (systems.md § RTL)`);
for (const t of ex.arabicTracking || []) W("rtl", `letter-spacing on Arabic text ${t}; Arabic is joined script, keep it at 0`);
if (ex.iconStrokes && ex.iconStrokes.max - ex.iconStrokes.min > 0.6) W("icons", `icon strokes render from ${ex.iconStrokes.min}px to ${ex.iconStrokes.max}px across ${ex.iconStrokes.n} icons; one set, one size and one stroke per scene (ui-detail-craft.md § icons)`);
for (const t of ex.heavyHeads || []) W("type", `heading at weight 800+ (${t}); size carries hierarchy, heavy weights read as generated unless the face is drawn for it`);
for (const t of ex.shout || []) W("copy", `exclamation mark in a heading: ${t}`);
if (ex.hype?.length) W("copy", `hype words in the copy: ${ex.hype.join(", ")}; say what the product does, with its own nouns`);
for (const t of ex.trustClaims || []) W("proof", `"${t}": a number with no source (floor rule 6); use the real figure with its source, or remove it`);
if (ex.heroBadge) W("hero-badge", `pill or badge above the headline ("${ex.heroBadge}"); remove it, or make real news a quiet text link`);
const glow = css.filter((r) => /box-shadow/.test(r.text) && [...r.text.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)\s+0px\s+0px\s+(\d+)px/g)].some((m) => Math.max(+m[1], +m[2], +m[3]) - Math.min(+m[1], +m[2], +m[3]) > 70 && +m[5] >= 8 && (m[4] === undefined || +m[4] > 0.15))).map((r) => r.sel);
if (glow.length) W("glow", `zero-offset coloured glow on ${glow.slice(0, 3).join(", ").slice(0, 80)}; depth comes from surface steps and offset shadows (design-floor.md § 2.10)`);
const loops = css.filter((r) => r.sel && !r.sel.startsWith("@") && /infinite/.test(r.text) && !/skeleton|shimmer|spin|load|busy|live|marquee|ticker|progress|caret|cursor|record/i.test(r.sel + r.text)).map((r) => r.sel);
if (loops.length) W("motion", `infinite animation on ${loops.slice(0, 3).join(", ").slice(0, 80)}; endless pulses and floats only on things that are live or loading`);
// ---- worst-case data states (references/worst-case.md)
for (const r of stateRuns) {
  const tag = `state ${r.st} @${r.w}`;
  if (r.overflow > 1) F("states", `${tag}: horizontal overflow of ${r.overflow}px`);
  for (const t of r.raw) F("states", `${tag}: raw "${t}" rendered`);
  for (const t of r.broken) F("states", `${tag}: broken image ${t}`);
  for (const t of r.errs) F("states", `${tag}: ${t}`);
  for (const c of r.collisions) W("states", `${tag}: text overlaps: ${c}`);
  for (const t of r.plural) W("states", `${tag}: "${t}" (plural rules: Intl.PluralRules)`);
}
for (const st of new Set(stateRuns.map((r) => r.st))) { const rs = stateRuns.filter((r) => r.st === st); if (rs.length && f.textHash !== undefined && rs.every((r) => r.hash === f.textHash)) W("states", `?demo=${st} shows the same text as the default page; read the flag where the fixture is chosen (references/worst-case.md)`); }
if (stateRuns.length) notes.push(`states: ${[...new Set(stateRuns.map((r) => r.st))].join(", ")} at ${[...new Set(stateRuns.map((r) => r.w))].join(", ")}px (state-*.png)`);
if (f.images === 0 && mode !== "operate") W("imagery", "no images, video, canvas or sized SVG anywhere; show the real thing, and mark live product UI or authored visuals with data-visual (design-floor.md § 6)");
notes.push(`screenshots: ${path.resolve(outDir)} (${widths.join(", ")} + reduced motion)`);

const report = { url, mode, fails, warns, notes };
fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
if (flag("json")) console.log(JSON.stringify(report, null, 2));
else {
  console.log(`check-page · ${url} · mode ${mode}${briefMode ? ` (from ${briefMode.brief})` : ""}`);
  for (const l of [...fails, ...warns, ...notes]) console.log("  " + l);
  console.log(`\n${fails.length} FAIL, ${warns.length} WARN`);
}
process.exit(fails.length ? 1 : 0);
