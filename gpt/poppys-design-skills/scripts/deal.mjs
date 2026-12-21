#!/usr/bin/env node
// Deals design directions so consecutive builds don't converge.
//   node deal.mjs world  --candidates "a|b|c|d|e|f|g" [--history .iwm/history.json] [--seed n]
//   node deal.mjs system [--mode persuade|operate|read|experience] [--history ...] [--seed n]
//   node deal.mjs log    --world "<name>" [--system '<json>', default: the last `system` deal] [--prompt "<brief>"] [--history ...]
// No dependencies. History is a small JSON file in the project (newest first, 20 kept).
import fs from "node:fs";
import path from "node:path";

const [cmd, ...rest] = process.argv.slice(2);
const opt = (n, d) => { const i = rest.indexOf("--" + n); return i >= 0 ? rest[i + 1] : d; };
const histPath = opt("history", ".iwm/history.json");
const history = fs.existsSync(histPath) ? JSON.parse(fs.readFileSync(histPath, "utf8")) : [];

// seeded PRNG (mulberry32) so a deal can be reproduced with --seed; default seed is random
import crypto from "node:crypto";
const seed = Number(opt("seed", crypto.randomInt(1, 2 ** 31 - 1))) >>> 0 || 1;
let s = seed;
const rand = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const lastDeal = path.join(path.dirname(histPath), "last-deal.json");
const pick = (list, avoid = []) => {
  const fresh = list.filter((x) => !avoid.includes(x));
  const pool = fresh.length ? fresh : list;
  return pool[Math.floor(rand() * pool.length)];
};
const recent = (key, n = 3) => history.slice(0, n).map((h) => h.system?.[key]).filter(Boolean);

if (cmd === "world") {
  const c = (opt("candidates", "") || "").split("|").map((x) => x.trim()).filter(Boolean);
  if (c.length < 5) { console.error("Give 5 to 7 candidates, best first: --candidates \"a|b|c|d|e|f|g\""); process.exit(2); }
  const used = history.slice(0, 5).map((h) => (h.world || "").toLowerCase());
  // weights: the first (top-ranked) candidate is what every run would ship, so it gets the least weight
  const w = c.map((x, i) => (i === 0 ? 0.35 : 1) * (used.includes(x.toLowerCase()) ? 0.15 : 1));
  let r = rand() * w.reduce((a, b) => a + b, 0), idx = 0;
  for (; idx < w.length - 1; idx++) { r -= w[idx]; if (r <= 0) break; }
  console.log(`WORLD ${idx + 1}/${c.length}: ${c[idx]}`);
  console.log(`seed: ${seed}`);
  console.log("Consider this world against the product, audience and task. Record the selected direction in DESIGN-BRIEF.md.");
} else if (cmd === "system") {
  const mode = opt("mode", "persuade");
  const lists = {
    palette: mode === "operate" || mode === "read"
      ? ["restrained: tinted neutrals + one accent doing real jobs", "committed shell: a coloured rail or header + neutral work area", "tinted ground + two state colours"]
      : ["committed: one saturated colour owns 30-60% of the page", "full palette: 3-4 named colours from the world", "drenched: the page is the colour", "restrained: tinted neutrals + one sharp accent"],
    type: ["a face with a point of view from the world's own lettering + a quiet workhorse body",
      "one superfamily across display and body, contrast from weight and size",
      "a wide or extended display + a narrow body",
      "a slab or wedge serif display + a grotesque body",
      "a display set very large and tight + a humanist body",
      "a monospaced or tabular face for numbers only, real lettering for headings"],
    hero: mode === "operate" ? ["shell-first: navigation and the main work area at once"] :
      ["the product or primary action in working form fills most of the first screen",
        "type-led: headline set huge, the signature object cropped into it",
        "object-led: one object at true scale, copy set into its free space",
        "split by the world's own grid (a spread, a ticket, a sheet), not a 50/50 card",
        "full-bleed picture with the action set into it"],
    nav: ["edge-aligned wordmark + one action", "centred wordmark, links split either side", "a strip set into the world's object (a spine, a tab, a ticket stub)", "links in a bottom bar on phones, top on desktop"],
    footer: ["a mast: the wordmark set huge over the links", "a single quiet line", "a visit/contact block in the world's format", "a closing action band, then one line"],
    motion: ["one hero entrance + quiet hover only", "one scroll-driven moment in the middle of the page", "the signature interaction is the only motion", "a product demo loop in one section"],
  };
  const out = {};
  for (const [k, v] of Object.entries(lists)) out[k] = pick(v, recent(k));
  console.log(JSON.stringify({ mode, seed, ...out }, null, 2));
  fs.mkdirSync(path.dirname(lastDeal), { recursive: true });
  fs.writeFileSync(lastDeal, JSON.stringify({ mode, ...out }, null, 2));
  console.log("Take these unless the brief or the world refuses one; name any swap in DESIGN-BRIEF.md.");
} else if (cmd === "log") {
  const entry = { at: new Date().toISOString(), world: opt("world", ""), prompt: opt("prompt", "") };
  const sys = opt("system", null) ?? (fs.existsSync(lastDeal) ? fs.readFileSync(lastDeal, "utf8") : "{}");
  try { entry.system = JSON.parse(sys); } catch { console.error("--system must be JSON (or omit it to use the last `system` deal)"); process.exit(2); }
  fs.mkdirSync(path.dirname(histPath), { recursive: true });
  fs.writeFileSync(histPath, JSON.stringify([entry, ...history].slice(0, 20), null, 2));
  console.log(`logged to ${histPath} (${Math.min(history.length + 1, 20)} builds)`);
} else {
  console.error("usage: deal.mjs world|system|log …"); process.exit(2);
}
