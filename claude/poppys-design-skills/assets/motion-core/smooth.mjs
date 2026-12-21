// Smooth scroll with Lenis, wired the way that doesn't break.
// Works in a plain HTML page (classic <script> globals) and in a bundled app
// (pass the imports). No dependency on runtime.mjs.
//
//   <link rel="stylesheet" href="vendor/lenis/lenis.css">
//   <script src="vendor/lenis/lenis.min.js"></script>
//   <script src="vendor/gsap.min.js"></script>             (optional)
//   <script src="vendor/ScrollTrigger.min.js"></script>    (optional)
//   <script type="module">
//     import { smoothScroll } from "./smooth.mjs";
//     const smooth = smoothScroll();          // picks the one driver for you
//   </script>
//
// Rules it enforces (references/smooth-scroll.md):
//   1. exactly one frame driver: the GSAP ticker when GSAP is present, else
//      Lenis's own autoRaf, else a Tempus callback at order -1
//   2. ScrollTrigger updates from Lenis's scroll event, lagSmoothing(0)
//   3. reduced motion is respected (Lenis keeps running so scroll sync works)
//   4. anchors glide and honour scroll-padding-top; modals stop the page via
//      autoToggle; link clicks stop inertia
//   5. the instance is exposed as window.__lenis so check-page can verify it

export function smoothScroll({
  Lenis = globalThis.Lenis,
  gsap = globalThis.gsap,
  ScrollTrigger = globalThis.ScrollTrigger,
  tempus = null, // { add(cb, { order }) } -> returns an unsubscribe function
  options = {},
  expose = true,
} = {}) {
  if (!Lenis) return null; // native scroll stays; nothing else depends on Lenis

  const external = !!(tempus || gsap);
  const lenis = new Lenis({
    anchors: true,
    autoToggle: true,
    stopInertiaOnNavigate: true,
    ...options,
    autoRaf: !external,
  });

  const cleanups = [];
  let driver = "autoRaf";

  if (tempus) {
    driver = "tempus";
    // Lenis moves the page first; anything that reads lenis.scroll to draw
    // (WebGL, followers, GSAP) must use a higher order.
    // Tempus order: Lenis -1, WebGL render 1, scroll followers 2, GSAP 10
    cleanups.push(tempus.add(({ time }) => lenis.raf(time), { order: -1 }));
  } else if (gsap) {
    driver = "gsap";
    const tick = (time) => lenis.raf(time * 1000); // ticker seconds -> ms
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    cleanups.push(() => gsap.ticker.remove(tick));
  }

  if (ScrollTrigger) {
    cleanups.push(lenis.on("scroll", ScrollTrigger.update));
    // fonts and images change the page height after load
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    addEventListener("load", refresh, { once: true });
  }

  if (expose) globalThis.__lenis = lenis;

  return {
    lenis,
    driver,
    /** Read scroll state every frame without layout reads. */
    onScroll(fn) {
      const off = lenis.on("scroll", fn);
      cleanups.push(off);
      return off;
    },
    /** Scroll to a number, selector, element or 'top' | 'bottom'. */
    to(target, opts) {
      lenis.scrollTo(target, opts);
    },
    /** Freeze the page behind a modal, drawer or menu. */
    pause() {
      lenis.stop();
    },
    resume() {
      lenis.start();
    },
    /**
     * Page transition for a client-side router or a view transition:
     *   await smooth.transition(async () => { ...leave, swap the page... })
     * Gestures are blocked for its length; the running glide is stopped right
     * before the page is moved, so Lenis can't drag it back.
     */
    async transition(swap, { scrollTo = 0 } = {}) {
      lenis.lock?.();
      try {
        await swap();
        if (lenis.reset) lenis.reset();
        if (scrollTo !== null) {
          if (lenis.reset) window.scrollTo(0, scrollTo);
          else lenis.scrollTo(scrollTo, { immediate: true, force: true });
        }
      } finally {
        lenis.unlock?.();
      }
    },
    /** Call from a popstate listener so back and forward keep their position. */
    syncAfterHistory() {
      lenis.reset?.();
    },
    destroy() {
      for (const off of cleanups.splice(0)) off?.();
      lenis.destroy();
      if (globalThis.__lenis === lenis) delete globalThis.__lenis;
    },
  };
}

/**
 * Pin with CSS, not JavaScript. Returns 0..1 progress through a sticky
 * chapter from a cached rect, so the per-frame callback does no layout reads.
 *   const chapter = stickyProgress(smooth, document.querySelector('.chapter'),
 *     (p) => art.style.transform = `translateX(${-p * 60}%)`)
 */
export function stickyProgress(smooth, section, update) {
  let top = 0;
  let length = 1;
  const measure = () => {
    const r = section.getBoundingClientRect();
    top = r.top + smooth.lenis.scroll;
    length = Math.max(1, section.offsetHeight - innerHeight);
  };
  const ro = new ResizeObserver(measure);
  ro.observe(section);
  measure();
  let last = -1;
  const off = smooth.onScroll(({ scroll }) => {
    const p = Math.min(1, Math.max(0, (Math.round(scroll) - top) / length));
    if (p === last) return; // skip the write when nothing changed
    last = p;
    update(p);
  });
  update(Math.min(1, Math.max(0, (Math.round(smooth.lenis.scroll) - top) / length)));
  return () => {
    off();
    ro.disconnect();
  };
}
