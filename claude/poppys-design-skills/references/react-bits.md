# React Bits

React Bits (https://reactbits.dev, by David Haz) has 239 free animated React components and 200 interface sounds. The bundled index lists all of them (`refs.mjs ui find "<words>" --lib react-bits`), and `refs.mjs ui get` fetches the code from the official registry: reactbits.dev first, then the GitHub mirror.

## When to use one

Use a React Bits piece when it is the right mechanism for the brief and you will restyle it into the brief's world. Don't use one because it looks impressive. The [design floor](design-floor.md) still applies: one heavy background per view, no gradient text by reflex, and the signature interaction is still yours to author.

- **Good fits:** text reveals (SplitText, BlurText, ScrollReveal), a counter (CountUp), a logo marquee (LogoLoop), a magnetic action (Magnet), a calm shader background behind a hero (Aurora, Silk, Grainient), hover polish (GlareHover, StarBorder), interface sounds.
- **Weigh first:** 112 of the 239 components run WebGL. Five components came to 151 KB gzipped in a test build. Run the page through `check-page.mjs` and look at the frame budget before you keep a second effect.
- **Never:** React Bits Pro (pro.reactbits.dev). It is paid, and `get` only reaches the free registry. Never ship the components as a pack, template or port for others to download. That breaks the licence.

## Licence

MIT + Commons Clause. You may copy, change and ship any free component or sound in your own (or a client's) site, app or product, including paid ones. You may not sell, sublicense or redistribute the components themselves, alone, in a bundle or as a port. `get` writes a credit line at the top of each file: keep it.

## Get it into a React project

```
node <skill-dir>/scripts/refs.mjs ui show react-bits/SplitText     # what it is, deps, docs page
node <skill-dir>/scripts/refs.mjs ui get react-bits/SplitText --out src/components/SplitText
npm i gsap @gsap/react                                              # get prints the exact list
```

- `get` picks the variant from the project. It uses TS with a `tsconfig.json` and TW when Tailwind is set up, otherwise JS and CSS. You can force one with `--variant JS-CSS|JS-TW|TS-CSS|TS-TW`, or pass `--project <dir>` when you run it from elsewhere.
- The registry install also works: `npx shadcn@latest add https://reactbits.dev/r/SplitText-TS-TW`. It needs a `components.json` (without one it stops at a setup prompt) and network access to ui.shadcn.com. `get` needs neither.
- Every file already starts with `'use client'`. Read the props it declares and the docs page (`ui show` prints it) before using it. Change the source when the props don't do what the brief needs.
- 223 of 239 handle `prefers-reduced-motion` on their own. Check the rest yourself: GradualBlur, PixelTrail, Ribbons, BorderGlow, BubbleMenu, CurvedInput, DomeGallery, GlassSurface, LineSidebar, OptionWheel, StaggeredMenu, BranchedMenu, FuseButton, GlideSelect, VoicePill, ColorBends.
- **Known trap:** SplitText's default `rise` effect sets `overflow: hidden` on the line. With a tight line height (`leading-none`, `line-height: 1`), it clips the descenders of g, j, p and y. Give the heading a line height of 1.1 or more, or use a `mask`/`fade` effect.

## Port to plain HTML

The pages this skill builds are usually plain HTML. React Bits is React, but 140 components have no npm dependencies. Each of those is one effect inside a `useEffect`, with refs and a canvas or a few elements. These port well. Get the simplest source with `--html`, which picks JS-CSS and drops `'use client'`:

```
node <skill-dir>/scripts/refs.mjs ui find "aurora background" --stack html   # --stack html includes the no-dependency React Bits pieces
node <skill-dir>/scripts/refs.mjs ui get react-bits/Aurora --html --out src/fx
```

Then turn it into a module with `mount(el, options)` that returns `{ destroy, update }`. This was tested on Aurora: the result looked the same as the React version, and `destroy` removed everything.

1. Delete the `react` import and the `import './X.css'` line. Paste that CSS into the page's stylesheet, and swap its colours and durations for tokens.
2. `const X = ({ a = 1, … }) => {` becomes `export function mountX(el, { a = 1, … } = {}) {`. Keep every default.
3. Replace each `useRef(null)` that points at JSX with a real element. Create it with `document.createElement`, give it the class and attributes the JSX had, and append it to `el`. Replace other refs with `{ current: … }`.
4. The main `useEffect(() => { … return cleanup; }, [])` becomes an IIFE: `const cleanup = (() => { … })();`. Its body doesn't change, so pointer, resize, IntersectionObserver and reduced-motion handling all carry over.
5. A `useEffect` without deps that pokes a ref (for example `wakeRef.current?.()`) becomes `update(newOptions)`. That function writes into the settings object and calls the same function.
6. Return `{ destroy() { cleanup?.(); /* remove created nodes */ }, update }`. Delete the JSX.
7. **With dependencies:** load GSAP and its plugins (SplitText, ScrollTrigger) through the import map in [Motion Lab](motion-lab.md), and add an entry for each plugin the component imports. Replace `useGSAP` with `gsap.context()` and call `ctx.revert()` in `destroy`. Port `motion` (Framer Motion) animations to GSAP or WAAPI. Load `ogl` or `three` as ES modules, as `three-stage.mjs` does. Components built on `@hugeicons`, `matter-js` or `@react-three/*` are rarely worth porting: write your own version from the idea.
8. Run `check-page.mjs` on the page. The effect still needs a static fallback that keeps the content, and the page must work without JavaScript.

## Sounds

There are 200 short UI sounds (taps, toggles, notifications, success and error sounds, whooshes). Each one is a recipe of about 1 KB, rendered live by a 33 KB Web Audio engine, with no audio files. Search them with `refs.mjs ui find "<word>" --lib react-bits --cat sound`.

```
node <skill-dir>/scripts/refs.mjs ui get react-bits/SoundCoin --out src/sounds          # React: useSound(coin)
node <skill-dir>/scripts/refs.mjs ui get react-bits/SoundCoin --html --out sounds       # plain page: engine without React
```

```html
<script type="module">
  import { playSound, setSoundMuted } from './sounds/react-bits-sound.js';
  import coin from './sounds/coin.js';
  addButton.addEventListener('click', () => playSound(coin));
</script>
```

- Only play sounds after a user gesture. Keep them quiet and rare, and give the user a mute switch (`setSoundMuted(true)`) that persists. Sound should confirm an action; it should never be the only feedback.
- Our own `assets/render-core/sound.mjs` is still the choice for scene-linked audio. Use React Bits recipes for interface sounds.
