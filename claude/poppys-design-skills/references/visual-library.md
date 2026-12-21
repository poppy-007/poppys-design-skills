# Visual library: page plans, structures and starting themes

The brief deals a world; this library gives it a body. Use it after `design-brief.md` § 3 and before layout.

## 1. The kind of business sets the plan

Decide the kind first and write it on the brief's first line. It sets what the hero shows, which effects are allowed and what proof looks like.

| Kind | Examples | Hero shows | Effects allowed | Proof |
|---|---|---|---|---|
| **Software** | SaaS, AI, developer tools, fintech apps | The product working (live UI or capture), or its core action | Product demo loops, shaders and 3D only if they encode the product (a moving background: [Paper Shaders](paper-shaders.md), add-on) | Real customers, integrations, changelog |
| **Game** | A game or game studio | Gameplay capture or a playable moment | Scenes, shaders, sound (muted by default) | Trailer, reviews, platforms |
| **Hardware** | Devices, tools, robots | The object at scale, ideally manipulable | 3D or exploded views of the real object | Specs table, teardown, press |
| **Physical product** | Furniture, food, fashion, goods | Photography of the actual product in use | Photo-led motion; no shaders | Materials, makers, reviews |
| **Service** | Clinics, law firms, agencies, trades | The people and the outcome, plainly | Quiet: entrances and hovers only | Credentials, case studies, process |
| **Place** | Cafes, shops, gyms, hotels | Photographs of the place, hours and location in the first viewport | Photographs only; no 3D or shaders | Menu or prices, map, real reviews |

**Restraint rules** (from the kind):
- Shaders, WebGL scenes and particle effects only where the subject is technical (software, game, hardware) and the effect shows something real. A bakery gets photographs.
- One section per screen at 1440×900 on Persuade pages: each section is one or two screens tall, and the next section's heading doesn't peek into the first viewport.
- Equal left and right content edges. No captions under pictures; credits in one footer line.
- Every page has one entrance on load and one or two dealt moments (the signature, a scroll moment); everything else is quiet hover and press feedback.

## 2. Page structures

Pick the structure that carries the story; don't default to hero → features → testimonials → CTA. Each can be restyled into any world.

| Structure | Shape | Best for |
|---|---|---|
| **Working hero** | The product or action fills the first screen; sections below each prove one claim | Software, tools, MVP launches |
| **Object stage** | One object at scale, sections orbit it (details, materials, use) | Hardware, physical products |
| **Photo chapters** | Full-bleed photographs as chapters, text set into them | Places, travel, food, fashion |
| **Specimen** | The thing itself shown as a specimen sheet (type, colours, samples) | Type foundries, materials, design systems |
| **Index first** | A dense, filterable list is the page (projects, menu, catalogue) | Portfolios, menus, directories |
| **Narrative workflow** | A pinned stage changes step by step as you scroll | "How it works", onboarding, processes |
| **Stat led** | One true number per screen, each with its source and meaning | Impact reports, data products (only with real data) |
| **Manifesto** | Large type argues a position, product appears late | Brands with a point of view |
| **Letter** | A single readable column, like a note from the founder | Early products, waitlists, personal sites |
| **Catalogue** | Products in a grid with filters and quick view | Shops |
| **Workbench** | Split screen: controls left, live result right | Configurators, generators, calculators |
| **Conversational FAQ** | Questions as the spine of the page | Complex or trust-heavy offers (insurance, health) |
| **Map or diagram** | The page is a map, timeline or system diagram you explore | Logistics, ecosystems, history, events |
| **Bento overview** | Weighted grid of real capabilities, one hero tile, mixed tile kinds, one beat per tile ([bento grids](bento-grids.md), `assets/ui-patterns/bento.html`) | Platforms with several capabilities |
| **Split studio** | Two halves that answer each other (before/after, us/you) | Agencies, transformations |
| **Component playground** | Live components with controls | Libraries, design systems, dev tools |

## 3. Starting themes

`assets/themes.json` has 14 starting systems, each a world with OKLCH palette, a font pairing from outside the banned defaults, radius, motion character, what it fits and what to refuse: enamel, ledger, darkroom, blueprint, greengrocer, pitchside, clinic, console, atelier, arcade, almanac, signal, nocturne, workshop.

```bash
node <skill-dir>/scripts/tokens.mjs gallery            # writes theme-gallery.html: live specimens to look at
node <skill-dir>/scripts/tokens.mjs themes             # the list in the terminal
node <skill-dir>/scripts/tokens.mjs scaffold ledger --dark   # tokens.css with light and dark modes
```

A theme is a starting point, not the design. Pick the one nearest the dealt world, scaffold it, then change at least the accent, one font and the radius to fit the brief. If no theme is near, build the system from the brief directly. Never ship a theme unchanged, and never let a theme override the user's brand.
