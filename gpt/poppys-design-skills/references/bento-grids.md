# Bento grids · feature grids that read as one picture

Read this whenever a page has a grid of feature tiles, a "what you get" section, a capabilities overview or a hero grid. It is part of the base page, not an add-on: a well-composed grid is one of the cheapest ways to make a page look designed, and a grid of five cropped windows is one of the quickest ways to make it look generated. Rules adapted from Stageshow by Benji Taylor (MIT, benjitaylor/skills, `references/bento.md` and `references/framing.md`), rewritten for plain HTML/CSS and any framework; see `NOTICE.md`. A working starter is `assets/ui-patterns/bento.html`.

A bento grid is **one picture made of tiles, not five demos side by side.** Most of its quality is decided before any tile is built: which tiles show UI at all, which one leads, and what sits next to what.

## 1. The rules

1. **Not every tile is UI.** About a third to a half of the tiles show product UI; the rest are other kinds (§ 2). UI is what a bento breaks up, not what it repeats.
2. **One hero.** One tile is bigger (two columns or two rows) and carries the richest picture or the main idea. The rest support it at a smaller size. Equal tiles need a clear difference in content and weight.
3. **A UI tile shows one thing, not a window.** Crop to the single component the tile is about (the button, the status stepper, the fee picker, the command row) and show it at real size or larger, so a third of the tile can be one control. Window chrome appears at most once in a grid, on the hero. Four sets of traffic lights is four times the same signal.
4. **Neighbours contrast.** Alternate kinds like a checkerboard, across and down: a picture next to a number, dense next to calm, a photo next to an icon and a sentence. Two window crops never sit side by side.
5. **Big type is a tile.** A stat tile is one real number at display size (48 to 72px as shown), a short lead ("Up to"), a one-line label, at most one coloured glyph. A short statement in large type ("99.99% uptime") is a tile too. These are the calm tiles that let the UI tiles breathe. Real figures from the brief only, never "10x" filler (floor rule 6). The number sits close under its copy or fills the tile; a stat pinned to the bottom of a tall tile with a void above it reads as missing content.
6. **A stat is one line.** The number and its unit never wrap: `white-space: nowrap` on the pair and size the number to the tile with the unit on, or move the unit into the lead ("Works at" / "30,000 ft"). `check-page.mjs` flags `stat-wrap`.
7. **Copy is short and outside the picture.** A title of one to four words, or one sentence; at most one supporting sentence; never a paragraph or bullets. Two patterns work: the run-in (a bold lead and a muted continuation at the same size: "**Stay in sync.** Your files stay up to date.") or a large title alone. Tile copy is page type, 17 to 24px, never the 12px of the UI inside the tile.
8. **One frame, varied contents.** Tiles share radius, gap, padding and where the copy sits (all top or all bottom); the variety lives inside them. Pick one family: rounded tiles on a gap, or a ruled grid with no gap and 1px lines between cells. The gap equals the tiles' inner padding or a clear fraction of it. Left-led UI and diagrams line up with the copy's left gutter, one gap below the copy; don't centre each by habit.
9. **Use the tile edge deliberately.** The tile owns the crop (`overflow: hidden`). A picture either bleeds off the tile's right or bottom edge on purpose (§ 3) or sits whole and centred with intended air. Never a picture about as wide as the tile that touches both sides or loses a few pixels to each, and never a blank strip beside a window that stops short of the tile edge.
10. **Say each thing once across the set.** No real string, avatar, colour mark or chrome repeats from tile to tile. One order number threaded through five tiles is the same signal five times.
11. **Compose the grounds together.** A quiet grid shares one surface with one photo, accent or inverted tile as punctuation. An expressive hero grid can use several grounds when their lightness, temperature and saturation make a rhythm. Keep neighbours distinct and don't spend the accent everywhere.
12. **Give motion one place to lead.** Each tile does at most one small thing: a number ticks, a bar fills, a button settles into its pressed state, lines draw in. It plays **once** as the grid scrolls in, staggered 80 to 120ms across tiles in reading order, or on hover for that tile alone. A hero grid can give its lead tile a short loop while the others hold still. Several competing loops leave the eye nowhere to land. Reduced motion shows every tile's end state.
13. **Native size, never a scaled grid.** Each picture is its own composition at 1:1, built at the size it is seen; the copy is page HTML. Never `transform: scale()` the whole grid to fit a column: it shrinks every tile's type with it (a 1000px grid in a 630px column draws 15px titles at 9.5px). Tiles change width as the grid reflows, so recompose with container queries, not with scale.
14. **Narrow, it recomposes.** Two columns only while each tile stays readable and deliberately framed (an article column around 550px can hold two); a phone column stacks, hero first. Pick breakpoints from the content. Each UI picture gets a compact composition when it no longer fits. Important text stays at least 12px at 390px.

## 2. Kinds of tile

