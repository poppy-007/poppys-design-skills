# Registries and MCPs · reuse proven components, then make them yours

21st.dev's strength is its catalogue and the tools around it (MCP, CLI, hosted generation). This guide is how this skill uses them, plus the shadcn ecosystem, without ending up with a page that looks like the catalogue.

## Order of reuse

For a request for Liquid Glass UI or real refractive glass controls, use the [official Liquid Glass route](liquid-glass.md), including pinned offline source and installable dependency closures.

1. The project's own components and tokens.
2. Libraries the project already depends on (shadcn/ui, Radix, Base UI, React Aria, Headless UI).
3. A registry component: 21st.dev, then the shadcn registry directory, Kibo UI, coss ui, Magic UI, Motion Primitives (`refs.mjs sources components`).
4. Write it yourself, from `pattern-bank.json` and the motion rules.

Consider existing and available proven primitives for any substantial common component (data table, combobox, date picker, command menu, kanban, pricing table, file upload, OTP). Hand-write the signature moment: that's what makes the page its own.

## The bundled component index (offline)

`assets/component-index.json` lists 8,351 component references from 21 libraries: Uiverse (3,802 HTML/CSS elements), Kibo UI and its 1,101 patterns, Origin UI and coss ui (1,231), shadcn/ui (326 components, blocks and examples), Cult UI, HyperUI (301 plain Tailwind sections), Animata, Magic UI, Tremor, Motion Primitives, React Bits (239 animated components and 200 interface sounds), Liquid Glass UI (21 released items), Kokonut UI (132 MIT components: buttons and cards that feel physical, plus AI chat parts), BoardUI (76 free MIT dashboard parts: KPI cards, data table, sidebar, filters), EvilCharts (57 MIT charts, chart primitives and chart blocks on Recharts or ECharts), Paper Shaders (30 Apache-2.0 WebGL backgrounds, an opt-in add-on) Transitions.dev (51 free CSS transitions, names only), Bencho (44 MIT blocks: buttons, cards, inputs, feedback with Web Audio sounds) and Agent Elements (25 MIT AI chat and agent parts). Each entry has its category, stack, licence and the exact source file.

```
node <skill-dir>/scripts/refs.mjs ui find "date range picker" [--cat input] [--stack html|react] [--lib hyperui]
node <skill-dir>/scripts/refs.mjs ui show <id>          # licence, install command, code and docs links
node <skill-dir>/scripts/refs.mjs ui get <id> --out x   # downloads the source with a credit line
node <skill-dir>/scripts/refs.mjs ui get react-bits/<Name> --out dir [--variant TS-TW] [--html]   # all files + deps
node <skill-dir>/scripts/refs.mjs ui get kokonutui/<name> --out components/kokonutui        # + lib/utils and hooks if missing
node <skill-dir>/scripts/refs.mjs ui get boardui/<name> --out .    # dashboard part + its imports + pinned npm i
node <skill-dir>/scripts/refs.mjs ui get evilcharts/<name> --out . # chart + @evilcharts deps, cn helper if missing
node <skill-dir>/scripts/refs.mjs ui get paper-shaders/<name> --out assets [--react]   # add-on: shader background
node <skill-dir>/scripts/refs.mjs ui get transitions-dev/<slug> [--out dir]            # one CSS transition, into the user's project
node <skill-dir>/scripts/refs.mjs ui stats
```

Each MVP screen in `refs.mjs find` ends with a `Parts:` line giving the search that finds its components. Plain HTML pages use the `html` stack (Uiverse, HyperUI, plus the React Bits pieces with no npm dependencies, which port to a plain script). React projects use the rest. React Bits is MIT with Commons Clause: use it freely in the user's site or product, never resell or redistribute the components, and never use React Bits Pro. Read [React Bits](react-bits.md) for variants, the plain HTML port and the sounds. For buttons and cards with real feel (hold to confirm, slide to confirm, undo, KPI and stack cards), search `--lib kokonutui` first: it is plain MIT, and each button and card is tagged `everyday` or `showpiece`. Read [Kokonut UI](kokonut-ui.md). For dashboards search `--lib boardui` and read [Dashboards](dashboards.md); for AI chat and agent UI search `--lib agent-elements` and read [MVP build guide § AI products](mvp-build-guide.md#ai-products); for blocks with built-in sound search `--lib bencho` (the sounds themselves are vendored, see [UI sound](ui-sound.md)); never use Bencho's name, goat mark or photos; for charts search `--lib evilcharts` and read [Charts](charts.md). Never use BoardUI Pro chart cards, composer or templates, or Transitions.dev Pro. Transitions.dev's licence allows client and commercial use but not redistributing the collection, so fetch one transition at a time into the user's project ([Transitions.dev](transitions-dev.md)). Paper Shaders is an add-on: only when the brief asks for a moving background ([Paper Shaders](paper-shaders.md)). The index stores pointers to code under its original license. Liquid Glass is also bundled verbatim under MIT; its specialized get route copies complete dependency closures without rewriting.

## Tools, best first

