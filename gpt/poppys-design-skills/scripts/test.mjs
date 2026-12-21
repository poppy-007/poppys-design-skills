#!/usr/bin/env node
// One command for every check of the skill itself (references/testing.md).
//
//   node scripts/test.mjs                 offline suites: net, media, static, kernels, tools, pages (pages needs Playwright)
//   node scripts/test.mjs --full          also the three labs (slow, software GPU)
//   node scripts/test.mjs --live          only the live smoke: one tiny request per keyless provider, spaced out;
//                                         a throttled provider is SKIP, never FAIL. Run it now and then, not on every change
//   node scripts/test.mjs --only net,media   pick suites      --out <file>  report path (default .iwm/test-report.json)
//
// The default run never touches the internet: media searches answer from recorded results in tests/cassettes
// (IWM_NET=replay), and a request that was not recorded fails loudly. Results are PASS, FAIL or SKIP
// (SKIP = could not run here, with the reason). Exit 1 on any FAIL.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const skill = path.resolve(here, "..");
const testsDir = path.join(skill, "tests");
const args = process.argv.slice(2);
const flag = (n) => args.includes("--" + n);
const opt = (n, d) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : d; };
const expect = JSON.parse(fs.readFileSync(path.join(testsDir, "expect.json"), "utf8"));
const results = [];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "iwm-test-"));

function record(suite, name, status, detail = "", ms = 0) {
  results.push({ suite, name, status, detail, ms });
  const mark = { PASS: "PASS", FAIL: "FAIL", SKIP: "SKIP" }[status];
  console.log(`  ${mark}  ${name}${detail ? `  (${detail})` : ""}${ms > 1500 ? `  ${(ms / 1000).toFixed(1)}s` : ""}`);
}
async function check(suite, name, fn) {
  const t = Date.now();
  try { const r = await fn(); if (r && r.skip) record(suite, name, "SKIP", r.skip, Date.now() - t); else record(suite, name, "PASS", typeof r === "string" ? r : "", Date.now() - t); }
  catch (e) { record(suite, name, "FAIL", e.message.split("\n")[0].slice(0, 300), Date.now() - t); }
}
const ok = (cond, msg) => { if (!cond) throw new Error(msg); };

// Run a node script with a clean, offline-by-default environment.
function run(script, argv, { cwd = tmp, env = {}, timeout = 180000 } = {}) {
  return new Promise((resolve) => {
    const clean = { ...process.env };
    for (const k of ["PEXELS_API_KEY", "PIXABAY_API_KEY", "UNSPLASH_ACCESS_KEY", "OPENAI_API_KEY", "TOGETHER_API_KEY"]) delete clean[k];
    const p = spawn(process.execPath, [script, ...argv], { cwd, env: { ...clean, ...env } });
    let stdout = "", stderr = "";
    p.stdout.on("data", (d) => (stdout += d)); p.stderr.on("data", (d) => (stderr += d));
    const t = setTimeout(() => p.kill("SIGKILL"), timeout);
    p.on("close", (code) => { clearTimeout(t); resolve({ code, stdout, stderr }); });
  });
}
const S = (name) => path.join(skill, "scripts", name);
const offlineEnv = (extra = {}) => ({ IWM_NET: "replay", IWM_CASSETTES: path.join(testsDir, "cassettes"), IWM_NET_STATE: path.join(tmp, "net-state.json"), IWM_NET_TTL_H: "0", ...extra });

