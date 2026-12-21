# UI detail craft · the small measurements that make UI read as real

Read this when building any UI surface (cards, lists, forms, tables, pricing, nav, product UI inside a page) and on every `polish` pass. It is part of the base build: these are the details a demanding designer screenshots and sends back with "what is this?". Adapted from Stageshow by Benji Taylor (MIT, benjitaylor/skills, `references/craft.md`), whose rules were written for faux product UI and hold for real UI too; see `NOTICE.md`.

## 1. Restraint

- **Simplify the words, not the context.** The fewest surfaces and strings that explain the thing, then borders and badges only where earned. An empty white card is not the cure for a busy one.
- **One number gets to be big** in any surface; the rest are ordinary lines.
- **Say it once.** One clear signal for a feature, not its badge in the header, the card and every row.
- **Label and value match:** both words, or neither. A blank pill beside a real control is dead; leave it out.
- **Named people get their own colour** (an avatar tinted from a stable hash of the name); grey discs mean "nobody yet".
- **Keep the domain's signature content:** album art in a music app, thumbnails in a file list, avatars in a chat. Swapped for generic rows it stops reading as that product.
- **No masthead for a fictional name** in every card: no monogram, logo and nav repeated inside each panel.
- **Judge the silhouette before the details.** At thumbnail size the subject, its support and the empty space make one picture.
- **Space follows the story.** The result gets the room. No empty band mid-card while the important line is pushed to the edge, no void between a stat's label and its number.

## 2. Spacing and alignment

- **Words keep a 12px inset** from the edge of a card, panel, row or popover (never under 8px). `check-page.mjs` flags `cramped` under 6px.
- **Row padding is 12px, 8px for a dense list.** A one-line row three times taller than its words is a fat row (`check-page.mjs` `fat-row`): add rows, not air.
- **A title over its subtitle reads as one item:** 4 to 6px of ink between the lines (line height 1.3 plus a 2px gap). The air comes from the row's padding, not from spreading the two lines.
- **Whitespace groups:** a title sits closer to its metadata than to the next record. Never spread lines equally to fill a frame.
- **A button keeps 8 to 12px from the field, line or card edge above it.** Touching reads as an accident; much more and it drifts away from the field it belongs to (`check-page.mjs` `tight-control`).
- **A floating card (popover, toast, comment) pads the same all round,** measured to the avatar's and button's edges, not their words.
- **Nested shapes pad evenly** (a pill inside a field, an icon inside a button), and the outer radius equals the inner radius plus that padding.
- **Text never touches a neighbouring box:** a fixed `gap` of 8 to 12px, never leftover `space-between`.
- **Centre a label on its letters, not its line box.** Capitals sit low in a plain line box, so a label beside an icon, in a pill or an initial in a disc reads low. Use `text-box: trim-both cap alphabetic` (with a padding fallback) on pills, badges, avatar initials and icon buttons.
- **A centred amount centres its digits.** `$45` centred as one string sits right of centre to the eye: centre the digits and hang the currency sign off the left (`position: absolute; right: 100%`). A rolling amount rolls only the digits.
- **No near-tangents.** Edges 1 to 3px apart read as an accident: line them up exactly, or part them by at least the gutter, never under 8px.
- **Columns line up:** every row shares one grid template with fixed tracks; optional content keeps its track empty.
- **A dot, badge or ring is not a column:** it sits in the gutter or on the avatar, 6px clear of the text, inside the row's inset.
- **A control hugs its content;** never `flex: 1` with its label stuck at one end.
- **Fix overflow by fitting the content,** not by widening the container; then re-measure the padding.
- **Content clears the bar above it:** a page's first heading sits at least the side inset below a toolbar's rule.
- **Hover and selection fills are inset and rounded** inside lists; negative margins go on the list, not the row.
- **A trigger with its popover open keeps its pressed look** (`[aria-expanded=true]` styled like hover).
- **A progress ring is one track and one arc with round caps,** never dashes chopped into segments; the number in it is centred on its digits.

## 3. Type inside UI

- **Fit the text before fixing the box.** A control's border box holds content, padding and border; flex centring does not make text fit.
- **Small text gets a line height of at least 1.3** and insets on every side.
- **UI text 13 to 15px** inside product surfaces on a page, never under 12px at 390px. Body copy stays at 16px or more (floor rule 3).
- **One family** for UI; monospace only for code, identifiers and aligned numbers, never for a technical product's labels by reflex.
- **Sentence case** unless the real product uses caps; hierarchy from spacing and one weight step.
- **Numbers that change or line up use `font-variant-numeric: tabular-nums`.**
- **A faux app inside a marketing page uses no real `h1` to `h6`:** its title is a `div`, so it does not break the page outline.

