#!/usr/bin/env node
// Look up proven MVP screens, landing sections and animation ideas, and where to see real examples.
//   node refs.mjs find "<words>" [--kind screen|section|motion] [--limit 6]
//   node refs.mjs show <id>
//   node refs.mjs list [--kind ...]
//   node refs.mjs sources [screens|sites|components|motion]
//   node refs.mjs ui find "<words>" [--cat button|card|form|…] [--lib shadcn|uiverse|…] [--stack html|react] [--limit 10]
//   node refs.mjs ui show <id>      node refs.mjs ui get <id> [--out file]      node refs.mjs ui stats
//   node refs.mjs ui get react-bits/<Name> [--variant JS-CSS|JS-TW|TS-CSS|TS-TW] [--out dir] [--html]
//     (React Bits: free components and sounds only, from the official registry; variant auto-detected from the project)
//   node refs.mjs ui get kokonutui/<name> [--out dir] [--project dir] [--html]
//     (Kokonut UI: free MIT components only, from the official registry; adds lib/utils and hooks it imports when missing)
//   node refs.mjs ui get boardui/<name> [--project dir]     (BoardUI free tier, MIT: dashboards and app UI; Pro never)
//   node refs.mjs ui get evilcharts/<name> [--project dir]  (EvilCharts, MIT: Recharts / ECharts chart components)
//   node refs.mjs ui get paper-shaders/<name> [--out dir] [--react]  (Paper Shaders, Apache-2.0: shader backgrounds, add-on)
//   node refs.mjs ui get transitions-dev/<slug> [--out dir] (Transitions.dev free CSS transitions into your project; never redistributed)
//   node refs.mjs ui get bencho/<block> [--out dir]          (Bencho free blocks, MIT: tactile press, hover, drag and type interactions)
//   node refs.mjs ui get agent-elements/<name> [--project dir] (Agent Elements, MIT: agent chat, tool cards, composer)
// "ui" searches assets/component-index.json: 8,300+ open-source components from 21 libraries
// (shadcn/ui, Magic UI, Origin UI, coss ui, Kibo UI, Motion Primitives, Cult UI, Animata, HyperUI,
// Uiverse, Tremor, React Bits, Liquid Glass UI, Kokonut UI, BoardUI, EvilCharts, Paper Shaders, Transitions.dev, Bencho, Agent Elements). "get" downloads the source file; the index itself works offline.
// Reads assets/pattern-bank.json. No dependencies, works offline. The sources are sites to open
// in a browser (or through 21st / web search tools); this script does not fetch them.
import fs from "node:fs";
import path from "node:path";
import { download } from "./net.mjs"; // polite: one request at a time per host, retries on 429
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = path.dirname(fileURLToPath(import.meta.url));
const bank = JSON.parse(fs.readFileSync(path.join(here, "..", "assets", "pattern-bank.json"), "utf8"));
const [cmd, ...rest] = process.argv.slice(2);
const valued = new Set(["kind", "limit", "cat", "lib", "stack", "out", "variant", "project"]);
const opt = (n, d) => { const i = rest.indexOf("--" + n); return i >= 0 ? rest[i + 1] : d; };
const positional = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && valued.has(rest[i - 1].slice(2))));
const kind = opt("kind");

const SOURCES = {
  screens: [
    ["Mobbin", "https://mobbin.com", "Real app screens and full flows, web and mobile; search by screen or flow name (freemium)"],
    ["Refero", "https://refero.design", "Real web and product screens organised by page pattern"],
    ["SaaSUI", "https://www.saasui.design", "Shipped SaaS app screens by type: dashboards, onboarding, settings, empty states"],
    ["SaaSFrame", "https://www.saasframe.io", "SaaS marketing pages, UI flows and onboarding emails"],
    ["Page Flows", "https://pageflows.com", "Recorded user flows (onboarding, upgrade, cancel)"],
  ],
  sites: [
    ["Godly", "https://godly.website", "Curated, bold website design with motion previews"],
    ["Land-book", "https://land-book.com", "Landing pages across industries, filter by style and colour"],
    ["Saaspo", "https://saaspo.com", "SaaS landing pages by industry and section"],
    ["Lapa Ninja", "https://www.lapa.ninja", "Landing pages by category"],
    ["Supahero", "https://supahero.io", "Hero sections only: first-viewport compositions"],
    ["BentoGrids", "https://bentogrids.com", "Bento layouts from real brands"],
    ["Siteinspire", "https://www.siteinspire.com", "Editorial and studio sites by style and type"],
    ["Awwwards", "https://www.awwwards.com", "Award-winning experimental sites"],
  ],
  components: [
    ["21st.dev", "https://21st.dev", "Community React/Tailwind components and the shadcn registry directory; use the 21st tools when available"],
    ["shadcn/ui + directory", "https://ui.shadcn.com/docs/directory", "Accessible base components and an index of community registries"],
    ["coss ui (formerly Origin UI)", "https://coss.com/ui", "Large free component collection, few animations"],
    ["Kibo UI", "https://www.kibo-ui.com", "Advanced app components: Gantt, kanban, editors (MIT)"],
    ["Magic UI", "https://magicui.design", "Free animated components; paid landing blocks"],
    ["Aceternity UI", "https://ui.aceternity.com", "Flashy animated landing sections; use sparingly"],
    ["Shadcnblocks / Tailark", "https://www.shadcnblocks.com", "Paid marketing and app blocks (Tailark: https://tailark.com)"],
  ],
  motion: [
    ["Motion examples", "https://motion.dev/examples", "Layout, gesture, scroll and spring examples for Motion"],
    ["Motion Primitives", "https://motion-primitives.com", "Open-source motion building blocks for React"],
    ["Animate UI", "https://animate-ui.com", "Animated shadcn-style primitives and icons"],
    ["Cult UI", "https://www.cult-ui.com", "Open-source animated components"],
    ["Animata", "https://animata.design", "Micro-interactions and small motion details"],
    ["GSAP Showcase", "https://gsap.com/showcase/", "Whole-site choreography made with GSAP"],
    ["Codrops", "https://tympanus.net/codrops/demos/", "Creative frontend demos with write-ups and code"],
    ["Sonner", "https://sonner.emilkowal.ski", "Reference toast behaviour"],
  ],
};

