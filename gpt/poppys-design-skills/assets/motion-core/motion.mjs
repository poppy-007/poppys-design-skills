import { gsap, Flip, CustomEase, Draggable, Observer } from "./runtime.mjs";
export const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
export const duration = (seconds) => (reduced() ? 0 : seconds);
export const clamp = (value, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value));
export function choreography(
  targets,
  { stagger = 0.08, offset = 48, rotation = 25 } = {},
) {
  const tl = gsap.timeline({ paused: true });
  tl.addLabel("rest", 0)
    .fromTo(
      targets,
      { y: offset, rotation, scale: 0.68, opacity: 0.35 },
      {
        y: 0,
        rotation: 0,
        scale: 1,
        opacity: 1,
        stagger,
        duration: 0.55,
        ease: "back.out(1.5)",
      },
    )
    .addLabel("arrived")
    .to(targets, {
      rotation: () => -rotation / 2,
      y: -12,
      stagger: stagger / 2,
      duration: 0.28,
      ease: "power2.inOut",
    })
    .addLabel("lifted");
  return tl;
}
export function retarget(
  element,
  { axis = "x", seconds = 0.38, ease = "power3.out" } = {},
) {
  const to = gsap.quickTo(element, axis, { duration: duration(seconds), ease });
  return {
    move(value) {
      to(value);
    },
    settle() {
      to.tween.progress(1);
    },
    dispose() {
      to.tween.kill();
    },
  };
}
export function layoutFlip(elements, mutate, { seconds = 0.55 } = {}) {
  let animation;
  return {
    toggle() {
      animation?.progress(1);
      const first = Flip.getState(elements);
      mutate();
      animation = Flip.from(first, {
        duration: duration(seconds),
        ease: "power3.inOut",
        absolute: true,
        scale: true,
      });
      return animation;
    },
    finish() {
      animation?.progress(1);
    },
    dispose() {
      animation?.progress(1).kill();
    },
  };
}
export function customEaseTween(
  target,
  properties,
  curve = "M0,0 C0.12,0.85 0.2,1 0.4,1 0.6,1 0.82,1 1,1",
) {
  return gsap.to(target, {
    ...properties,
    paused: true,
    duration: 1,
    ease: CustomEase.create("", curve),
  });
}
export function boundedDrag(
  target,
  bounds,
  { snap = 48, onChange = () => {} } = {},
) {
  const [drag] = Draggable.create(target, {
    type: "x,y",
    bounds,
    inertia: !reduced(),
    edgeResistance: 0.85,
    liveSnap: false,
    snap: {
      x: (v) => Math.round(v / snap) * snap,
      y: (v) => Math.round(v / snap) * snap,
    },
    onDrag() {
      onChange(this.x, this.y);
    },
    onThrowUpdate() {
      onChange(this.x, this.y);
    },
  });
  return {
    drag,
    dispose() {
      drag.tween?.kill();
      drag.kill();
    },
  };
}
export function directionNavigation(target, change) {
  const observer = Observer.create({
    target,
    type: "wheel,touch,pointer",
    tolerance: 12,
    debounce: false,
    onDown: () => change(1),
    onUp: () => change(-1),
    preventDefault: false,
  });
  return {
    observer,
    dispose() {
      observer.kill();
    },
  };
}
export function revealWipe(panel, { radius = 0, seconds = 0.55 } = {}) {
  let tween;
  const progress = { value: 0 };
  function paint() {
    panel.style.clipPath =
      "circle(" + progress.value + "% at var(--origin, 50% 50%))";
  }
  paint();
  return {
    set(open, x = 50, y = 50) {
      panel.style.setProperty("--origin", x + "% " + y + "%");
      tween?.kill();
      tween = gsap.to(progress, {
        value: open ? 150 : radius,
        duration: duration(seconds),
        ease: "power3.inOut",
        onUpdate: paint,
      });
      return tween;
    },
    finish() {
      tween?.progress(1);
      paint();
    },
    dispose() {
      tween?.kill();
      panel.style.removeProperty("clip-path");
    },
  };
}
