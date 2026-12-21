# Project context and page modes

Read this at the start of every design job, before any brief, layout or code. It is part of the base. It answers two questions before anything is designed: **what is already true about this product**, and **how ambitious should this page be**. Adapted from Impeccable's context loading, PRODUCT.md interview and per-surface mode briefs (Apache 2.0, pbakaus/impeccable), rewritten for this skill; see `NOTICE.md`.

## 1. Three files, three jobs

| File | Holds | Never holds | Written by |
|---|---|---|---|
| `PRODUCT.md` (project root) | product truth: users, jobs, top tasks, positioning, constraints, brand commitments, evidence on hand, platform | looks, palettes, fonts, page concepts, page mode, invented claims | `init` |
| `DESIGN.md` (project root) | the durable visual system: tokens, type, spacing, motion character, signature, `## Taste` rules, reused components | page strategy, one page's mode | after the first page ships, `learn`, `tokens` |
| `.iwm/surfaces/<slug>.md` (one per page, route or screen) | that page's **mode**, its job, the mode answers, what stays untouched, its first viewport and signature | product facts (link PRODUCT.md), tokens (link DESIGN.md) | before that page is built or redesigned |

`DESIGN-BRIEF.md` stays what it was: the brief for a new visual world (the deal, THESIS, WORLD, IMAGES). On a one-page project it may also carry the page's mode lines; as soon as there is a second page, each page gets its own surface brief and DESIGN-BRIEF.md keeps only the world.

Mode is **per surface, never per project**. A tool's landing page is Persuade while its dashboard is Operate; a fashion label's size guide is Read. Do not write a mode into PRODUCT.md or DESIGN.md.

## 2. Load the context first

Run once per session from the user's project, with the page you are about to touch:

```bash
node <skill-dir>/scripts/context.mjs --target <file-or-route>
```

It finds the project root, reports PRODUCT.md (which sections are filled, how many guesses are still marked `ASSUMED`), DESIGN.md (and whether it has `## Taste`), DESIGN-BRIEF.md, `.21st/design.json`, CLAUDE.md / AGENTS.md, the framework from `package.json`, every surface brief with its mode, briefs whose page no longer exists, and the brief for your target (or a suggested mode when there is none). It ends with **NEXT** lines: follow them. `--json` prints the same as data. If Node is not available, read the same files by hand in that order.

Then act on what it found:

| State | What to do |
|---|---|
| No PRODUCT.md, **new page, site or replacement look** | Run `init` first (§ 3), then the brief. |
| No PRODUCT.md, **narrow change** (fix, polish, one section inside an existing page) | Work from the code as it is; offer `init` once at the end. Never block a small fix on an interview. |
| PRODUCT.md full of `ASSUMED` | Build, but list the guesses that changed a decision in your reply. |
| DESIGN.md exists | It is the visual brief. Its `## Taste` outranks everything except the floor. A missing DESIGN.md never makes a project with coherent code a blank slate: read the tokens in use. |
| Surface brief exists for the target | Read it before editing that page. Keep its mode and its "keep" list unless the user changes them. |
| No surface brief, building or redesigning a whole page | Write one (§ 4) before the first line of layout. `node <skill-dir>/scripts/context.mjs surface <target> --mode <mode>` scaffolds it. |
| No surface brief, small change | Inherit the page as it is. No brief needed. |
| Monorepo | Pass `--root` for the app you are working in and say whether PRODUCT.md is shared or the app's own. |

Never re-ask what these files already answer. Never silently overwrite PRODUCT.md, DESIGN.md or a surface brief; change the line that is stale and say so.

## 3. init: capture product truth (PRODUCT.md)