## 4. Icons and logos

- **Icons come from one set, never from your hand.** The project's own pack first; otherwise one chosen on purpose (Phosphor, Iconoir, Radix, Tabler, Heroicons, Material Symbols for Android, SF-style for Apple; Lucide deliberately, not by reflex). One size (14 to 16px in UI) and one stroke width per scene. A hand-drawn glyph never matches its neighbours' weight.
- **Small icons are filled.** At 14px and under, and in tinted tiles, use the filled style; thin outlines go wiry.
- **Filled and outline glyphs never mix** in one nav, toolbar or list.
- **Even glyphs in even boxes;** an odd-sized icon in an even box lands on a half pixel and looks soft.
- **Fixed boxes don't shrink:** an icon button or chip inside a flex row gets `flex: none`.
- **Icons are one opaque colour;** fade with `opacity` on the svg, no duotone.
- **Centre glyphs by eye:** shift a play triangle toward its point by about a sixth of its width.
- **Emoji are content, never icons** (floor rule 5).
- **AI features get no sparkle, wand or star and no purple as "the AI colour".** Show what the AI does. The product's own icon is fine even if it is a sparkle.
- **No invented logo.** A letter in a coloured square is not a mark. Use the real mark (in its original proportions and colours) or a plain text wordmark. Other companies' logos only from their official assets.

### 4b. When the set has no glyph for it

Only then draw one, and draw it as a member of the host set (rules from Icon Design by Jaksen, MIT, [github.com/Jaksenc/icon-design](https://github.com/Jaksenc/icon-design), rewritten; see `NOTICE.md`):

- **Match the rendered stroke, not the number.** Effective stroke = `stroke-width × shown size ÷ viewBox size`: Lucide's 2 on a 24 grid shown at 16px is 1.33px. Draw on the host's grid with its caps, joins and corner radius and its live-area padding. With no host set: 1.25 stroke on a 16 × 16 master, 1.5 on 24 × 24, 0°/45°/90° structure, restrained rounding.
- **Equal optical mass, not equal bounds.** Solid discs and squares sit slightly inside the box; rotated glyphs are re-centred; compare beside two or three siblings.
- **Open the joins.** Where a line meets a curve, shorten the intruding end; relieve dark corners and crowded counters before changing the whole weight. Interior cutouts are real transparency (path or mask), not a fill in the page colour.
- **Paint with `currentColor`** (inline SVG or a sprite; an `<img>` can't inherit text colour), explicit `viewBox`, no scripts, remote refs or bitmaps, unique ids for any mask or gradient.
- **Check it at use size** beside text, on light and dark, and once blurred (squint): it should vanish into its siblings, not stand out. `check-page.mjs` warns when the icons on a page render at stroke weights more than 0.6px apart.
- **Accessibility:** decorative icons get `aria-hidden="true"`; an icon-only control gets an accessible name and a hit area of at least 24px (44px on touch), independent of the drawn glyph.

## 5. Colour, depth and surfaces

- **One neutral family** for page, panels and cards; a coloured ground differs on purpose.
- **No redundant tonal borders.** Try the fill alone; add a border for separation, state, or because the product draws one.
- **Quiet is not faint:** check muted text and secondary actions against the real ground (floor rule 3).
- **The focal card isn't outlined to point at it.** An accent ring with a halo reads as a focus state nobody gave it. Lift it the way the product would: its own surface, a raised shadow, the accent on its label. Rings are for real focus.
- **A filled button keeps its colour under the pointer:** one step of its own colour, never a grey swap.
- **Nothing translucent overlaps.** Overlapping avatars and stacked chips take opaque fills and a ring of the ground colour.
- **On dark themes depth comes from a lighter surface,** not a bigger shadow.
- **One shadow language per page:** one hero shadow, one card shadow, one popover shadow, as tokens. A different shadow says something or it is a mistake.
- **Status colours stay distinct** (success, pending, disabled) and legible on every surface.
- **A gradient or glow serves the story or goes.**

## 6. The detail pass

On `polish`, or before the review, zoom each component to 200% and walk this list: insets, stacks, button gaps, nested radii, label centring, currency centring, near-tangents, icon set and fill, avatar colours, shadows. Fix by fitting content and measuring, never by nudging one instance.
