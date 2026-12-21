// Polite, recordable network layer for the skill's scripts (images.mjs, refs.mjs, tests).
// The patterns come from well-known testing tools (references/testing.md):
//   * record once, replay offline (VCR "once", Polly.js, nock back, Playwright routeFromHAR)
//   * an unmatched request in replay fails loudly instead of reaching the network (nock "lockdown", HAR notFound:"abort")
//   * secrets never land in recordings (VCR filter_headers / filter_query_parameters)
//   * one request at a time per host, spaced out, Retry-After honoured, exponential backoff with full jitter
//     (Wikimedia API etiquette, AWS "Exponential Backoff and Jitter")
//   * a host that is still throttling after the retries is put on cooldown so later runs skip it at once (circuit breaker)
//   * repeat lookups within a day come from a local cache (promptfoo's response cache)
//
// Mode, from the IWM_NET environment variable:
//   live    (default) polite network + cache
//   record  live, and also write every API response to the cassette folder
//   replay  no network at all: answer from cassettes, throw NetReplayMiss for anything not recorded
//   auto    replay when a cassette exists, otherwise live + record ("once" mode)
// Other settings: IWM_CASSETTES (folder, default ./.iwm/cassettes), IWM_NET_TTL_H (cache hours, default 24, 0 = off),
// IWM_NET_RETRIES (default 4), IWM_NET_BASE_MS (backoff base, default 1000), IWM_NET_GAP_MS (spacing per host),
// IWM_NET_STATE (cooldown file, default in the OS temp folder: throttling is per machine, not per project),
// IMAGES_CONTACT (a URL or email added to the User-Agent; Wikimedia asks API clients for one).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const UA = `poppys-design-skills/1.0 (skill scripts${process.env.IMAGES_CONTACT ? `; ${process.env.IMAGES_CONTACT}` : ""})`;
const env = (k, d) => (process.env[k] === undefined || process.env[k] === "" ? d : process.env[k]);
export const mode = () => env("IWM_NET", "live");
const cassetteDir = () => path.resolve(env("IWM_CASSETTES", path.join(".iwm", "cassettes")));
const cacheDir = () => path.resolve(env("IWM_NET_CACHE", path.join(os.tmpdir(), "iwm-net-cache")));
const statePath = () => path.resolve(env("IWM_NET_STATE", path.join(os.tmpdir(), "iwm-net-state.json")));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Hosts that ask for slow, serial clients get a wider gap.
const SLOW = /(^|\.)(wikimedia\.org|wikipedia\.org|openverse\.org|archive\.org|nasa\.gov)$/;
const gapFor = (host) => +env("IWM_NET_GAP_MS", SLOW.test(host) ? 1000 : 200);

// Query keys and headers that must never be written to disk.
const SECRET_Q = /^(key|api_key|apikey|client_id|access_key|token|access_token|sig|signature)$/i;
export function redact(url) {
  const u = new URL(url);
  for (const k of [...u.searchParams.keys()]) if (SECRET_Q.test(k)) u.searchParams.set(k, "REDACTED");
  return u.toString();
}
const keyOf = (method, url) => {
  const r = redact(url), u = new URL(r);
  const slug = (u.pathname + "-" + [...u.searchParams.values()].join("-")).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  return { host: u.host, file: `${slug || "root"}-${crypto.createHash("sha1").update(method + " " + r).digest("hex").slice(0, 10)}.json`, url: r };
};

export class NetReplayMiss extends Error {
  constructor(method, url) {
    super(`no recording for ${method} ${redact(url)} (IWM_NET=replay never touches the network). Record it once with IWM_NET=record, or use IWM_NET=auto.`);
    this.name = "NetReplayMiss"; this.replayMiss = true;
  }
}

// ---- cooldown state (circuit breaker), shared by every script on this machine
const readState = () => { try { return JSON.parse(fs.readFileSync(statePath(), "utf8")); } catch { return {}; } };
const writeState = (s) => { try { fs.mkdirSync(path.dirname(statePath()), { recursive: true }); fs.writeFileSync(statePath(), JSON.stringify(s, null, 2)); } catch {} };
export function cooldownFor(host) { const t = readState()[host]?.until; return t && Date.parse(t) > Date.now() ? t : null; }
export function setCooldown(host, ms, status) { const s = readState(); s[host] = { until: new Date(Date.now() + ms).toISOString(), status }; writeState(s); }
export function clearCooldown(host) { const s = readState(); delete s[host]; writeState(s); }