1. **Explore before asking.** Read the README, existing copy, routes, features, roles, package and config, brand assets, real content and data. Treat what you find as a hypothesis to confirm, not as approval.
2. **Ask only the gaps**, at most three questions per round, at most two rounds, and wait for answers. Lead with the ones that change the most: who is the primary user, in what situation, doing what job; what the product makes possible that a neighbour could not truthfully claim; what must future work preserve (assets, evidence, constraints). Assert the likely reading and invite correction rather than handing over a questionnaire.
3. **Never ask for looks during init:** no colours, fonts, references, mood or style. If the user volunteers a binding constraint ("our logo is green", "must match the app"), record it as a brand commitment without expanding it.
4. **On a greenfield build with no stack**, propose the plain default once (static HTML/CSS that can be hosted anywhere, unless they already use something like Shopify, Squarespace or a framework) and record the answer under `## Stack`.
5. **No one to ask** (a headless or one-shot run): infer from the brief, mark every inferred fact `ASSUMED`, and say so in your **first** reply, not your last.
6. Write only confirmed facts and marked guesses, using the template in [UX foundations § 1](ux-foundations.md#1-users-and-jobs--productmd). Omit sections that do not apply instead of padding them. `node <skill-dir>/scripts/context.mjs init` writes the empty template when none exists.

PRODUCT.md must exist before the visual world is chosen for a new site. Interview notes in chat do not count.

## 4. The surface brief (one per page)

Pick the mode from what the visitor on **this** page must succeed at, then write the brief. Ask the user two or three questions only when the answers would change the page and the files above do not settle them.

| Mode | Visitor succeeds when they… | Questions that change the page | Ambition shows as |
|---|---|---|---|
| **Persuade** (landing, launch, pricing, campaign, shop front) | understand the offer and act | Who must act? What must they believe? Which real proof, content or assets earn that belief? | full commitment: a committed world, bold scale, the primary action in working form in the first screen, one memorable moment that proves the offer |
| **Operate** (app, dashboard, editor, admin, settings, MVP core flow) | finish a task | Which task, how often, with what information? Which states matter (empty, loading, error, permission, overflow)? What constraints bind? | precision and restraint: earned familiarity, standard controls, density where it helps, one local signature on the action that matters |
| **Read** (docs, articles, guides, help, changelog) | understand something | What question does the reader arrive with? What is the source material? How do they find their way? | comprehension first: the world owns the frame (masthead, rail, openers, how code and tables are set), the reading column stays calm at 60 to 75ch |
| **Experience** (portfolio, gallery, showcase, artwork, playground) | are inside the work | What leads from the first viewport? How does exploration unfold? Which interaction or transition matters most? | the work leads and chrome recedes; the signature can own the page |

Across every mode also ask, or infer and mark: what success looks like, what must remain untouched, and **what would make a polished result feel wrong**.

What the mode sets in the build:

- **Colour strategy.** Persuade and Experience may take the bold strategies (one colour carrying 30 to 60% of the page, or the page drenched in it). Operate and Read start Restrained (tinted neutrals plus one accent used for actions, selection and state); a single screen can earn more.
- **Type.** Persuade and Experience want a display face with a point of view (floor rule 4). On Operate the display face appears in the masthead and page titles only; labels, buttons, tables and data use the text face on a fixed rem scale with a tight 1.125 to 1.2 ratio. Read uses a reading face at 16px or more with real contrast; mono only for code.
- **Motion budget.** Persuade: one hero entrance and one or two authored moments. Experience: the signature may own scroll and the whole page; smooth scroll allowed. Operate: 150 to 250ms state changes, no page-load choreography, no smooth scroll. Read: almost none beyond wayfinding and explanatory diagrams.
- **Imagery.** Persuade ships real imagery when the brief needs it; Experience shows the work itself; Operate shows the real data; Read uses figures that explain.
- **Checks.** `check-page.mjs` reads the mode from the page's brief when you leave out `--mode`; the fold rules apply to Persuade only.

Save it as `.iwm/surfaces/<slug>.md`; the slug comes from the target (`index.html` → `index`, `src/app/pricing/page.tsx` → `src-app-pricing-page`, `route:/pricing` → `route-pricing`). Keep it short, about 150 words:

```markdown
---
target: index.html
related: [about.html]
mode: persuade
updated: 2026-12-20
---
# Surface · Home

## Mode
Persuade: a first-time visitor decides whether to book a fitting. (one line on why this mode)

## Job
Who arrives, in what situation, what they must understand or do, how we know it worked.

## Mode answers
The three mode questions above, answered or marked ASSUMED.

## Keep and refuse
What stays untouched. What would make a polished result feel wrong.

## Direction
World: see DESIGN-BRIEF.md / DESIGN.md. FIRST VIEWPORT: exact composition and where the primary action sits. SIGNATURE: the one interaction and what it proves. Motion budget for this page.
```

A section, component or state added inside an existing page inherits that page's brief. A redesign keeps the page's job and its "keep" list, and rewrites only the Direction.

Commit `PRODUCT.md`, `DESIGN.md` and `.iwm/surfaces/`. The rest of `.iwm/` (deal history, check screenshots) can be ignored: add `.iwm/*` and `!.iwm/surfaces/` to `.gitignore` if the user does not want it committed.
