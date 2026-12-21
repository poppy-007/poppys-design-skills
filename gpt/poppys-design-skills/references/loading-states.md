# Loading states · skeletons that resolve without a jolt, plus empty and error

Read this for any screen, card or list that waits for data, and for every MVP or Operate surface (floor rule 10). It is part of the base build. Skeleton rules adapted from Stageshow by Benji Taylor (MIT, benjitaylor/skills, `examples/loading` and `references/craft.md`), rewritten for real product UI in plain HTML/CSS or any framework; see `NOTICE.md`. A working starter is `assets/ui-patterns/skeleton.html`.

## 1. Pick the right waiting state

| Wait | Show |
|---|---|
| Under ~300ms | Nothing new. Keep the old content or the empty frame; a skeleton that flashes for 150ms reads as flicker. Delay showing it by about 200 to 300ms |
| Known shape, 0.3 to ~4s (a list, a table, a card, a profile) | A **skeleton** in the content's own geometry (§ 2) |
| Unknown shape or a single value | A small spinner or a pulsing value slot, inside the control or region that asked |
| A user action that will very likely succeed (like, rename, reorder) | **Optimistic UI:** show the result at once, roll back with an inline error and Undo if it fails |
| Long work (upload, export, import) | Determinate progress with what is happening ("Uploading 3 of 12"), cancel, and the page stays usable |

Once a skeleton is on screen, keep it for at least ~400ms so it resolves rather than blinks.

## 2. The skeleton is the content's own geometry

1. **Each bar sits in the same grid cell as the words it stands for,** at their x-height and about their width, in the same line box, so nothing moves when they arrive: the bar fades as its words fade in, in place. Put the bar and the real text in one cell (`display: grid; > * { grid-area: 1 / 1 }`) or swap a class on the same element; never a separate skeleton tree that is removed and replaced by a differently sized one.
2. **Bar widths vary** row to row (60, 45, 70, 52% of the real text), never one width repeated.
3. **Only the data loads.** The page chrome, the title, the column heads, the filters and the primary button are real from the first frame. A skeleton over the chrome reads as a page that has not loaded at all.
4. **Keep the domain's signature shapes:** an avatar slot is a circle at the avatar's size, a thumbnail slot keeps the thumbnail's ratio, a status pill keeps the pill's height and radius. A list of identical grey lines is generic.
5. **Bars keep their lines' white space, not their line pitch:** a 6px bar and a 5px bar want about 7px between, like the lines they replace.
6. **Rows resolve top to bottom, 60 to 80ms apart, each whole** (avatar, name, amount and status together), so the eye reads down the list once. Never column by column, never random.
7. **The shimmer is faint and slow** (a soft highlight crossing in about 1.6s) and **stops the moment a row resolves.** Under reduced motion there is no shimmer: a static bar at a quieter tone.
8. **Same count, no jump.** Show about as many skeleton rows as the first page of real results will fill; if fewer arrive, the extra skeleton rows fade with the rest and the container's height eases, never snaps.
9. **Refresh goes back through the skeleton in place:** the rows dim back to their bars and resolve again, with the refresh icon turning on the press. Never blank the list first.
10. **Accessible:** the loading region has `aria-busy="true"` while waiting and a polite live message when content arrives ("12 orders loaded"); skeleton bars are `aria-hidden`.

```html
<div class="row" data-ready>                      <!-- data-ready toggles per row -->
  <span class="slot"><i class="sk" style="--w:72%"></i><span class="real">Maya Chen</span></span>
</div>
```

```css
.slot { display: grid; align-items: center; }
.slot > * { grid-area: 1 / 1; }
.sk { height: .5lh; width: var(--w); border-radius: 999px; background: var(--skeleton); position: relative; overflow: hidden;
      transition: opacity 300ms var(--ease-out) calc(var(--i) * 70ms); }
.sk::after { content: ""; position: absolute; inset: 0; translate: -100% 0;
             background: linear-gradient(90deg, transparent, var(--skeleton-shine), transparent); animation: shimmer 1.6s ease-in-out infinite; }
.real { opacity: 0; transition: opacity 300ms var(--ease-out) calc(var(--i) * 70ms + 60ms); }
[data-ready] .sk { opacity: 0; } [data-ready] .sk::after { animation: none; }
[data-ready] .real { opacity: 1; }
@keyframes shimmer { to { translate: 100% 0; } }
@media (prefers-reduced-motion: reduce) { .sk::after { animation: none; } .sk, .real { transition-duration: 1ms; } }
```

## 3. Empty and error states

- **Empty is a designed state, not a missing one.** Say what will be here and the one action that fills it ("No orders yet. Share your store link to get the first one." + the button). The first-run empty state differs from a filtered-to-nothing state, which offers "Clear filters".
- **Error sits where the failure happened,** in the region that failed, with plain words, what still works, and Retry. A failed row keeps its place in the list; a failed page section never takes the whole page down.
- **Offline:** keep showing the last data, mark it stale with when it was fetched, queue writes and say so.
- **Never leave a skeleton running forever.** After a timeout (about 10s) a skeleton becomes the error state with Retry. `check-page.mjs` flags `skeleton` when a skeleton is still visible after the page settles.

## 4. Checks before hand-off

- Throttle the network (DevTools Slow 4G, or a `?delay=1500` flag in the data layer) and watch the load at full speed and at 0.25x: does anything move when the content lands?
- Screenshot the skeleton frame and the loaded frame at the same scroll position and flick between them: the rows, avatar slots and pills should sit in the same places.
- Reduced motion: no shimmer, content still arrives.
- Each data view has loading, empty, error and a small-data state that does not look broken (one row, one point on a chart).
- No demo control ("toggle skeleton") left in the shipped UI; put state previews behind a URL flag (`?state=loading`).