// ---- per-host serial queue with spacing
const lanes = new Map();
function inLane(host, fn) {
  const lane = lanes.get(host) || { tail: Promise.resolve(), last: 0 };
  lanes.set(host, lane);
  const run = lane.tail.then(async () => {
    const wait = lane.last + gapFor(host) - Date.now(); if (wait > 0) await sleep(wait);
    try { return await fn(); } finally { lane.last = Date.now(); }
  });
  lane.tail = run.catch(() => {});
  return run;
}

export function retryAfterMs(v) {
  if (!v) return null;
  if (/^\d+(\.\d+)?$/.test(v.trim())) return Math.round(+v * 1000);
  const t = Date.parse(v); return Number.isFinite(t) ? Math.max(0, t - Date.now()) : null;
}
// "Full jitter": a random wait between 0 and base * 2^attempt, capped.
export const backoffMs = (attempt, base = +env("IWM_NET_BASE_MS", 1000), cap = 30000) => Math.round(Math.random() * Math.min(cap, base * 2 ** attempt));

function blockedError(host, status, until) {
  const when = until ? new Date(until).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;
  const e = new Error(`${host} is asking this machine to slow down (${status})${when ? `; try again after ${when}` : ""}. Use the saved-results route (--urls / --from), another provider, or IWM_NET=replay in tests`);
  e.blocked = true; e.status = status; e.until = until; e.host = host; return e;
}

// Encode the URL authority so explicit ports and IPv6 work on Windows too.
// Ordinary domain names keep their existing directory names.
function storedPath(root, key) { return path.join(root, encodeURIComponent(key.host), key.file); }
function readablePath(root, key) {
  const file = storedPath(root, key);
  // Older POSIX recordings may already use an unencoded authority.
  if (process.platform === "win32" || fs.existsSync(file)) return file;
  return path.join(root, key.host, key.file);
}
function cassettePath(method, url) { const k = keyOf(method, url); return { ...k, file: storedPath(cassetteDir(), k) }; }
function readCassette(method, url) {
  const k = keyOf(method, url), file = readablePath(cassetteDir(), k);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}
function writeCassette(method, url, res) {
  const c = cassettePath(method, url); fs.mkdirSync(path.dirname(c.file), { recursive: true });
  fs.writeFileSync(c.file, JSON.stringify({ request: { method, url: c.url }, response: res, recorded: new Date().toISOString() }, null, 2) + "\n");
}
function readCache(method, url) {
  const ttl = +env("IWM_NET_TTL_H", 24); if (!ttl) return null;
  const k = keyOf(method, url), f = readablePath(cacheDir(), k);
  try { const st = fs.statSync(f); if (Date.now() - st.mtimeMs < ttl * 3600e3) return JSON.parse(fs.readFileSync(f, "utf8")).response; } catch {}
  return null;
}
function writeCache(method, url, res) {
  if (!+env("IWM_NET_TTL_H", 24)) return;
  const k = keyOf(method, url), f = storedPath(cacheDir(), k);
  try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify({ request: { method, url: k.url }, response: res })); } catch {}
}

// The polite fetch. Returns a Response-like object for binaries, or { status, headers, body } for text/JSON.
async function politeFetch(url, { method = "GET", headers = {}, retries = +env("IWM_NET_RETRIES", 4), maxWaitMs = 120000 } = {}) {
  const host = new URL(url).host;
  const cd = cooldownFor(host); if (cd) throw blockedError(host, "cooling down", cd);
  for (let attempt = 0; ; attempt++) {
    let r;
    try { r = await inLane(host, () => fetch(url, { method, headers: { "User-Agent": UA, "Api-User-Agent": UA, ...headers } })); }
    catch (err) { // network error: retry with backoff, then give up
      if (attempt >= retries) { const e = new Error(`${host} could not be reached (${err.cause?.code || err.message})`); e.network = true; throw e; }
      await sleep(backoffMs(attempt)); continue;
    }
    if (r.status !== 429 && r.status !== 503) return r;
    const ra = retryAfterMs(r.headers.get("retry-after"));
    if (ra !== null && ra > maxWaitMs) { setCooldown(host, ra, r.status); throw blockedError(host, r.status, new Date(Date.now() + ra).toISOString()); }
    if (attempt >= retries) { const ms = ra ?? 10 * 60e3; setCooldown(host, ms, r.status); throw blockedError(host, r.status, new Date(Date.now() + ms).toISOString()); }
    await sleep(Math.max(ra ?? 0, backoffMs(attempt)));
  }
}

