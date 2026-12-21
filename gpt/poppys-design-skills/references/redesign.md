# Redesign an existing site or app

A redesign changes how a page looks and feels while everything it does stays true. Use this when the user hands you existing code (a file, a folder, a route on a dev server). A live URL with no source can only be reviewed and audited.

## 1. Agree the depth

Say which depth you're doing, in one line, before you start. If the user didn't say, use **Refresh**.

| Depth | Changes | Keeps |
|---|---|---|
| **Polish** | Spacing, type details, states, motion, contrast (the `polish` command) | Layout, palette, fonts, structure |
| **Refresh** | Tokens: palette, type, radius, motion; section-level composition | Information architecture, content, components |
| **Full** | The visual system and composition from a new brief | Content, wiring, brand, URLs |

A file-level rewrite (replacing component trees, deleting routes or files) needs the user's yes on a written plan first.

## 2. What always stays

- **Content.** Every fact, name, price, date, quote, legal text and figure. Carry it over as found; list anything that looks wrong for the user to check rather than "fixing" it. Add nothing: no new claims, sections, testimonials or numbers.
- **Wiring.** Links, forms, field `name`s, ids, handlers, routes, data calls, analytics, `data-testid`s and anything a script or test reads. Edit markup inside the component that owns it; don't move logic or rename props.
- **Brand.** A logo, colours or fonts the project defines (a brand file, named tokens, font files) or the user states. Framework defaults and AI-look choices (Inter as display, purple gradients, stock palettes) are not brand; say you're replacing them in case they were deliberate.
- **Tests.** Never edit a test to make the redesign pass.
- **Words**, unless they break the floor (eyebrows, filler, vague buttons). List every changed line, before and after. Never reword terms, disclaimers or consent text.

## 3. Before you change anything

1. In a git project, check the tree is clean (ask the user to commit or stash; don't do it for them) so the redesign is one readable diff.
2. Capture the current state: `check-page.mjs <url> --out .iwm/before` and `images.mjs capture <url> --widths 1440,390 --out .iwm/before --name before`.
3. Run `review` and `audit` on it. The before scores are the baseline the redesign must beat.
4. Inventory content and wiring (§ 2) so you can check nothing went missing.
5. Load the context (`context.mjs --target <page>`, [project context](project-context.md)). Keep PRODUCT.md's product truth. Read or write each page's surface brief: a redesign keeps the page's mode, job and "keep" list unless the user changes them, and rewrites only its Direction.
6. For **Full**: write `DESIGN-BRIEF.md` (`design-brief.md`), using the existing brand as pinned input.

## 4. Do it

Work in the project's own stack and token names (map onto `--background`, a Tailwind `@theme`, etc., rather than adding a parallel set). Change tokens first, then shared components, then page composition, checking the page renders after each stage.

## 5. Prove it

- `check-page.mjs` → 0 FAIL, and the review scores at least as high on every row as the before run.
- Diff the content inventory: nothing lost. Click every link and submit every form once.
- Run the project's tests and type check.
- Hand off with before/after screenshots at 1440 and 390, the depth, every changed line of copy, anything you found and didn't change (for the owner to decide), and states the code has no logic for (listed, not invented).
