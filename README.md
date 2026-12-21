# Poppy's Design Skills

**An agent skill that builds websites, landing pages and working MVPs that look designed, not generated.** It covers the whole job in one skill: users and flows, a written design brief, real credited photos, the build, motion and interaction, accessibility and speed checks, and a fresh-eyes review of the rendered page.

It comes in two editions with the same features:

| Edition | For | Folder | Download |
|---|---|---|---|
| **Claude** | Claude Code, Claude.ai, Claude desktop, Agent SDK | [`claude/poppys-design-skills`](claude/poppys-design-skills) | [`poppys-design-skills-claude.zip`](dist/poppys-design-skills-claude.zip) |
| **GPT** | ChatGPT (uploaded Skills), Codex, other Agent Skills runtimes | [`gpt/poppys-design-skills`](gpt/poppys-design-skills) | [`poppys-design-skills-gpt.zip`](dist/poppys-design-skills-gpt.zip) |

Made by **[Bellion Labs](https://bellionlabs.com)**, the studio behind **[Un Duo](https://unduo.bellionlabs.com)**, a private app for couples (shared calendar, notes, photo memories and games in one space only the two of you can open). We built this skill for our own client and product work, and it's free for anyone to use.

---

## Why it's different

Most design skills are good at one thing. Some write good rules for page design, some are great at motion, and some give you a component registry. Poppy's Design Skills puts all of it in one skill and adds tools that check the result, so the agent doesn't just follow advice, it proves the page meets it.

- **It checks its own work.** `scripts/check-page.mjs` opens the page in a real browser at 390, 768, 1024 and 1440 px plus reduced motion, and FAILs on things generated pages get wrong: horizontal scroll, invisible content after scroll, low contrast, missing focus states, `transition: all`, text over busy photos, cramped padding, dev controls left on the page and more. `lint-static.mjs` can run as a hook on every edit.
- **A 14-rule design floor** that every page must clear: one spacing scale, tokens for every colour and font, real display type, no eyebrow labels, no emoji icons, no invented testimonials, a clear headline and action in the first viewport.
- **Design brief before code.** It names the "rut" (what every generated page in this category looks like), deals a direction from the audience's world instead of taking the first idea, and offers 2 or 3 variants when you want options.
- **Real images, credited.** A bundled catalogue of 755 Wikimedia Commons photos, plus search across Openverse, Commons, Pexels and Unsplash, with each licence and author written to `credits.json`.
- **A big, licence-safe component index.** 8,351 components from 21 open-source libraries (shadcn/ui, Magic UI, Kokonut UI, Motion Primitives, Tremor and more), stored as pointers. `refs.mjs ui get` fetches the code from its source with a credit line, so nothing is copied into this repo.
- **Motion that feels right.** Easing and duration rules, choreography, FLIP, focus trapping, drawers you can drag, skeletons in the content's own shape, GSAP and Lenis setups checked against their source.
- **A real render engine for the hard stuff.** Multi-pass WebGL2 with seven materials (each with a CSS twin), shapes baked from any drawing, soft bodies, faces, a story controller, sound, plus Paper Shaders backgrounds and a Three.js stage. Opt-in only.
- **Layered on purpose.** Every build gets the best basic website first. Product demos, animated MVP flows, Liquid Glass UI, video heroes, shaders and UI sound are add-ons you ask for, one at a time.
- **Tested.** One command (`node scripts/test.mjs`) runs an offline suite with recorded network answers: 26/26 pass on the Claude edition (with labs), 25/25 on the GPT edition.

## Benchmarks

We ran the skill against well-known design skills (Impeccable, Hallmark, tasteskill, Emil Kowalski's design-engineering skills, Stageshow and 21st.dev's UI skills). Each build was made by a fresh agent with only that skill, and screenshots were scored blind by an AI judge. These are our own tests, so treat them as indicative, not independent. We report the losses too.

| Round | Test | Result |
|---|---|---|
| 5 (blind, 3 briefs) | Specialty coffee site | **1st**, 8.5 / 10 |
| 5 | Habit-tracking app | **1st**, 7.5 / 10 |
| 5 | Invoicing app | Last, 5.5 / 10. After fixes, a fresh rebuild placed **1st**, 8 / 10 (only ours got a second try) |
| 6 (blind) | Clothing store: motion and UX | **1st**, 8.0, ahead of Emil's skills 7.5 |
| 6 | Clothing store: page design | 3rd, 7.5. Impeccable 8.5 and 21st 8.0 led; tasteskill 6.5, Hallmark 4.5. We fixed what lost (tone check, one loud element, no clip-art drawings); not re-tested yet |
| 4 | Shift-swap app: interaction | Ours trapped focus and glided rows with FLIP; the rules-only build did neither |
| Render test | Rebuild a hand-written WebGL2 jelly site | About 85 to 90% of the original's look on the bundled engine (our judgement) |
| Hallmark's own linter | Same brief, before and after the upgrades | 2 FAIL and 9 reflex warnings down to 0 (apart from Hallmark's own stamp rule) |