// Text or JSON from an API: goes through cassettes, cache and the polite fetch.
export async function getText(url, { headers = {}, cache = true } = {}) {
  const m = mode(), method = "GET";
  if (m === "replay" || m === "auto") {
    const c = readCassette(method, url);
    if (c) return c.response;
    if (m === "replay") throw new NetReplayMiss(method, url);
  }
  if (cache && m === "live") { const hit = readCache(method, url); if (hit) return { ...hit, cached: true }; }
  const host = new URL(url).host, retries = +env("IWM_NET_RETRIES", 4);
  for (let attempt = 0; ; attempt++) {
    const r = await politeFetch(url, { headers });
    const res = { status: r.status, headers: { "content-type": r.headers.get("content-type") || "" }, body: await r.text() };
    // MediaWiki answers "slow down" with HTTP 200 and an error body; treat it like a 429 and never save it.
    const busy = r.ok && softThrottle(res.body);
    if (!busy) {
      if (r.ok && (m === "record" || m === "auto")) writeCassette(method, url, res);
      if (r.ok && cache) writeCache(method, url, res);
      return res;
    }
    if (attempt >= retries) { const ms = 10 * 60e3; setCooldown(host, ms, busy); throw blockedError(host, busy, new Date(Date.now() + ms).toISOString()); }
    await sleep(backoffMs(attempt + 1));
  }
}
const SOFT = /^\s*\{\s*"error"\s*:\s*\{\s*"code"\s*:\s*"(ratelimited|maxlag|cirrussearch-too-busy-error|too-many-requests|readonly)"/;
export const softThrottle = (body) => (SOFT.exec(body || "") || [])[1] || null;

export async function getJSON(url, opts = {}) {
  const r = await getText(url, opts);
  if (r.status === 403) { const e = new Error(`${new URL(url).host} refused this machine (403)`); e.blocked = true; e.status = 403; throw e; }
  if (r.status < 200 || r.status >= 300) throw new Error(`${new URL(url).host} answered ${r.status}`);
  try { return JSON.parse(r.body); } catch { throw new Error(`${new URL(url).host} did not return JSON`); }
}

// Binary downloads (photos, clips): polite and retried, never cached or recorded. In replay mode they
// throw NetReplayMiss, so callers fall back to recording the remote URL (hotlink), which tests can check.
export async function download(url, { headers = {} } = {}) {
  if (mode() === "replay") throw new NetReplayMiss("GET", url);
  return politeFetch(url, { headers });
}

// Save a response fetched another way (a browser, the user's own machine) as a recording, so replay and
// tests can use it:  node net.mjs save "<exact request URL>" saved.json [--cassettes dir]
export function saveRecording(url, body, { status = 200, contentType = "application/json", note } = {}) {
  writeCassette("GET", url, { status, headers: { "content-type": contentType }, body, ...(note ? { note } : {}) });
  return cassettePath("GET", url).file;
}

// CLI:  node net.mjs status            hosts on cooldown and the current mode
//       node net.mjs clear [host]      lift a cooldown (after the wait, or to retry by hand)
//       node net.mjs save <url> <file> [--cassettes dir] [--note "..."]
//       node net.mjs path <url>        where the recording for a URL lives
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...a] = process.argv.slice(2);
  const opt = (n) => { const i = a.indexOf("--" + n); return i >= 0 ? a[i + 1] : undefined; };
  if (opt("cassettes")) process.env.IWM_CASSETTES = opt("cassettes");
  if (cmd === "status") {
    const s = readState(), live = Object.entries(s).filter(([, v]) => Date.parse(v.until) > Date.now());
    console.log(`mode ${mode()} · cassettes ${cassetteDir()} · state ${statePath()}`);
    console.log(live.length ? live.map(([h, v]) => `  ${h} cooling down until ${v.until} (${v.status})`).join("\n") : "  no host on cooldown");
  } else if (cmd === "clear") { if (a[0]) clearCooldown(a[0]); else writeState({}); console.log("cleared"); }
  else if (cmd === "save" && a[0] && a[1]) {
    const t = fs.readFileSync(a[1], "utf8"); const body = t.slice(t.search(/[{[]/), Math.max(t.lastIndexOf("}"), t.lastIndexOf("]")) + 1);
    JSON.parse(body); console.log("saved " + saveRecording(a[0], body, { note: opt("note") }));
  } else if (cmd === "path" && a[0]) console.log(cassettePath("GET", a[0]).file);
  else { console.error("usage: node net.mjs status | clear [host] | save <url> <file.json> [--cassettes dir] [--note text] | path <url>"); process.exit(2); }
}
