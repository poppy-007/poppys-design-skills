import { gsap } from "./runtime.mjs";
import { bindScroll } from "./scroll.mjs";
import { reduced, clamp } from "./motion.mjs";
import { createFragmentRenderer } from "../creative-core/webgl2.mjs";
export function viewReveal(element, scroller) {
  if (typeof ViewTimeline === "function") {
    const animation = element.animate(
      [
        { opacity: 0.1, transform: "scale(.65)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      {
        timeline: new ViewTimeline({ subject: element, axis: "block" }),
        rangeStart: "entry 0%",
        rangeEnd: "entry 100%",
        fill: "both",
      },
    );
    return {
      kind: "ViewTimeline",
      dispose() {
        animation.cancel();
      },
    };
  }
  const binding = bindScroll(scroller, () => {
    const a = element.getBoundingClientRect(),
      b = scroller.getBoundingClientRect(),
      p = clamp((b.bottom - a.top) / a.height);
    element.style.opacity = 0.1 + 0.9 * p;
    element.style.transform = "scale(" + (0.65 + 0.35 * p) + ")";
  });
  return {
    kind: "JS fallback",
    dispose() {
      binding.dispose();
    },
  };
}
export function scrollSnap(scroller, items) {
  const old = scroller.style.scrollSnapType;
  scroller.style.scrollSnapType = "y mandatory";
  items.forEach((el) => (el.style.scrollSnapAlign = "start"));
  return {
    go(index) {
      scroller.scrollTop = items[index].offsetTop - items[0].offsetTop;
    },
    dispose() {
      scroller.style.scrollSnapType = old;
      items.forEach((el) => (el.style.scrollSnapAlign = ""));
    },
  };
}
const fragment = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 uResolution;
uniform float uProgress;
void main(){
 vec2 p=(2.0*gl_FragCoord.xy-uResolution)/uResolution.y;
 float a=atan(p.y,p.x);
 float radius=.49+.13*cos(a*6.+uProgress*6.28318);
 float d=length(p)-radius;
 float t=smoothstep(-.008,.008,d);
 float waves=.5+.5*cos(22.*length(p)-14.*uProgress+3.*sin(a*3.));
 vec3 bg=mix(vec3(.09,.13,.22),vec3(.48,.15,.25),uProgress);
 vec3 fg=mix(vec3(.66,.96,.74),vec3(1.,.72,.32),uProgress)*(.5+.5*waves);
 color=vec4(mix(fg,bg,t),1.);
}`;
export function shaderTimeline(canvas) {
  const renderer = createFragmentRenderer(canvas, fragment, { maxDpr: 1 });
  const state = { progress: 0 };
  function draw() {
    renderer.resize();
    renderer.draw((gl, loc) => gl.uniform1f(loc("uProgress"), state.progress));
  }
  const animation = gsap.to(state, {
    progress: 1,
    duration: 1,
    ease: "none",
    paused: true,
    onUpdate: draw,
  });
  const resize = new ResizeObserver(draw);
  resize.observe(canvas);
  draw();
  return {
    animation,
    renderer,
    draw,
    dispose() {
      resize.disconnect();
      animation.kill();
      renderer.dispose();
    },
  };
}
export function timedIcon(
  icon,
  draw,
  { interval = 180, onFrame = () => {} } = {},
) {
  let timer,
    index = 0,
    running = false;
  const tick = () => {
    if (document.hidden) return;
    const href = icon.bitmap((c) => draw(c, index++));
    onFrame(href);
  };
  function stop() {
    running = false;
    clearInterval(timer);
  }
  function start() {
    stop();
    running = true;
    tick();
    if (!reduced()) timer = setInterval(tick, Math.max(120, interval));
  }
  function visibility() {
    if (!document.hidden && running) tick();
  }
  document.addEventListener("visibilitychange", visibility);
  return {
    start,
    stop,
    tick,
    dispose() {
      stop();
      document.removeEventListener("visibilitychange", visibility);
      icon.dispose();
    },
  };
}
