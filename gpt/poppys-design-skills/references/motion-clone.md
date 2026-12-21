# Motion clone · rebuild how a reference moves, and prove it

When the user points at an animation ("make our hero enter like this site", "this toggle from the gif", "the first 3 seconds of this video") the deliverable is code that moves the same way plus the numbers that show it. Not "it looks about right". This is the motion half of match mode; `match.mjs` covers the still composition. Workflow informed by Reanimate (MIT, [github.com/NiazMorshed2007/reanimate](https://github.com/NiazMorshed2007/reanimate)), rewritten for this skill; see `NOTICE.md`.

## 1. Scope (three lines, before any capture)

- **Target:** exactly what to clone (URL + selector, a time range of a video, "the toggle in the gif"). Clone that, not the rest of the page.
- **Destination:** where the code goes and in what stack; use the animation library the project already has.
- **Fidelity:** *motion-faithful* (default: trigger, order, stagger, every timing within ±80ms, easing family, direction and distance relative to element size; copy, colours, fonts and images are the project's own), *pixel-faithful* (only when the user says exact or 1:1; fonts, sizes, colours and spacing too) or *mixed* (cloned parts plus named additions).

The project's own subject, copy and brand always replace the reference's. Cloning motion is fine; copying someone's text, images, logo or illustrations is not.

## 2. Capture the reference

- **Website:** `node <skill-dir>/scripts/frames.mjs track <url> --track ".hero h1,.hero p,.hero .cta" --trigger load|scroll|hover|click --target "<selector>" --duration 2000 --out .iwm/motion/ref` records every tracked element every frame (position, size, opacity, scale, rotation) from the trigger and writes `track.json`, a frame sheet and `spec.md` with start, duration, from → to and the best-fitting easing for each property. When the page uses CSS or WAAPI animations, also read their declared durations and easings in DevTools (`document.getAnimations()`); declared values beat fitted ones.
- **Video or gif:** `frames.mjs video clip.mp4 --fps 15 --start 0 --end 3 --crop 800:600:120:80` writes frames and labelled sheets (needs ffmpeg). Read every sheet: for each element, the first frame where it changes, the last, and whether it overshoots.
- **Lottie, Rive or a prototype export:** the file is the spec; read its keyframes instead of re-deriving them from pixels.
- **Canvas or WebGL:** the DOM track can't see inside a canvas; read the frames, and the shader source and uniforms if the page exposes them. Capture both sides with the same seed where the scene is random.

## 3. Write the spec

`spec.md` is the contract: one row per element per property with trigger, start, duration, from → to and easing. Stagger is the difference between sibling start times. Add the static facts the motion depends on: element sizes, transform origins, overflow clipping, z-order. A row with a "?" means the frames haven't been read yet.

## 4. Build

Implement in the project's stack ([motion craft](motion-craft.md) for curves and tokens, [GSAP engineering](gsap-engineering.md) for timelines). Keep the DOM roles close to the reference so the same selectors (or equivalents) can be tracked. A spring that overshoots in the reference stays a spring; tune it by overshoot and settle time, not by duration. Keep the reduced-motion path: the end state, shown at once.

## 5. Verify, fix, repeat

Capture the clone with the exact same command, changing only the URL and `--out .iwm/motion/clone-1`, then `frames.mjs compare .iwm/motion/ref/track.json .iwm/motion/clone-1/track.json` prints start and duration differences and easing family per row, PASS within ±80ms. Look at both sheets side by side every round; the numbers say something is off, the sheets say what. Change the smallest thing the evidence points at and capture again. Expect 2 to 5 rounds. If a row still fails after five, report it with its numbers and the reason (a missing font, a shader you may not copy, an approximated spring) instead of loosening the tolerance.

## Pitfalls

- Different size, crop or trigger between reference and clone: fix the capture before touching code.
- Judging from the first and last frames: the easing lives in the middle frames.
- A reference captured warm and a clone captured cold (fonts, images): wait the same way on both.
- Scroll-driven motion is a function of scroll position, not time: capture both with the same `--trigger scroll --duration`.
- Screen recordings carry a cursor, browser chrome and compression noise: crop them out.

## Report

Fidelity level, what was cloned and what was added, where the code is and how to trigger it, the last `compare` table, the two sheets, and every remaining deviation with its number and reason.
