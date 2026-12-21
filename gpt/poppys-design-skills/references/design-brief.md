# Design brief · decide the look before writing code

For a substantial new page, site or replacement look, write a concise brief before committing to the design. It takes a few minutes and is what stops every build in a category from converging on the same page. Skip it only for a small change inside an existing design (follow its DESIGN.md instead). Ideas adapted from Impeccable's world derivation and Hallmark's dealt directions; see `NOTICE.md`.

## 1. Name the rut

Write two lines:

- **The page this category always ships** (a football brand: dark hero, action-shot player, condensed type, neon or orange accent; a SaaS: centred headline, gradient blob, three feature cards).
- **Its predictable opposite** (cream editorial "heritage" page with a serif).

Use these predictable treatments as signals to explore distinctive ideas; accept an established category convention when it serves the user and intentional art direction.

## 2. Explore worlds from the audience’s culture

For substantial open-ended work, explore several concrete things the *audience* knows by heart: objects, places, rituals, printed matter, notation, publications, signage, interfaces they read daily, what the product looked like before the web. For each: one line on why it can carry the product's story, one on how it looks (ground and main colours, type voice, the one recognisable signature).

Rules:
- Spread across at least three material families (print, place, object, screen, textile, signage…). More than three from one family means you stopped at the obvious artifact.
- At most one candidate may be the tool the audience uses (a scoreboard for sport, a terminal for developers): tools come back as costumes.
- A product name or metaphor in the brief adds its literal reading to the rut; spend at most one candidate on it.
- Every candidate must be able to carry real content, navigation, the primary action and a phone layout.

Example, football equipment for Sunday-league players: matchday programme · groundsman's line-marked pitch · collector sticker album · dressing-room peg board and laundry tags · hand-painted terrace banners · pools coupon and teletext results · five-a-side cage under floodlights.

## 3. Choose a direction

Use the optional script when fresh directions are needed across repeated builds:

```bash
node <skill-dir>/scripts/deal.mjs world --candidates "programme|pitch|sticker album|peg board|banners|teletext|cage" --history .iwm/history.json
node <skill-dir>/scripts/deal.mjs system --mode persuade --history .iwm/history.json
```

Pass the mode from the page's surface brief ([project context § 4](project-context.md#4-the-surface-brief-one-per-page)); write that brief first if the page has none.

`world` assigns one of your candidates, weighted away from your first pick and from anything in the history log. `system` deals the palette strategy, type direction, hero posture, nav and footer, avoiding recent builds. Choose the best fit for the task, audience, visual quality and available material. The deal is a source of variation. A pinned brief, brand or existing DESIGN.md supplies the direction directly.

**Temperament check.** Before you accept the deal, write the audience's temperament in three words (e.g. "patient, sceptical, practical") and the world's loudness in three words. If the world shouts where the audience distrusts hype (craft makers, clinics, finance, legal, heritage brands), re-deal or turn the world down: keep its objects and materials, drop its volume. A blind judge marked a denim workshop down for a streetwear tone when its buyers "distrust hype".

## 4. Check against the AI looks

Generated sites cluster into a few looks regardless of subject. If the brief left the look open and you land in one, rework it:

- Warm cream ground, high-contrast serif display (often with an italic word), terracotta or rust accent.
- Near-black ground, one neon accent, glowing edges and gradient blobs.
- Broadsheet editorial: hairline rules, italic display serif, tiny tracked mono labels.
- Flat saturated ink, black boxes, hard offset shadows, heavy condensed display ("neo-brutalist").
- Purple-to-blue gradient SaaS with glass cards.
- Dark sports page: black or deep green, condensed caps, orange or volt accent.

**Frequently used display fonts to evaluate in context** (choose deliberately for brand, readability and visual character): Inter, Fraunces, Playfair Display, Cormorant, Lora, Crimson, Newsreader, Syne, Space Grotesk, Space Mono, IBM Plex, DM Sans, DM Serif, Outfit, Plus Jakarta Sans, Instrument Sans/Serif, Bricolage Grotesque, Manrope, Geist as display. Choose faces like objects from the chosen world: what lettering does it actually use?

**Light or dark** comes from one sentence about the physical scene (who uses this, where, in what light), never from the category.

## 5. Write the brief

Save it as `DESIGN-BRIEF.md` at the project root (development only; never ship it in the page source). Eight short blocks, about 180 words in total:

```markdown
## Design brief: <product> <surface>
THESIS: the one idea this page owns, and the category default it refuses.
WORLD: the dealt world, its palette (OKLCH, with roles), type (display, body, numbers), materials and signature, recognisable with the content removed.
STORY: what the visitor understands, believes and does, in order.
FIRST VIEWPORT: exact composition, scale, where the primary action sits and in what working form.
SIGNATURE: the one interaction or motion moment, its input and its payoff.
IMAGES: the photo plan, one line per section: what its picture shows, its source (user asset, product capture, `images.mjs` search or pick, built UI, procedural) and the search phrase. For image-led projects, choose sufficient relevant photography or generated illustration to support the content; preserve authenticity and credits (design-floor § 6b).
REFERENCES: for the key screens or sections and the signature, the pattern id from `scripts/refs.mjs`, the real example you looked at, and the one mechanism you're taking (pattern-library.md). For an award-level page, the award study's shortlist goes here ([Award study](award-study.md)).
DIRECTION: selected world, palette, type and material choices; optional deal result and rationale.
```

If any block reads like a mood ("modern, clean, bold"), it isn't decided yet.

## 6. Hold the build to it

Build the brief, not a safer version of it. The world sets ground, major surfaces, type and controls (on Operate screens it lends only type, palette, density and one signature move; controls stay standard). Every part of the page still works as a page: links read as links, the primary action is unmistakable, text reads over whatever sits behind it.

After the review passes, turn the brief into `DESIGN.md` (tokens, type scale, spacing, radius, motion tokens, the signature, things refused on purpose) and log the build: `node <skill-dir>/scripts/deal.mjs log --world "<world>" --prompt "<one-line brief>"` (it records the last `system` deal automatically). If the user doesn't want the history committed, add `.iwm/*` and `!.iwm/surfaces/` to `.gitignore`: the surface briefs are project files and stay committed.
