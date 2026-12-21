# UI sound · add-on

Small sounds on clicks, toggles, success and errors make a product feel physical. They are an **add-on**: use them only when the brief or the user asks for sound, or when the product is itself about sound, play or tactility (a game, a music tool, a toy-like configurator). A marketing page, a clinic or a law firm stays silent.

The sounds are Bencho's 30 interface sounds (MIT, by Lorenzo Cabra, [github.com/cabralorenzo/bencho](https://github.com/cabralorenzo/bencho)), synthesised with the Web Audio API: no audio files, a few hundred bytes each. A plain-JS copy is in `assets/vendor/bencho-sounds/sounds.mjs` with its LICENSE (two sounds, Beacon and Plop, are rebuilt from cuelume by Daniel Belyi, MIT; the notice is in the same file). The wrapper `assets/motion-core/ui-sound.mjs` adds the rules below. Bencho Pro sounds, the Bencho name and its goat mark are never used.

## Rules

1. **Off by default.** Sound starts only after the visitor presses a visible toggle (a speaker icon button with `aria-pressed`). Browsers block audio before a gesture anyway; never try to work around that.
2. **Remember the choice.** The wrapper stores it in `localStorage`; a visitor who turned sound on keeps it on the next page.
3. **One sound per role, the whole site.** Pick from the table and keep it. Five different clicks is noise, not character.
4. **Only for events the user caused**, plus at most one notification sound for something they are waiting on. Never on hover, scroll, page load, or every keystroke.
5. **Quiet.** Volume 0.4 to 0.7 of the designed level. The sound confirms; it never announces.
6. **Never the only feedback.** Every sound has a visual state change too (press, check, toast). Deaf users, muted laptops and the default-off state all depend on it.
7. **Match the motion.** The sound starts with the press (`pointerdown` or `click`), not when an animation ends. A success sound plays when the success state appears.
8. **Rising rows.** For a row of items toggled one after another, raise the pitch a little each step (`pitch: 1 + i * 0.06`) rather than switching sounds.

| Role | Sounds | Typical use |
|---|---|---|
| Select | `tick`, `glint`, `clack` | choosing a chip, a tab, a size |
| Toggle | `latch` | switches, the sound toggle itself |
| Success | `paid`, `landed` | purchase, save, sent |
| Error | `buzz`, `bump` | invalid input, refused action |
| Notify | `beacon`, `perk`, `hail` | a finished job the user was waiting on |
| Move | `whisk`, `glide`, `step`, `drift`, `toss` | drawer open, step forward, card thrown |
| Remove | `crinkle`, `plop` | delete, dismiss, clear |
| System | `hush`, `purr`, `boot`, `drone` | app start, quiet confirmations |

## Use

```html
<button id="sound" class="icon-btn" aria-label="Sound" aria-pressed="false"><!-- speaker icon --></button>
<script type="module">
  import { createUISound } from "./motion-core/ui-sound.mjs";   // copy motion-core/ui-sound.mjs and vendor/bencho-sounds/
  const sound = createUISound({ toggle: document.querySelector("#sound"), volume: 0.6 });
  sound.bind(document.querySelector("#add"), "landed");
  document.querySelectorAll(".size").forEach((b, i) => b.addEventListener("click", () => sound.play("tick", { pitch: 1 + i * 0.06 })));
</script>
```

Keep the import path relative to where you copy the two files (`ui-sound.mjs` imports `../vendor/bencho-sounds/sounds.mjs`). In React, call `createUISound` once in an effect and `destroy()` on unmount. `schedule()` in `sounds.mjs` can render a sound into an `OfflineAudioContext` when a WAV file is needed.

## Bencho blocks

Bencho's 44 free React blocks (hover, drag, swipe, press, type and select interactions such as Like, Dock, Signature pad, Slide to confirm, One-time code, Pull to refresh) are indexed as `bencho/<folder>`. `node <skill-dir>/scripts/refs.mjs ui get bencho/<folder> --out src/components/<folder>` fetches the block's files from GitHub with a credit line; most need `framer-motion` and `lucide-react`, which `ui show` lists. Picture blocks ship with grey placeholders (Bencho's photographs are not covered by its licence): fill them with the project's own images. Restyle each block to the page's tokens; a block's own palette never ships.