const score = (e, words) => words.reduce((s, w) => s + (e.tags.includes(w) ? 3 : 0) + (e.name.toLowerCase().includes(w) ? 2 : 0) + ((e.when + " " + e.how).toLowerCase().includes(w) ? 1 : 0), 0);
const brief = (e) => `${e.id.padEnd(22)} [${e.kind}] ${e.name}\n${" ".repeat(23)}${e.when}`;
const full = (e) => [
  `${e.name}  (${e.kind}, id ${e.id})`,
  `When:   ${e.when}`,
  `How:    ${e.how}`,
  `Avoid:  ${e.avoid}`,
  `Build:  ${e.build}`,
  `See it: ${e.look}`,
  ...(e.ui ? [`Parts:  node refs.mjs ui find "${e.ui}"`] : []),
].join("\n");

if (cmd === "find") {
  const words = positional.join(" ").toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (!words.length) { console.error('usage: refs.mjs find "<words>" [--kind screen|section|motion]'); process.exit(2); }
  const hits = bank.filter((e) => !kind || e.kind === kind).map((e) => [score(e, words), e]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, +opt("limit", 6));
  if (!hits.length) { console.log(`No pattern matches "${words.join(" ")}". Try a screen or section name (onboarding, pricing, hero, table) or a motion word (scroll, drag, layout). Then look at real examples: node refs.mjs sources`); process.exit(0); }
  for (const [, e] of hits) console.log(full(e) + "\n");
  console.log("Borrow the mechanism, not the look: restyle in the brief's world. Open the 'See it' sources for real examples before building.");
} else if (cmd === "show") {
  const e = bank.find((x) => x.id === positional[0]);
  if (!e) { console.error("unknown id; run: node refs.mjs list"); process.exit(2); }
  console.log(full(e));
} else if (cmd === "list") {
  for (const e of bank.filter((x) => !kind || x.kind === kind)) console.log(brief(e));
} else if (cmd === "sources") {
  const groups = positional[0] ? [positional[0]] : Object.keys(SOURCES);
  for (const g of groups) {
    if (!SOURCES[g]) { console.error("groups: " + Object.keys(SOURCES).join(", ")); process.exit(2); }
    console.log(`\n${g.toUpperCase()}`);
    for (const [n, u, d] of SOURCES[g]) console.log(`  ${n.padEnd(28)} ${u}\n  ${" ".repeat(28)} ${d}`);
  }
} else if (cmd === "ui") {
  const idx = JSON.parse(fs.readFileSync(path.join(here, "..", "assets", "component-index.json"), "utf8"));
  const [sub, ...args] = positional;
  const url = (e) => /^(bd|ec|ps|td|bn|ae):/.test(e.u || "") ? "" : (e.u || "").replace(/^gh:/, "https://raw.githubusercontent.com/");
  const lic = (e) => idx.libs[e.id.split("/")[0]]?.[1] || "see source";
  const line = (e) => `${e.id}\n    ${e.n} · ${e.s} · ${lic(e)}${e.d ? " · " + e.d.slice(0, 90) : ""}`;
  if (sub === "stats") {
    const by = {}; for (const e of idx.items) by[e.id.split("/")[0]] = (by[e.id.split("/")[0]] || 0) + 1;
    const cats = {}; for (const e of idx.items) for (const c of e.c) cats[c] = (cats[c] || 0) + 1;
    console.log(`${idx.count} components, built ${idx.built}`); for (const [l, n] of Object.entries(by).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(5)}  ${idx.libs[l][0]}  (${idx.libs[l][1]})  ${idx.libs[l][2]}`);
    console.log("categories: " + Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c} ${n}`).join(", "));
  } else if (sub === "find") {
    const words = args.join(" ").toLowerCase().split(/[\s,]+/).filter((w) => w.length > 1);
    const cat = opt("cat"), lib = opt("lib"), stack = opt("stack");
    // --stack html also returns React Bits pieces with no npm dependencies (p:1): one effect in a useEffect, easy to port to a plain script
    const hits = idx.items.filter((e) => (!cat || e.c.includes(cat)) && (!lib || e.id.startsWith(lib + "/")) && (!stack || e.s.includes(stack) || (stack === "html" && e.p)))
      .map((e) => { const hay = (e.n + " " + (e.d || "")).toLowerCase(); let sc = 0, hit = 0;
        for (const w of words) { const t = e.t.some((x) => x === w || x === w + "s" || x + "s" === w), h = hay.includes(w), c = e.c.includes(w); if (t || h || c) hit++; sc += (t ? 3 : 0) + (h ? 2 : 0) + (c ? 2 : 0); }
        if (e.u) sc += 0.5; if (stack === "html" && e.p) sc -= 1; if (/MIT$|Apache/.test(lic(e))) sc += 0.3; return [sc, hit, e]; })
      .filter(([sc, hit]) => !words.length || (hit >= Math.max(1, Math.ceil(words.length / 2)) && sc > 0))
      .sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    // spread results across libraries so one big collection doesn't crowd the rest out
    const per = {}, out = []; for (const h of hits) { const l = h[2].id.split("/")[0]; if ((per[l] = (per[l] || 0) + 1) <= 3 || lib) out.push(h); if (out.length >= +opt("limit", 10)) break; }
    if (!out.length) { console.log(`No component matches "${words.join(" ")}". Try a plainer word (button, table, toast) or --cat. Then 21st.dev search (MCP or npx -y @21st-dev/cli search).`); process.exit(0); }
    console.log(`${hits.length} match(es); showing ${out.length}:`); for (const [, , e] of out) console.log(line(e));
    console.log("\nnode refs.mjs ui show <id> for code and install. Restyle into the project's tokens (tokens.mjs export --to shadcn) and run lint-static on it.");
  } else if (sub === "show") {
    const e = idx.items.find((x) => x.id === args[0]); if (!e) { console.error("unknown id; search with: refs.mjs ui find <words>"); process.exit(2); }
    console.log([`${e.n}  (${e.id})`, `Kind:    ${e.k} · ${e.s} · categories ${e.c.join(", ")}`, e.d && `About:   ${e.d}`, `Licence: ${lic(e)}  (${idx.libs[e.id.split("/")[0]][2]})`,
      e.i && `Install: ${e.i}`, e.u?.startsWith("lg:") ? `Pinned copy: node refs.mjs ui get ${e.id} --out src/components/liquid-glass` : e.u?.startsWith("rb:") ? `Code:    node refs.mjs ui get ${e.id} --out ${e.k === "sound" ? "src/sounds" : "src/components/" + e.n}   (variants ${e.k === "sound" ? "JS, TS" : "JS-CSS, JS-TW, TS-CSS, TS-TW"})` : e.u?.startsWith("kk:") ? `Code:    node refs.mjs ui get ${e.id} --out components/kokonutui   (React + Tailwind v4; read references/kokonut-ui.md)` : url(e) && `Code:    ${url(e)}`, e.w && `Docs:    ${e.w}`,
      e.x ? `Needs:   ${e.x.join(", ")}` : e.u?.startsWith("rb:") ? `Needs:   no npm packages${e.k === "sound" ? "" : " (portable to a plain HTML page: see references/react-bits.md)"}` : e.u?.startsWith("kk:") && `Needs:   no npm packages${e.p ? " (portable to a plain HTML page: see references/kokonut-ui.md)" : ""}`,
      e.u?.startsWith("kk:") && e.t.includes("showpiece") && `Tier:    showpiece: one per page at most, only where the brief earns it (references/kokonut-ui.md)`,
      e.u?.startsWith("kk:") && e.t.includes("everyday") && `Tier:    everyday: safe as a default control`,
      e.u?.startsWith("bd:") && `Code:    node refs.mjs ui get ${e.id} --project .   (React + Tailwind v4 + React Aria; read references/dashboards.md)`,
      e.u?.startsWith("ec:") && `Code:    node refs.mjs ui get ${e.id} --project .   (shadcn project; read references/charts.md)`,
      e.u?.startsWith("ps:") && `Code:    node refs.mjs ui get ${e.id} --out vendor   (plain page; add --react for the React component). Add-on: read references/paper-shaders.md`,
      e.u?.startsWith("td:") && `Code:    node refs.mjs ui get ${e.id} --out transitions   (CSS recipe into your project; read references/transitions-dev.md)`,
      e.u?.startsWith("bn:") && `Code:    node refs.mjs ui get ${e.id} --out src/components/${e.u.slice(3)}   (React; files: ${(e.g || []).join(", ")}; read references/ui-sound.md)`,
      e.u?.startsWith("ae:") && `Code:    node refs.mjs ui get ${e.id} --project .   (React 19 + Tailwind v4 + AI SDK; read references/mvp-build-guide.md § AI products)`].filter(Boolean).join("\n"));
  } else if (sub === "get") {
    const e = idx.items.find((x) => x.id === args[0]); if (!e) { console.error("unknown id"); process.exit(2); }
    if (e.u?.startsWith("lg:")) {
      if(rest.includes("--html")){console.error("Liquid Glass UI requires React 19 + Tailwind v4. Use the official component or see references/liquid-glass.md for stack guidance.");process.exit(2)}
      const out=opt("out");
      const cmd=[path.join(here,"copy-liquid-glass.mjs"),"--out",out||"src/components/liquid-glass","--items",e.u.slice(3)];
      if(!out)cmd.push("--print");
      const run=spawnSync(process.execPath,cmd,{stdio:"inherit"});
      if(run.error)throw run.error;
      process.exit(run.status??1);
    }
    if (e.u?.startsWith("rb:")) { await getReactBits(e); process.exit(0); }
    if (e.u?.startsWith("kk:")) { await getKokonut(e); process.exit(0); }
    if (e.u?.startsWith("bd:")) { await getBoardUI(e); process.exit(0); }
    if (e.u?.startsWith("ec:")) { await getEvilCharts(e); process.exit(0); }
    if (e.u?.startsWith("ps:")) { getPaper(e); process.exit(0); }
    if (e.u?.startsWith("td:")) { await getTransition(e); process.exit(0); }
    if (e.u?.startsWith("bn:")) { await getBencho(e); process.exit(0); }
    if (e.u?.startsWith("ae:")) { await getAgentElements(e); process.exit(0); }
    if (/Commons Clause/.test(lic(e))) { console.error(`${e.id} is ${lic(e)}. Open ${e.w} and write your own version instead of copying.`); process.exit(1); }
    if (!e.u) { console.error(`No source file recorded; see ${e.w || idx.libs[e.id.split("/")[0]][2]}${e.i ? " or install with: " + e.i : ""}`); process.exit(1); }
    const r = await download(url(e)); if (!r.ok) { console.error(`fetch failed (${r.status}) for ${url(e)}`); process.exit(1); }
    const text = await r.text(), header = `${e.s.startsWith("html") ? "<!--" : "/*"} ${e.n} from ${idx.libs[e.id.split("/")[0]][0]} (${lic(e)}), ${idx.libs[e.id.split("/")[0]][2]}. Restyled for this project. ${e.s.startsWith("html") ? "-->" : "*/"}\n`;
    const out = opt("out"); if (out) { fs.writeFileSync(out, header + text); console.log(`wrote ${out} (${text.length} bytes). Keep the credit line; restyle to the tokens.`); } else process.stdout.write(header + text);
  } else { console.error('usage: refs.mjs ui find "<words>" | show <id> | get <id> [--out f] | stats'); process.exit(2); }
} else {
  console.error("usage: refs.mjs find|show|list|sources|ui …"); process.exit(2);
}

