#!/usr/bin/env node
// Real images for a page: search free photo libraries (with licence and credit),
// download them into the project, and capture screenshots of a real product.
//
//   node images.mjs search "<subject>" [--count 6] [--provider auto|pexels|unsplash|openverse|commons]
//                   [--orientation landscape|portrait|square] [--min-width 1600] [--out assets/img]
//                   [--urls]  print the keyless search URLs   [--from saved.json]  use a result saved from a browser
//                   [--hotlink]  record remote URLs instead of downloading (automatic when downloads are throttled)
//   node images.mjs capture <url> [--out assets/img] [--widths 1440,390] [--selector "#app"] [--name product]
//   node images.mjs pick "<subject>" [--cat food] [--tone light|mid|dark] [--temp warm|cool|neutral]
//                   [--people none|hands|figure|face] [--count 6] [--download] [--width 1920] [--out assets/img]
//                   offline: searches the bundled catalogue of 755 free-licence Wikimedia Commons photos
//   node images.mjs generate "<prompt>" [--size 1536x1024] [--name hero] [--out assets/img]
//                   AI image via OPENAI_API_KEY (gpt-image-1) or TOGETHER_API_KEY (FLUX); for illustration only
//   node images.mjs credits [--out assets/img]       prints the footer credit line from credits.json
//   node images.mjs video "<subject>" [--count 3] [--max-seconds 30] [--provider auto|pexels|pixabay|commons|nasa] [--out assets/video]
//                   background footage for a video hero (Pexels / Pixabay when a key is set, then Commons, then NASA); --urls / --from / --hotlink as search
//
// Network: every request goes through net.mjs (one at a time per host, Retry-After honoured, backoff with jitter,
// throttled hosts cooled down, a 24h cache). IWM_NET=replay answers from recorded results with no network (tests).
//
// Providers: PEXELS_API_KEY or UNSPLASH_ACCESS_KEY in the environment use those libraries
// (best photography). Without a key, Openverse (CC-licensed, commercial-use filter) and
// Wikimedia Commons are used. If those refuse this machine (429 on shared cloud IPs), `--urls`
// prints the search URLs to open in a browser and `--from <saved.json>` downloads from the saved result.
// Every download is recorded in <out>/credits.json with its
// source page, creator and licence. Node 18+ (global fetch). capture needs Playwright.
import fs from "node:fs";
import path from "node:path";
import { launchChromium, serve } from "./browser-runtime.mjs";
import { fileURLToPath } from "node:url";
import { UA, getJSON, download } from "./net.mjs"; // polite fetch, retries, cooldown, cassettes (IWM_NET=replay in tests)

const [cmd, ...rest] = process.argv.slice(2);
const valued = new Set(["max-seconds", "from", "count", "provider", "orientation", "min-width", "out", "widths", "selector", "name", "chrome", "cat", "tone", "temp", "people", "width", "size", "model"]);
const flag = (n) => rest.includes("--" + n);
const opt = (n, d) => { const i = rest.indexOf("--" + n); return i >= 0 ? rest[i + 1] : d; };
const positional = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && valued.has(rest[i - 1].slice(2))));
const out = opt("out", "assets/img");
const creditsPath = path.join(out, "credits.json");
const loadCredits = () => (fs.existsSync(creditsPath) ? JSON.parse(fs.readFileSync(creditsPath, "utf8")) : []);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

