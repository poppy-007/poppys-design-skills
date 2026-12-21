#!/usr/bin/env node
// Fast static floor check for HTML, CSS, JS/TS, JSX/TSX, Vue and Svelte files (GSAP rules: references/gsap-engineering.md). No browser, runs in milliseconds.
//   node lint-static.mjs <file...>            prints FAIL/WARN lines, exit 1 on FAIL
//   node lint-static.mjs --hook               reads a Codex PostToolUse apply_patch payload; emits advisory JSON
// The full rendered check is check-page.mjs; this one catches the common slips the moment a file is saved.
import fs from "node:fs";
import path from "node:path";

const EXT = /\.(html?|css|scss|m?js|cjs|ts|jsx|tsx|vue|svelte|astro)$/i;
const rules = [
  ["FAIL", "transition-all", /transition(?:-property)?\s*:\s*all\b|transition-all\b/g, "never transition: all; name the properties (transform, opacity, color)"],
  ["FAIL", "outline-none", /outline\s*:\s*(?:none|0)\b(?![^}]*focus-visible)/g, "outline removed with no :focus-visible replacement in the same rule"],
  ["FAIL", "img-alt", /<img\b(?![^>]*\balt=)[^>]*>/gi, "<img> without alt"],
  ["FAIL", "emoji-icon", /<(?:button|a|li|h[1-3]|span class="[^"]*icon)[^>]*>\s*(?:\p{Extended_Pictographic})/gu, "emoji used as an icon or label"],
  ["WARN", "purple-gradient", /(?:linear|radial)-gradient\([^)]*(?:#(?:7c3aed|8b5cf6|a855f7|6366f1|4f46e5)|purple|violet|indigo)/gi, "purple/indigo gradient: the default generated look"],
  ["WARN", "caption", /<figcaption\b/gi, "caption under an image: no caption or description under photos or visuals; credits go in one footer line"],
  ["WARN", "gradient-text", /background-clip\s*:\s*text|bg-clip-text/g, "gradient text"],
  ["WARN", "100vw", /\b100vw\b/g, "100vw causes horizontal scroll when a scrollbar is present; use 100% or dvw with care"],
  ["WARN", "system-display", /font-family\s*:\s*(?:system-ui|-apple-system|Arial|Helvetica|sans-serif)\s*[;}]/g, "system font as a family; source a display face (tokens)"],
  ["WARN", "banned-font", /font-family\s*:[^;]*\b(?:Inter|Fraunces|Playfair Display|Space Grotesk|Poppins|Montserrat)\b/g, "generated-looking default font (design-brief.md § 4); fine only if the brief chose it on purpose"],
  ["WARN", "eyebrow", /text-transform\s*:\s*uppercase[^}]*letter-spacing\s*:\s*0?\.[1-9]|uppercase\s+tracking-(?:wide|wider|widest)/g, "tracked-capitals label (eyebrow)"],
  ["WARN", "em-dash", /<(?:h[1-3]|button)[^>]*>[^<]*\u2014/g, "em dash in display copy"],
  ["WARN", "bare-fr", /grid-template-columns\s*:[^;{}]*(?<!minmax\([^()]*)(?<![\w.])\d*\.?\d+fr\b/g, "bare fr track; use minmax(0, 1fr) so images and long words can't blow the column out"],
  ["FAIL", "zoom-disabled", /<meta[^>]+name=["']viewport["'][^>]*(?:user-scalable\s*=\s*(?:no|0)\b|maximum-scale\s*=\s*1(?:\.0+)?\b)/gi, "viewport meta disables zoom (an accessibility failure); remove it and give inputs 16px text so iOS doesn't zoom (references/mobile-native.md)"],
  ["WARN", "animate-pulse", /\banimate-(?:pulse|ping|bounce)\b/g, "endless pulse/ping/bounce: only on things that are live or loading"],
  ["WARN", "grey-neutral", /oklch\(\s*[\d.]+%?\s+0(?:\.0+)?\s/g, "zero-chroma neutral; tint greys a little toward the brand hue (chroma 0.005 to 0.02)"],
];

// ---- GSAP mistakes (references/gsap-engineering.md). Source-level, so they run on save.
function matchClose(text, i) { // i at an opening ( or {; returns index after its match, skipping strings
  const open = text[i], close = open === "(" ? ")" : "}"; let depth = 0, q = null;
  for (let k = i; k < text.length; k++) {
    const c = text[k];
    if (q) { if (c === "\\") k++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === open) depth++; else if (c === close && --depth === 0) return k + 1;
  }
  return text.length;
}
function gsapLint(text, file) {
  if (!/\bgsap\b|ScrollTrigger|SplitText/.test(text)) return [];
  const out = [], base = path.basename(file), at = (i) => text.slice(0, i).split("\n").length;
  const add = (lvl, id, i, msg) => out.push(`${lvl} ${id}  ${base}:${at(i)}  ${msg}`);
  const code = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, a) => a + m.slice(a.length).replace(/./g, " "));
  // scrollTrigger on a tween inside a timeline (receiver is not gsap)
  for (const m of code.matchAll(/([\w$\])]+)\s*\.\s*(to|from|fromTo)\s*\(/g)) {
    if (/^gsap$/.test(m[1])) continue;
    const start = m.index + m[0].length - 1, args = code.slice(start, matchClose(code, start));
    if (/\bscrollTrigger\s*:/.test(args)) { add("FAIL", "gsap-nested-trigger", m.index, "scrollTrigger on a tween inside a timeline; put it on gsap.timeline({ scrollTrigger }) or a top-level gsap.to"); break; }
  }
  // per ScrollTrigger config object
  const configs = [];
  for (const m of code.matchAll(/scrollTrigger\s*:\s*\{|ScrollTrigger\.create\s*\(\s*\{/g)) { const b = m.index + m[0].length - 1; configs.push([m.index, code.slice(b, matchClose(code, b))]); }
  for (const [i, c] of configs) {
    if (/\bscrub\s*:\s*(?!false|0\b)/.test(c) && /\btoggleActions\s*:/.test(c)) { add("WARN", "gsap-scrub-toggle", i, "scrub and toggleActions on one trigger; scrub wins, pick one"); break; }
  }
  { const m = /\bmarkers\s*:\s*(?:true|\{)/.exec(code); if (m) add("WARN", "gsap-markers", m.index, "ScrollTrigger markers are on; remove before hand-off"); }
  // tweens with a scrollTrigger and function values but no invalidateOnRefresh
  for (const m of code.matchAll(/gsap\s*\.\s*(?:to|from|fromTo|timeline)\s*\(/g)) {
    const s0 = m.index + m[0].length - 1, args = code.slice(s0, matchClose(code, s0));
    if (/\bscrollTrigger\s*:/.test(args) && /\b(?:x|y|xPercent|yPercent|width|height)\s*:\s*(?:\(\s*\)|\w+)\s*=>/.test(args) && /\b(?:pin|scrub|end)\s*:/.test(args) && !/invalidateOnRefresh\s*:\s*true/.test(args)) { add("WARN", "gsap-invalidate", m.index, "function value with a scroll-linked trigger but no invalidateOnRefresh: true; it won't re-measure on resize"); break; }
  }
  { const m = /\b[xy]Percent\s*:\s*(?:\([^)]*\)\s*=>)?[^\n;]*?\b(?:innerWidth|innerHeight|offsetWidth|offsetHeight|scrollWidth|scrollHeight|clientWidth|clientHeight)\b/.exec(code);
    if (m) add("FAIL", "gsap-xpercent-px", m.index, "a pixel measurement fed to xPercent/yPercent (a percentage of the element's own size); use x/y for pixels"); }
  // containerAnimation must point at an ease: "none" tween
  for (const m of code.matchAll(/containerAnimation\s*:\s*([\w$.]+)/g)) {
    const name = m[1].split(".").pop(), def = new RegExp(`(?:const|let|var)\\s+${name.replace(/\$/g, "\\$")}\\s*=\\s*gsap\\s*\\.\\s*(?:to|fromTo|timeline)\\s*\\(`).exec(code);
    if (!def) continue;
    const s0 = def.index + def[0].length - 1, args = code.slice(s0, matchClose(code, s0));
    if (!/ease\s*:\s*["']none["']/.test(args)) { add("FAIL", "gsap-container-ease", def.index, `${name} drives containerAnimation but has no ease: "none"; scroll and horizontal position won't line up`); break; }
  }
  // plugins used but not registered in this file
  const plugins = [["ScrollTrigger", /scrollTrigger\s*:|ScrollTrigger\.(?:create|batch)/], ["SplitText", /SplitText\.create|new SplitText/], ["Flip", /Flip\.(?:getState|from|fit)/], ["Draggable", /Draggable\.create/], ["Observer", /Observer\.create/], ["DrawSVGPlugin", /drawSVG\s*:/], ["MorphSVGPlugin", /morphSVG\s*:/], ["MotionPathPlugin", /motionPath\s*:/], ["ScrollToPlugin", /scrollTo\s*:\s*[{"'\d]/], ["ScrambleTextPlugin", /scrambleText\s*:/], ["CustomEase", /CustomEase\.create/], ["InertiaPlugin", /inertia\s*:\s*(?:true|\{)/]];
  const reg = [...code.matchAll(/registerPlugin\s*\(([^)]*)\)/g)].map((m) => m[1]).join(",");
  const missing = plugins.filter(([n, re]) => re.test(code) && !new RegExp(`\\b${n}\\b`).test(reg)).map(([n]) => n);
  if (missing.length && !/runtime\.mjs/.test(code)) add("WARN", "gsap-register", code.search(plugins.find(([n]) => n === missing[0])[1]), `not registered in this file: ${missing.join(", ")}; add gsap.registerPlugin(${missing.join(", ")}) once (ignore if the app registers them elsewhere)`);
  // layout properties tweened for movement
  for (const m of code.matchAll(/gsap\s*\.\s*(?:to|from|fromTo)\s*\(/g)) {
    const s0 = m.index + m[0].length - 1, args = code.slice(s0, matchClose(code, s0));
    const p = /[{,]\s*(top|left|right|bottom|width|marginTop|marginLeft|marginRight|marginBottom|paddingTop|paddingLeft)\s*:/.exec(args);
    if (p && !/Flip|clearProps/.test(args)) { add("WARN", "gsap-layout", m.index, `tween animates ${p[1]} (layout every frame); move with x/y/scale/xPercent instead`); break; }
  }
  // SplitText lines without autoSplit or fonts.ready
  for (const m of code.matchAll(/SplitText\.create\s*\(|new SplitText\s*\(/g)) {
    const s0 = m.index + m[0].length - 1, args = code.slice(s0, matchClose(code, s0));
    if (/type\s*:\s*["'`][^"'`]*lines/.test(args) && !/autoSplit\s*:\s*true/.test(args) && !/fonts\.ready/.test(code)) { add("WARN", "gsap-split-lines", m.index, "SplitText splits lines without autoSplit: true or document.fonts.ready; lines break wrongly once the font loads or the width changes"); break; }
  }
  // React effects that create GSAP animations without cleanup
  if (/\.(jsx|tsx)$/i.test(file) && !/useGSAP/.test(code)) {
    for (const m of code.matchAll(/use(?:Layout)?Effect\s*\(/g)) {
      const s0 = m.index + m[0].length - 1, args = code.slice(s0, matchClose(code, s0));
      if (/\bgsap\s*\.|ScrollTrigger\./.test(args) && !/\.revert\s*\(|\.kill\s*\(/.test(args)) { add("WARN", "gsap-cleanup", m.index, "effect creates GSAP animations without cleanup; use useGSAP() or return () => ctx.revert()"); break; }
    }
  }
  { const m = /npm\.greensock\.com|gsap-trial|@gsap\/(?:shockingly|business|member)/.exec(text); if (m) add("FAIL", "gsap-club", m.index, "outdated private GSAP registry or trial package; every plugin is in the public gsap package"); }
  return out;
}

function lintText(text, file) {
  const out = [...gsapLint(text, file)];
  const isHtml = /\.html?$/i.test(file);
  for (const [lvl, id, re, msg] of rules) {
    re.lastIndex = 0; let m = re.exec(text);
    // outline removed but restored by a matching `<selector>:focus-visible` rule elsewhere is fine
    while (m && id === "outline-none") {
      const open = text.lastIndexOf("{", m.index), sel = text.slice(Math.max(text.lastIndexOf("}", open), text.lastIndexOf(">", open)) + 1, open).trim();
      const restored = sel && sel.split(",").every((x) => text.includes(x.trim() + ":focus-visible"));
      if (!restored) break; m = re.exec(text);
    }
    if (m) { const line = text.slice(0, m.index).split("\n").length; out.push(`${lvl} ${id}  ${path.basename(file)}:${line}  ${msg}`); }
  }
  // keyframes that animate layout properties (brace-matched, so later rules don't count)
  for (const m of text.matchAll(/@keyframes\s+[\w-]+\s*{/g)) {
    let depth = 1, i = m.index + m[0].length; while (i < text.length && depth) { if (text[i] === "{") depth++; else if (text[i] === "}") depth--; i++; }
    const block = text.slice(m.index, i);
    if (/[{;\s](?:width|height|top|left|right|bottom|margin(?:-\w+)?|padding(?:-\w+)?)\s*:/.test(block.slice(block.indexOf("{")))) { out.push(`FAIL layout-animation  ${path.basename(file)}:${text.slice(0, m.index).split("\n").length}  keyframes animate a layout property; use transform/opacity`); break; }
  }
  // literal colours outside :root / @theme in stylesheets and style blocks
  const cssParts = /\.(css|scss)$/i.test(file) ? [text] : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  for (const css of cssParts) {
    const body = css.replace(/(?::root|@theme|\[data-theme[^\]]*\])\s*{[^}]*}/g, "").replace(/@media[^{]*{\s*:root[^{]*{[^}]*}\s*}/g, "");
    const lits = body.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|oklch\([^)]*\)/gi) || [];
    const real = lits.filter((c) => !/rgba?\(0,\s*0,\s*0,\s*0\)|transparent/i.test(c));
    if (real.length > 2) out.push(`FAIL tokens  ${path.basename(file)}  ${real.length} literal colours outside the token block (e.g. ${real.slice(0, 3).join(", ")})`);
  }
  if (isHtml) { // straight quotes and apostrophes in visible copy
    const body = text.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
    const m = [...body.matchAll(/>([^<>]*[A-Za-z]['"][^<>]*)</g)].find((x) => /[A-Za-z]'[A-Za-z]|"[A-Za-z]/.test(x[1]) && !/[{}=]/.test(x[1]));
    if (m) out.push(`WARN quotes  ${path.basename(file)}  straight quote in copy ("${m[1].trim().slice(0, 30)}"); use ’ “ ”`);
  }
  // tokens used but never declared (a rebuilt system's usual slip; references/brand-capture.md)
  if (/\.(html?|css|scss)$/i.test(file)) {
    let decl = text;
    const dir = path.dirname(file);
    for (const m of text.matchAll(/<link[^>]+href=["']([^"':]+\.css)["']|@import\s+(?:url\()?["']([^"':]+\.css)["']/gi)) { try { decl += fs.readFileSync(path.resolve(dir, m[1] || m[2]), "utf8"); } catch {} }
    for (const t of ["tokens.css", "theme.css", "globals.css"]) { try { decl += fs.readFileSync(path.join(dir, t), "utf8"); } catch {} }
    const declared = new Set([...decl.matchAll(/(--[\w-]+)\s*:/g), ...decl.matchAll(/setProperty\(\s*["'`](--[\w-]+)/g)].map((m) => m[1]));
    const missing = [...new Set([...text.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map((m) => m[1]).filter((v) => !declared.has(v) && !/^--(tw|lenis|glass|framer)-/.test(v)))];
    if (missing.length) out.push(`WARN undefined-token  ${path.basename(file)}  var() with no declaration and no fallback: ${missing.slice(0, 4).join(", ")}${missing.length > 4 ? ` (+${missing.length - 4})` : ""}`);
  }
  if (isHtml) { // leftover template placeholders in visible copy
    const body = text.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
    const m = body.match(/\{\{\s*[\w.]+\s*\}\}|\blorem ipsum\b|\[(?:your|insert|company|brand|product|client) [^\]<]{0,30}\]/i) || body.match(/\bTODO:|\bPLACEHOLDER\b|\bXXX\b/);
    if (m) out.push(`WARN placeholder  ${path.basename(file)}  template placeholder left in the page: "${m[0]}"`);
    if (/\b100vh\b/.test(text) && !/\b100[sd]vh\b/.test(text)) out.push(`WARN 100vh  ${path.basename(file)}  100vh with no svh/dvh line: taller than the visible screen on phones (min-height: 100svh)`);
  }
  if (isHtml && /<html/i.test(text)) {
    if (!/<html[^>]*\blang=/i.test(text)) out.push(`FAIL head  ${path.basename(file)}  <html> has no lang`);
    if (!/name=["']viewport/i.test(text)) out.push(`FAIL head  ${path.basename(file)}  no viewport meta`);
    if (!/name=["']description/i.test(text)) out.push(`FAIL head  ${path.basename(file)}  no meta description`);
    if (!/prefers-reduced-motion/.test(text) && /@keyframes|animation\s*:|gsap|animate\(/i.test(text)) out.push(`FAIL motion  ${path.basename(file)}  animation with no prefers-reduced-motion path`);
  }
  return out;
}

async function readStdin() { let s = ""; for await (const c of process.stdin) s += c; return s; }

if (process.argv.includes("--hook")) {
  let payload;
  try { payload = JSON.parse(await readStdin()); } catch { process.exit(0); }
  if(payload.tool_name!=="apply_patch")process.exit(0);
  const patch=payload.tool_input?.command;
  if(typeof patch!=="string")process.exit(0);
  const cwd=fs.realpathSync(process.cwd());
  const findings=[];
  const names=new Set([...patch.matchAll(/^\*\*\* (?:Add|Update) File: (.+)$/gm),...patch.matchAll(/^\*\*\* Move to: (.+)$/gm)].map(m=>m[1].trim()));
  for(const name of names){
    if(!EXT.test(name))continue;
    const file=path.resolve(cwd,name);
    try{
      const real=fs.realpathSync(file);
      const rel=path.relative(cwd,real);
      if(path.isAbsolute(rel)||rel===".."||rel.startsWith(".."+path.sep))continue;
      const stat=fs.statSync(real);
      if(!stat.isFile()||stat.size>512000)continue;
      findings.push(...lintText(fs.readFileSync(real,"utf8"),real));
    }catch{}
  }
  if(findings.length) console.log(JSON.stringify({hookSpecificOutput:{
    hookEventName:"PostToolUse",
    additionalContext:"Poppy's Design Skills advisory static findings. Check their applicability before editing.\n"+findings.slice(0,30).join("\n")
  }}));
  process.exit(0);
}

const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
if (!files.length) { console.error("usage: node lint-static.mjs <file...> | --hook"); process.exit(2); }
let failed = 0;
for (const f of files) {
  if (!fs.existsSync(f)) { console.error("not found: " + f); failed++; continue; }
  const found = lintText(fs.readFileSync(f, "utf8"), f);
  for (const l of found) console.log(l);
  failed += found.filter((l) => l.startsWith("FAIL")).length;
}
console.log(`${failed} FAIL`);
process.exit(failed ? 1 : 0);