// ---------------------------------------------------------------- suites
const suites = {
  // The polite network layer against a local server that misbehaves on purpose.
  async net() {
    const hits = {}; let mode = {};
    const server = http.createServer((req, res) => {
      const p = req.url.split("?")[0]; hits[p] = (hits[p] || 0) + 1;
      const m = mode[p] || "ok";
      if (m === "429-once" && hits[p] === 1) { res.writeHead(429, { "Retry-After": "1" }); return res.end(); }
      if (m === "429-long") { res.writeHead(429, { "Retry-After": "3600" }); return res.end(); }
      if (m === "429-always") { res.writeHead(429); return res.end(); }
      if (m === "busy-once" && hits[p] === 1) { res.writeHead(200, { "content-type": "application/json" }); return res.end('{"error":{"code":"cirrussearch-too-busy-error","info":"Search is currently too busy."}}'); }
      res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify({ path: p, n: hits[p], authSent: Boolean(req.headers.authorization) }));
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const base = `http://127.0.0.1:${server.address().port}`;
    const cas = path.join(tmp, "net-cassettes");
    const envBase = { IWM_NET_STATE: path.join(tmp, "net-unit-state.json"), IWM_NET_CACHE: path.join(tmp, "net-cache"), IWM_CASSETTES: cas, IWM_NET_BASE_MS: "50", IWM_NET_GAP_MS: "0", IWM_NET_TTL_H: "0" };
    Object.assign(process.env, envBase);
    const net = await import(new URL("./net.mjs", import.meta.url).href + `?t=${Date.now()}`);
    const set = (k, v) => (process.env[k] = v);
    try {
      await check("net", "429 with Retry-After: waits, retries, succeeds", async () => {
        mode["/a"] = "429-once"; set("IWM_NET", "live"); const t = Date.now();
        const j = await net.getJSON(base + "/a"); const ms = Date.now() - t;
        ok(j.n === 2, `expected 2 requests, got ${hits["/a"]}`); ok(ms >= 900, `retried after ${ms}ms, should wait the 1s Retry-After`);
        return `retried after ${ms}ms`;
      });
      await check("net", "long Retry-After: gives up at once and cools the host down", async () => {
        mode["/b"] = "429-long"; const t = Date.now(); let err;
        try { await net.getJSON(base + "/b"); } catch (e) { err = e; }
        ok(err?.blocked, "expected a blocked error"); ok(Date.now() - t < 1500, "should not wait an hour"); ok(hits["/b"] === 1, `made ${hits["/b"]} requests, expected 1`);
        ok(net.cooldownFor(new URL(base).host), "host should be on cooldown");
        const before = hits["/a"]; let err2; try { await net.getJSON(base + "/a"); } catch (e) { err2 = e; }
        ok(err2?.blocked && hits["/a"] === before, "a cooled-down host must be skipped without a request");
        net.clearCooldown(new URL(base).host);
        return "cooldown recorded, next call skipped";
      });
      await check("net", "429 with no Retry-After: bounded retries with backoff, then stops", async () => {
        mode["/c"] = "429-always"; set("IWM_NET_RETRIES", "3"); let err;
        try { await net.getJSON(base + "/c"); } catch (e) { err = e; }
        ok(err?.blocked, "expected a blocked error"); ok(hits["/c"] === 4, `expected 1 + 3 retries, got ${hits["/c"]}`);
        net.clearCooldown(new URL(base).host); delete process.env.IWM_NET_RETRIES;
        return `${hits["/c"]} requests`;
      });
      await check("net", "MediaWiki 'too busy' (HTTP 200 + error body) is retried and never cached", async () => {
        mode["/busy"] = "busy-once"; set("IWM_NET", "live"); set("IWM_NET_TTL_H", "1");
        const j = await net.getJSON(base + "/busy"); set("IWM_NET_TTL_H", "0");
        ok(j.n === 2 && !j.error, `expected the retry's real answer, got ${JSON.stringify(j).slice(0, 80)}`);
        return "retried once";
      });
      await check("net", "requests to one host are spaced out", async () => {
        set("IWM_NET_GAP_MS", "300"); const t = Date.now();
        await Promise.all([1, 2, 3].map((i) => net.getJSON(`${base}/gap${i}`)));
        const ms = Date.now() - t; set("IWM_NET_GAP_MS", "0");
        ok(ms >= 550, `3 parallel calls finished in ${ms}ms; expected at least 2 gaps of 300ms`);
        return `${ms}ms for 3 calls`;
      });
      await check("net", "record, then replay with the server gone; secrets never saved", async () => {
        set("IWM_NET", "record");
        const live = await net.getJSON(`${base}/rec?q=coffee&key=SECRET123`, { headers: { Authorization: "Bearer SECRET456" } });
        set("IWM_NET", "replay");
        const again = await net.getJSON(`${base}/rec?q=coffee&key=SECRET123`);
        ok(JSON.stringify(again) === JSON.stringify(live), "replayed body differs from the recording");
        ok(hits["/rec"] === 1, "replay made another request");
        const files = fs.readdirSync(cas, { recursive: true }).filter((f) => String(f).endsWith(".json"));
        const authority = new URL(base).host;
        ok(files.some((f) => path.dirname(String(f)) === encodeURIComponent(authority)), "recording directory must use a portable encoded authority");
        const all = files.map((f) => fs.readFileSync(path.join(cas, String(f)), "utf8")).join("\n");
        ok(live.authSent, "Authorization header was not sent"); ok(!all.includes("SECRET123"), "API key found in a recording"); ok(!all.includes("SECRET456"), "Authorization header found in a recording");
        const ipv6 = "http://[::1]:8080/saved";
        const saved = net.saveRecording(ipv6, '{"portable":true}');
        ok(path.basename(path.dirname(saved)) === encodeURIComponent(new URL(ipv6).host), "IPv6 recording path is not portable");
        ok((await net.getJSON(ipv6)).portable, "IPv6 recording could not be replayed");
        if (process.platform !== "win32") {
          fs.renameSync(path.join(cas, encodeURIComponent(authority)), path.join(cas, authority));
          const legacy = await net.getJSON(`${base}/rec?q=coffee&key=SECRET123`);
          ok(JSON.stringify(legacy) === JSON.stringify(live), "legacy POSIX recording could not be replayed");
        }
        let miss; try { await net.getJSON(`${base}/never`); } catch (e) { miss = e; }
        ok(miss?.replayMiss, "an unrecorded URL must throw NetReplayMiss in replay mode");
        return "portable port/IPv6 paths, key redacted";
      });
      await check("net", "repeat lookups come from the cache", async () => {
        set("IWM_NET", "live"); set("IWM_NET_TTL_H", "1");
        await net.getJSON(`${base}/cache`); const r = await net.getText(`${base}/cache`);
        set("IWM_NET_TTL_H", "0");
        ok(hits["/cache"] === 1 && r.cached, `server saw ${hits["/cache"]} requests`);
        return "second call served locally";
      });
    } finally { server.close(); delete process.env.IWM_NET; }
  },

  // images.mjs searches against recorded answers (no network).
  async media() {
    for (const c of expect.media) {
      await check("media", c.name, async () => {
        const out = path.join(tmp, "media", String(results.length));
        const r = await run(S("images.mjs"), [...c.args, "--out", out], { env: offlineEnv() });
        ok(r.code === c.exit, `exit ${r.code}, expected ${c.exit}: ${(r.stderr || r.stdout).trim().split("\n").slice(-2).join(" ")}`);
        for (const s of c.stdout || []) ok(r.stdout.includes(s), `stdout lacks "${s}"`);
        for (const s of c.stderr || []) ok(r.stderr.includes(s), `stderr lacks "${s}"`);
        if (c.credits) {
          const cr = JSON.parse(fs.readFileSync(path.join(out, c.credits), "utf8"));
          ok(cr.length && cr.every((x) => x.page && x.license && x.creator), "credits.json entry is missing page, licence or creator");
          if (c.creditLicense) ok(cr.some((x) => x.license.startsWith(c.creditLicense)), `no credit with licence ${c.creditLicense}`);
        }
      });
    }
    await check("media", "--from: a result saved from a browser works offline", async () => {
      const saved = JSON.parse(fs.readFileSync(fs.readdirSync(path.join(testsDir, "cassettes", "commons.wikimedia.org")).map((f) => path.join(testsDir, "cassettes", "commons.wikimedia.org", f)).find((f) => f.includes("ocean-waves")), "utf8")).response.body;
      const f = path.join(tmp, "saved.json"); fs.writeFileSync(f, saved);
      const r = await run(S("images.mjs"), ["video", "ocean waves", "--from", f, "--count", "1", "--out", path.join(tmp, "from")], { env: offlineEnv() });
      ok(r.code === 0 && r.stdout.includes("Ocean_surface_waves"), `exit ${r.code}: ${r.stderr.trim().slice(0, 200)}`);
    });
  },

  // Static checks: lint-static must keep catching the known-bad page.
  async static() {
    const b = expect.bad.lintStatic;
    await check("static", "lint-static catches every rule on the known-bad page", async () => {
      const r = await run(S("lint-static.mjs"), [path.join(testsDir, expect.bad.page)], { cwd: skill });
      const got = (lvl) => new Set([...r.stdout.matchAll(new RegExp(`^${lvl} (\\S+)`, "gm"))].map((m) => m[1]));
      const f = got("FAIL"), w = got("WARN");
      const missing = [...b.mustFail.filter((x) => !f.has(x)), ...b.mustWarn.filter((x) => !w.has(x)).map((x) => x + " (warn)")];
      ok(!missing.length, `stopped catching: ${missing.join(", ")}`);
      return `${f.size} fail rules, ${w.size} warn rules`;
    });
    await check("static", "lint-static passes the starters (0 FAIL)", async () => {
      const r = await run(S("lint-static.mjs"), expect.good.pages.map((p) => path.resolve(testsDir, p)), { cwd: skill });
      ok(r.code === 0, r.stdout.split("\n").filter((l) => l.startsWith("FAIL")).slice(0, 3).join("; "));
    });
  },

  async kernels() {
    for (const dir of ["render-core", "creative-core"]) {
      await check("kernels", `${dir} verify.mjs`, async () => {
        const cwd = path.join(skill, "assets", dir); const r = await run(path.join(cwd, "verify.mjs"), [], { cwd });
        ok(r.code === 0, (r.stderr || r.stdout).trim().split("\n").pop());
      });
    }
  },

  // Offline tools: catalogue lookups, context loader, tokens.
  async tools() {
    await check("tools", "refs.mjs ui stats and find work offline", async () => {
      const a = await run(S("refs.mjs"), ["ui", "stats"], { env: offlineEnv() }); ok(a.code === 0 && /components/.test(a.stdout), "ui stats failed");
      const b = await run(S("refs.mjs"), ["ui", "find", "button", "--limit", "3"], { env: offlineEnv() }); ok(b.code === 0 && b.stdout.trim(), "ui find returned nothing");
      const c = await run(S("refs.mjs"), ["find", "pricing"], { env: offlineEnv() }); ok(c.code === 0, "pattern find failed");
    });
    await check("tools", "context.mjs reads a fresh project", async () => {
      const proj = path.join(tmp, "proj"); fs.mkdirSync(proj, { recursive: true }); fs.writeFileSync(path.join(proj, "package.json"), "{}");
      const r = await run(S("context.mjs"), ["--root", proj, "--json"], { cwd: proj }); ok(r.code === 0, r.stderr.slice(0, 200));
      JSON.parse(r.stdout);
    });
    await check("tools", "images.mjs pick (offline catalogue)", async () => {
      const r = await run(S("images.mjs"), ["pick", "coffee", "--count", "2"], { env: offlineEnv() }); ok(r.code === 0 && /wikimedia/i.test(r.stdout), r.stderr.slice(0, 200));
    });
  },

  // Rendered checks: known-good starters stay at 0 FAIL, the known-bad page keeps firing.
  async pages() {
    const { loadPlaywright } = await import(new URL("./browser-runtime.mjs", import.meta.url).href);
    try { await loadPlaywright(); } catch (e) { return check("pages", "rendered page checks", async () => ({ skip: "Playwright not installed (npm i -D playwright)" })); }
    const jobs = [...expect.good.pages.map((p) => ({ p, good: true })), { p: expect.bad.page, good: false }];
    const one = async ({ p, good }) => {
      const file = path.resolve(testsDir, p), outDir = path.join(tmp, "pages", path.basename(p, ".html"));
      await check("pages", `${good ? "good" : "bad"}: ${path.basename(p)}`, async () => {
        await run(S("check-page.mjs"), [file, "--out", outDir, "--json"], { cwd: skill, timeout: 240000 });
        const rep = JSON.parse(fs.readFileSync(path.join(outDir, "report.json"), "utf8"));
        const ids = (list) => new Set(list.map((x) => x.split(/\s+/)[1]));
        if (good) { ok(rep.fails.length <= expect.good.maxFail, rep.fails.slice(0, 2).join("; ")); return `${rep.fails.length} FAIL, ${rep.warns.length} WARN`; }
        const f = ids(rep.fails), w = ids(rep.warns), b = expect.bad.checkPage;
        const missing = [...b.mustFail.filter((x) => !f.has(x)), ...b.mustWarn.filter((x) => !w.has(x)).map((x) => x + " (warn)")];
        ok(!missing.length, `stopped catching: ${missing.join(", ")}`);
        return `${rep.fails.length} FAIL, ${rep.warns.length} WARN, all expected rules fired`;
      });
    };
    for (let i = 0; i < jobs.length; i += 2) await Promise.all(jobs.slice(i, i + 2).map(one));
  },

  async labs() {
    await check("labs", "Render, Form and Motion labs (Check all)", async () => {
      const r = await run(S("verify-labs.mjs"), [], { cwd: skill, timeout: 600000 });
      if (/Playwright unavailable|No available Chromium/.test(r.stderr)) return { skip: "no browser" };
      ok(r.code === 0, (r.stderr || r.stdout).trim().split("\n").slice(-2).join(" "));
      return r.stdout.trim().split("\n").filter((l) => /\d+\/\d+/.test(l)).join("; ").slice(0, 200);
    });
  },

  // Live smoke: separate on purpose. One small request per keyless provider, spaced out. Throttling is SKIP.
  async live() {
    const env = { IWM_NET: "live", IWM_NET_TTL_H: "0", IWM_NET_RETRIES: "1" };
    const probes = [
      ["Wikimedia Commons video search", ["video", "ocean waves", "--count", "1", "--provider", "commons", "--hotlink"]],
      ["NASA video search", ["video", "ocean waves", "--count", "1", "--provider", "nasa", "--hotlink"]],
      ["Openverse photo search", ["search", "green coffee sacks", "--count", "1", "--provider", "openverse", "--hotlink"]],
    ];
    for (const [name, argv] of probes) {
      await check("live", name, async () => {
        const r = await run(S("images.mjs"), [...argv, "--out", path.join(tmp, "live", name.replace(/\W+/g, "-"))], { env, timeout: 120000 });
        const all = r.stdout + r.stderr;
        if (r.code === 0) return all.match(/https:\/\/\S+/)?.[0]?.slice(0, 80) || "ok";
        if (/slow down|cooling down|refused this machine|could not be reached|Host not in allowlist/i.test(all)) return { skip: all.match(/[^\n]*(slow down|cooling down|refused|could not be reached|allowlist)[^\n]*/i)?.[0].trim().slice(0, 160) };
        throw new Error(all.trim().split("\n").slice(-2).join(" "));
      });
    }
  },
};

// ---------------------------------------------------------------- main
const order = flag("live") ? ["live"] : ["net", "media", "static", "kernels", "tools", "pages", ...(flag("full") ? ["labs"] : [])];
const only = opt("only") ? opt("only").split(",") : order;
const t0 = Date.now();
console.log(`poppys-design-skills tests · ${only.join(", ")} · ${flag("live") ? "LIVE network" : "offline (recorded results)"}`);
for (const s of only) { if (!suites[s]) { console.error(`unknown suite ${s}; choose from ${Object.keys(suites).join(", ")}`); process.exit(2); } console.log(`\n${s}`); await suites[s](); }
const count = (st) => results.filter((r) => r.status === st).length;
const summary = { pass: count("PASS"), fail: count("FAIL"), skip: count("SKIP"), seconds: Math.round((Date.now() - t0) / 1000) };
const outFile = path.resolve(opt("out", path.join(".iwm", "test-report.json")));
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify({ when: new Date().toISOString(), node: process.version, suites: only, summary, results }, null, 2));
console.log(`\n${summary.pass} PASS, ${summary.fail} FAIL, ${summary.skip} SKIP in ${summary.seconds}s · report ${outFile}`);
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(summary.fail ? 1 : 0);
