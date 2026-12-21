# 20 references — dynamic favicons and browser tab state

Checked 2026-12-19. Prior browser testing verified several real favicon experiments. This list adds source and platform techniques for actually authoring theme-responsive icons, progress, tiny simulations and state changes. Prefer incremental meaningful updates, preserve initial icon and stop unused animation. See [shared color/favicon recipes](../interaction-recipes.md#dynamic-color-theming-and-favicon).

| Rank | Reference | Mechanism and exercise |
|---:|---|---|
| 1 | [Jellico](https://jellico.vercel.app/) · [public-code analysis](../browser-study.md#jellico--primary-reference) | Regenerates an SVG icon from the active jelly palette; parent identity, DOM and canvas share state. Test a custom generated icon at each settled theme. |
| 2 | [Favicon.im animated live demo](https://favicon.im/en/blog/animated-favicon-live-demo) | Worker/OffscreenCanvas generates PNG frames and sends data to the link; progress, badges and restore. Prior live-tested. Use task-driven cadence rather than running its very high demo rate by default. |
| 3 | [Super Favicon source](https://github.com/onishi/super-favicon) | Small game/animation rendered in tiny pixel canvas, downsampled tab playback and expanded companion view. Preserve readable state and separate simulation clock. |
| 4 | [Animating favicons with Canvas — 2026](https://perttu.dev/articles/animating-favicon-with-canvas) | Live loader, progress pie and pulse with hidden 32px canvas and data URLs. Build a meaningful status icon using a discrete or bounded animation clock. |
| 5 | [Studiogusto creator case](https://tympanus.net/codrops/2023/04/25/case-study-studiogusto/) | Branded idle favicon and title behavior paired with site state. Prior browser visit observed idle title `Zzzz` and restoration. Design idle/awake transitions with explicit timer cleanup. |
| 6 | [Random Colour / Faviconner](https://studio.yeahright.org/_projects/faviconner/) | Per-page RGB-derived PNG icons via server generation. Map the same theme selection into icon, page and metadata. Prior page refresh tested. |
| 7 | [Color Name — red](https://www.color-name.com/red.color) | Page-specific percent-encoded SVG icon using contextual color. Previous browser/HTML evidence verified red and blue pages. Build an original dynamic color token icon. |
| 8 | [FlappyFavi](https://mewtru.com/flappyfavi) | Playable micro-game inside browser icon. Prior test observed changing icon payload after keyboard start. Use 16–32px readable silhouettes and a companion accessible scene. |
| 9 | [FavIconX](https://nicolasbize.com/faviconx/) | Live progress and color effects in tab. Prior testing included actual progress, icon animation and reset. Connect to legitimate app progress and restore on completion. |
| 10 | [Aymkdn animated-favicon](https://github.com/Aymkdn/animated-favicon) | Canvas animation built in worker and delivered as PNG data to the main document. Inspect communication and resource cleanup, account for browser throttling. |
| 11 | [Favoritos](https://github.com/webistomin/favoritos) | Public favicon animation/progress utilities, tab-change behavior and badges. Study different state-specific draws and original-icon restoration. |
| 12 | [Favico.js](https://github.com/ejci/favico.js) | Source for badge, image and animation overlays. Extract sizing/composition principles and verify compatibility before using an older package. |
| 13 | [Tinycon](https://github.com/tommoor/tinycon) | Favicon notification overlays and title fallback. Build concise update counts with accessible on-page equivalents. |
| 14 | [Favicon Dino game](https://github.com/mashpoe/favicon-dino-game) | Small playable game and canvas-to-icon pipeline. Use as a technical reference for original tiny real-time artwork with bounded updates. |
| 15 | [Thomas Steiner — adaptive SVG favicon](https://blog.tomayac.com/2019/09/21/prefers-color-scheme-in-svg-favicons-for-dark-mode-icons/) | Embedded SVG CSS media queries for light/dark browser preference. Test tab appearance in actual system themes. |
| 16 | [Having fun with SVG favicons — 2026](https://mina86.com/2026/fun-with-svg-favicons/) | SVG-native color preference and animation experiments. Verify dynamic behavior across browsers; distinguish an SVG's animation from browser tab refresh behavior. |
| 17 | [HTML link element — MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/link) | Icon relationships, size and media/type attributes. Maintain a designated managed favicon link and static fallback where appropriate. |
| 18 | [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) | Observe whether tab is visible and suspend expensive visual work. Use for awake/idle favicon states and throttled status updates. |
| 19 | [HTMLCanvasElement.toDataURL](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toDataURL) | Serialize tiny image frame to PNG; handle origin-clean canvas requirements. Avoid high resolution or unnecessary serialization. |
| 20 | [OffscreenCanvas.convertToBlob](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas/convertToBlob) | Async bitmap encoding for worker-based renderers. Build a bounded frame pipeline, avoid unbounded blobs and send completed frames only when needed. |

## Transfer into the skill

Choose a static generated SVG when icon identity/color changes only at state boundaries. For drawing/animation, use a small pixel canvas, a modest cadence, cleanup and reset. Link icon, title and visual UI to actual state. Test the `href` and real tab strip independently when possible; an in-page preview alone is insufficient. SVG media queries, animated GIF and background updates vary by browser; supply an ordinary fallback. The icon should remain recognizable at 16px.
