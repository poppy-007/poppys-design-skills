import { gsap, ScrollTrigger } from "./runtime.mjs";
import { clamp, reduced } from "./motion.mjs";
export const scrollFraction = (scroller) =>
  clamp(
    scroller.scrollTop /
      Math.max(1, scroller.scrollHeight - scroller.clientHeight),
  );
export function bindScroll(scroller, update) {
  let frame = 0,
    last = 0,
    prev = scroller.scrollTop;
  function render(now = performance.now()) {
    frame = 0;
    const position = scroller.scrollTop;
    const velocity = last
      ? ((position - prev) / Math.max(1, now - last)) * 1000
      : 0;
    prev = position;
    last = now;
    update(scrollFraction(scroller), reduced() ? 0 : velocity);
  }
  const request = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };
  scroller.addEventListener("scroll", request, { passive: true });
  const resize = new ResizeObserver(request);
  resize.observe(scroller);
  if (scroller.firstElementChild) resize.observe(scroller.firstElementChild);
  render();
  return {
    render,
    dispose() {
      scroller.removeEventListener("scroll", request);
      resize.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
export function scrub(
  scroller,
  trigger,
  target,
  properties,
  { pin = false, end = "bottom bottom", snap = false } = {},
) {
  const context = gsap.context(() => {});
  let animation;
  context.add(() => {
    animation = gsap.to(target, {
      ...properties,
      ease: "none",
      scrollTrigger: {
        scroller,
        trigger,
        start: "top top",
        end,
        scrub: true,
        pin,
        snap: reduced() ? false : snap,
        invalidateOnRefresh: true,
      },
    });
  });
  return {
    animation,
    trigger: animation.scrollTrigger,
    refresh() {
      animation.scrollTrigger.refresh();
    },
    dispose() {
      context.revert();
    },
  };
}
export function stickyChapters(scroller, chapters, onFrame) {
  const total = chapters.length;
  return bindScroll(scroller, (p, v) => {
    const scaled = p * (total - 1),
      index = Math.min(total - 1, Math.floor(scaled));
    const local = scaled - index;
    onFrame({
      p,
      v,
      index,
      local,
      from: chapters[index],
      to: chapters[Math.min(index + 1, total - 1)],
    });
  });
}
export function nativeScrollAnimation(element, scroller, keyframes) {
  if (typeof ScrollTimeline === "function") {
    const timeline = new ScrollTimeline({ source: scroller, axis: "block" });
    const animation = element.animate(keyframes, {
      timeline,
      fill: "both",
      easing: "linear",
    });
    return {
      kind: "ScrollTimeline",
      dispose() {
        animation.cancel();
      },
    };
  }
  const animation = element.animate(keyframes, {
    duration: 1000,
    fill: "both",
  });
  animation.pause();
  const binding = bindScroll(
    scroller,
    (p) => (animation.currentTime = p * 1000),
  );
  return {
    kind: "JS fallback",
    dispose() {
      binding.dispose();
      animation.cancel();
    },
  };
}
export function scrollToChapter(scroller, fraction) {
  return gsap.to(scroller, {
    scrollTo: {
      y: clamp(fraction) * (scroller.scrollHeight - scroller.clientHeight),
      autoKill: true,
    },
    duration: reduced() ? 0 : 0.55,
    ease: "power2.inOut",
  });
}
export function velocitySkew(target, { limit = 18 } = {}) {
  const set = gsap.quickTo(target, "skewY", {
    duration: 0.28,
    ease: "power3.out",
  });
  let timer;
  return {
    update(velocity) {
      set(clamp(velocity * 0.012, -limit, limit));
      clearTimeout(timer);
      timer = setTimeout(() => set(0), 100);
    },
    finish() {
      set.tween.progress(1);
    },
    dispose() {
      clearTimeout(timer);
      set.tween.kill();
      gsap.set(target, { skewY: 0 });
    },
  };
}
