// Background video for heroes and bands (references/video-hero.md). No dependencies.
//   import { mountVideo, fadeLoop, scrubVideo } from "./video.mjs";
//   mountVideo(document.querySelector(".vhero video"));            // autoplay muted loop, poster first, pause off-screen
//   fadeLoop(video, { playlist: ["a.mp4", "b.mp4"] });             // dip to the ground colour instead of a hard loop cut
//   scrubVideo(video, { mode: "pointer" | "scroll", target });     // the clip follows the pointer or the scroll
// Every helper returns a cleanup function. Reduced motion: the poster (or first frame) stays as a still.
// Recipes informed by MotionSites' technique library (skill code MIT); written for this skill.

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const saveData = () => navigator.connection?.saveData === true;

// Picks the right source for the screen: <video data-src="hero-1080.mp4" data-src-small="hero-720.mp4">.
function pickSource(video) {
  const small = video.dataset.srcSmall, big = video.dataset.src;
  if (small && matchMedia("(max-width: 768px)").matches) return small;
  return big || video.querySelector("source")?.src || video.getAttribute("src") || video.currentSrc || small; // a <source> child is the desktop file
}

export function mountVideo(video, { revealDelay = 0, pauseOffscreen = true, onReady } = {}) {
  if (!video) return () => {};
  video.muted = true; video.defaultMuted = true; video.playsInline = true; // all required for iOS autoplay
  video.setAttribute("muted", ""); video.setAttribute("playsinline", "");
  const ready = () => setTimeout(() => { video.classList.add("is-ready"); onReady?.(video); }, revealDelay);
  if (reduced() || saveData()) { // a still: the poster stays, nothing downloads beyond metadata
    video.removeAttribute("autoplay"); video.preload = "metadata"; video.classList.add("is-ready", "is-still");
    const src = pickSource(video); if (src && !video.getAttribute("src")) video.src = src;
    return () => {};
  }
  const src = pickSource(video); if (src && video.getAttribute("src") !== src) video.src = src;
  if (video.readyState >= 2) ready(); else video.addEventListener("loadeddata", ready, { once: true });
  const play = () => video.play().catch(() => video.classList.add("is-still")); // refused (low-power mode): poster remains
  play();
  let io = null;
  if (pauseOffscreen && "IntersectionObserver" in window) {
    io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : video.pause()), { threshold: 0.05 });
    io.observe(video);
  }
  const vis = () => (document.hidden ? video.pause() : play());
  document.addEventListener("visibilitychange", vis);
  return () => { io?.disconnect(); document.removeEventListener("visibilitychange", vis); video.removeEventListener("loadeddata", ready); };
}

// Manual loop: fade out just before the end, a short beat of ground colour, restart (or next clip), fade in.
// Hides the jump a native `loop` shows when the first and last frames differ.
export function fadeLoop(video, { fadeMs = 500, lead = 0.55, gapMs = 100, playlist = null } = {}) {
  if (!video || reduced()) { if (video) video.style.opacity = "1"; return () => {}; }
  let raf = 0, timer = 0, out = false, i = 0;
  const fade = (to, ms = fadeMs) => {
    cancelAnimationFrame(raf);
    const from = parseFloat(video.style.opacity) || 0, t0 = performance.now();
    const tick = (now) => { const p = Math.min((now - t0) / ms, 1); video.style.opacity = String(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  };
  const start = () => { out = false; video.play().catch(() => {}); fade(1); };
  const onTime = () => { const left = video.duration - video.currentTime; if (!out && left > 0 && left <= lead) { out = true; fade(0); } };
  const onEnd = () => {
    cancelAnimationFrame(raf); video.style.opacity = "0";
    timer = setTimeout(() => { if (playlist?.length > 1) { i = (i + 1) % playlist.length; video.src = playlist[i]; } else { video.currentTime = 0; start(); } }, gapMs);
  };
  video.loop = false; video.style.opacity = "0";
  if (playlist?.length) video.src = playlist[0];
  video.addEventListener("loadeddata", start); video.addEventListener("timeupdate", onTime); video.addEventListener("ended", onEnd);
  if (video.readyState >= 2) start();
  return () => { cancelAnimationFrame(raf); clearTimeout(timer); video.removeEventListener("loadeddata", start); video.removeEventListener("timeupdate", onTime); video.removeEventListener("ended", onEnd); };
}

// The clip's time follows the pointer across `target` (desktop, fine pointer) or the scroll through `target`.
// Pointer mode needs a clip encoded with a keyframe every few frames (ffmpeg -g 2) or seeking stutters.
// Touch devices and reduced motion keep the normal muted loop (pointer) or the poster (scroll).
export function scrubVideo(video, { mode = "pointer", target = video?.parentElement, smooth = 0.12 } = {}) {
  if (!video || !target) return () => {};
  if (mode === "pointer" && !matchMedia("(hover: hover) and (pointer: fine)").matches) return mountVideo(video);
  if (reduced()) { video.pause(); return () => {}; }
  video.muted = true; video.playsInline = true; video.pause(); video.removeAttribute("autoplay");
  let want = 0, have = 0, raf = 0, alive = true;
  const loop = () => {
    if (!alive) return;
    if (video.duration) { have += (want - have) * smooth; if (Math.abs(video.currentTime - have * video.duration) > 1 / 30 && !video.seeking) video.currentTime = have * video.duration; }
    raf = requestAnimationFrame(loop);
  };
  const onMove = (e) => { const r = target.getBoundingClientRect(); want = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
  const onScroll = () => { const r = target.getBoundingClientRect(), span = r.height - innerHeight; want = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0; };
  if (mode === "pointer") target.addEventListener("pointermove", onMove); else { addEventListener("scroll", onScroll, { passive: true }); onScroll(); }
  raf = requestAnimationFrame(loop);
  return () => { alive = false; cancelAnimationFrame(raf); target.removeEventListener("pointermove", onMove); removeEventListener("scroll", onScroll); };
}
