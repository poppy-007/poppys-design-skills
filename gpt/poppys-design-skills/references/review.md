# Review and improve a page

A builder can't see its own page fresh. After `check-page.mjs` passes, hand the screenshots to a reviewer who never saw the brief's reasoning, fix what they find, and look once more. This is the step that turns "passes the floor" into "looks designed".

## When it runs

- At the end of substantial builds when visuals can be inspected; apply targeted checks to smaller work. Use whichever browser and static checks are supported.
- On demand with the `review`, `audit` or `polish` commands (see `commands.md`).
- On an existing page, review first; apply authorized changes for implementation requests and report findings for review-only requests.

## 1. Capture

```bash
node <skill-dir>/scripts/check-page.mjs <url> --out .iwm/review   # full-page shots at 1440, 1024, 768, 390, reduced motion, report.json
node <skill-dir>/scripts/images.mjs capture <url> --widths 1440,390 --out .iwm/review --name sharp   # first viewport at 2x for detail
```

Look at every screenshot yourself before asking anyone else. A page you haven't looked at is not reviewed.

## 2. Fresh eyes

When independent review is authorized and a suitable reviewer tool is available, use one reviewer with the [reviewer prompt](../agents/page-reviewer.md), passing only: the screenshot paths, `DESIGN-BRIEF.md`, the `check-page` report, and the URL. Do not pass your build notes or reasoning; the point is a reader who doesn't know what you meant.

Otherwise review inline, but switch stance first: read the brief, close it, then look at the 390px screenshot before the desktop one, as a visitor who arrived from a link and has five seconds.

## 3. The rubric

Score each line 0 (broken), 1 (generic) or 2 (designed). Anything at 0 is a fix; any page with three or more 1s is a fix.

| # | Question | 0 looks like |
|---|---|---|
| 1 | **Five-second read.** From the first viewport alone, can you say what it is, who it's for and what to do? | Headline is a mood; action below the fold |
| 2 | **World.** Cover the text: is the dealt world still recognisable from palette, type, material and shape? | Could be any brand in the category |
| 3 | **AI look.** Does it land in one of the looks in `design-brief.md` §4 without the brief asking for it? | Cream + serif italic + rust; black + neon glow |
| 4 | **Hierarchy.** One clear first read per section, one primary action per viewport. | Three things shouting; two equal CTAs |
| 5 | **Rhythm.** Do sections vary in density and scale, or is it one card grid repeated? A feature grid reads as one picture: one hero tile, mixed kinds, at most one window chrome (`bento-grids.md`). | Same 3-up grid four times; five cropped windows in a bento |
| 6 | **Imagery.** Is every picture the real thing (product, place, people, data) and sharp at 2x? A different picture each section, every headline promise pictured, no captions; a place or physical product has 12 to 20 photographs on a full page. | Stock handshake, placeholder gradient, blurry hero, one photo reused, a promise with no picture |
| 7 | **Type.** Display face from the world, set at a size that commits; body readable; numbers tabular. | Default face, timid 48px headline, ragged wraps |
| 8 | **Colour.** Text legible on every surface including over images and on coloured panels; accent used sparingly. | Grey text on a coloured card; accent everywhere |
| 9 | **Signature.** Is the one interaction or motion moment present, discoverable and worth it? | Missing, or hidden behind a hover nobody finds |
| 10 | **Motion.** Purposeful, quick, interruptible, honours reduced motion (`motion-craft.md`). | Everything fades up on scroll at 800ms |
| 11 | **Mobile.** At 390px: no overflow, tap targets ≥ 44px, primary action in the first screen, header uncrowded, signature still works with touch. | Desktop squeezed; hover-only controls; CTA below the phone fold |
| 12 | **Copy.** Specific nouns, no invented numbers, no filler ("seamless", "elevate", "unlock"). | Lorem-adjacent claims and fake stats |
| 13 | **Finish.** Focus states, empty/loading/error states (skeletons in the content's own geometry), measured detail (`ui-detail-craft.md`: insets, stacks, button gaps, one icon set), favicon, og image, footer that ends the page. | Browser-default focus ring missing; skeleton that jumps; dead footer |
| 14 | **Task.** Can each top task in PRODUCT.md (or the page's one action) be completed, by mouse, touch and keyboard, without a dead end? | Primary flow breaks or needs a guess |
| 15 | **Usability.** Heuristics total from `ux-foundations.md` § 5 (out of 40): 2 for 34+, 1 for 28 to 33, 0 below 28. | Errors with codes, no undo, no status |
| 16 | **Load.** Count options at each decision point; four people walk (§ 5). | Eight equal choices; a persona stalls |
| 17 | **Scene.** When a rendered scene carries the page: materials read as the material (depth, refraction, highlights), shapes are clean at 2x, the object answers every gesture, the fallback keeps the subject (`render-engine.md`). | Plastic-looking blob, faceted shapes, gesture does nothing, empty page without WebGL |
| 18 | **Fidelity.** In match mode only: side by side with the reference (`match.mjs` sheet), is the level of finish the same, position by position? | Clearly a cheaper copy at two or more positions |

For products and MVPs rows 14 to 16 carry the most weight: a page that looks designed but fails a task is a **Fix** whatever the other scores. Score row 17 when a rendered scene carries the page and row 18 only in match mode; each adds one allowed 1 to the Ship rule.

## 4. Verdict

- **Ship**: no 0s and at most two 1s (three for a 16-row product review).
- **Fix**: list each 0 and 1 as a concrete change ("raise hero headline to clamp(56px, 8vw, 112px) and cut to 6 words"), ordered by how much of the first viewport it touches. Make the changes, re-run `check-page.mjs`, recapture, and re-score once.
- **Rebuild**: rows 2 or 3 score 0 (no world, or it's the AI look). Polish can't fix a direction. Go back to `design-brief.md`, deal again, and rebuild the surface.

Cap it at one fix round plus one re-review in a normal build. If the second look still says Fix, ship with the remaining items listed for the user, not hidden.

## 5. Report

Tell the user the verdict, the scores that changed, and anything left open, in a few lines. Attach the 1440 and 390 screenshots when you can.


## Blind check (when you can)

A self-review flatters the builder. When independent subagent review is authorized and available, give a fresh reviewer only the screenshots and the brief, never the code or the brief's reasoning, and ask for scores on distinctiveness, craft, fit, primary action and mobile plus the single worst thing. For a comparison, shuffle the entries under letter codes. In the December 2026 benchmark a blind reviewer caught what our self-reviews passed: totals that looked like editable boxes, demo controls left in the nav, and a phone hero with no button.
