# Brand capture · start from the client's real brand

When the work is for a brand that already exists (a redesign, a new page for a client, a landing page for a company with a site), the design starts from that brand, not from a dealt world. Read it from the source, play it back to the user, pin it, then design inside it. Approach informed by Hue (MIT, [github.com/dominikmartn/hue](https://github.com/dominikmartn/hue)), rewritten for this skill; see `NOTICE.md`.

Use it when: the user gives a URL, a company name with a public site, a codebase with tokens, or screenshots of their product. Skip it for a new brand, where [design brief](design-brief.md) deals the world.

## 1. Read it (best source first)

1. **The codebase.** `tokens.css`, `variables.css`, `theme.ts`, `tailwind.config.*`, `@theme` blocks, `:root` custom properties, `Button`/`Card`/`Input` components, Storybook. Exact values; nothing beats it.
2. **The live site.** `node <skill-dir>/scripts/brand.mjs https://brand.com --pages /pricing,/about --out .iwm/brand` reads computed styles in a real browser: ground and surfaces by area, ink and muted by amount of text, accents from links and buttons, display and body faces with size, weight and tracking, the primary button (colour, radius, height, padding), inputs, card radii, shadows, gaps, icon stroke weight, CSS transition timings and the site's own `:root` properties. Subpages matter: accents that never appear on the home page often live on pricing or product pages. It writes `brand.json`, a readable `brand.md`, a draft `tokens.css` in this skill's token names and hero screenshots. Look at the screenshots yourself: surface treatment, photography style and composition are judgements, not measurements.
3. **Public material** when the site blocks headless browsers or sits behind a login: docs and help centres (full of real UI), press kits, product pages, app-store screenshots.
4. **Screenshots from the user**, last: four or five of the key screens. Compare them before trusting them; differing grounds may be light and dark mode or two eras of the brand.

## 2. Understand it, then play it back

Classify the brand. **UI-rich** brands (distinctive components, strong colour system) carry their identity in buttons, chips, cards and colour: reproduce the components. **Content-rich** brands (full-bleed photography, quiet chrome) carry it in type, spacing, surface temperature and restraint: reproduce those, and add no colour the brand doesn't use.

Note what is absent too (no shadows, no rounded corners, no second accent); absence is a decision.

Before restyling anything, tell the user in a few lines what you read: ground and ink, the accent and where it appears, display and body faces, button shape, density, photography, anything uncertain. Wait for a yes. Then write it into `DESIGN.md` as the **pinned** system (`design-floor.md` § 8): a pinned brand outranks the deal, the themes and the floor's taste rules (2 to 4, 7 to 9), never the safety rules.

## 3. Rules while using it

- **Fonts.** Use the brand's face when it is licensed for the web (Google Fonts, the client's own files). A proprietary face is named in `DESIGN.md` and replaced by the closest free face, with the reason; never copy font files from the site.
- **Icons.** Never copy a brand's proprietary icons. Note their stroke weight, corners and fill, then pick the closest open set ([UI detail craft § icons](ui-detail-craft.md)) and record it as a fallback, not as the brand's set.
- **Logos and photographs** come from the client, not scraped from the site.
- **Contrast still holds.** If a brand pair fails 4.5:1 for body text, keep the hue and move the lightness; say so.
- **Fill the gaps from the system.** States the site never shows (error, empty, disabled, focus) are derived from its tokens, not invented in a new style.
- `tokens.css` from `brand.mjs` is a draft: rename, merge and round it, then `tokens.mjs export tokens.css --to tailwind|shadcn` hands it to the stack.

## 4. Check the result against the brand

Run `match.mjs --ref <brand page> --build <new page>` for a side-by-side sheet when the new page must sit beside the existing site; a low structure score is fine for a new layout, a low palette score is not. `lint-static.mjs` flags `var(--token)` references with no declaration and leftover template placeholders, the two slips that show up when a system is rebuilt by hand.