// React Bits: MIT + Commons Clause. Copying a component into the user's own site or product is allowed; selling or
// redistributing the components (a pack, a template, a port) is not. Only the free registry is fetched; Pro is never.
async function getReactBits(e) {
  const proj = path.resolve(opt("project", "."));
  const has = (f) => fs.existsSync(path.join(proj, f));
  const read = (f) => { try { return fs.readFileSync(path.join(proj, f), "utf8"); } catch { return ""; } };
  const html = rest.includes("--html");
  let variant = opt("variant") || (html ? (e.k === "sound" ? "JS" : "JS-CSS") : undefined);
  const ts = has("tsconfig.json");
  if (!variant) {
    if (e.k === "sound") variant = ts ? "TS" : "JS";
    else {
      const css = ["src/index.css", "src/app/globals.css", "app/globals.css", "src/styles/globals.css", "styles/globals.css", "src/App.css"].map(read).join("\n");
      const tw = /tailwindcss/.test(read("package.json")) || /@import\s+["']tailwindcss|@tailwind\s/.test(css) || fs.readdirSync(proj).some((f) => /^tailwind\.config\./.test(f));
      variant = `${ts ? "TS" : "JS"}-${tw ? "TW" : "CSS"}`;
    }
    console.error(`variant ${variant} (auto: ${ts ? "tsconfig.json found" : "no tsconfig.json"}${e.k === "sound" ? "" : variant.endsWith("TW") ? ", Tailwind found" : ", no Tailwind"}; override with --variant)`);
  }
  const ok = e.k === "sound" ? ["JS", "TS"] : ["JS-CSS", "JS-TW", "TS-CSS", "TS-TW"];
  if (!ok.includes(variant)) { console.error(`--variant must be one of ${ok.join(", ")}`); process.exit(2); }
  const fetchItem = async (name) => {
    for (const u of [`https://reactbits.dev/r/${name}.json`, `https://raw.githubusercontent.com/DavidHDev/react-bits/main/public/r/${name}.json`]) {
      try { const r = await download(u); if (r.ok) return await r.json(); } catch {}
    }
    console.error(`could not fetch ${name} from reactbits.dev or GitHub. Open ${e.w}, pick ${variant} in the Code tab and copy it by hand.`); process.exit(1);
  };
  const files = [], deps = new Set(), seen = new Set();
  const walk = async (name) => {
    if (seen.has(name)) return; seen.add(name);
    const item = await fetchItem(name);
    for (const f of item.files || []) files.push({ path: f.target || f.path, content: f.content || "", from: item.title || name });
    for (const d of item.dependencies || []) deps.add(d);
    for (const r of item.registryDependencies || []) { const m = String(r).match(/\/r\/([^/]+?)(?:\.json)?$/); if (m) await walk(m[1]); }
  };
  await walk(`${e.n}-${variant}`);
  if (html) for (const f of files) {
    // sounds: the engine's only React use is the useSound hook; drop it so the file runs as a plain ES module
    if (/react-bits-sound\.js$/.test(f.path)) {
      f.content = f.content.replace(/^'use client';\n/m, "").replace(/^import \{[^}]*\} from 'react';\n/m, "");
      const a = f.content.indexOf("function useSound("), b = f.content.indexOf("export {");
      if (a > 0 && b > a) f.content = f.content.slice(0, a) + f.content.slice(b).replace(", useSound }", " }");
    } else f.content = f.content.replace(/^'use client';\n/m, "");
  }
  const credit = (p, from) => { const c = `${from} from React Bits (reactbits.dev, MIT + Commons Clause). Free to use in this project; do not sell or redistribute the component itself.`; return /\.css$/.test(p) ? `/* ${c} */\n` : `// ${c}\n`; };
  const out = opt("out");
  if (out) {
    for (const f of files) { const dest = path.join(out, path.basename(f.path)); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, credit(f.path, f.from) + f.content); console.log(`wrote ${dest} (${f.content.length} bytes)`); }
  } else for (const f of files) process.stdout.write(`\n===== ${path.basename(f.path)} =====\n` + credit(f.path, f.from) + f.content);
  const pkgs = [...deps].map((d) => d.replace(/^(@?[^@]+)@.*$/, "$1"));
  console.error(pkgs.length ? `\nInstall: npm i ${pkgs.join(" ")}` : "\nNo npm packages needed.");
  if (files.some((f) => /react-bits-sound/.test(f.content) && !/react-bits-sound/.test(f.path))) console.error("Sound recipes import './react-bits-sound': keep both files in the same folder.");
  if (e.k === "sound") console.error(html ? "Plain page: import { playSound } from './react-bits-sound.js' and the recipe, then playSound(recipe) on a user gesture. Give users a mute (setSoundMuted)." : "Play with useSound(recipe) in a component or playSound(recipe) in a handler. Give users a mute (setSoundMuted).");
  else if (html) console.error(`Plain HTML: this is still React source. Port it with references/react-bits.md § Port to plain HTML (mount(el, options) → { destroy, update }), ${e.x ? "and vendor " + e.x.join(", ") + " first" : "no packages to vendor"}.`);
  else console.error(`Next: read the props it declares (and ${e.w}), restyle to the tokens, keep the credit line, add 'use client' in Next.js if missing. Plain HTML page: add --html and see references/react-bits.md.`);
}