| Kind | What it holds | Example |
|---|---|---|
| **Hero UI** | The one tile with a real screen: window or phone, cropped per § 3 | Checkout, a conversation, a ledger with one row resolving |
| **One component** | A single control or panel at real size or larger, cropped by the tile | An approve button, keycaps, a locale list |
| **Stat** | One big real number, a lead, a label, maybe one coloured glyph | "Month-end close in 2 days" |
| **Statement** | One sentence in large type, an icon beside or above | A short claim about speed or reach |
| **Object** | A product, a card, a chip, an isometric drawing | A payment card rising out of the crop |
| **Diagram** | An abstract picture of what the feature does: nodes and lines, a heatmap, a grid | Three merchants routed to one account |
| **Collection** | Many small marks bleeding off an edge: integrations, file tiles, app icons | Real brand marks, never look-alikes |
| **Photo** | A real, credited photograph with type over its quiet part | Never a scene drawn in SVG or CSS to stand in for a photo; with no photo to hand, pick another kind |

A grid of five usually wants one hero UI, one or two components, one stat or statement, and one object, diagram or collection.

## 3. Framing a picture inside a tile

| Layout | How | Use for |
|---|---|---|
| **Pinned, bottom bleed** | Inset 8 to 12% left, right and top; runs 15 to 35% past the bottom | The default for a feature tile |
| **Corner bleed** | Inset one gutter top and left; runs off right and bottom | The hero tile's window |
| **Opposite corners** | Copy bottom-left at the tile's inset; the product hung off the top-right corner, its words clear of the cut | A tile with one line of copy |
| **Close-up** | One control at 1.3 to 1.6x with a little of its window's chrome, the row whole | A tile about one setting or button |
| **Stacked cards** | Two components at one width and left edge, 12px apart, the lower one off the bottom | A setting over the detail it drives |
| **Many of one** | A grid of one small thing off every edge, one tile in focus by depth, the only one with words | Templates, deploys, sessions: scale shown as repetition |
| **Fade crop** | A window inset top and sides, fading out over its last third with a mask (never a colour overlay), only filler under the fade | When a hard edge would cut at an arbitrary line |
| **Tilted stack** | Three same-size cards at -6, 4 and -2 degrees, offset 12 to 20px; only the top one has words | Paper: receipts, tickets. The one place tilt earns its keep |
| **Corner chip** | A small pill centred on a window's corner, half outside, over chrome only | One live fact: people online, a status |

Crop only filler: the action, the payoff and every real word stay whole; a placeholder action the crop would slice is removed, not sliced. Crossing an edge by under 24px, or stopping a few pixels short of it, reads as a mistake: a full gutter or well past. No dead corners.

## 4. Layouts

| Layout | Shape | Use for |
|---|---|---|
| **Hero and strip** | A row of 2/3 + 1/3, then three equal tiles | The default for five or six features |
| **Staggered pair** | Two columns, tall and short tiles alternating, offset | Four to six claims with photos |
| **Even grid** | 3 × 2 equal tiles | Only when every neighbour is a different kind |
| **Big square** | Four columns, a 2 × 2 hero, small tiles round it | Many products, one flagship |
| **Ruled** | One rounded container, 1px rules, no gaps, mixed spans | Technical and developer pages |

Every width is its own design. Check the grid at each width it meets (1440, 1024, 768, 390 and an article column near 550). At each one every picture lines up with its tile's copy: left edge on the copy gutter, and a matching gutter on the right or a clear crop off the right or bottom.

```css
.features { container-type: inline-size; }
.grid { display: grid; gap: var(--tile-gap); grid-template-columns: minmax(0, 1fr); grid-template-areas: "hero" "stat" "obj" "comp" "diag"; }
@container (min-width: 600px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-areas: "hero hero" "stat obj" "comp diag"; } }
@container (min-width: 900px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-areas: "hero hero stat" "obj comp diag"; } }
.tile { position: relative; overflow: hidden; border-radius: var(--tile-radius); padding: var(--tile-pad); }
.tile .picture { position: absolute; bottom: 0; left: var(--tile-pad); right: 0; } /* pinned, cropped by the tile */
```

## 5. Plan the grid before building it

Write the tile list into the brief (or DESIGN-BRIEF.md under the section's line):

| Tile | Span | Kind | The one thing | Words | Moves |
|---|---|---|---|---|---|
| Receipts | 2 × 1 | Hero UI | A receipt lands on its charge | "Every receipt, matched." + one sentence | "No receipt" rolls to "Matched" |
| Close | 1 × 1 | Stat | "2 days", on the one dark tile | "Month-end close in" | Counts down once |
| Cards | 1 × 1 | Object | The card itself | "A card for everyone." | Rises out of the crop |
| Approvals | 1 × 1 | Component | One request and its Approve button | "Approve in one tap." | Button settles to Approved |
| Coding | 1 × 1 | Diagram | Three merchants, one account | "Coded as it happens." | Lines draw in |

Then check the plan against rules 1 to 4 and 10: how many tiles are UI, which leads, does any tile sit next to the same kind, does any real string appear twice. A good tile can still be the wrong neighbour.

## 6. Checks before hand-off

- Cover the copy: is one tile clearly leading? Is the eye landing on it first?
- At most one window chrome in the grid; no two UI crops side by side.
- Every tile a specific moment with its words on it; no tile that is a title over grey bars.
- Stat and unit on one line at every width (`check-page.mjs` `stat-wrap`).
- Nothing sliced that has words; no picture touching both tile edges; no blank strip beside a crop.
- One beat per tile, once, staggered; reduced-motion screenshot shows every end state.
- 390px: stacked hero first, each picture recomposed, nothing under 12px.
