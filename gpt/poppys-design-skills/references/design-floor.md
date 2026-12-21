# Design floor · page quality, type, colour, copy and imagery

Use this for full pages and substantial visual changes as a contextual review rubric. For a small effect or component, apply only relevant parts. The signature interaction makes a site memorable. This file makes everything around it look designed rather than generated. Principles adapted from Impeccable (Apache 2.0, pbakaus/impeccable) and rewritten for this skill; see `NOTICE.md`.

User requirements, accessibility, existing designs and the actual purpose of a surface guide these defaults. Treat stylistic bans as warnings about common generated looks unless the brief or an applicable constraint requires them.

## 1. Pick the surface mode first

The mode is what success looks like for the visitor on *this* surface, not for the product. A tool's landing page is Persuade; its dashboard is Operate. Record it in the page's surface brief (`.iwm/surfaces/<page>.md`, see [project context § 4](project-context.md#4-the-surface-brief-one-per-page)), never in PRODUCT.md or DESIGN.md, and read it back before changing that page. The same file says what the mode sets for colour strategy, type, motion budget and imagery.

| Mode | Visitor succeeds when they… | Ambition shows as | Signature interaction |
|---|---|---|---|
| **Persuade** (landing, launch, pricing, campaign) | understand the offer and act | a committed visual world, bold scale, one memorable moment | in the hero, proving something only this product can do |
| **Operate** (app, dashboard, editor, admin, MVP core flow) | finish a task | precision, density, consistency, standard controls | local: feedback on the one action that matters |
| **Read** (docs, articles, changelog, guides) | understand something | measure, rhythm, hierarchy | diagrams or small simulations that explain |
| **Experience** (portfolio, gallery, artwork, playground) | are inside the work | the work leads from the first viewport, interface recedes | can own the whole page |

On Operate surfaces the visual world lends only four things: type, palette, density and one signature move. It never replaces standard navigation, tables, inputs or buttons with a costume of the world.

Three tests for every Operate screen, from blind reviews where a clever metaphor lost to a plain screen:
- **Affordance test.** Anything that looks like a control is a control, and nothing else does. Read-only numbers never sit in boxed, input-like cells; filters look like tabs or chips, not like data. If a stranger would try to type into it or click it, it must work that way.
- **Clean chrome.** No demo or developer controls in the shipped UI ("Demo states", "Replay loading", "Reset sample data", reduced-motion toggles). Reach those states with a URL flag (`?demo=empty`, `?demo=error`) and list the flags in the hand-off. `check-page.mjs` warns on them.
- **Phone header.** At 390 the header holds the brand and at most one action; everything else moves into a menu or the page. Nothing in it wraps or touches.
- **Decoration stays off the data.** Texture, pattern and the world's material live in the masthead, empty states and the signature moment, never behind tables, figures or form fields. Status colours keep their meaning (red is overdue or error, never paid).


On Persuade the opening must make the offer clear, put the primary action in the first screen **on phones as well as desktop** (reflow the hero or add a sticky button), show it **in its working form** where possible (the search field, the booking slots, the mixer itself, not a link pointing elsewhere), and demonstrate one thing only this product can prove.

## 2. The floor (mechanics, checked by `scripts/check-page.mjs`)

1. **Tokens.** Keep recurring UI colours, typography, radii and durations in the project’s tokens. Local authored effects and procedural materials can keep their own scoped parameters.
2. **One spacing scale** (4px base: 4 8 12 16 24 32 48 64 96 128). One column gap for multi-column sections below the hero. One container width, capped and centred; at 1920 the gutters grow, the measure doesn't.
3. **Type.** Body 16px or more, measure 60 to 75ch. Display headings max ~6rem, tracking no tighter than -0.04em, `text-wrap: balance`. Two families at most (a third only for code or data). Clear scale steps (about 1.25 to 1.333 ratio), one weight and one colour per heading level.
4. **Contrast.** Body and placeholder text ≥ 4.5:1, large text ≥ 3:1. Secondary text on a coloured surface is tinted from that surface's hue, never flat grey.
5. **States.** Every control has hover, `:focus-visible` (instant), `:active`, disabled, and where relevant loading, error, empty and success. Data views have empty, loading and error states with real copy.
6. **Motion mechanics.** Specify transitioned properties. Prefer compositor-friendly transforms and opacity for frequent motion; use measured layout changes or deliberate geometry when required. Nonessential motion respects reduced motion; preserve usable content and controls. See [motion craft](motion-craft.md).
7. **Overflow.** `overflow-x: clip` on `html` and `body` (never `hidden`, never `100vw`). Image-bearing grid tracks use `minmax(0, 1fr)`; display headings get `overflow-wrap: break-word; min-width: 0`.
8. **The fold.** On Persuade, the headline, one supporting sentence and the primary action are visible at 1280 × 800 without scrolling.
9. **Browser surfaces.** Theme `::selection`, `caret-color`, focus rings, `text-underline-offset`, `accent-color` for native inputs, `font-variant-numeric: tabular-nums` on changing numbers.
10. **Depth.** Shadows have an offset and soft blur. Zero-offset coloured glows are decoration and need a reason.
11. **Head.** `<title>`, meta description, `og:title`, `og:description`, `og:image`, `theme-color`, a real favicon, `lang`.

## 3. Refuse these unless the brief earns them

Category defaults. When one appears and nobody chose it, rewrite the element.

**Page scaffolds**
- Rows of same-size icon + heading + text cards as the page structure. **Ban:** cards nested in cards.
- The hero-metric template: big number, small label, row of supporting stats.
- **Ban:** an eyebrow or kicker label above a heading, and labels in tracked capitals. Labels, captions, nav links and table heads use the body face, a step smaller, sentence case.
- Section numbers (01 / 02 / 03) unless the sequence is real information.
- A centred headline over a row of three cards; a split hero with copy left, product right and a badge row under it, done by reflex.
- Half-empty sections: a heading in one column and nothing in the other. Every section is a composition with mass.
- Modals for tasks that need neither interruption nor protected focus.

- More than one loud element per screen. Pick one (the signature, a huge numeral, a bold photo) and set everything around it quieter. A busy page reads as less premium than a sparse one.
- Placeholder text left in a shipped page ("to be added", "coming soon", "lorem", "photo here"). Either fill it with real content or remove the block; a marked slot belongs only in the hand-off notes.

**Surface habits**
- Gradient text. **Ban:** purple-to-blue gradients.
- Glass and blur as decoration. Glows used instead of hierarchy.
- A coloured bar down one side of a rounded box.
- Hard offset shadows outside a deliberately neo-brutalist world.
- Sparklines, progress rings and soft grey rectangles standing in for real content.
- Monospace as a "technical" costume rather than for code, data or measurement.
- System fonts or platform sans as the display voice. Source and self-host a face that fits (Google Fonts, Fontsource, or the user's licence).
- **Ban:** emoji or Unicode glyphs as icons. Use one icon library or authored SVG at one stroke and weight.
- Light or dark chosen by category habit instead of the real use scene (who, where, what light).
- **Ban:** loaded symbols as ornament (emblems tied to militarism, supremacy or hate movements).

**Signs a page was generated** (from unslop by Damir Sokolovsky, CC BY 4.0, [github.com/heydamir/unslop](https://github.com/heydamir/unslop), adapted; `check-page.mjs` flags the ones marked ✓)
- A pill badge above the headline ("✨ Introducing X 2.0") ✓. Real news is a quiet text link.
- Hype words: supercharge, seamless, unlock, revolutionise, next-level, effortless ✓. Exclamation marks in headings ✓. A headline that would fit another product if you swapped the name.
- "Trusted by 10,000+ teams", rows of avatar dots or five stars with no source ✓ (floor rule 6).
- Zero-offset coloured glows on cards, pills and buttons ✓; radial washes and blurred blobs behind content; neon borders (use a hairline at 6 to 10% instead).
- Headings at weight 800 or 900 ✓; size carries hierarchy.
- Endless pulse, ping, float or breathing on things that are not live ✓; `hover:scale` on every card; elements flying in from different directions.
- Icons in many sizes and stroke weights ✓; a sparkle for anything AI.
- Every element a full pill (search, buttons, cards): radius follows size.
- Sparklines or mini charts added to every stat card; the same chart repeated in equal cards.
- A glossy orb, gradient ball or glowing dot as the logo mark.
- Right-to-left text without `dir` and `lang` ✓, letter spacing on Arabic ✓, mixed digit systems ([systems](systems.md) § RTL).
- After cleaning: a pure grey page, the default sans and the old brand colour on one button is a template, not a design. Let the brief choose.

## 4. Type and colour system

**Type.** Choose faces from the dealt world in `design-brief.md`, not from a house list: ask what lettering that world actually uses (enamel signs, race numbers, ledger books, packaging, timetables) and find the closest licensable face. Do not use the defaults listed in `design-brief.md` §4 as the display voice unless the user asks or nothing else carries the job; say why if you do. One display face, one text face, and a numeral treatment (tabular figures or a third face) when the page shows data. Test the pairing at the real headline length and at 390px before committing.

Load with `font-display: swap`, preload the display face, subset when possible. A missing font is not an excuse for the closest installed one.

**Palette method.** Build in OKLCH. One neutral ramp (7 to 9 steps, tinted toward the brand hue, chroma ≤ 0.03), one accent used for the primary action and one signal, and state colours only where they carry meaning. Check every text/surface pair, and every intermediate pair if the theme animates (the `themeController` in motion-core blends in OKLab, so verify midpoints too).

## 5. Copy

- Headline of about 7 words or fewer, naming what it is or what changes for the visitor. One supporting sentence of 12 to 20 words.
- About 80 visible words per screen outside UI mocks. Fullness comes from scale and pictures, never from more words.
- Buttons are verb + object ("Start a mix", "Book a table"). Errors name the problem and the fix.
- Use the product's own language. **Never invent** metrics, testimonials, customer logos, press quotes or case-study counts. Leave a clearly marked slot instead.
- No em dashes in display copy; no middle-dot-joined meta strings; no arrows glued to link text.

## 6. Imagery: show the real thing

Fallback order, first available wins:

1. The user's own photos, screenshots, video and logos.
2. Screenshots of the real product (run it locally or capture the URL with Playwright).
3. The product's UI built live in HTML at full fidelity (see [product motion graphics](product-motion-graphics.md)).
4. Credited stand-in photographs (Unsplash, Pexels) placed in slots the user replaces. Credit them in the footer and name the slots in the hand-off.
5. Generated or procedural imagery made with this skill's renderers (shader, SVG, physics), when the subject is abstract or technical.

Mark live product UI, demos and authored visuals with a `data-visual` attribute so the page check counts them as imagery.

Never an empty wash where a picture belongs, a drawn browser window, or clip-art illustration.

### 6b. Plan the photographs before the code

Pick the pictures while planning, section by section, before any markup. The photo plan is the IMAGES block of the brief: one line per section with what the picture shows, where it comes from and the exact search phrase.

- **Plan by kind.** Suggested counts for image-led storytelling, to adapt to the actual brief and page length. A place (cafe, bakery, hotel, shop, studio) or a physical product: 12 to 20 photographs on a full page, 8 to 12 on a compact one, under 8 only on a three-screen page. Service: the people, the rooms and the work, at least one a section that has a picture. Software: its own UI leads; photographs only for people and customers.
- **A different picture every section.** Never one photo or one view twice, never two sections built around the same picture.
- **Every headline promise is pictured.** If a heading or the hero says it, a picture shows it: "a family bike" shows the child seat, "roasted the day you order" shows the roaster, "rooms over the harbour" shows the harbour from the room.
- **Search for the exact thing.** The physical subject, its material and setting ("green coffee sacks stacked in a warehouse", "drum roaster cooling tray"), never the category ("coffee"). Run the live search first; the bundled catalogue (`images.mjs pick`) is the fallback when the search can't be reached, because its photos are generic.
- **Stand-ins of the same kind.** No client photographs: use photographs of the same kind of thing (another cargo bike with a child seat, another bakery counter), list each one in the hand-off as a slot to replace. Never a mood photo of something nearby, a drawing or a set of props in its place.
- **Captions and credits.** Include captions when they convey necessary product information, accessibility context or attribution. Where suitable, collect credits with `images.mjs credits` in a footer or dedicated credits page.
- Open every photo before placing it and keep only true matches at the right crop.

**Drawing a physical product** (clothing, furniture, tools, food) when no photo exists: draw it the way the trade does, not as a cartoon. Use flat technical sketches (garment "flats" with seam and stitch lines), pattern pieces, cut diagrams, exploded views or measured schematics, in one stroke weight with real proportions and dimension marks. Filled, rounded, colour-blob drawings of the product read as clip-art and cost points in review. A good real photo always beats a drawing. At most one picture-led section in a row; let type, product UI and the signature interaction carry the others.

## 7. Section anatomy by kind

Build the page from what real sites in the category are built around, not from a default run of features, steps and an email band.

| Kind | Opens with | Core sections | Ends with |
|---|---|---|---|
| SaaS, AI, developer tool | the product doing its one job (live UI or the signature interaction) | the workflow in 2 to 3 product moments, integrations or code, pricing | a single action with the product visible |
| Consumer app / MVP | the core interaction, usable right there | what you keep (saved state, history), how it fits a day, pricing or waitlist | the action again, smaller |
| Physical product | the product big, photographed | details close up, in use, variants that change the picture, specs | buy / find a store |
| Place (cafe, hotel, studio) | the place in a photograph + visit info on screen two | the offer (menu, rooms, classes), the place, booking | address, hours, map |
| Service / agency | the work | selected projects, what they do, people | contact |
| Portfolio / experience | the work itself, full bleed | projects, about | contact |

## 8. Persist the system

After the first page ships, write `DESIGN.md` at the project root: tokens, type pairing and scale, spacing, radius, motion character and easing tokens, the signature interaction, and anything refused on purpose. Read it before every later page so page two matches page one. If a DESIGN.md already exists, it is the brief: follow it. Each page's mode and strategy live in its surface brief, not here.
