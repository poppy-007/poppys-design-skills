# Pattern library: real MVP designs and animation ideas

Generated pages look generic partly because they're built from memory. Before writing the brief and before building each screen, look at how shipped products and the best component and motion libraries solve the same problem, then borrow the mechanism and restyle it in the brief's world.

## The bank

`assets/pattern-bank.json` holds 41 proven patterns, each with when to use it, how it works, what to avoid, how to build it, and where to see real examples:

- **14 MVP screens:** onboarding to first value, empty states that teach, command menu, dashboard that answers one question, settings, pricing, sign-in, data table with inline edit, kanban, editor/canvas, single-page checkout, notifications, AI chat with artifacts, mobile bottom sheet.
- **10 landing sections:** hero with the product working, hero built around one object, real proof, features shown not listed, bento with real content, scroll story, honest comparison, FAQ that answers objections, closing action, footer mast.
- **17 motion ideas:** press feedback, rolling numbers, shared element transition, sliding tab indicator, one entrance per view, scroll-scrubbed reveal, split-text reveal, magnetic cursor, drag with momentum, stacked toasts, skeleton to content, theme change, product demo loop, marquee, hover-reveal media, meaningful shaders, animated state icons.

```bash
node <skill-dir>/scripts/refs.mjs find "onboarding empty state"        # best matches, full detail
node <skill-dir>/scripts/refs.mjs find "pricing" --kind motion         # motion ideas for a pricing page
node <skill-dir>/scripts/refs.mjs list --kind screen
node <skill-dir>/scripts/refs.mjs sources                              # the libraries below, with links
```

## Where to see real examples

Run `refs.mjs sources` for the full list with links. In short (checked 2026-12-19):

| Need | Look at |
|---|---|
| Real app screens and flows | Mobbin, Refero, SaaSUI, SaaSFrame, Page Flows |
| Landing pages and heroes | Godly, Land-book, Saaspo, Lapa Ninja, Supahero, BentoGrids, Siteinspire, Awwwards |
| Components to reuse | 21st.dev, shadcn/ui and its registry directory, coss ui (formerly Origin UI), Kibo UI, Magic UI, Aceternity UI, Shadcnblocks, Tailark |
| Motion | Motion examples, Motion Primitives, Animate UI, Cult UI, Animata, GSAP Showcase, Codrops, Sonner |

Several of these need an account or a subscription for full access, and some block automated browsing. If you can't open one, use the bank's description and another source; don't guess at what a page shows.

## How to use it

1. **During the brief** (`design-brief.md`): for the page's two or three key screens or sections and its signature moment, run `refs.mjs find`. If a browser, web search or the 21st tools are available (`21st-ui-reference` skill, `21st-cli-use`), open 3 real examples for each and note what they agree on. Write them in the brief's **REFERENCES** block: pattern id, the example you looked at, and the one mechanism you're taking.
2. **During the build:** before hand-writing a component, check the project's own components, then `refs.mjs ui find` (8,300+ indexed open-source components), 21st.dev and the shadcn registries for one to reuse. Restyle anything you install into the project's tokens; an Aceternity or Magic UI effect dropped in unchanged is a template, not a design.
3. **For motion** (`animate`, `demo` commands): pick from the bank's motion ideas by what the motion must explain, then apply `motion-craft.md` for timing. One signature moment per page; the rest are quiet micro-interactions (press feedback, tab indicator, skeleton to content).

## Rules

- Take mechanisms (how onboarding reaches value, how a tab indicator moves), never a product's look, copy, illustrations or brand. Names and designs in these galleries belong to their creators.
- Check the licence before copying any component code. shadcn/ui, Kibo UI, Motion Primitives, Cult UI, Animata and Magic UI's free components are open source; paid blocks (Magic UI Pro, Aceternity templates, Shadcnblocks, Tailark) need the user's licence.
- A pattern from the bank is a starting point. If the brief's world suggests a better form, use it and say why.

## Keep it current

When you find a better example or a new pattern while building, add it to `assets/pattern-bank.json` (same fields) and, for a new source, to `SOURCES` in `scripts/refs.mjs`. Record the date checked. Remove links that have died.
