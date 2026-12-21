#!/usr/bin/env node
// Design tokens: start from a theme, keep one source of truth, export to other formats.
//   node tokens.mjs themes                                  list the starting themes (assets/themes.json)
//   node tokens.mjs scaffold <theme> [--out tokens.css] [--dark]   write tokens.css (+ a dark block when --dark)
//   node tokens.mjs export <tokens.css> --to tailwind|json|figma|shadcn [--out file]
//   node tokens.mjs gallery [--out theme-gallery.html]      a live specimen page of every theme, to choose from
// No dependencies.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const { themes } = JSON.parse(fs.readFileSync(path.join(here, "..", "assets", "themes.json"), "utf8"));
const [cmd, ...rest] = process.argv.slice(2);
const opt = (n, d) => { const i = rest.indexOf("--" + n); return i >= 0 ? rest[i + 1] : d; };
const flag = (n) => rest.includes("--" + n);
const pos = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && ["out", "to"].includes(rest[i - 1].slice(2))));
const kebab = (s) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// flips lightness for a dark (or light) counterpart, keeping hue and chroma
const flip = (c) => c.replace(/oklch\(([\d.]+)/, (_, l) => `oklch(${(Math.min(0.97, Math.max(0.14, 1.13 - +l))).toFixed(2)}`);

function css(t, dark) {
  const c = t.color, f = t.font;
  const fam = (n, fallback) => `"${n}", ${fallback}`;
  const lines = [
    `/* ${t.name}: ${t.world}. Starting system from poppys-design-skills; restyle to the brief. */`,
    `@import url("https://fonts.googleapis.com/css2?${[[f.body, ":wght@400;700"], [f.display, ""], [f.mono, ":wght@400;700"]].filter(([n], i, arr) => arr.findIndex(([m]) => m === n) === i).map(([n, w]) => "family=" + n.replace(/ /g, "+") + w).join("&")}&display=swap");`,
    ":root {",
    ...Object.entries(c).map(([k, v]) => `  --color-${kebab(k)}: ${v};`),
    `  --font-display: ${fam(f.display, "serif")};`,
    `  --font-body: ${fam(f.body, "sans-serif")};`,
    `  --font-mono: ${fam(f.mono, "monospace")};`,
    "  --text-sm: 0.875rem; --text-base: 1.0625rem; --text-lg: 1.25rem; --text-xl: 1.5625rem; --text-2xl: 1.953rem; --text-3xl: 2.441rem;",
    "  --text-display: clamp(2.75rem, 6vw + 1rem, 6.5rem);",
    "  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px; --space-9: 96px; --space-10: 128px;",
    `  --radius: ${t.radius}px; --radius-pill: 999px;`,
    "  --container: 1200px; --gutter: clamp(16px, 4vw, 48px);",
    "  --ease-out: cubic-bezier(0.23, 1, 0.32, 1); --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);",
    "  --dur-micro: 120ms; --dur-short: 200ms; --dur-long: 420ms;",
    `  color-scheme: ${t.mode};`,
    "}",
  ];
  if (dark) {
    const other = t.mode === "dark" ? "light" : "dark";
    const flipped = [...Object.entries(c).filter(([k]) => !/^accent|signal/.test(k)).map(([k, v]) => `--color-${kebab(k)}: ${flip(v)};`), `color-scheme: ${other};`];
    lines.push(`@media (prefers-color-scheme: ${other}) {`, "  :root:not([data-theme]) {", ...flipped.map((l) => "    " + l), "  }", "}");
    lines.push(`:root[data-theme="${other}"] {`, ...flipped.map((l) => "  " + l), "}");
    lines.push(`/* Set <html data-theme="${t.mode}"> or data-theme="${other}" to force a mode; check contrast of every pair in both. */`);
  }
  return lines.join("\n") + "\n";
}

function parseTokens(text) {
  const root = text.match(/:root\s*{([^}]*)}/); if (!root) throw new Error("no :root block found");
  return Object.fromEntries([...root[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

if (cmd === "themes") {
  for (const t of themes) console.log(`${t.id.padEnd(12)} ${t.mode.padEnd(5)} ${t.name}: ${t.world}\n${" ".repeat(19)}fits: ${t.fits}\n${" ".repeat(19)}type: ${t.font.display} / ${t.font.body}`);
} else if (cmd === "scaffold") {
  const t = themes.find((x) => x.id === pos[0]); if (!t) { console.error("usage: tokens.mjs scaffold <theme>; themes: " + themes.map((x) => x.id).join(", ")); process.exit(2); }
  const out = opt("out", "tokens.css"); fs.writeFileSync(out, css(t, flag("dark")));
  console.log(`wrote ${out} from ${t.name}. Refuse: ${t.refuse}. Motion: ${t.motion}.\nThis is a start: adjust palette and type to the brief, then run check-page.mjs for contrast.`);
} else if (cmd === "export") {
  const src = pos[0]; const to = opt("to"); if (!src || !to) { console.error("usage: tokens.mjs export tokens.css --to tailwind|json|figma|shadcn"); process.exit(2); }
  const tk = parseTokens(fs.readFileSync(src, "utf8")); let out;
  if (to === "tailwind") {
    out = "@theme {\n" + Object.entries(tk).filter(([k]) => /^(color|font|text|space|radius|ease)/.test(k)).map(([k, v]) => `  --${k.replace(/^space-/, "spacing-").replace(/^dur-/, "duration-")}: ${v};`).join("\n") + "\n}\n";
  } else if (to === "json" || to === "figma") {
    // W3C Design Tokens format (importable by Figma variables plugins such as Tokens Studio)
    const groups = {};
    for (const [k, v] of Object.entries(tk)) {
      const [g, ...name] = k.split("-"); const type = { color: "color", font: "fontFamily", space: "dimension", radius: "dimension", text: "dimension", dur: "duration", ease: "cubicBezier" }[g]; if (!type) continue;
      (groups[g] ||= {})[name.join("-") || g] = { $type: type, $value: v };
    }
    out = JSON.stringify(groups, null, 2) + "\n";
  } else if (to === "shadcn") {
    // shadcn/ui variable names, so components from 21st.dev or any shadcn registry wear this theme as installed
    const v = (k, alt) => (tk["color-" + k] ? `var(--color-${k})` : alt ? `var(--color-${alt})` : null);
    const map = { background: v("paper"), foreground: v("ink"), card: v("paper2", "paper"), "card-foreground": v("ink"), popover: v("paper2", "paper"), "popover-foreground": v("ink"),
      primary: v("accent"), "primary-foreground": v("accent-ink"), secondary: v("paper2", "paper"), "secondary-foreground": v("ink"), muted: v("paper2", "paper"), "muted-foreground": v("muted"),
      accent: v("paper2", "paper"), "accent-foreground": v("ink"), destructive: v("signal", "accent"), border: v("line"), input: v("line"), ring: v("accent") };
    const rows = Object.entries(map).filter(([, x]) => x);
    out = "/* shadcn bridge from tokens.mjs: keep tokens.css as the source; this maps it onto shadcn names. */\n:root {\n" + rows.map(([k, x]) => `  --${k}: ${x};`).join("\n") + (tk.radius ? `\n  /* --radius is shared */` : "") + "\n}\n"
      + "@theme inline {\n" + rows.map(([k]) => `  --color-${k}: var(--${k});`).join("\n") + "\n  --radius-sm: calc(var(--radius) - 4px); --radius-md: calc(var(--radius) - 2px); --radius-lg: var(--radius); --radius-xl: calc(var(--radius) + 4px);\n}\n";
  } else { console.error("--to tailwind|json|figma|shadcn"); process.exit(2); }
  const file = opt("out"); if (file) { fs.writeFileSync(file, out); console.log("wrote " + file); } else process.stdout.write(out);
} else if (cmd === "gallery") {
  const out = opt("out", "theme-gallery.html");
  const fonts = [...new Set(themes.flatMap((t) => [t.font.display, t.font.body]))].map((n) => "family=" + n.replace(/ /g, "+")).join("&");
  const cards = themes.map((t) => {
    const c = t.color, L = (v) => +v.match(/oklch\(([\d.]+)/)[1];
    const dk = L(c.ink) < L(c.paper) ? c.ink : c.paper, lt = L(c.ink) < L(c.paper) ? c.paper : c.ink;
    const on = L(c.signal) > 0.68 ? dk : lt;
    return `<article style="--on:${on};--p:${c.paper};--p2:${c.paper2};--i:${c.ink};--m:${c.muted};--l:${c.line};--a:${c.accent};--ai:${c.accentInk};--s:${c.signal};--r:${t.radius}px;--fd:'${esc(t.font.display)}';--fb:'${esc(t.font.body)}'">
  <p class="meta">${esc(t.id)} · ${esc(t.mode)}</p><h2>${esc(t.name)}</h2><p class="world">${esc(t.world)}</p>
  <div class="row"><button>Primary action</button><a href="#" class="link">Secondary link</a></div>
  <div class="panel"><span class="num">£1,248.00</span><span class="chip">On track</span></div>
  <div class="sw">${Object.values(c).map((v) => `<i style="background:${v}"></i>`).join("")}</div>
  <p class="fits">Fits: ${esc(t.fits)}. Type: ${esc(t.font.display)} / ${esc(t.font.body)}. Motion: ${esc(t.motion)}.</p></article>`;
  }).join("\n");
  fs.writeFileSync(out, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Theme gallery</title><meta name="description" content="Starting themes for poppys-design-skills.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap"><style>
:root{--bg:oklch(0.96 0 0);--fg:oklch(0.2 0 0)}*{box-sizing:border-box}html,body{margin:0;overflow-x:clip;background:var(--bg);color:var(--fg);font:16px/1.5 system-ui,sans-serif}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:24px;padding:24px}
article{background:var(--p);color:var(--i);border-radius:var(--r);padding:24px;font-family:var(--fb);display:grid;gap:12px;border:1px solid var(--l)}
h2{font-family:var(--fd);font-size:2.4rem;line-height:1;margin:0;text-wrap:balance}.meta,.fits{color:var(--m);font-size:14px;margin:0}.world{margin:0}
.row{display:flex;gap:16px;align-items:center}button{font:600 16px var(--fb);background:var(--a);color:var(--ai);border:0;border-radius:var(--r);padding:12px 20px;cursor:pointer}
button:focus-visible,a:focus-visible{outline:2px solid var(--s);outline-offset:2px}.link{color:var(--i)}
.panel{background:var(--p2);border-radius:var(--r);padding:16px;display:flex;justify-content:space-between;align-items:center}.num{font:700 1.6rem var(--fd);font-variant-numeric:tabular-nums}
.chip{background:var(--s);color:var(--on);padding:4px 12px;border-radius:999px;font-size:14px}.sw{display:flex;gap:4px}.sw i{flex:1;height:24px;border-radius:4px;border:1px solid var(--l)}
</style></head><body><main>${cards}</main></body></html>`);
  console.log("wrote " + out + ": open it, pick the theme closest to the dealt world, then scaffold and adapt it.");
} else {
  console.error("usage: tokens.mjs themes|scaffold|export|gallery …"); process.exit(2);
}
