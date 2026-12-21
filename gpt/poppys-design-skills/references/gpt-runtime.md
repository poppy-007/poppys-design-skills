# ChatGPT and Codex runtime

This edition uses the open Agent Skills directory format with a valid YAML manifest. All paths in the skill are relative to the directory containing SKILL.md unless a project path is explicitly requested. Use the environment's actual available capabilities.

## Installation and use

- **ChatGPT:** Where Skills are enabled, navigate to Plugins → Skills → Add → Upload from your computer and select the GPT edition ZIP. The account must support uploaded skills and the platform may scan the package before making it available. ChatGPT can use installed skills automatically. Ask it to use Poppy's Design Skills for the idea or explicitly select the skill if that surface offers a picker. See [Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt).
- **Codex:** Copy the single canonical `poppys-design-skills` directory into a user or project skill location recognized by the environment (typically `~/.agents/skills/` or `~/.codex/skills/` for an existing installation, or the project `.agents/skills/`). Reopen or refresh the session if needed. Invoke `$poppys-design-skills` with the prompt, or let Codex discover it. See [OpenAI Agent Skills documentation](https://developers.openai.com/api/docs/guides/tools-skills).
- The same ZIP contains the named skill directory with SKILL.md directly inside. Extract that directory, not the enclosing edition folder, for filesystem installation. The bundle contains original assets, guidance and scripts. It does not contain browser binaries, user credentials, installed dependencies, project hooks or cloud environment settings.

## Choose tools by the working environment

| Capability | With access | Without access |
|---|---|---|
| Files and shell | Work in the requested project; run its entry point plus targeted checks. | Create a self-contained HTML/CSS/JS artifact or a downloadable source bundle using available file/artifact tools. Keep the implementation and dependencies explicit. |
| Browser | Use the available browser/computer-use integration for normal browsing and manual user-facing verification. During local development, purpose-built Playwright test scripts can check the project in isolated browser contexts when supported. | Run build, static and numerical checks that are available; report which visual or input checks are still unverified. |
| Image generation / search | Prefer the user’s supplied assets, then ImageGen or a permitted image source suitable for the requested visual and licensing. Include source attribution when needed. | Use the bundled image index, existing materials or an original programmatic illustration when it fits; clarify any replaceable slots. |
| Site/preview connector | Use it if the user asks for that product or the environment exposes a suitable site-building tool. | Deliver the normal source or runnable preview. |
| External libraries or data | Use authorized available connectors or official package registries. Verify versions when the task needs it. | Use project components or bundled originals. Avoid requiring a service sign-in just to get a routine build done. Verify the local integration. |

Choose actual ChatGPT tools from the current inventory when available; avoid hardcoded namespace names or assuming a plugin is installed. Do not require a Claude agent, a Claude artifact URL, a Claude hook or a cloud project path. Only delegate when explicitly authorized or instructed by the applicable environment. User approval for creating a page is not permission to publish it, change account settings, send content externally, incur fees or access credentials.

## Optional browser CLI dependencies

Node 18+ is needed for bundled CLI scripts; newer supported LTS versions are recommended. Static references and most reusable modules work without a browser package. Browser scripts share one dependency loader. Resolve from the caller's project, the skill installation, an optional `IWM_NODE_MODULES` directory, or global npm modules. Install the optional packages in an appropriate existing project or isolated tools folder. For example in a project that needs them:

```sh
npm install --save-dev playwright axe-core
npx playwright install chromium
```

Use an available Chrome through `--chrome` or the `CHROME_PATH` environment variable. Otherwise the helper tries Playwright Chromium and then an installed Chrome. Axe is optional; when missing, report the scan was unavailable. Use the normal project browser run and avoid adding dependencies solely to satisfy a checklist if the available browser integration can verify the target.

Examples (replace the placeholder with the actual absolute directory containing the skill, and quote paths with spaces):

```sh
node "/path/to/poppys-design-skills/scripts/context.mjs" --target index.html
node "/path/to/poppys-design-skills/scripts/context.mjs" surface index.html --mode persuade
node "/path/to/poppys-design-skills/scripts/check-page.mjs" index.html --mode persuade --out .iwm/check
node "/path/to/poppys-design-skills/scripts/lint-static.mjs" index.html
node "/path/to/poppys-design-skills/scripts/replay.mjs" index.html steps.json --size 1024x768
node "/path/to/poppys-design-skills/scripts/match.mjs" --ref reference-shots --build index.html
```

For multi-file apps, run the app's own dev server and pass its loopback URL to browser scripts. Simple local HTML is served with a loopback-only static helper where needed. Use explicitly named artifact directories so generated checks do not clutter the project. Do not use a remote or untrusted replay JSON. Expect expressions execute in the test page. Reference images and metrics are approximate visual comparison aids and do not establish fidelity by themselves.

## Optional Codex hook

The `hook` command uses `scripts/install-hook.mjs` to add an advisory PostToolUse check to the current project's `.codex/hooks.json` only when the user wants it. It matches apply_patch and reads supported patch file headers, reports local static findings as additionalContext, and does not block the user's edits. It does not attempt to infer files written by arbitrary commands. Run explicit lint or page checks for other changes. Existing hook configuration is preserved. `--print` previews the merged config and `--remove` removes this entry. Use the host's normal hook trust flow. See [Codex hooks](https://developers.openai.com/docs/hooks).

## Native artifacts and original visuals

For a website, build the actual interface and logic as files or a site artifact supported by the host. Produce real dynamic SVG, CSS, GSAP or GPU output if requested. Link previews and source files where that host supports them. Use the dedicated image-generation tool for image creation when available; the legacy `images.mjs generate` adapter is optional and makes a provider request using configured credentials, so use it only with appropriate authorization. Credit generated visuals distinctly and do not represent illustration as evidence of an actual product or place.

## Verify bundled labs

After changing reusable assets, run `node scripts/verify-labs.mjs --out <artifact-directory>` from the skill directory or use its absolute path. It opens the Render, Form and Motion labs in isolated Chromium contexts, invokes their built-in checks, reports browser errors and optionally saves screenshots plus report.json. `--lab render|form|motion` selects one lab. Use `--software-gpu` for a deterministic software-rendered test when hardware graphics are unavailable, and inspect a hardware browser before hardware-performance claims. The numerical tests are `node assets/render-core/verify.mjs` and `node assets/creative-core/verify.mjs`.

For the skill's own scripts and checks, run `node scripts/test.mjs` (offline: media searches replay recorded answers from `tests/cassettes`, so a throttled machine still passes; `--live` runs the separate live smoke where throttling is SKIP, never FAIL). Behind a proxy, Node needs `NODE_USE_ENV_PROXY=1` for live calls. See [Testing](testing.md).

## Verification scope

Prefer targeted browser checks for effects and all applicable desktop/mobile checks for complete pages. Report real visual and interaction outcomes, failures, and limitations. Account-specific ChatGPT scanning, actual mobile hardware and unsupported browser APIs can only be verified in environments with access to those features. If only part of the verification is available, deliver the useful runnable implementation and document the remaining checks.

## GPT edition validation checkpoint

2026-12-20 · Copied the entire 106-file Claude V7 source and adapted the GPT edition in its own folder.

| Check | Observed result |
|---|---|
| Agent Skills YAML and Codex interface metadata | Validated with the OpenAI skill-creator validator |
| Windows installation path containing a space | Offline photo pick found the catalogue after fixing the URL-to-file-path conversion; component lookup, pattern search and tokens CLI also worked |
| Render-core numerical tests | Passed |
| Creative-core numerical tests | Passed |
| Chrome browser labs (Playwright 1.66.1, software GPU) | Render 16/16, Form 29/29, Motion 38/38; no reported browser errors on the final run |
| Playwright checks from an external working directory | Good fixture passed 0 FAIL at 1440/390 plus reduced motion; axe 0 violations. Six style/metadata warnings were reported. Broken fixture produced 14 FAIL and four WARN |
| Image capture, replay and match | Two viewport screenshots captured; two real button-click assertions passed; comparison sheet and report generated from local reference images |
| Static linter and optional Codex hook | Good fixture 0 FAIL, deliberately broken fixture 6 FAIL. Hook preview, install, advisory JSON from an apply_patch payload and removal tested in an isolated project. Actual host hook dispatch remains unverified |

The original 58 reference visits, 200 technical entries and benchmark records remain historical evidence. The GPT edition's browser and CLI checks validate these bundled modules and tooling; fresh comparative page-design benchmarks and account-specific ChatGPT upload/scanner behavior have yet to be exercised.

## Liquid Glass addition · 2026-12-20

The official [Liquid Glass UI integration](liquid-glass.md) bundles 38 released source files and the MIT license, official component guidance, selective offline copy, registry search, a React/Tailwind starter and 23 browser checks (all passed). The standalone starter needs its pinned dependencies installed and the source copied; see its setup in that guide.