// Keyless libraries split into URL + parser, so a throttled machine can fetch the JSON another way
// (a browser tool, the user's own browser) and hand it back with --from.
const keyless = {
  openverse: {
    url: (q, n, o) => { const ar = o === "landscape" ? "&aspect_ratio=wide" : o === "portrait" ? "&aspect_ratio=tall" : o === "square" ? "&aspect_ratio=square" : "";
      return `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license_type=commercial,modification&page_size=${Math.min(n * 3, 40)}&size=large${ar}`; },
    parse: (j, q) => (j.results || []).map((p) => ({ src: p.url, width: p.width, height: p.height, alt: p.title || q, creator: p.creator || "unknown", creatorUrl: p.creator_url, page: p.foreign_landing_url, license: (/^(cc0|pdm)$/i.test(p.license || "") ? (p.license || "").toUpperCase() : `CC ${(p.license || "").toUpperCase()} ${p.license_version || ""}`).trim(), licenseUrl: p.license_url, provider: "Openverse/" + (p.source || p.provider) })),
  },
  commons: {
    url: (q, n) => `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=${Math.min(n * 3, 30)}&gsrsearch=${encodeURIComponent(q + " filetype:bitmap")}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1920`,
    parse: (j, q) => Object.values(j.query?.pages || {}).map((p) => { const i = p.imageinfo?.[0] || {}, m = i.extmetadata || {};
      const strip = (v) => (v?.value || "").replace(/<[^>]+>/g, "").trim();
      const clean = (u) => (u || "").replace(/\?utm_[^#]*$/, "");
      return { src: clean(i.url || i.thumburl), width: Math.min(i.width || 0, i.thumbwidth || 1e9), height: Math.min(i.height || 0, i.thumbheight || 1e9), alt: strip(m.ImageDescription).replace(/\s+/g, " ").slice(0, 120) || p.title, creator: strip(m.Artist) || "unknown", page: i.descriptionurl, license: strip(m.LicenseShortName), licenseUrl: strip(m.LicenseUrl), provider: "Wikimedia Commons" }; })
      .filter((x) => x.license && !/^(fair use|non-free)/i.test(x.license) && !/\.(gif|svg)$/i.test(x.src)),
  },
};
const parseSaved = (file, q) => { const t = fs.readFileSync(file, "utf8"); const j = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
  return j.query ? keyless.commons.parse(j, q) : keyless.openverse.parse(j, q); };

const providers = {
  async pexels(q, n, o) {
    const key = process.env.PEXELS_API_KEY; if (!key) return null;
    const j = await getJSON(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=${n}${o ? "&orientation=" + o : ""}`, { headers: { Authorization: key } });
    return j.photos.map((p) => ({ src: p.src.large2x || p.src.original, width: p.width, height: p.height, alt: p.alt || q, creator: p.photographer, creatorUrl: p.photographer_url, page: p.url, license: "Pexels License", provider: "Pexels" }));
  },
  async unsplash(q, n, o) {
    const key = process.env.UNSPLASH_ACCESS_KEY; if (!key) return null;
    const j = await getJSON(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&per_page=${n}${o ? "&orientation=" + (o === "square" ? "squarish" : o) : ""}`, { headers: { Authorization: "Client-ID " + key } });
    return j.results.map((p) => ({ src: p.urls.raw + "&w=2000&q=80&fm=jpg", width: p.width, height: p.height, alt: p.alt_description || q, creator: p.user.name, creatorUrl: p.user.links.html, page: p.links.html, license: "Unsplash License", provider: "Unsplash", ping: p.links.download_location, key }));
  },
  async openverse(q, n, o) { return keyless.openverse.parse(await getJSON(keyless.openverse.url(q, n, o)), q); },
  async commons(q, n, o) { return keyless.commons.parse(await getJSON(keyless.commons.url(q, n, o)), q); },
};

async function search() {
  const q = positional[0]; if (!q) { console.error('usage: images.mjs search "<subject>"'); process.exit(2); }
  const n = +opt("count", 6), o = opt("orientation"), minW = +opt("min-width", 1400), want = opt("provider", "auto");
  const order = want === "auto" ? ["pexels", "unsplash", "openverse", "commons"] : [want];
  if (flag("urls")) { // print the keyless search URLs, to open in a browser when this machine is throttled
    for (const p of ["openverse", "commons"]) console.log(`${p}: ${keyless[p].url(q, n, o)}`);
    console.log(`\nOpen one in a browser (a browser tool or the user's own), save the JSON it shows to a file, then:\n  node images.mjs search "${q}" --from <file.json>`);
    return;
  }
  let found = [], used = [], blocked = false;
  const fromFiles = rest.flatMap((a, i) => (rest[i - 1] === "--from" ? [a] : []));
  if (fromFiles.length) {
    for (const f of fromFiles) { const r = parseSaved(f, q); used.push(path.basename(f)); found.push(...r.filter((x) => x.src && (x.width || 0) >= minW)); }
  } else for (const p of order) {
    try { const r = await providers[p](q, n, o); if (r === null) continue; used.push(p); found.push(...r.filter((x) => x.src && (x.width || 0) >= minW)); }
    catch (e) { console.error(`  ${p}: ${e.message}`); if (e.blocked) blocked = true; }
    if (found.length >= n) break;
  }
  if (!found.length && blocked) {
    console.error(`The photo search APIs are refusing this machine. Image downloads usually still work, so search another way:
  1. node images.mjs search "${q}" --urls      prints the Openverse and Commons search URLs
  2. open one in a browser tool or the user's browser and save the JSON to a file (e.g. _search/${slug(q)}.json)
  3. node images.mjs search "${q}" --from _search/${slug(q)}.json   downloads and credits as usual
Or run this from the user's own machine, or set a free PEXELS_API_KEY (pexels.com/api) / UNSPLASH_ACCESS_KEY.`);
    process.exit(1);
  }
  if (!found.length) { console.error(`No images found for "${q}" (tried ${order.join(", ")}). Try a more concrete subject (the physical object, not the category), a lower --min-width, or set PEXELS_API_KEY / UNSPLASH_ACCESS_KEY.${process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY ? " You're behind a proxy: re-run with NODE_USE_ENV_PROXY=1 (Node 22.21+ / 24+)." : ""}`); process.exit(1); }
  fs.mkdirSync(out, { recursive: true });
  const credits = loadCredits(); const saved = [], hot = [];
  for (const [i, img] of found.slice(0, n).entries()) {
    try {
      // Commons originals and odd thumb sizes are throttled for scripts; standard thumbnail widths are not.
      const wm = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/\w\/\w\w\//.test(img.src) ? wmThumb(img.src, [...WM_STEPS].reverse().find((x) => x <= (img.width || 1920)) || 960) : img.src;
      const r = flag("hotlink") ? { status: 0 } : await download(wm).catch((e) => ({ status: e.blocked ? 429 : -1 }));
      if (!r.ok && (flag("hotlink") || r.status === 429 || r.status === -1 || r.status === 403)) { // throttled here: keep the remote URL for drafts
        const { ping, key, src, ...meta } = img;
        for (let k = credits.findIndex((c) => c.url === wm); k >= 0; k = credits.findIndex((c) => c.url === wm)) credits.splice(k, 1);
        credits.push({ file: null, url: wm, hotlink: true, query: q, ...meta, found: new Date().toISOString() }); hot.push({ url: wm, ...meta }); continue;
      }
      if (!r.ok) throw new Error("HTTP " + r.status);
      const type = r.headers.get("content-type") || ""; const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
      const file = path.join(out, `${slug(q)}-${i + 1}.${ext}`);
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
      if (img.ping) fetch(img.ping, { headers: { Authorization: "Client-ID " + img.key } }).catch(() => {}); // Unsplash download tracking (required by its guidelines)
      const { ping, key, src, ...meta } = img;
      for (let k = credits.findIndex((c) => c.file === file); k >= 0; k = credits.findIndex((c) => c.file === file)) credits.splice(k, 1);
      credits.push({ file, query: q, ...meta, downloaded: new Date().toISOString() }); saved.push({ file, ...meta });
    } catch (e) { console.error(`  skip ${img.page}: ${e.message}`); }
  }
  fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2));
  console.log(`Saved ${saved.length} image(s) for "${q}" via ${used.join(", ")} into ${out}:`);
  for (const s of saved) console.log(`  ${s.file}  ${s.width}x${s.height}  ${s.license}  by ${s.creator}  ${s.page}`);
  if (hot.length) { console.log(`\n${hot.length} image(s) could not be downloaded from this machine (throttled), recorded in credits.json to hotlink in drafts. Look at each before using it (open the URL in a browser tool); re-run the same command on the user's own machine to download them for production:`);
    for (const h of hot) console.log(`  ${h.url}  ${h.width}x${h.height}  ${h.license}  by ${h.creator}  ${h.page}\n    ${h.alt}`); }
  console.log("\nOpen each file and keep only the ones that show the actual subject. Delete the rest and their credits.json entries. Credit kept images in the footer (images.mjs credits).");
}