Where it leads: interaction engineering, working MVP state, motion and UX, and self-checking. Where rivals can still win: pure page styling on some briefs (Impeccable), and reusing a project's existing components (21st).

## Install

### Claude Code

```sh
# personal
unzip dist/poppys-design-skills-claude.zip -d ~/.claude/skills/
# or per project
unzip dist/poppys-design-skills-claude.zip -d .claude/skills/
```

Or copy the folder `claude/poppys-design-skills` into `~/.claude/skills/`.

### Claude.ai and the Claude desktop app

Settings, then Capabilities, then Skills, then Upload skill, and pick `dist/poppys-design-skills-claude.zip`.

### ChatGPT

Where uploaded Skills are enabled: Plugins, then Skills, then Add, then Upload from your computer, and pick `dist/poppys-design-skills-gpt.zip`.

### Codex and other Agent Skills runtimes

Copy `gpt/poppys-design-skills` into your skills folder (for example `~/.codex/skills/` or a project's `.agents/skills/`). See [`references/gpt-runtime.md`](gpt/poppys-design-skills/references/gpt-runtime.md).

### Optional tools for the checks

The scripts need Node 18+. Browser checks use Playwright and axe-core from your project:

```sh
npm install --save-dev playwright axe-core
npx playwright install chromium
```

No API keys are needed. Pexels or Unsplash keys are used only if you already have them set.

## Use it

Ask for what you want, for example:

- "Build a landing page for my surf school with a booking flow."
- "Turn my idea for a habit tracker into a working MVP."
- "Redesign this page so it stops looking AI-made."

Or name a command: `init`, `flow`, `brief`, `variants`, `build`, `review`, `audit`, `polish`, `animate`, `demo`, `images`, `bolder`, `quieter`, `harden`, `redesign`, `dark`, `tokens`, `match`, `replay`. Each one is described in `references/commands.md`.

## What's inside

```
poppys-design-skills/
  SKILL.md          the floor, the flow and the routing table
  references/       47 guides: design floor, brief, motion craft, UX, review, render engine...
  scripts/          check-page, lint-static, images, refs, deal, tokens, match, replay, test...
  assets/           motion and creative cores, render engine, UI starters, photo and component indexes
  agents/           page reviewer (Claude) and manifest (GPT)
  tests/ evals/     offline test suite, recorded answers, eval prompts
```

## Credits and licences

The skill's own text and code are under the [MIT License](LICENSE). It learns from, and credits, many open projects. Bundled third-party files keep their own licences, kept next to them:

- Liquid Glass UI (MIT), Lenis (MIT), Bencho sounds (MIT), Paper Shaders (Apache-2.0, with NOTICE): `assets/vendor/*/LICENSE`
- Hallmark photo catalogue (MIT): `assets/photos.LICENSE`. Each photo keeps its own Commons licence and author, which you must credit when you use it.
- Unslop (CC BY 4.0) is adapted, with credit, in the design floor.

Components from React Bits, Transitions.dev, Kokonut UI and other libraries are not included. Only names and links are indexed, and the code is fetched from its source when you use it, under that source's licence. Full list: [NOTICE.md](NOTICE.md).

---

Built by [Bellion Labs](https://bellionlabs.com). Try [Un Duo](https://unduo.bellionlabs.com).
