#!/usr/bin/env node
// Project context loader for Poppy's Design Skills (references/project-context.md).
// Run it first, from the user's project, before designing anything.
//
//   node context.mjs [--target <file | route:/path>] [--root <dir>] [--json]
//       Reports PRODUCT.md, DESIGN.md, DESIGN-BRIEF.md, .21st/design.json, CLAUDE.md / AGENTS.md,
//       the framework, every surface brief (.iwm/surfaces/*.md) with its mode, stale briefs,
//       and the brief for the target (or a suggested mode). Ends with NEXT lines to follow.
//   node context.mjs surface <target> --mode persuade|operate|read|experience [--title "Home"] [--root <dir>] [--force]
//       Scaffolds .iwm/surfaces/<slug>.md for that page. Refuses to overwrite without --force.
//   node context.mjs init [--root <dir>]
//       Writes an empty PRODUCT.md template when none exists (never overwrites).
//
// No dependencies. Also imported by check-page.mjs (surfaceModeFor) to read a page's mode.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const MODES = ["persuade", "operate", "read", "experience"];
const ROOT_MARKERS = ["PRODUCT.md", "DESIGN.md", ".iwm", "package.json", ".git"];
const PRODUCT_SECTIONS = ["Platform", "Users", "Top tasks", "Product purpose", "Positioning", "Constraints", "Brand commitments", "Evidence on hand", "Not doing"];

export function findRoot(start) {
  let dir = path.resolve(start);
  if (fs.existsSync(dir) && fs.statSync(dir).isFile()) dir = path.dirname(dir);
  for (let d = dir; ; d = path.dirname(d)) {
    if (ROOT_MARKERS.some((m) => fs.existsSync(path.join(d, m)))) return d;
    if (path.dirname(d) === d) return dir;
  }
}

