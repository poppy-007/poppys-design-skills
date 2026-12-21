# UX foundations

Looks get a visitor to stay; UX gets them to finish. Do this before the visual brief for any product, MVP or multi-page site, and in short form (steps 1 and 3) for a single landing page.

## 1. Users and jobs → PRODUCT.md

Write `PRODUCT.md` at the project root (or read it if it exists; it outranks your guesses). It holds product truth only. How to explore and interview first: [project context § 3](project-context.md#3-init-capture-product-truth-productmd). `node <skill-dir>/scripts/context.mjs init` writes this template:

```markdown
# Product

## Platform
web (or ios, android, adaptive)

## What
One sentence, in the user's words.

## Users
1 to 3 kinds of user. For each: who, the job they hire this for, where and on what device, what they know already, what worries them.

## Top tasks
The 3 to 5 things users come to do, most frequent first, each with how you'd know it succeeded.

## Product purpose
What the product makes possible and what success means for the business.

## Positioning
The mechanism or claim a neighbouring product could not truthfully copy.

## Constraints
Brand, platform, accessibility level (default WCAG 2.2 AA), languages, data that is real vs sample, technical limits, terminology.

## Brand commitments
Existing name, voice, logo, colours or assets that must be kept. Omit if none.

## Evidence on hand
Real content, photos, data, demos, testimonials, press, with paths. Name what does not exist so nobody invents it.

## Not doing
What this release deliberately leaves out.
```

Add `## Stack` on a greenfield build (the user's answer, or "delegated: <choice and why>"). Omit sections that don't apply instead of padding them. **Never in PRODUCT.md:** visual worlds, palettes, fonts, components, page concepts, a page's mode, or invented testimonials, prices or numbers. The older one-line form (`WHAT:`, `USERS:`, `TOP TASKS:`) still reads fine; add the missing sections when you next touch it.

Never invent research findings, quotes or numbers. If you don't know who the users are, write your assumption and mark it `ASSUMED`.

## 2. Information architecture

- **Inventory:** list every piece of content and every action the top tasks need. Anything not serving a task is a candidate to cut.
- **Navigation:** at most 5 top-level items; name them with the user's nouns, not the org chart. Group the rest. Current location always visible.
- **Structure:** one URL per meaningful state (a filtered list, an open record, a step), so back, refresh and share work.
- **Landing pages:** the section order is an argument: what it is → why it's different → proof → how it works → price/objections → act. Cut any section that doesn't move the visitor along.

## 3. Flows

For each top task, write the happy path as numbered steps (screen → action → result), then the branches: first-time vs returning, empty, error, slow network, permission denied, undo. Count the steps; every step you remove is worth more than any polish. Use `refs.mjs find "<task>"` for proven screen patterns (onboarding, checkout, settings).

Rules of thumb:
- Reach first value in the first session, ideally in under a minute. Ask for data only when it changes what the user sees next.
- One primary action per screen. Destructive actions are reversible (undo) or confirmed with the object's name.
- Don't make users remember things between screens; carry the context along.

## 4. Wireframe before style

For products and any page with more than one key screen, build the key screens as greyscale wireframes first: real copy, real content lengths, system font, boxes for media, no colour. Render them with `check-page.mjs` (ignore style FAILs at this stage) and look at the 390 and 1440 screenshots. Check hierarchy (what's read first), the primary action, and the flow between screens. Only then apply the visual brief. With `variants` (see `commands.md`), compare structure here before you compare styles.

## 5. Usability heuristics (used by `review`)

Score each 0 to 4 (4 = genuinely excellent). Total out of 40; under 28 means fix before shipping.

| # | Heuristic | What to check |
|---|---|---|
| 1 | Status is visible | Loading, saving, progress and success are shown within 100ms of acting |
| 2 | Speaks the user's language | Labels use the user's words; no internal jargon or codes |
| 3 | Control and freedom | Undo, cancel, back and escape all work; no dead ends |
| 4 | Consistency | Same action looks and behaves the same everywhere; platform conventions kept |
| 5 | Prevents errors | Constraints, defaults and confirmations stop mistakes before they happen |
| 6 | Recognition over recall | Options visible; recent items and context carried forward |
| 7 | Flexible for experts | Shortcuts, bulk actions, command menu where the product warrants it |
| 8 | Focused and minimal | Every element earns its place; one primary action per view |
| 9 | Errors explain and recover | Plain words: what happened, why, what to do; input kept |
| 10 | Help where needed | Inline hints and examples at the point of need, not a manual |

**Cognitive load:** at any decision point count the options in view. Up to 4 is fine, 5 to 7 needs grouping, 8 or more is overload. One primary action, one or two secondary, the rest in a menu.

**Walk it as four people:** a first-time visitor on a phone with one thumb; a returning power user in a hurry; a keyboard and screen-reader user; a sceptical buyer looking for the catch. Note where each one stalls.

## 6. Forms

- One column. Labels above fields, always visible (placeholders are examples, not labels).
- Ask only what you need now; mark the optional ones, not the required ones.
- Correct `type`, `inputmode` and `autocomplete` on every field; paste allowed everywhere.
- Validate on blur, not on every keystroke; show errors under the field in words, keep what was typed, move focus to the first error on submit.
- The submit button says what happens ("Create account", "Pay £24"), shows progress while working, and can't double-submit.
- Long forms are split by topic with progress shown as named steps; state survives refresh.

## 7. UX writing

- Buttons are verbs plus object ("Export report"), never "Submit", "OK" or "Click here".
- Errors: what happened + how to fix it, no blame, no codes on their own. ("Card declined. Try another card or contact your bank.")
- Empty states: what goes here, why it's useful, the action that fills it.
- Confirmations name the object and the consequence ("Delete 'Q3 plan'? This removes it for everyone.").
- Same word for the same thing everywhere. Sentence case. No filler ("simply", "just", "seamless").
- Numbers and dates in the user's locale; relative times for recent events, absolute on hover.

## 8. Accessibility is UX

Default target WCAG 2.2 AA. Beyond what `check-page.mjs` measures: every task completes by keyboard alone with visible focus; target size at least 24×24px (44px for primary touch targets); motion respects reduced-motion; content reflows at 320px and 200% zoom; form errors are announced; colour is never the only signal; headings form an outline; every image has alt text that says what it shows or `alt=""` if decorative.
