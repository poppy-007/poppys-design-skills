# Worst-case data · break it before users do

Demo data is always the right length. Real data isn't: long names, unbreakable emails, zero items, 1,284 rows, Arabic, emoji. Every MVP screen, dashboard, list, card and form gets one worst-case pass before hand-off (the `harden` command). Adapted from Emil Kowalski's `break-ui` skill (MIT, [github.com/emilkowalski/skills](https://github.com/emilkowalski/skills)), rewritten for this skill; see `NOTICE.md`.

## The procedure

1. **Map every rendered value** with its source and limit: names, emails, titles, counts, money, dates, badges, avatars, button labels from data, and the list's length itself. Limits come from the schema, database column, API type or `maxlength`; "no limit found" is a finding.
2. **Build one worst-case fixture** next to the demo data, same shape, entering through the same boundary (fixture, mock, props, API stub). Never edit markup or CSS to fake a break. Spread different failures across the first visible rows, as real data does. Add the states that aren't one dataset: **empty** (0 items), **one** (every count at 1), **many** (the realistic upper bound, 1,000+ rows if unpaginated).
3. **Wire the switch** behind a URL flag so the page itself stays clean: `?demo=worst`, `?demo=empty`, `?demo=one`, `?demo=many`. Read it where the fixture is chosen. A small dev-only segmented control may mirror it; `check-page.mjs` warns if demo controls are visible without the flag.
4. **Check it** at the component's real width, at 320px, at the widest layout, at 200% zoom, in dark mode and in RTL if the product supports them: `node <skill-dir>/scripts/check-page.mjs <page> --states worst,empty,one,many --widths 1440,390,320` loads each state and reports overflow, overlapping text, raw `NaN`/`undefined`/`[object Object]`, bad plurals ("1 items"), broken images and console errors per state.
5. **Report, then fix** what the user agrees to. Some breaks are decisions (wrap or truncate? hide the role or show a dash?); list them with a recommendation. Keep the fixture afterwards: it is the regression test.

## Values that break things

| Kind | Use | Breaks |
|---|---|---|
| Names | `Aleksandra Wiśniewska-Kowalczyk`, `Christopher Alexander Montgomery III`, `J`, `Đặng Thị Ngọc Hân`, `王秀英`, `نور الهدى عبد الرحمن`, `👩🏽‍💻 Priya`, missing | wrapping, initials (`CI`, `�`), clipped diacritics with tight line-height, RTL punctuation, emoji split by `.charAt(0)` |
| Unbreakable strings | `bartholomew.fitzgerald@northwind-industries-holdings.example.com`, a 100-character URL, a UUID, `IMG_20250914_183022_HDR_portrait_edited_edited.HEIC` | overflow; end-truncation hiding the part that differs |
| Labels from data | `Senior Product Design Engineer, Platform Infrastructure`, `Benachrichtigungseinstellungen`, twelve tags, an empty title, `<script>alert(1)</script>`, a 2,000-character paste | wrapping into walls, unescaped HTML, collapsed rows |
| Numbers | `0`, `1`, `1284`, `1000000`, `-42.5`, `0.1 + 0.2`, `142%`, `null` | separators, plurals, `NaN` rendered, meters past their bounds, jitter without `tabular-nums` |
| Collections | 0, 1, page size and page size + 1, 1,000+, one item ten times taller | empty state missing, off-by-one copy, scroll performance, stretched rows |
| Time | now, 12 days, 3 years, a future date, `1970-01-01`, a date near midnight in another time zone | "0 seconds ago", relative time that never switches to a date |
| Media | an avatar URL that 404s, no avatar, a 4000×200 panorama, a transparent dark logo | broken-image icons, distortion, invisible logos |
| States | loading, API error, partial data, every status at once, no permission, the current user in the list | raw error text, misaligned rows, actions on yourself |

Use `example.com` or `.test` domains for emails and URLs in fixtures.

## The usual fixes

| What you see | Fix |
|---|---|
| Avatar or icon squashed into an oval | `flex-shrink: 0` on fixed-size boxes |
| Text runs out of its column | `min-width: 0` on the flex child, `minmax(0, 1fr)` in grid |
| Email or URL runs past the edge | `overflow-wrap: anywhere` on that element |
| Trailing action pushed off-screen | `min-width: 0` on the middle, `flex-shrink: 0` on the action |
| Badge wraps onto two lines | `white-space: nowrap; flex-shrink: 0`, decide what yields instead |
| Avatar adrift beside a three-line name | `align-items: flex-start` once text can wrap |
| `1 members`, `0 member` | `Intl.PluralRules` or separate strings |
| `1284`, `NaN`, `0.30000000000000004` | `Intl.NumberFormat` with the user's locale, guard null |
| Wrong initials | grapheme-aware initials (`Intl.Segmenter`), skip suffixes (Jr, III), icon fallback |
| Truncated text with no way to read it | a `title` or tooltip, and the full value in the detail view |
| 1,000 rows stutter | virtualise or paginate, and say which |

**Wrap, truncate or clamp, per field:** wrap what identifies a thing (names, titles in a detail view); end-truncate secondary text where the start carries meaning; middle-truncate file names, paths and hashes that differ at the end; clamp previews in cards to two lines so heights stay even; never truncate numbers, amounts or dates.