function credits() {
  const c = loadCredits().filter((x) => (x.hotlink ? x.url : x.file && fs.existsSync(x.file)) && /^https:\/\//.test(x.page || ""));
  if (!c.length) { console.log("No credited images in " + out); return; }
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const line = c.map((x) => `<a href="${esc(x.page)}">Photo</a> by ${esc(x.creator)} (${esc(x.license)}${x.provider ? ", " + esc(x.provider) : ""})`).join(" · ");
  console.log(line);
}

// Wikimedia serves thumbnails only at standard widths.
const WM_STEPS = [330, 500, 960, 1280, 1920];
const wmThumb = (file, want) => {
  const m = file.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(\w)\/(\w\w)\/(.+)$/); if (!m) return file;
  const w = WM_STEPS.find((x) => x >= want) || 1920;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${m[3]}/${w}px-${m[3]}${/\.(tiff?|webp)$/i.test(m[3]) ? ".jpg" : ""}`;
};

async function pick() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const cat = JSON.parse(fs.readFileSync(path.join(here, "..", "assets", "photos.json"), "utf8")).photos;
  const words = (positional[0] || "").toLowerCase().split(/[\s,]+/).filter((w) => w.length > 2);
  const f = { cat: opt("cat"), tone: opt("tone"), temp: opt("temp"), people: opt("people") };
  // whole-word matches only (so "hut" never matches "hospital"), plural-tolerant; keep only close runners-up
  const stem = (w) => w.replace(/(ies|es|s)$/, (m) => (m === "ies" ? "y" : ""));
  const has = (text, w) => new RegExp(`\\b${stem(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:s|es|ies|y)?\\b`, "i").test(text);
  const ranked = cat.filter((p) => Object.entries(f).every(([k, v]) => !v || p[k] === v)).map((p) => {
    let sc = 0, hit = 0;
    for (const w of words) { const t = p.tags.some((x) => has(x, w)), su = has(p.subject, w), c = p.cat === w; if (t || su || c) hit++; sc += (t ? 3 : 0) + (su ? 2 : 0) + (c ? 2 : 0); }
    return [sc + (p.q || 0) * 0.1, p, hit]; })
    .filter(([sc, , hit]) => !words.length || (sc >= 1 && hit >= Math.max(1, Math.ceil(words.length / 2)))).sort((a, b) => b[2] - a[2] || b[0] - a[0]);
  const [top = 0, , topHit = 0] = ranked[0] || []; // photos matching more of the words always come first
  const scored = ranked.filter(([sc, , hit]) => !words.length || (hit === topHit && sc >= top * 0.6)).slice(0, +opt("count", 6));
  if (!scored.length) { console.error(`No catalogue photo matches "${positional[0] || ""}". Categories: ${[...new Set(cat.map((p) => p.cat))].join(", ")}. Try search (live libraries) or a built visual.`); process.exit(1); }
  const width = +opt("width", 1920), credits = loadCredits();
  if (flag("download")) fs.mkdirSync(out, { recursive: true });
  for (const [i, [, p]] of scored.entries()) {
    const url = wmThumb(p.file, Math.min(width, p.w));
    const meta = { alt: p.subject, creator: p.author, page: p.page, license: p.license, provider: "Wikimedia Commons", width: Math.min(width, p.w), color: p.color };
    let file = url;
    if (flag("download")) {
      try {
        const r = await download(url); if (!r.ok) throw new Error("HTTP " + r.status);
        file = path.join(out, `${slug(positional[0] || p.cat)}-${i + 1}.jpg`); fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
        for (let k = credits.findIndex((c) => c.file === file); k >= 0; k = credits.findIndex((c) => c.file === file)) credits.splice(k, 1);
        credits.push({ file, query: positional[0] || "", ...meta, downloaded: new Date().toISOString() });
      } catch (e) { console.error(`  download failed for ${p.id}: ${e.message}`); }
    }
    console.log(`${file}\n  ${p.subject} | ${p.w}x${p.h} | ${p.tone}/${p.temp}, people: ${p.people} | ${p.license} by ${p.author} | ${p.page}`);
  }
  if (flag("download")) fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2));
  console.log("\nUse a photo only if it shows the page's actual subject; a nearby subject reads as stock. Credit each one (author, licence, link). The `color` value is a good placeholder background while it loads.");
}

async function generate() {
  const prompt = positional[0]; if (!prompt) { console.error('usage: images.mjs generate "<prompt>"'); process.exit(2); }
  const size = opt("size", "1536x1024"), name = opt("name", slug(prompt));
  let b64, model;
  if (process.env.OPENAI_API_KEY) {
    model = opt("model", "gpt-image-1");
    const r = await fetch("https://api.openai.com/v1/images/generations", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.env.OPENAI_API_KEY }, body: JSON.stringify({ model, prompt, size, n: 1 }) });
    const j = await r.json(); if (!r.ok) { console.error("OpenAI: " + (j.error?.message || r.status)); process.exit(1); } b64 = j.data[0].b64_json;
  } else if (process.env.TOGETHER_API_KEY) {
    model = opt("model", "black-forest-labs/FLUX.1-schnell"); const [w, h] = size.split("x").map(Number);
    const r = await fetch("https://api.together.xyz/v1/images/generations", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.env.TOGETHER_API_KEY }, body: JSON.stringify({ model, prompt, width: w, height: h, n: 1, response_format: "b64_json" }) });
    const j = await r.json(); if (!r.ok) { console.error("Together: " + (j.error?.message || r.status)); process.exit(1); } b64 = j.data[0].b64_json;
  } else { console.error("generate needs OPENAI_API_KEY or TOGETHER_API_KEY in the environment. Without one, use pick (offline catalogue), search, capture or a built visual."); process.exit(2); }
  fs.mkdirSync(out, { recursive: true }); const file = path.join(out, `${name}.png`); fs.writeFileSync(file, Buffer.from(b64, "base64"));
  const credits = loadCredits(); credits.push({ file, query: prompt, provider: "AI generated (" + model + ")", license: "generated", creator: "AI", page: "", generated: true, downloaded: new Date().toISOString() });
  fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2));
  console.log(`  ${file}\nAI images are for illustration, texture and mood only: never as the product, real people, customers, places the business claims, or evidence. Prompt for the brief's world (materials, light, palette), not "stock photo of".`);
}

async function capture() {
  let url = positional[0]; if (!url) { console.error("usage: images.mjs capture <url|file.html>"); process.exit(2); }
  let local;
  if (!/^https?:/.test(url)) {
    const entry=url.startsWith("file:")?fileURLToPath(url):url;
    if(!fs.existsSync(entry)){console.error("not found: "+entry);process.exit(2)}
    local=await serve(entry);url=local.url;
  }
  const browser=await launchChromium({chrome:opt("chrome",process.env.CHROME_PATH)});
  fs.mkdirSync(out, { recursive: true }); const name = opt("name", "product"); const sel = opt("selector");
  for (const w of opt("widths", "1440,390").split(",").map(Number)) {
    const page = await browser.newPage({ viewport: { width: w, height: w > 600 ? 900 : 844 }, deviceScaleFactor: 2 });
    await page.goto(url, { waitUntil: "networkidle" }).catch(() => page.goto(url)); await page.waitForTimeout(800);
    const file = path.join(out, `${name}-${w}.png`);
    if (sel) await page.locator(sel).first().screenshot({ path: file }); else await page.screenshot({ path: file });
    console.log("  " + file); await page.close();
  }
  await browser.close();local?.close();
  console.log("These are real product screenshots: frame them in the page as the product, not inside a drawn browser window.");
}

// Background footage (references/video-hero.md). Order: Pexels (PEXELS_API_KEY) and Pixabay (PIXABAY_API_KEY) when a key
// is already set, then the keyless libraries: Wikimedia Commons (free licences) and the NASA Image and Video Library
// (US government work). A throttled provider is skipped, not fatal. Same --urls / --from / --hotlink routes as search.
const cleanUrl = (u) => (u || "").replace(/\?utm_[^#]*$/, "").replace(/^http:\/\//, "https://");
const videoKeyless = {
  url: (q, n) => `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=${Math.min(n * 4, 40)}&gsrsearch=${encodeURIComponent(q + " filetype:video")}&prop=videoinfo&viprop=url|size|mime|extmetadata|derivatives&viurlwidth=1280`,
  parse: (j, q) => Object.values(j.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0)).map((p) => { const i = p.videoinfo?.[0] || {}, m = i.extmetadata || {};
    const strip = (v) => (v?.value || "").replace(/<[^>]+>/g, "").trim();
    // Commons now transcodes only up to 480p for many files (checked 2026-12-21). Use a 720p-1080p transcode if there is one,
    // else the original when it is already WebM/MP4, else the best transcode as a preview plus the original to re-encode.
    const vids = (i.derivatives || []).filter((d) => /video\/(webm|mp4)/.test(d.type || ""));
    const hd = vids.filter((d) => d.height >= 720 && d.height <= 1080).sort((a, b) => Math.abs(a.height - 720) - Math.abs(b.height - 720))[0];
    const orig = /video\/(webm|mp4)/.test(i.mime || "") ? { src: i.url, width: i.width, height: i.height, type: i.mime } : null;
    const d = hd || orig || vids.sort((a, b) => b.height - a.height)[0] || { src: i.url, width: i.width, height: i.height, type: i.mime };
    return { src: cleanUrl(d.src), width: d.width || i.width, height: d.height || i.height, sourceWidth: i.width, original: cleanUrl(i.url), reencode: !hd && !orig,
      duration: Math.round(+i.duration || 0), mime: (d.type || i.mime || "").split(";")[0], poster: cleanUrl(i.thumburl),
      alt: strip(m.ImageDescription).replace(/\s+/g, " ").slice(0, 120) || p.title, creator: strip(m.Artist) || "unknown", page: i.descriptionurl, license: strip(m.LicenseShortName), licenseUrl: strip(m.LicenseUrl), provider: "Wikimedia Commons" }; })
    .filter((x) => x.src && x.license && !/^(fair use|non-free)/i.test(x.license)),
};
// NASA Image and Video Library: keyless JSON search, then one collection.json per item for the MP4 renditions.
const nasa = {
  url: (q, n) => `https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=video&page_size=${Math.min(n * 2, 20)}`,
  async parse(j, q, n) {
    const out = [];
    for (const it of (j.collection?.items || []).slice(0, n * 2)) {
      const d = it.data?.[0] || {}; if (!d.nasa_id) continue;
      let files = []; try { files = await getJSON(cleanUrl(it.href)); } catch (e) { if (e.blocked) throw e; continue; }
      const pick = (...tags) => { for (const t of tags) { const f = files.find((u) => u.endsWith(`~${t}.mp4`)); if (f) return cleanUrl(f); } return null; };
      const src = pick("large", "medium", "orig"); if (!src) continue;
      out.push({ src, small: pick("small", "mobile"), width: null, height: null, duration: 0, mime: "video/mp4", poster: cleanUrl(it.links?.find((l) => l.render === "image")?.href),
        alt: d.title || q, creator: d.secondary_creator || d.photographer || `NASA ${d.center || ""}`.trim(), page: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`,
        license: "NASA media (generally not copyrighted in the US; no NASA logos or implied endorsement)", licenseUrl: "https://www.nasa.gov/nasa-brand-center/images-and-media/", provider: "NASA Image and Video Library" });
      if (out.length >= n) break;
    }
    return out;
  },
};
async function pexelsVideos(q, n, o) {
  const key = process.env.PEXELS_API_KEY; if (!key) return null;
  const j = await getJSON(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&per_page=${n * 2}&orientation=${o || "landscape"}&size=medium`, { headers: { Authorization: key } });
  return (j.videos || []).map((v) => { const f = (v.video_files || []).filter((x) => x.file_type === "video/mp4" && x.width >= 1280 && x.width <= 1920).sort((a, b) => b.width - a.width)[0]
      || (v.video_files || []).find((x) => x.file_type === "video/mp4");
    const small = (v.video_files || []).filter((x) => x.file_type === "video/mp4" && x.width >= 640 && x.width < 1280).sort((a, b) => b.width - a.width)[0];
    return f && { src: f.link, small: small?.link, width: f.width, height: f.height, duration: v.duration, mime: "video/mp4", poster: v.image, alt: q, creator: v.user?.name, creatorUrl: v.user?.url, page: v.url, license: "Pexels License", provider: "Pexels" }; }).filter(Boolean);
}
async function pixabayVideos(q, n) {
  const key = process.env.PIXABAY_API_KEY; if (!key) return null;
  const j = await getJSON(`https://pixabay.com/api/videos/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&per_page=${Math.max(3, n * 2)}&safesearch=true`);
  return (j.hits || []).map((h) => { const f = h.videos?.large?.url ? h.videos.large : h.videos?.medium; const s = h.videos?.small;
    return f?.url && { src: f.url, small: s?.url, width: f.width, height: f.height, duration: h.duration, mime: "video/mp4", poster: f.thumbnail, alt: h.tags || q, creator: h.user, page: h.pageURL, license: "Pixabay Content License", licenseUrl: "https://pixabay.com/service/license-summary/", provider: "Pixabay" }; }).filter(Boolean);
}
const videoProviders = {
  pexels: (q, n) => pexelsVideos(q, n, opt("orientation")),
  pixabay: (q, n) => pixabayVideos(q, n),
  commons: async (q, n) => videoKeyless.parse(await getJSON(videoKeyless.url(q, n)), q),
  nasa: async (q, n) => nasa.parse(await getJSON(nasa.url(q, n)), q, n),
};
async function video() {
  const q = positional[0]; if (!q) { console.error('usage: images.mjs video "<subject>" [--count 3] [--max-seconds 30] [--provider auto|pexels|pixabay|commons|nasa] [--out assets/video]'); process.exit(2); }
  const n = +opt("count", 3), maxS = +opt("max-seconds", 30), want = opt("provider", "auto"), dir = opt("out", "assets/video");
  if (flag("urls")) { console.log(`commons: ${videoKeyless.url(q, n)}\nnasa: ${nasa.url(q, n)}\n\nOpen the Commons one in a browser, save the JSON, then: node images.mjs video "${q}" --from <file.json>`); return; }
  let found = [], used = [];
  const keep = (r) => r.filter((x) => !x.duration || x.duration <= maxS).filter((x) => (x.sourceWidth || x.width || 1280) >= 1000);
  const fromFiles = rest.flatMap((a, i) => (rest[i - 1] === "--from" ? [a] : []));
  if (fromFiles.length) for (const f of fromFiles) { const t = fs.readFileSync(f, "utf8"); const j = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); found.push(...keep(j.collection ? await nasa.parse(j, q, n) : videoKeyless.parse(j, q))); used.push(path.basename(f)); }
  else for (const p of want === "auto" ? ["pexels", "pixabay", "commons", "nasa"] : [want]) {
    if (!videoProviders[p]) { console.error(`unknown provider ${p}`); process.exit(2); }
    try { const r = await videoProviders[p](q, n); if (r === null) continue; used.push(p); found.push(...keep(r)); }
    catch (e) { console.error(`  ${p}: ${e.message}`); }
    if (found.length >= n) break;
  }
  if (!found.length) { console.error(`No footage found for "${q}" (${used.join(", ") || "no provider answered"}). Use a concrete subject, raise --max-seconds, use --urls and a browser, or set a free PEXELS_API_KEY (pexels.com/api) if you already have one.`); process.exit(1); }
  fs.mkdirSync(dir, { recursive: true });
  const cpath = path.join(dir, "credits.json"), credits = fs.existsSync(cpath) ? JSON.parse(fs.readFileSync(cpath, "utf8")) : [];
  const grab = async (u) => { if (!u || flag("hotlink")) return null; try { const r = await download(u); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; } catch { return null; } };
  for (const [i, v] of found.slice(0, n).entries()) {
    const ext = /webm/.test(v.mime) ? "webm" : "mp4", base = path.join(dir, `${slug(q)}-${i + 1}`);
    const meta = { query: q, alt: v.alt, creator: v.creator, creatorUrl: v.creatorUrl, page: v.page, license: v.license, licenseUrl: v.licenseUrl, provider: v.provider, width: v.width, height: v.height, duration: v.duration, ...(v.reencode ? { original: v.original, reencode: true } : {}) };
    const size = `${v.width || "?"}x${v.height || "?"} ${v.duration || "?"}s`, note = v.reencode ? `\n    preview only (${v.height}p transcode); for the hero, re-encode the ${v.sourceWidth}px original: ${v.original}` : "";
    const buf = await grab(v.src);
    for (let k = credits.findIndex((c) => (c.url || c.file) === (buf ? `${base}.${ext}` : v.src)); k >= 0; k = credits.findIndex((c) => (c.url || c.file) === (buf ? `${base}.${ext}` : v.src))) credits.splice(k, 1);
    if (!buf) { credits.push({ file: null, url: v.src, hotlink: true, poster: v.poster, ...meta, found: new Date().toISOString() }); console.log(`  hotlink ${v.src}  ${size}  ${v.license}  by ${v.creator}  ${v.page}${note}`); continue; }
    fs.writeFileSync(`${base}.${ext}`, buf);
    const small = await grab(v.small); if (small) fs.writeFileSync(`${base}-small.mp4`, small);
    const poster = await grab(v.poster); if (poster) fs.writeFileSync(`${base}-poster.jpg`, poster);
    credits.push({ file: `${base}.${ext}`, ...meta, downloaded: new Date().toISOString() });
    console.log(`  ${base}.${ext}  ${size}  ${v.license}  by ${v.creator}  ${v.page}${note}`);
  }
  fs.writeFileSync(cpath, JSON.stringify(credits, null, 2));
  console.log(`\nWatch each clip before using it; keep one. Re-encode it for the web (references/video-hero.md: H.264, faststart, no audio, a 720p copy, a poster) and credit it in the footer.`);
}

({ search, pick, generate, credits, capture, video }[cmd] || (() => { console.error("usage: images.mjs pick|search|video|capture|generate|credits …"); process.exit(2); }))();
