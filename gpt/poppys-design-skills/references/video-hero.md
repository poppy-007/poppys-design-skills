# Video hero · footage as the first screen

A background video is the right first screen when motion is the product's truth: a place (a hotel's sea, a bakery's ovens), a craft being done, a physical product in use, an event. It is the wrong one when a still says the same thing, when the footage is generic stock (drone over a city, hands on a laptop), or on Operate and Read pages. One video per page, in the hero or one band; everything else is still.

Starter: `assets/ui-patterns/video-hero.html` (poster first, muted autoplay, phone source, scrim, pause control, still for reduced motion, safe areas). Helpers: `assets/motion-core/video.mjs` (`mountVideo`, `fadeLoop`, `scrubVideo`); the starter imports an identical copy next to it (`assets/ui-patterns/video.mjs`), so copy the page, `video.mjs` and the `video/` folder together. Footage: `node <skill-dir>/scripts/images.mjs video "<subject>"` (Pexels or Pixabay when a key is already set, then Wikimedia Commons, then the NASA Image and Video Library; a throttled provider is skipped). Many Commons clips now have only a 480p transcode: the script then marks the pick **preview only** and prints the original to re-encode for the hero. Recipes informed by MotionSites' technique library (its skill code is MIT; its example prompts and media are © MotionSites and are never copied); rewritten for this skill, see `NOTICE.md`.

## The footage

- **Real and specific.** The client's own footage first. Otherwise search for the physical thing (`"espresso pouring close"`, not `"coffee shop"`). Look at every candidate before using it; generic footage is worse than a good photograph.
- **Calm where the copy sits.** Choose a clip with a dark or quiet zone behind the headline, or frame it there (`object-position`). A clip that is busy everywhere needs a heavy scrim, which kills it: pick another clip.
- **6 to 12 seconds, a loop that closes.** If the first and last frames differ, use `fadeLoop` (dip to the ground colour) or render a boomerang (`ffmpeg -i in.mp4 -filter_complex "[0]reverse[r];[0][r]concat=n=2:v=1" out.mp4`).
- **Encode it.** H.264 MP4 with `-movflags +faststart`, no audio track, 1080p at about CRF 26 for desktop (aim under 4 to 6 MB) and a 720p copy for phones (`data-src-small`). A WebM/VP9 source as a second `<source>` is optional. Poster: the first frame as a JPEG/AVIF, which is also the reduced-motion still and the LCP image.

```bash
ffmpeg -i raw.mov -an -vf "scale=1920:-2,fps=30" -c:v libx264 -crf 26 -preset slow -profile:v high -pix_fmt yuv420p -movflags +faststart hero.mp4
ffmpeg -i hero.mp4 -vf "scale=720:-2" -c:v libx264 -crf 28 -preset slow -movflags +faststart hero-720.mp4
ffmpeg -i hero.mp4 -vframes 1 -q:v 4 poster.jpg
```

## The markup (all of it matters)

```html
<section class="vhero">
  <video class="vhero__media" poster="poster.jpg" data-src="hero.mp4" data-src-small="hero-720.mp4"
         autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>
  …copy…
  <button class="vhero__pause" aria-pressed="false" aria-label="Pause background video">…</button>
</section>
```

- `muted autoplay loop playsinline` are all required for autoplay on iOS; `mountVideo` also sets them as properties.
- The section's background is the ground colour and the poster is set, so nothing flashes before the first frame.
- **A pause button**, always: moving content that lasts more than 5 seconds needs one (WCAG 2.2.2). Bottom corner, 44px, quiet.
- `aria-hidden="true"` on a decorative video; if the footage carries meaning, give it a caption track and drop `aria-hidden`.
- Reduced motion and Save-Data: `mountVideo` keeps the poster as a still and downloads nothing more.
- Off-screen and hidden tabs pause (IntersectionObserver, `visibilitychange`).
- `min-height: 100svh` (with a `100vh` line above), never `100vh` alone: phones crop it under the URL bar ([phone feel](mobile-native.md)).

## Keeping the copy legible

Pick one, keep it subtle, and check contrast on the darkest and lightest frame (pause the video at both and run `check-page.mjs`, which can't measure text over video and warns about it):

1. **No scrim**: copy placed where the frame is naturally dark. Strongest when the footage allows it.
2. **Directional scrim**: a gradient from the copy's side only (`linear-gradient(90deg, ground 0%, ground/55% 38%, transparent 70%)`), plus a bottom fade into the page colour so the next section starts without a seam. Use many stops or an eased gradient; a two-stop gradient bands.
3. **Progressive blur**: `backdrop-filter: blur(24px)` masked from the bottom (`mask-image: linear-gradient(to top, #000, transparent 45%)`) for bottom-anchored titles that must keep the footage's colours. Heavy on low-end phones; use one layer there.
4. **Flat dim** at 20 to 45% only for a reused clip behind a CTA band or footer.

The scrim colour is the exact page ground, never a different black, or the seam shows.

## Phones

Below about 720px, either re-aim the crop (`object-position: 62% center` toward the subject) with a bottom-up scrim, or move the video into the flow as a 1:1 or 4:5 block under the copy, which avoids text over busy footage altogether. Serve the 720p file. Test at 390 × 844 and in landscape.

## Variations (add-on, one per page)

- **Delayed reveal**: the poster or ground holds while the headline enters, then the video fades in (`mountVideo(v, { revealDelay: 1200 })`).
- **Fade loop / playlist**: `fadeLoop(video, { playlist: [...] })` dips to the ground between clips or loops; a mood switcher with 3 to 5 clips is the heavy version, preload only the next one.
- **Pointer-scrubbed**: a turntable or head-turn clip follows the pointer on desktop (`scrubVideo(v, { mode: "pointer" })`); encode with a keyframe every 2 frames (`-g 2`) or seeking stutters. Touch keeps the normal loop.
- **Scroll-scrubbed**: a transformation clip tied to scroll through a tall pinned section (`scrubVideo(v, { mode: "scroll", target: section })`). For long or high-resolution sequences, export frames to WebP and draw them to a canvas instead; video seeking is too coarse on some browsers. Always pair with a static fallback.

## Check before hand-off

- LCP is the poster (preload it if it isn't the first image) and the page is usable before the video loads.
- Pause works, the visitor's pause survives scrolling away and back, reduced motion shows a still.
- The page stays under budget: one hero video, nothing autoplaying further down.
- `check-page.mjs` at 390 and 1440: 0 FAIL; the text-over-image WARN is answered by the scrim choice above, checked on paused frames.
