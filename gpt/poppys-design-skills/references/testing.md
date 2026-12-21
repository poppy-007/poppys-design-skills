# Testing the skill and its scripts

How this skill tests itself, and why it is built this way. Read it before changing a script that touches the network, a check in `check-page.mjs` or `lint-static.mjs`, or the test fixtures.

## The one command

```bash
node <skill-dir>/scripts/test.mjs            # offline: net, media, static, kernels, tools, pages (~1 min)
node <skill-dir>/scripts/test.mjs --full     # also the Render, Form and Motion labs (slow)
node <skill-dir>/scripts/test.mjs --live     # separate live smoke, one request per keyless provider
node <skill-dir>/scripts/test.mjs --only net,media
```

Every result is **PASS**, **FAIL** or **SKIP** (could not run here, with the reason: no Playwright, a provider throttling this machine). Exit 1 on any FAIL. The report goes to `.iwm/test-report.json`.

| Suite | What it proves | Network |
|---|---|---|
| net | The polite fetch waits out `Retry-After`, backs off with jitter, stops after bounded retries, cools a throttling host down, spaces requests, treats MediaWiki's "too busy" 200 as a throttle, records and replays, never writes keys or `Authorization`, serves repeats from cache | local mock server only |
| media | `images.mjs search` and `video` (Commons, NASA, auto fallback, `--from`) produce the right picks and credits from recorded answers; an unrecorded query fails loudly | none (replay) |
| static | `lint-static.mjs` still catches every rule on the known-bad page and passes the starters | none |
| kernels | `render-core` and `creative-core` numerical checks | none |
| tools | catalogue lookups, `context.mjs`, offline photo `pick` | none |
| pages | `check-page.mjs`: the four starters stay at 0 FAIL, every expected rule still fires on the known-bad page | none (local files) |
| labs (`--full`) | Check all in the three labs | none |
| live (`--live`) | the real providers still answer and our parsers still match their shape | live, throttling = SKIP |

## The rules it follows, and where they come from

The design copies what the best-known test setups do, adapted to a skill that runs from anyone's machine.

1. **Behaviour evals with a baseline** (Anthropic skill-creator, [agentskills.io evaluating skills](https://agentskills.io/skill-creation/evaluating-skills)). `evals/evals.json` holds realistic prompts, the expected result and assertions. Run each with the skill and without it (or the previous version), grade with evidence, and use scripts for anything mechanical. Blind comparison for quality.
2. **Record once, replay offline** (Ruby VCR / vcrpy record mode `once`, Netflix Polly.js, nock back, Playwright `routeFromHAR`). API answers live in `tests/cassettes/<host>/`. `IWM_NET=replay` never touches the network, so a throttled or offline machine still runs every media test.
3. **Lockdown: unmatched requests fail** (nock back `lockdown`, Playwright HAR `notFound: "abort"`, MSW `onUnhandledRequest: "error"`). A request with no recording throws `NetReplayMiss` naming the URL. Nothing silently falls through to the internet.
4. **No secrets in recordings** (VCR `filter_headers` / `filter_query_parameters`). `key`, `api_key`, `client_id`, `token` and similar query values are replaced with `REDACTED`; request headers are never written.
5. **Hermetic by default, live on purpose** (Google's small/large test sizes; HAR re-record jobs). The default run is offline. `--live` is a separate smoke that makes one small request per provider and reports throttling as SKIP. Re-record only on purpose, never to make a failing test pass.
6. **Polite clients** ([Wikimedia API etiquette](https://www.mediawiki.org/wiki/API:Etiquette), its robot policy). One request at a time per host, a 1 s gap for Wikimedia, Openverse, NASA and the Internet Archive, a User-Agent naming the client (`IMAGES_CONTACT` adds your contact), `Retry-After` honoured.
7. **Exponential backoff with full jitter, bounded** (AWS Architecture Blog "Exponential Backoff and Jitter"). Up to 4 retries by default, each waiting a random 0 to base·2ⁿ (capped at 30 s). A `Retry-After` longer than 2 minutes is not waited out.
8. **Circuit breaker** (cooldown). A host still throttling after the retries is put on cooldown in a machine-wide file (`node scripts/net.mjs status`), so the next script skips it at once instead of hammering it. `node scripts/net.mjs clear [host]` lifts it.
9. **Response cache** (promptfoo's eval cache). Identical API lookups within 24 h come from a local cache (`IWM_NET_TTL_H`, 0 turns it off). Repeat runs while building a page no longer re-hit the APIs.
10. **Golden known-good and known-bad fixtures** (snapshot and mutation-style testing). `tests/expect.json` lists the starters that must stay at 0 FAIL and the rules that must keep firing on `tests/fixtures/bad.html`. If a check stops firing there, the check broke, not the page. Never "fix" the bad page.

## Backup sources

`images.mjs video` tries, in order: Pexels and Pixabay (only when `PEXELS_API_KEY` / `PIXABAY_API_KEY` is already set; both are free but need an account, so the skill never signs up), then the keyless Wikimedia Commons, then the keyless NASA Image and Video Library (US government work; no NASA logos or implied endorsement). A provider that throttles or has no recording is skipped and the next one is tried. The Internet Archive was considered and left out: its keyless results are mostly long, low-resolution or non-commercial (NC) clips.

Since December 2026 many Commons videos have transcodes only up to 480p. The parser now uses a 720p to 1080p transcode when there is one, else the original when it is WebM or MP4, else the best transcode marked **preview only** with the original's URL to re-encode (`references/video-hero.md`). The recording made this visible: the old code filtered every Commons clip out.

## Network modes

| `IWM_NET` | Behaviour |
|---|---|
| `live` (default) | polite network + 24 h cache |
| `record` | live, and writes every API answer to `IWM_CASSETTES` (default `.iwm/cassettes`) |
| `replay` | answers only from recordings; anything else throws `NetReplayMiss`. Downloads are not made, so photos and clips are recorded as hotlinks |
| `auto` | replay when a recording exists, else live + record |

Other settings: `IWM_NET_RETRIES`, `IWM_NET_BASE_MS`, `IWM_NET_GAP_MS`, `IWM_NET_STATE`, `IWM_NET_CACHE`, `IMAGES_CONTACT`.

Recording and cache directories encode URL authorities so explicit ports and IPv6 addresses are valid filenames across Windows and POSIX. Ordinary domain directory names are unchanged. On POSIX, recordings and caches created with older unencoded authority names remain readable.

## Adding or refreshing a recording

When a live API refuses this machine, fetch the JSON another way and save it as a recording:

1. `node scripts/images.mjs video "<subject>" --urls` prints the exact request URLs.
2. Open one in a browser (a browser tool, or the user's own browser) and save the JSON to a file.
3. `node scripts/net.mjs save "<exact URL>" saved.json --cassettes tests/cassettes --note "why and when"`.
4. Add a case to `tests/expect.json` → `media` and run `node scripts/test.mjs --only media`.

Trim a recording to the fields the parser reads if it is large, and say so in `--note`. Check a new recording for personal data before committing it.

## Adding a page check

Add the rule, then add a line to `tests/fixtures/bad.html` that should trigger it and its id to `tests/expect.json` (`mustFail` or `mustWarn`). Run `node scripts/test.mjs --only static,pages`. The starters must stay at 0 FAIL; if one fails, decide whether the rule or the starter is wrong before changing either.