export function slugFor(target) {
  const t = String(target).trim().replace(/\\/g, "/");
  if (/^route:/i.test(t)) {
    const r = t.slice(6).replace(/^\/+|\/+$/g, "");
    return "route-" + (r.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "home");
  }
  return t.replace(/^\.\//, "").replace(/\.[a-z0-9]+$/i, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "page";
}

function frontmatter(text) {
  const m = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const out = {};
  if (!m) return out;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_-]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    else v = v.replace(/^["']|["']$/g, "");
    out[kv[1].toLowerCase()] = v;
  }
  return out;
}

function targetExists(root, target) {
  if (!target || /^route:/i.test(target) || /^https?:/i.test(target)) return null; // routes can't be checked from files
  return fs.existsSync(path.resolve(root, target));
}

export function readBriefs(root) {
  const dir = path.join(root, ".iwm", "surfaces");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((f) => {
    const file = path.join(dir, f);
    const fm = frontmatter(fs.readFileSync(file, "utf8"));
    const mode = String(fm.mode || "").toLowerCase();
    const related = Array.isArray(fm.related) ? fm.related : fm.related ? [fm.related] : [];
    return { file: path.relative(root, file).replace(/\\/g, "/"), slug: f.slice(0, -3), target: fm.target || null, related, mode: MODES.includes(mode) ? mode : null, rawMode: fm.mode || null, updated: fm.updated || null, exists: targetExists(root, fm.target) };
  });
}

const norm = (root, t) => {
  if (!t) return "";
  if (/^route:/i.test(t)) return t.toLowerCase().replace(/\/+$/, "");
  return path.relative(root, path.resolve(root, t)).replace(/\\/g, "/").toLowerCase();
};

export function briefFor(root, target, briefs = readBriefs(root)) {
  if (!target) return null;
  const want = norm(root, target), slug = slugFor(/^route:/i.test(target) ? target : path.relative(root, path.resolve(root, target)));
  return briefs.find((b) => norm(root, b.target) === want) || briefs.find((b) => b.related.some((r) => norm(root, r) === want)) || briefs.find((b) => b.slug === slug) || null;
}

// Used by check-page.mjs when --mode is not given: the mode recorded in the page's surface brief, or null.
export function surfaceModeFor(fileOrUrl) {
  try {
    if (/^https?:/i.test(fileOrUrl)) return null;
    const abs = path.resolve(fileOrUrl.replace(/^file:\/\//i, ""));
    if (!fs.existsSync(abs)) return null;
    const root = findRoot(abs);
    const b = briefFor(root, path.relative(root, abs));
    return b && b.mode ? { mode: b.mode, brief: b.file } : null;
  } catch { return null; }
}

export function suggestMode(target) {
  const t = String(target || "").toLowerCase();
  if (/(dashboard|admin|settings|account|editor|console|inbox|app\/|\/app\b|portal|workspace|checkout|cart|onboard|login|signup|billing)/.test(t)) return "operate";
  if (/(docs?\b|docs\/|blog|article|post|guide|help|changelog|faq|manual|learn|journal|news|size-?guide|terms|privacy)/.test(t)) return "read";
  if (/(portfolio|gallery|showcase|work\b|works\/|playground|lookbook|exhibit|reel|lab\b)/.test(t)) return "experience";
  return "persuade";
}

function sectionsOf(text) {
  const out = {};
  const parts = text.replace(/\r\n/g, "\n").split(/^##\s+/m).slice(1);
  for (const p of parts) { const i = p.indexOf("\n"); out[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim(); }
  return out;
}

function productInfo(root) {
  const file = path.join(root, "PRODUCT.md");
  if (!fs.existsSync(file)) return { exists: false };
  const text = fs.readFileSync(file, "utf8");
  // A section still holding the init template's placeholder text counts as missing.
  const tpl = sectionsOf(PRODUCT_TEMPLATE);
  const body = sectionsOf(text);
  const heads = [...text.matchAll(/^(?:##\s+(.+)|([A-Z][A-Z ]{2,}):)/gm)].map((m) => (m[1] || m[2]).trim().toLowerCase())
    .filter((h) => h === "platform" || !(tpl[h] && body[h] === tpl[h]));
  const has = (name) => heads.some((h) => h.startsWith(name.toLowerCase()) || (name === "Product purpose" && (h === "what" || h.startsWith("purpose"))) || (name === "Users" && h === "users") || (name === "Constraints" && h.startsWith("capabilities")));
  const assumed = (text.match(/\bASSUMED\b/g) || []).length;
  const platform = (/^##\s+Platform\s*\r?\n+\s*([a-z]+)/im.exec(text) || [])[1] || "web";
  const register = /^##\s+Register\b/im.test(text);
  return { exists: true, file: "PRODUCT.md", filled: PRODUCT_SECTIONS.filter(has), missing: PRODUCT_SECTIONS.filter((s) => !has(s)), assumed, platform: platform.toLowerCase(), modeInProduct: register || /^\s*mode:\s*(persuade|operate|read|experience)/im.test(text) };
}

function designInfo(root) {
  const file = path.join(root, "DESIGN.md");
  if (!fs.existsSync(file)) return { exists: false };
  const text = fs.readFileSync(file, "utf8");
  return { exists: true, file: "DESIGN.md", taste: /^##\s+Taste\b/im.test(text), sections: [...text.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim()) };
}

function framework(root) {
  const pkgFile = path.join(root, "package.json");
  if (!fs.existsSync(pkgFile)) {
    const html = fs.readdirSync(root).filter((f) => /\.html?$/i.test(f));
    return html.length ? `static HTML (${html.slice(0, 4).join(", ")}${html.length > 4 ? ", …" : ""})` : "none found";
  }
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const known = ["next", "astro", "@sveltejs/kit", "svelte", "nuxt", "vue", "@remix-run/react", "react", "solid-js", "vite", "tailwindcss", "gsap", "lenis", "three"];
    const found = known.filter((k) => deps[k]).map((k) => `${k}@${String(deps[k]).replace(/^[\^~]/, "")}`);
    return found.length ? found.join(", ") : `package.json (${Object.keys(deps).length} deps, no known framework)`;
  } catch { return "package.json (unreadable)"; }
}

export function loadContext(root, target) {
  const briefs = readBriefs(root);
  const present = (f) => fs.existsSync(path.join(root, f));
  const ctx = {
    root,
    product: productInfo(root),
    design: designInfo(root),
    designBrief: present("DESIGN-BRIEF.md"),
    design21st: present(".21st/design.json"),
    agentFiles: ["CLAUDE.md", "AGENTS.md"].filter(present),
    framework: framework(root),
    briefs,
    stale: briefs.filter((b) => b.exists === false),
    badMode: briefs.filter((b) => !b.mode),
    target: target || null,
  };
  if (target) {
    const b = briefFor(root, target, briefs);
    ctx.targetBrief = b;
    ctx.targetExists = targetExists(root, target);
    ctx.suggestedMode = b?.mode || suggestMode(target);
  }
  ctx.next = nextSteps(ctx);
  return ctx;
}

function nextSteps(c) {
  const n = [];
  if (!c.product.exists) n.push("No PRODUCT.md. For a new page, site or replacement look, run `init` first (project-context.md § 3). For a narrow fix, work from the code and offer `init` at the end.");
  else {
    if (c.product.assumed) n.push(`PRODUCT.md still has ${c.product.assumed} ASSUMED guess(es). List the ones that change a decision in your reply.`);
    if (c.product.missing.includes("Users") || c.product.missing.includes("Top tasks")) n.push(`PRODUCT.md lacks ${["Users", "Top tasks"].filter((s) => c.product.missing.includes(s)).join(" and ")}. Fill them before a new page.`);
    if (c.product.modeInProduct) n.push("PRODUCT.md records a page mode or register. Mode is per page: move it into the surface briefs and delete it from PRODUCT.md (ask first).");
    if (c.product.platform !== "web") n.push(`Platform is ${c.product.platform}: follow that platform's native conventions; check-page and the web floor apply only to web code.`);
  }
  if (c.design.exists) n.push(`DESIGN.md is the visual brief${c.design.taste ? "; its ## Taste rules outrank everything except the floor" : ""}. Read it before styling.`);
  else if (c.briefs.length || /HTML|react|next|astro|vue|svelte/i.test(c.framework)) n.push("No DESIGN.md. If the project already has a coherent look, read the tokens in use and keep them; write DESIGN.md after this page ships.");
  for (const b of c.stale) n.push(`Stale brief: ${b.file} names ${b.target}, which no longer exists. Update its target or ask before removing it.`);
  for (const b of c.badMode) n.push(`${b.file} has ${b.rawMode ? `an unknown mode "${b.rawMode}"` : "no mode"}. Set mode: persuade | operate | read | experience.`);
  if (c.target) {
    if (c.targetBrief) n.push(`Read ${c.targetBrief.file} before editing ${c.target}: mode ${c.targetBrief.mode || "unset"}. Keep its mode and "Keep and refuse" list unless the user changes them.`);
    else n.push(`No surface brief for ${c.target}. Building or redesigning the whole page: write one first (suggested mode: ${c.suggestedMode}; confirm it from what the visitor must do) with \`node <skill-dir>/scripts/context.mjs surface ${quote(c.target)} --mode ${c.suggestedMode}\`. A small change inside the page needs none.`);
  } else if (!c.briefs.length) n.push("No surface briefs yet. Pass --target <page> to see the brief or suggested mode for the page you are about to touch.");
  return n;
}

const quote = (s) => (/[\s"']/.test(s) ? `"${String(s).replace(/"/g, '\\"')}"` : s);

function print(c) {
  const L = (s = "") => console.log(s);
  L(`context · ${c.root}`);
  L(`framework: ${c.framework}`);
  if (c.product.exists) L(`PRODUCT.md: yes · platform ${c.product.platform} · filled ${c.product.filled.join(", ") || "none"}${c.product.missing.length ? ` · missing ${c.product.missing.join(", ")}` : ""}${c.product.assumed ? ` · ${c.product.assumed} ASSUMED` : ""}`);
  else L("PRODUCT.md: none");
  L(`DESIGN.md: ${c.design.exists ? `yes${c.design.taste ? " (has ## Taste)" : ""}` : "none"} · DESIGN-BRIEF.md: ${c.designBrief ? "yes" : "none"} · .21st/design.json: ${c.design21st ? "yes" : "none"} · agent files: ${c.agentFiles.join(", ") || "none"}`);
  L(`surface briefs: ${c.briefs.length}`);
  for (const b of c.briefs) L(`  - ${b.file} · ${b.mode || "MODE?"} · ${b.target || "(no target)"}${b.related.length ? ` (also ${b.related.join(", ")})` : ""}${b.exists === false ? " · TARGET MISSING" : ""}`);
  if (c.target) L(`target: ${c.target} · ${c.targetBrief ? `brief ${c.targetBrief.file}, mode ${c.targetBrief.mode}` : `no brief, suggested mode ${c.suggestedMode}`}${c.targetExists === false ? " · file not found yet" : ""}`);
  L();
  for (const s of c.next) L(`NEXT: ${s}`);
}

function today() { return new Date().toISOString().slice(0, 10); }

function surfaceTemplate(target, mode, title, related) {
  const q = {
    persuade: ["Who must act:", "What they must believe:", "Real proof, content or assets that earn it:"],
    operate: ["The task, how often, with what information:", "States that matter (empty, loading, error, permission, overflow):", "Binding constraints:"],
    read: ["The reader's question on arrival:", "Source material:", "Wayfinding (how they find their way and move on):"],
    experience: ["What leads from the first viewport:", "How exploration unfolds:", "The interaction or transition that matters most:"],
  }[mode];
  const why = { persuade: "the visitor decides and acts", operate: "the visitor completes a task", read: "the visitor understands something", experience: "the visitor is inside the work" }[mode];
  return `---
target: ${target}
related: [${related.join(", ")}]
mode: ${mode}
updated: ${today()}
---
# Surface · ${title}

## Mode
${mode[0].toUpperCase() + mode.slice(1)}: ${why}. Why this page is ${mode}: ASSUMED

## Job
Who arrives, in what situation, what they must understand or do, and how we know it worked: ASSUMED

## Mode answers
- ${q[0]} ASSUMED
- ${q[1]} ASSUMED
- ${q[2]} ASSUMED

## Keep and refuse
- Must stay untouched: ASSUMED
- Would feel wrong even if polished: ASSUMED

## Direction
World: see DESIGN-BRIEF.md / DESIGN.md.
FIRST VIEWPORT: exact composition and where the primary action sits.
SIGNATURE: the one interaction and what it proves.
Motion budget: ${{ persuade: "one hero entrance and one or two authored moments", operate: "150 to 250ms state changes only; no page-load choreography, no smooth scroll", read: "wayfinding and explanatory diagrams only", experience: "the signature may own scroll and the page; reduced-motion path required" }[mode]}.
`;
}

const PRODUCT_TEMPLATE = `# Product

## Platform
web

## What
One sentence, in the user's words.

## Users
1 to 3 kinds of user. For each: who, the job they hire this for, where and on what device, what they know already, what worries them.

## Top tasks
The 3 to 5 things users come to do, most frequent first, each with how you'd know it succeeded.

## Product purpose
What the product makes possible and what success means for the business.

## Positioning
The mechanism or claim a neighbouring product could not truthfully copy.

## Constraints
Brand, platform, accessibility level (default WCAG 2.2 AA), languages, data that is real vs sample, technical limits, terminology.

## Brand commitments
Existing name, voice, logo, colours or assets that must be kept. Omit if none.

## Evidence on hand
Real content, photos, data, demos, testimonials, press, with paths. Name what does not exist so nobody invents it.

## Not doing
What this release deliberately leaves out.
`;

function main() {
  const argv = process.argv.slice(2);
  const opt = (n, d) => { const i = argv.indexOf("--" + n); return i >= 0 ? argv[i + 1] : d; };
  const flag = (n) => argv.includes("--" + n);
  const valued = new Set(["target", "root", "mode", "title", "related"]);
  const pos = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && valued.has(argv[i - 1].slice(2))));
  const cmd = ["surface", "init"].includes(pos[0]) ? pos[0] : "report";
  const root = opt("root") ? path.resolve(opt("root")) : findRoot(process.cwd());
  // File targets are typed relative to where the command runs; store them relative to the project root.
  const fromCwd = (t) => (!t || /^(route:|https?:)/i.test(t) ? t : path.relative(root, path.resolve(process.cwd(), t)).replace(/\\/g, "/"));

  if (cmd === "init") {
    const file = path.join(root, "PRODUCT.md");
    if (fs.existsSync(file)) { console.log(`PRODUCT.md already exists at ${file}; not overwritten. Update only the stale lines.`); return; }
    fs.writeFileSync(file, PRODUCT_TEMPLATE);
    console.log(`wrote ${file}\nNEXT: explore the project, ask only the gaps (at most 3 questions a round), fill confirmed facts, mark guesses ASSUMED, delete sections that don't apply.`);
    return;
  }

  if (cmd === "surface") {
    const target = pos[1];
    const mode = String(opt("mode", "")).toLowerCase();
    if (!target || !MODES.includes(mode)) { console.error("usage: node context.mjs surface <file | route:/path> --mode persuade|operate|read|experience [--title \"Home\"] [--related a.html,b.html] [--force]"); process.exit(2); }
    const rel = fromCwd(target);
    if (rel.startsWith("../")) { console.error(`${target} is outside the project root ${root}. Run from the project or pass --root.`); process.exit(2); }
    const existing = briefFor(root, rel);
    const file = existing ? path.join(root, existing.file) : path.join(root, ".iwm", "surfaces", slugFor(rel) + ".md");
    if (fs.existsSync(file) && !flag("force")) { console.error(`${path.relative(root, file)} already exists (mode ${existing?.mode || "?"}). Edit it, or pass --force to replace it.`); process.exit(1); }
    const title = opt("title") || (/^route:/i.test(rel) ? rel.slice(6) || "Home" : path.basename(rel).replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/^index$/i, "Home"));
    const related = (opt("related", "") || "").split(",").map((s) => s.trim()).filter(Boolean);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, surfaceTemplate(rel, mode, title.charAt(0).toUpperCase() + title.slice(1), related));
    console.log(`wrote ${path.relative(root, file).replace(/\\/g, "/")} (mode ${mode})\nNEXT: replace every ASSUMED you can answer from PRODUCT.md, the project or the user; keep the rest marked. Keep it near 150 words.`);
    return;
  }

  const ctx = loadContext(root, fromCwd(opt("target") || pos[0]));
  if (flag("json")) console.log(JSON.stringify(ctx, null, 2));
  else print(ctx);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) main();