| Situation | Use |
|---|---|
| 21st MCP connected (`search`, `get_component`, `get_theme`, `get_usage`) | Search and fetch code through it. MCP access needs a paid 21st plan. |
| No MCP, Node available | `npx -y @21st-dev/cli search "<thing>" --type c`, then `21st get <id>`; `21st logo <brand>` for real brand SVGs (free). `21st init --design-context` and `21st review` work without signing in. `get` is metered: see the daily allowance below. |
| A shadcn-style registry URL | `npx shadcn@latest add "<registry item url>"`. 21st.dev components show their install URL on the component page. |
| Several registries at once | The shadcn MCP server (`npx shadcn@latest mcp`, see `--help` for client setup) browses and installs from any registry in `components.json`. |
| Hosted generation (21st AI, `21st sketch`) | Only when the user has AI access (`21st usage`). Treat the output like any registry code: a draft to restyle. |

If the user chooses paid or account-specific 21st access, configure it through the current host’s supported connector workflow. Local index search and original code remain useful without an account.

## The 21st free daily allowance (2 components a day)

On the free plan, searching and browsing 21st is unlimited, and so are themes, logos, `init` and `review`. Only fetching a component's code is counted: a signed-in free account gets 2 code copies a day, then an upgrade prompt (21st.dev pricing, December 2026; the CLI README says "a small daily allowance", so trust `21st usage` over this number). Treat those 2 copies as a budget and spend them only on a component that earns it.

1. **Search freely, fetch rarely.** Use available registry search for the relevant reusable parts when beneficial and read the results and previews. That costs nothing. Shortlist, don't fetch.
2. **Try the free sources first.** For each shortlisted part, check `refs.mjs ui find` (8,000+ open-source components, no limit) and the shadcn registries. Fetch from 21st only when its component is clearly better than anything free.
3. **Spend a copy only if it passes all five:**
   - It matches a part named in the brief or the screen's `Parts:` line, not something nice to have.
   - It fits the stack (React and Tailwind or shadcn, or it's simple enough to translate to plain HTML in the same session).
   - It would take more than about 30 minutes to write well by hand: real keyboard and state behaviour, a combobox, date picker, data table, command menu, kanban, file upload, OTP, a complex pricing or comparison table. A button, badge or card never qualifies.
   - It isn't the signature moment or the hero. Those stay authored.
   - Its licence on the component page allows use in the project.
4. **Check before fetching.** `21st usage --json` shows what's left today. With 0 left, use the best free match or write it from `pattern-bank.json`, note the 21st id in `DESIGN.md` under **Fetch later**, and carry on. Never stall a build waiting for tomorrow's allowance.
5. **Keep what you spend.** Save the fetched code into the project (for example `components/ui/<name>.tsx`) with a credit comment, and log it in `DESIGN.md` under **Reused components** with its 21st id, author and licence, so no later session pays for the same component twice. Then restyle it into the project's tokens as below.

Use the current allowance and project requirements when deciding whether to fetch. Verify the current plan before claiming limits or paid features; the bundled local index is independent of the account.

## Plain HTML pages: translate primitives, don't skip reuse

When there is no React, the catalogue still applies. For each common part of the page (button, badge, tabs, accordion, sheet or drawer, table, toggle group, select, toast):

1. `refs.mjs ui find "<part>" --stack html` first (HyperUI, Uiverse).
2. If nothing fits, open the shadcn/ui source for that primitive (`refs.mjs ui show shadcn/<name>`) and translate it to plain HTML: keep its ARIA roles, keyboard map, states and data attributes (`data-state="open"`), and replace Tailwind classes with the page's tokens.
3. Aim to reuse or translate at least the parts the page has more than one of. Log each one in `DESIGN.md` under **Reused components** with its id and licence.

This is where 21st-style builds gain: proven keyboard and state behaviour on every control, with the authored work saved for the hero and the signature.

## Make it wear the theme

1. Keep `tokens.css` as the single source (`tokens.mjs scaffold <theme>` or the project's own).
2. `node <skill-dir>/scripts/tokens.mjs export tokens.css --to shadcn --out shadcn-bridge.css` maps it onto shadcn names (`--background`, `--primary`, `--ring` …) and adds a Tailwind v4 `@theme inline` block, so installed components pick up the palette, radius and ring with no edits.
3. Then restyle what a variable can't fix: replace stock icons with the project's set, swap default shadows for the theme's, set the motion tokens (`--ease-out`, `--dur-*`) on transitions, and delete decoration the brief refuses.
4. Run `lint-static.mjs` on the changed files and `check-page.mjs` on the page. Registry code often brings `transition: all`, literal colours and missing focus rings; the checks catch them.

## Rules

- Check the licence before copying code; paid blocks stay out unless the user owns them. Credit in `NOTICE` or the page's credits when the licence asks for it.
- Never ship a registry component's demo copy, placeholder avatars or fake logos.
- One component from a library is reuse; a whole page of them is the catalogue look. Keep the signature moment, the hero and the type authored.
- Record which registry items you installed in `DESIGN.md` so later sessions restyle them the same way.