// Kokonut UI: plain MIT (kokonutui.com, kokonut-labs/kokonutui). Only the free registry is fetched; Kokonut UI Pro
// (kokonutui.pro) never is. Files keep their own @license header; get adds a credit line above it.
async function getKokonut(e) {
  const proj = path.resolve(opt("project", "."));
  const html = rest.includes("--html");
  const fetchItem = async (name, soft) => {
    for (const u of [`https://kokonutui.com/r/${name}.json`, `https://raw.githubusercontent.com/kokonut-labs/kokonutui/main/public/r/${name}.json`]) {
      try { const r = await download(u); if (r.ok) return await r.json(); } catch {}
    }
    if (soft) return null;
    console.error(`could not fetch ${name} from kokonutui.com or GitHub. Open ${e.w} and copy the code from its Code tab.`); process.exit(1);
  };
  const item = await fetchItem(e.u.slice(3));
  const files = (item.files || []).map((f) => ({ target: f.target || f.path.replace(/^\//, ""), content: f.content || "", main: !f.type || /component|ui|block/.test(f.type) }));
  const deps = new Set(item.dependencies || []);
  const primitives = (item.registryDependencies || []).filter((r) => !/[/:.]/.test(r)); // bare names are shadcn/ui primitives
  // "@/..." imports: the alias usually points at the project root, or at src/ when tsconfig says so
  const tsconfig = (() => { for (const f of ["tsconfig.json", "jsconfig.json"]) { try { return fs.readFileSync(path.join(proj, f), "utf8"); } catch {} } return ""; })();
  const base = /"@\/\*"\s*:\s*\[\s*"\.?\/?src\/\*"/.test(tsconfig) ? "src" : "";
  const exists = (rel) => [".ts", ".tsx", ".js", ".jsx"].some((x) => fs.existsSync(path.join(proj, base, rel + x)));
  const imports = new Set(files.flatMap((f) => [...f.content.matchAll(/from\s+["']@\/(lib\/utils|hooks\/[\w-]+)["']/g)].map((m) => m[1])));
  for (const rel of imports) {
    if (exists(rel) || files.some((f) => f.target.replace(/\.[jt]sx?$/, "") === rel)) continue;
    const dep = await fetchItem(rel === "lib/utils" ? "utils" : rel.split("/")[1], true);
    if (!dep) { console.error(`note: ${e.n} imports @/${rel}; add it by hand.`); continue; }
    for (const f of dep.files || []) files.push({ target: f.target || f.path.replace(/^\//, ""), content: f.content || "" });
    for (const d of dep.dependencies || []) deps.add(d);
  }
  const credit = (f) => `// ${f.main ? e.n : path.basename(f.target)} from Kokonut UI (kokonutui.com, MIT). Keep this line and the @license header.\n`;
  const out = opt("out");
  if (out) {
    for (const f of files) {
      const dest = f.main ? path.join(out, path.basename(f.target)) : path.join(proj, base, f.target);
      fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, credit(f) + f.content); console.log(`wrote ${dest} (${f.content.length} bytes)`);
    }
  } else for (const f of files) process.stdout.write(`\n===== ${f.target} =====\n` + credit(f) + f.content);
  const pkgs = [...deps].map((d) => d.replace(/^(@?[^@]+)@.*$/, "$1"));
  console.error(pkgs.length ? `\nInstall: npm i ${pkgs.join(" ")}` : "\nNo npm packages needed.");
  if (primitives.length) console.error(`Needs shadcn/ui primitives: npx shadcn@latest add ${primitives.join(" ")}   (or swap in the project's own ${primitives.join(", ")})`);
  if (html) console.error(`Plain HTML: this is React + Tailwind source. ${e.p ? "It has no npm packages, so port it with references/kokonut-ui.md § Port to plain HTML." : "It needs " + pkgs.join(", ") + "; write your own version from its mechanism (references/kokonut-ui.md) rather than porting Motion code line by line."}`);
  else console.error(`Next: read its props and demo data (${e.w}), restyle the zinc/neutral classes to the project's tokens, replace the demo copy, keep the credit line. Tailwind v4 is assumed.`);
}


// Shared by BoardUI and EvilCharts: write files under the project, honouring an "@/*" -> "src/*" alias.
function projectBase(proj) { for (const f of ["tsconfig.json", "jsconfig.json"]) { try { if (/"@\/\*"\s*:\s*\[\s*"\.?\/?src\/\*"/.test(fs.readFileSync(path.join(proj, f), "utf8"))) return "src"; } catch {} } return ""; }
function bareImports(code) { return [...code.matchAll(/(?:from|import)\s*\(?\s*["']([^"'.@/][^"']*|@[^/"']+\/[^"']+)["']/g)].map((m) => m[1].split("/").slice(0, m[1].startsWith("@") ? 2 : 1).join("/")); }
async function getText(u) { try { const r = await download(u); if (r.ok) return await r.text(); } catch {} return null; }

// BoardUI free tier (MIT, github.com/BoardUI/boardui). Pro components and templates are never fetched.
// Preferred: npx boardui@latest add <name> --yes (writes source, styles and deps). Fallback when that CLI or
// boardui.com is unreachable: walk the "@/..." imports from the public GitHub repo and write the same files.
async function getBoardUI(e) {
  const name = e.u.slice(3), proj = path.resolve(opt("project", ".")), base = projectBase(proj);
  const RAW = "https://raw.githubusercontent.com/BoardUI/boardui/main/";
  const files = new Map(), deps = new Set(), queue = [e.g];
  const json = await getText(`https://www.boardui.com/r/${name}.json`);
  if (json) {
    const item = JSON.parse(json);
    for (const f of item.files || []) files.set((f.target || f.path).replace(/^\//, ""), f.content || "");
    for (const d of item.dependencies || []) deps.add(d.replace(/^(@?[^@]+)@.*$/, "$1"));
    queue.length = 0;
  }
  while (queue.length) {
    const rel = queue.shift(); if (files.has(rel)) continue;
    const code = await getText(RAW + rel); if (code == null) { console.error(`note: could not fetch ${rel}`); continue; }
    files.set(rel, code);
    const rels = [...code.matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)].map((m) => ["", path.posix.join(path.posix.dirname(rel), m[1])]);
    for (const m of [...code.matchAll(/from\s+["']@\/([^"']+)["']/g), ...rels]) {
      const r = m[1]; if (/\.(css|json)$/.test(r)) { queue.push(r); continue; }
      if (files.has(r + ".tsx") || files.has(r + ".ts") || queue.includes(r + ".tsx") || queue.includes(r + ".ts")) continue;
      queue.push(r + (await getText(RAW + r + ".tsx") != null ? ".tsx" : ".ts"));
    }
    for (const d of bareImports(code)) if (!/^(react|react-dom|next)$/.test(d)) deps.add(d);
  }
  if (!fs.existsSync(path.join(proj, base, "styles", "theme.css"))) for (const css of ["styles/theme.css", "styles/typography.css", "styles/globals.css"]) if (!files.has(css)) { const t = await getText(RAW + css); if (t) files.set(css, t); }
  for (const [rel, code] of files) {
    const dest = path.join(proj, base, rel); if (fs.existsSync(dest)) { console.log(`kept ${dest} (exists)`); continue; }
    const credit = rel.endsWith(".css") ? `/* From BoardUI (boardui.com, MIT). Keep this line. */\n` : `// From BoardUI (boardui.com, MIT). Keep this line.\n`;
    fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, credit + code); console.log(`wrote ${dest}`);
  }
  console.error(`\nPreferred route (same files, plus init): npx boardui@latest init -y && npx boardui@latest add ${name} --yes`);
  // pin to the versions BoardUI itself builds with (e.g. @tanstack/react-table 8, not the breaking 9)
  const pkg = JSON.parse((await getText(RAW + "package.json")) || "{}"), pins = { ...pkg.dependencies, ...pkg.devDependencies };
  if (deps.size) console.error(`Install: npm i ${[...deps].map((d) => pins[d] ? `${d}@"${pins[d]}"` : d).join(" ")}`);
  console.error(`Next: import "@/styles/globals.css" in the root layout, keep "@/*" in tsconfig, style with BoardUI's semantic tokens (references/dashboards.md). Tables render from a "use client" module.`);
}

// EvilCharts (MIT, github.com/legions-developer/evilcharts). Preferred: npx shadcn@latest add @evilcharts/<name>.
// Fallback: read registry.json from GitHub, follow its registryDependencies and write each file to its target,
// rewriting the repo's "@/registry/..." imports to the installed "@/components/evilcharts/..." paths.
async function getEvilCharts(e) {
  const proj = path.resolve(opt("project", ".")), base = projectBase(proj);
  const RAW = "https://raw.githubusercontent.com/legions-developer/evilcharts/main/";
  const reg = JSON.parse((await getText(RAW + "registry.json")) || "null");
  if (!reg) { console.error(`could not read the EvilCharts registry from GitHub. Run: ${e.i}`); process.exit(1); }
  const byName = new Map(reg.items.map((i) => [i.name, i])), todo = [e.u.slice(3)], seen = new Set(), deps = new Set(), shadcn = new Set();
  while (todo.length) {
    const n = todo.shift(); if (seen.has(n)) continue; seen.add(n);
    const item = byName.get(n); if (!item) { console.error(`note: ${n} not in the registry`); continue; }
    for (const d of item.dependencies || []) deps.add(d.replace(/^(@?[^@]+)@.*$/, "$1"));
    for (const r of item.registryDependencies || []) r.startsWith("@evilcharts/") ? todo.push(r.slice(12)) : shadcn.add(r);
    for (const f of item.files || []) {
      let code = await getText(RAW + f.path); if (code == null) { console.error(`note: could not fetch ${f.path}`); continue; }
      code = code.replace(/@\/registry\/(ui|charts|blocks)\//g, "@/components/evilcharts/$1/");
      const dest = path.join(proj, base, f.target || f.path);
      if (fs.existsSync(dest)) { console.log(`kept ${dest} (exists)`); continue; }
      fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, `// ${n} from EvilCharts (evilcharts.com, MIT). Keep this line.\n` + code); console.log(`wrote ${dest}`);
    }
  }
  const utils = ["ts", "tsx", "js"].some((x) => fs.existsSync(path.join(proj, base, "lib", "utils." + x)));
  if (!utils) { // shadcn projects already have it; write the standard cn() helper otherwise
    const dest = path.join(proj, base, "lib", "utils.ts"); fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, `import { clsx, type ClassValue } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs));\n}\n`); console.log(`wrote ${dest} (shadcn cn helper)`); deps.add("clsx"); deps.add("tailwind-merge");
  }
  console.error(`\nPreferred route: ${e.i}   (shadcn writes the same files and installs deps)`);
  if (deps.size) console.error(`Install: npm i ${[...deps].join(" ")}`);
  if (shadcn.size) console.error(`Needs shadcn/ui pieces: npx shadcn@latest add ${[...shadcn].join(" ")}`);
  console.error(`Next: one engine per chart (Recharts for most, ECharts for big data, sankey and heatmaps); map its colours to the theme's chart tokens; keep the chart rules in references/charts.md (units, period, source, loading/empty/error states).`);
}

// Paper Shaders (Apache-2.0, Lost Coast Labs). ADD-ON. The vanilla library is vendored in assets/vendor/paper-shaders;
// assets/shader-backgrounds/paper.mjs mounts any shader on a plain page with presets, reduced motion and a fallback.
function getPaper(e) {
  const name = e.u.slice(3), camel = name.replace(/(^|-)(\w)/g, (_, a, c) => c.toUpperCase());
  if (rest.includes("--react")) {
    console.log(`npm i @paper-design/shaders-react@0.0.84   (pin it: 0.0.x ships breaking changes)\n\nimport { ${camel}, ${camel.charAt(0).toLowerCase() + camel.slice(1)}Presets } from "@paper-design/shaders-react";\n<${camel} {...${camel.charAt(0).toLowerCase() + camel.slice(1)}Presets[0].params} speed={0.3} style={{ position: "absolute", inset: 0, zIndex: -1 }} />\n\nRespect reduced motion yourself in React: speed={reduce ? 0 : 0.3}. Docs: ${e.w}`);
    return;
  }
  if (name === "heatmap") { console.error("heatmap needs image preprocessing the plain adapter does not do: use --react."); process.exit(1); }
  const out = opt("out");
  if (out) {
    const src = path.join(here, "..", "assets");
    for (const [from, to] of [["vendor/paper-shaders/paper-shaders.mjs", "paper-shaders/paper-shaders.mjs"], ["vendor/paper-shaders/LICENSE", "paper-shaders/LICENSE"], ["vendor/paper-shaders/NOTICE", "paper-shaders/NOTICE"], ["shader-backgrounds/paper.mjs", "paper.mjs"], ["shader-backgrounds/spec.mjs", "spec.mjs"]]) {
      const dest = path.join(out, to); fs.mkdirSync(path.dirname(dest), { recursive: true });
      let t = fs.readFileSync(path.join(src, from)); if (to === "paper.mjs") t = String(t).replace('"../vendor/paper-shaders/paper-shaders.mjs"', '"./paper-shaders/paper-shaders.mjs"');
      fs.writeFileSync(dest, t); console.log(`wrote ${dest}`);
    }
  }
  console.log(`\n<section class="hero">…</section>   <!-- give it a CSS gradient: that is the fallback -->\n<script type="module">\n  import { mountPaper } from "./${out ? path.posix.join(out.replace(/\\/g, "/"), "paper.mjs") : "vendor/paper.mjs"}";\n  mountPaper(document.querySelector(".hero"), "${name}", { preset: "Default", speed: 0.3 });\n</script>\n\nPresets: ${e.d.split("Presets: ")[1] || "Default"}  Docs and live tuning: ${e.w}\nPick one in assets/shader-backgrounds/demo.html. Rules: references/paper-shaders.md (one per view, scrim under text, still frame on reduced motion).`);
}

// Transitions.dev free transitions (licence: use in your own sites and products; the collection itself is never
// redistributed, so the skill holds names only and fetches one recipe at a time into the user's project).
async function getTransition(e) {
  const slug = e.u.slice(3);
  const md = await getText(`https://raw.githubusercontent.com/Jakubantalik/transitions.dev/main/cli/free/${slug}.md`);
  if (!md) { console.error(`could not fetch ${slug}. Run: npx transitions-dev add ${slug}   (the free recipes ship inside that npm package)`); process.exit(1); }
  const out = opt("out");
  if (out) { const dest = path.join(out, slug + ".md"); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(dest, md); console.log(`wrote ${dest} (${md.length} bytes)`); } else process.stdout.write(md);
  console.error(`\nApply: paste its :root token block once, the t-* rules and the reduced-motion guard; wire the HTML hooks it lists; keep its transitions.dev comment. Map its tokens onto the page's own motion tokens (references/transitions-dev.md). Same file via: npx transitions-dev add ${slug}`);
}

// Bencho free blocks (MIT, github.com/cabralorenzo/bencho, pinned commit). Bencho Pro, its name, goat mark and
// bencho.dev photographs are never fetched. Each block is a folder of a .tsx and a .css; tokens.css is added once.
async function getBencho(e) {
  const name = e.u.slice(3), RAW = "https://raw.githubusercontent.com/cabralorenzo/bencho/53e336cf19234bfd145efec7172b885182e14640/";
  const dir = opt("out", path.join("src", "components", name));
  fs.mkdirSync(dir, { recursive: true });
  for (const f of e.g || []) {
    const code = await getText(`${RAW}blocks/${name}/${f}`); if (code == null) { console.error(`could not fetch ${f}. Run: ${e.i}`); process.exit(1); }
    const credit = f.endsWith(".css") ? `/* ${e.n} from Bencho (bencho.dev, MIT). Keep this line. Restyle to the project's tokens. */\n` : `// ${e.n} from Bencho (bencho.dev, MIT). Keep this line.\n`;
    fs.writeFileSync(path.join(dir, f), credit + code); console.log(`wrote ${path.join(dir, f)}`);
  }
  const tok = path.join(dir, "..", "bencho-tokens.css");
  if (!fs.existsSync(tok)) { const t = await getText(RAW + "tokens.css"); if (t) { fs.writeFileSync(tok, `/* Bencho tokens (MIT). Map these onto the project's own tokens, then delete what you don't use. */\n` + t); console.log(`wrote ${tok} (import it once, then map it to the page's tokens)`); } }
  if (e.x) console.error(`\nInstall: npm i ${e.x.join(" ")}`);
  console.error(`Same files via: ${e.i}\nPicture blocks ship grey placeholders: use the project's own images. Read references/ui-sound.md (Bencho blocks).`);
}

// Agent Elements (21st.dev, MIT): agent chat UI on React 19 + Tailwind v4 + the Vercel AI SDK. Preferred route is the
// shadcn CLI; this fallback reads the same registry JSON (official site, then GitHub) and writes each file to its target.
async function getAgentElements(e) {
  const proj = path.resolve(opt("project", ".")), base = projectBase(proj), todo = [e.u.slice(3)], seen = new Set(), deps = new Set();
  while (todo.length) {
    const n = todo.shift(); if (seen.has(n)) continue; seen.add(n);
    let json = null; for (const u of [`https://agent-elements.21st.dev/r/${n}.json`, `https://raw.githubusercontent.com/21st-dev/agent-elements/b04b36cb6381a1dd1a0e86cc7c90564ddcd56d37/public/r/${n}.json`]) { json = await getText(u); if (json) break; }
    if (!json) { console.error(`could not fetch ${n}. Run: ${e.i}`); process.exit(1); }
    const item = JSON.parse(json);
    for (const d of item.dependencies || []) deps.add(d.replace(/^(@?[^@]+)@.*$/, "$1"));
    for (const r of item.registryDependencies || []) { const m = r.match(/agent-elements\.21st\.dev\/r\/([\w-]+)\.json/); if (m) todo.push(m[1]); else console.error(`also needs: npx shadcn@latest add ${r}`); }
    for (const f of item.files || []) {
      const dest = path.join(proj, base, f.target || f.path); if (fs.existsSync(dest)) { console.log(`kept ${dest} (exists)`); continue; }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, (dest.endsWith(".css") ? "/* From Agent Elements (21st.dev, MIT). Keep this line. */\n" : "// From Agent Elements (21st.dev, MIT). Keep this line.\n") + (f.content || "")); console.log(`wrote ${dest}`);
    }
  }
  console.error(`\nPreferred route: ${e.i}`);
  if (deps.size) console.error(`Install: npm i ${[...deps].join(" ")}`);
  console.error(`Next: import components/agent-elements/agent-ui.css once; wire AgentChat to useChat() from @ai-sdk/react; map its colours to the theme (tokens.mjs export --to shadcn). Model usage is billed by the provider you connect.`);
}
