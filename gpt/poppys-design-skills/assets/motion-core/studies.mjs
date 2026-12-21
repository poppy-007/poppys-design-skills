import {
  viewReveal,
  scrollSnap,
  shaderTimeline,
  timedIcon,
} from "./advanced.mjs";
import { gsap, ScrollTrigger } from "./runtime.mjs";
import {
  choreography,
  retarget,
  layoutFlip,
  customEaseTween,
  boundedDrag,
  directionNavigation,
  revealWipe,
} from "./motion.mjs";
import {
  bindScroll,
  scrollFraction,
  scrub,
  stickyChapters,
  nativeScrollAnimation,
  scrollToChapter,
  velocitySkew,
} from "./scroll.mjs";
import {
  pathMorph,
  strokeReveal,
  pathTravel,
  radialPath,
  vectorField,
  gradientLens,
  maskReveal,
  displacement,
  waveMesh,
} from "./vector.mjs";
import {
  palettes,
  perceptual,
  colorVariables,
  themeController,
  faviconManager,
  progressIcon,
  badgeIcon,
  idleIcon,
} from "./theme.mjs";
import {
  pointerSurface,
  magnet,
  holdAction,
  pinchRotate,
  scopedTransition,
} from "./gestures.mjs";
const $ = (root, s) => root.querySelector(s),
  $$ = (root, s) => [...root.querySelectorAll(s)];
const check = (value, message) => {
  if (!value) throw Error(message);
};
export const frame = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const close = (a, b, e = 2) => Math.abs(a - b) < e;
const attr = (el, name) => Number(el.getAttribute(name));
const value = (el, prop) => Number(gsap.getProperty(el, prop));
const path =
  '<path d="M28 153 C78 12 106 15 160 94 S256 190 292 44" fill="none" stroke="#a9f5bc" stroke-width="6" stroke-linecap="round"/>';
const svg = (body) =>
  '<svg viewBox="0 0 320 200" aria-hidden="true">' + body + "</svg>";
const circle = '<circle cx="160" cy="100" r="55" fill="#a9f5bc"/>';
const artwork = (color = "#a9f5bc") =>
  svg(
    '<g fill="' +
      color +
      '"><path d="M160 18 218 70 205 148 160 182 112 148 100 70Z"/><circle cx="160" cy="100" r="30" fill="#172236"/><path d="M160 55 200 130 120 130Z"/></g>',
  );
function html(stage, markup) {
  stage.innerHTML = markup;
}
function button(stage, text, handler) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.onclick = handler;
  stage.querySelector(".controls").append(b);
  return b;
}
function slider(stage, handler, initial = 0) {
  const input = document.createElement("input");
  input.type = "range";
  input.min = 0;
  input.max = 100;
  input.value = initial;
  input.setAttribute("aria-label", "Progress");
  input.oninput = () => handler(+input.value / 100);
  stage.querySelector(".controls").append(input);
  return input;
}
function seek(input, p) {
  input.value = Math.round(p * 100);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
function pointer(el, type, x, y, id = 17) {
  const r = el.getBoundingClientRect();
  el.dispatchEvent(
    new PointerEvent(type, {
      pointerId: id,
      clientX: r.left + r.width * x,
      clientY: r.top + r.height * y,
      pointerType: "touch",
      button: 0,
      buttons: type === "pointerup" || type === "pointercancel" ? 0 : 1,
      bubbles: true,
    }),
  );
}
function drag(el, a, b) {
  pointer(el, "pointerdown", ...a);
  pointer(el, "pointermove", ...b);
  pointer(el, "pointerup", ...b);
}
function stageMarkup(body) {
  return '<div class="visual">' + body + '</div><div class="controls"></div>';
}
function timelineStudy(stage, body, create, read, assert) {
  html(stage, stageMarkup(body));
  const tl = create(stage);
  const input = slider(stage, (p) => tl.progress(p));
  tl.progress(0.001).progress(0);
  const before = read(stage);
  return {
    test() {
      seek(input, 0.47);
      const middle = read(stage);
      seek(input, 1);
      const after = read(stage);
      seek(input, 0);
      const restored = read(stage);
      check(
        assert(before, middle, after, restored),
        "Timeline endpoints or reverse mismatch",
      );
      seek(input, 0.72);
      return "Scrub · intermediate · reverse";
    },
    dispose() {
      tl.revert();
      tl.kill();
    },
  };
}
function scrollShell(stage, inside) {
  html(
    stage,
    stageMarkup(
      '<div class="scroller"><div class="scroll-track">' +
        inside +
        "</div></div>",
    ),
  );
  return $(stage, ".scroller");
}
async function scrollTo(s, p) {
  s.scrollTop = Math.round((s.scrollHeight - s.clientHeight) * p);
  await frame();
  ScrollTrigger.update();
  await frame();
}
const scrollButtons = (stage, s) => [
  button(stage, "Start", () => scrollTo(s, 0)),
  button(stage, "Middle", () => scrollTo(s, 0.5)),
  button(stage, "End", () => scrollTo(s, 1)),
];
function scrollStudy(stage, inner, connect, read, validate) {
  const s = scrollShell(stage, inner),
    binding = connect(s, stage),
    b = scrollButtons(stage, s);
  return {
    async test() {
      await frame();
      const start = read(stage);
      b[1].click();
      await frame();
      await frame();
      const mid = read(stage);
      b[2].click();
      await frame();
      await frame();
      const end = read(stage);
      b[0].click();
      await frame();
      await frame();
      const reverse = read(stage);
      check(
        validate(start, mid, end, reverse),
        "Scroll endpoints or reverse mismatch: " +
          [start, mid, end, reverse].join(" | "),
      );
      b[1].click();
      await frame();
      await frame();
      return (
        "Native scroll · middle · reverse" +
        (binding.kind ? " · " + binding.kind : "")
      );
    },
    dispose() {
      binding.dispose();
    },
  };
}
const fixed =
  '<div class="sticky"><div class="orb"></div><div class="trackline"></div></div>';
export const studies = [];
function add(group, id, title, detail, mount) {
  studies.push({ group, id, title, detail, mount });
}
add(
  "GSAP",
  "timeline",
  "Staggered choreography",
  "Scrub through labeled beats and staggered entry.",
  (stage) =>
    timelineStudy(
      stage,
      '<div class="tiles">' +
        Array.from(
          { length: 7 },
          (_, i) => '<i style="--i:' + i + '"></i>',
        ).join("") +
        "</div>",
      (root) => choreography($$(root, ".tiles i")),
      (root) => value($(root, "i"), "y"),
      (a, b, c, d) => !close(a, b) && !close(a, c) && close(a, d),
    ),
);
add(
  "GSAP",
  "interrupt",
  "Interruptible motion",
  "Retarget the object while it is moving.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="trackline"></div><div class="orb follow"></div>',
      ),
    );
    const orb = $(stage, ".orb"),
      ctl = retarget(orb),
      buttons = [
        button(stage, "Left", () => ctl.move(-105)),
        button(stage, "Right", () => ctl.move(105)),
        button(stage, "Center", () => ctl.move(0)),
      ];
    return {
      test() {
        buttons[0].click();
        buttons[1].click();
        ctl.settle();
        check(close(value(orb, "x"), 105), "Retarget failed");
        buttons[2].click();
        ctl.settle();
        check(close(value(orb, "x"), 0), "Center failed");
        buttons[0].click();
        ctl.settle();
        return "Latest target wins · reset";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "GSAP",
  "flip",
  "Shared layout FLIP",
  "Rearrange three cards while retaining their identity.",
  (stage) => {
    html(
      stage,
      stageMarkup('<div class="flipgrid"><i>A</i><i>B</i><i>C</i></div>'),
    );
    const grid = $(stage, ".flipgrid"),
      items = $$(stage, "i"),
      ctl = layoutFlip(items, () => grid.classList.toggle("expanded"));
    const b = button(stage, "Rearrange", () => ctl.toggle());
    return {
      test() {
        const a = items[0].getBoundingClientRect().width;
        b.click();
        ctl.finish();
        const z = items[0].getBoundingClientRect().width;
        check(Math.abs(z - a) > 20, "Layout unchanged");
        b.click();
        ctl.finish();
        check(
          close(items[0].getBoundingClientRect().width, a),
          "Layout did not restore",
        );
        b.click();
        ctl.finish();
        return "Geometry measured · identity retained";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "GSAP",
  "ease",
  "Authored CustomEase",
  "Compare a bespoke easing curve with linear movement.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="comparison"><div><i></i></div><div><i></i></div></div>',
      ),
    );
    const [a, b] = $$(stage, "i"),
      one = customEaseTween(a, { x: 195 }),
      two = gsap.to(b, { x: 195, duration: 1, ease: "none", paused: true });
    const r = slider(stage, (p) => {
      one.progress(p);
      two.progress(p);
    });
    return {
      test() {
        seek(r, 0.3);
        check(value(a, "x") > value(b, "x") + 30, "CustomEase missing");
        seek(r, 1);
        check(close(value(a, "x"), value(b, "x")), "Endpoints differ");
        seek(r, 0);
        check(close(value(a, "x"), 0), "Reverse failed");
        seek(r, 0.3);
        return "Distinct curve · equal endpoints";
      },
      dispose() {
        one.kill();
        two.kill();
      },
    };
  },
);
add(
  "GSAP",
  "draggable",
  "Bounded drag and inertia",
  "Move the puck inside the rail and release.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="dragbounds"><div class="puck" tabindex="0" aria-label="Draggable puck"></div></div>',
      ),
    );
    const bounds = $(stage, ".dragbounds"),
      puck = $(stage, ".puck"),
      ctl = boundedDrag(puck, bounds, { snap: 24 });
    const b = button(stage, "Nudge", () => {
      gsap.set(puck, { x: 96, y: 48 });
      ctl.drag.update(true);
    });
    return {
      async test() {
        b.click();
        check(close(value(puck, "x"), 96), "Draggable update failed");
        ctl.drag.applyBounds();
        check(ctl.drag.x <= ctl.drag.maxX, "Bounds failed");
        const before = ctl.drag.x;
        gsap.set(puck, { x: 999 });
        ctl.drag.applyBounds();
        check(
          ctl.drag.x <= ctl.drag.maxX && ctl.drag.x >= before,
          "Clamp failed",
        );
        return "Draggable bounds · update · snap configured";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "GSAP",
  "observer",
  "Directional gesture deck",
  "Wheel or swipe over the deck to navigate.",
  (stage) => {
    html(stage, stageMarkup('<div class="deck"><span>01</span></div>'));
    const deck = $(stage, ".deck"),
      label = $(stage, "span");
    let index = 0;
    const advance = (delta) => {
      index = (index + delta + 4) % 4;
      label.textContent = String(index + 1).padStart(2, "0");
      deck.style.background = palettes[index % 3].accent;
    };
    const ctl = directionNavigation(deck, advance);
    button(stage, "Previous", () => advance(-1));
    button(stage, "Next", () => advance(1));
    return {
      async test() {
        deck.dispatchEvent(
          new WheelEvent("wheel", { deltaY: 90, bubbles: true }),
        );
        await frame();
        check(index === 1, "Observer wheel failed");
        deck.dispatchEvent(
          new WheelEvent("wheel", { deltaY: -90, bubbles: true }),
        );
        await frame();
        check(index === 0, "Reverse direction failed");
        advance(2);
        return "Real Observer wheel callbacks · reverse";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "Scroll",
  "scrub",
  "Pinned scrub timeline",
  "Scroll the inset to rotate and scale a sculpture.",
  (stage) =>
    scrollStudy(
      stage,
      '<div class="pin-target"><div class="orb"></div></div><div class="filler"></div>',
      (s, root) =>
        scrub(
          s,
          $(root, ".pin-target"),
          $(root, ".orb"),
          { rotation: 360, scale: 1.8 },
          { pin: true, end: "+=240" },
        ),
      (root) => value($(root, ".orb"), "rotation"),
      (a, b, c, d) => a < 5 && b > 30 && c > 300 && d < 5,
    ),
);
add(
  "Scroll",
  "chapters",
  "Sticky visual chapters",
  "Scroll through palette, geometry and scene changes.",
  (stage) =>
    scrollStudy(
      stage,
      '<div class="sticky chapter">' +
        artwork() +
        '<span>01 / STONE</span></div><div class="filler"></div>',
      (s, root) =>
        stickyChapters(
          s,
          [
            { name: "STONE", color: "#a9f5bc" },
            { name: "FIRE", color: "#ffd47a" },
            { name: "TIDE", color: "#b0a6fa" },
          ],
          ({ p, index, local, from, to }) => {
            const el = $(root, ".chapter");
            el.style.background = perceptual("#172236", "#722e44", p);
            el.querySelector("g").style.fill = perceptual(
              from.color,
              to.color,
              local,
            );
            el.querySelector("svg").style.transform =
              "rotate(" + p * 180 + "deg) scale(" + (0.7 + 0.35 * p) + ")";
            el.querySelector("span").textContent =
              index + 1 + " / " + from.name;
          },
        ),
      (root) => $(root, "span").textContent,
      (a, b, c, d) =>
        a.includes("STONE") &&
        b.includes("FIRE") &&
        c.includes("TIDE") &&
        d === a,
    ),
);
add(
  "Scroll",
  "parallax",
  "Depth parallax",
  "Scroll to separate three original landscape layers.",
  (stage) =>
    scrollStudy(
      stage,
      '<div class="sticky landscape"><div></div><div></div><div></div></div><div class="filler"></div>',
      (s, root) =>
        bindScroll(s, (p) =>
          $$(root, ".landscape div").forEach(
            (el, i) =>
              (el.style.transform = "translateY(" + -p * (i + 1) * 32 + "px)"),
          ),
        ),
      (root) =>
        new DOMMatrix(
          getComputedStyle($(root, ".landscape div:last-child")).transform,
        ).m42,
      (a, b, c, d) => close(a, 0) && b < -30 && c < -80 && close(d, 0),
    ),
);
add(
  "Scroll",
  "native",
  "Native ScrollTimeline",
  "A browser-native timeline drives a progress sculpture.",
  (stage) =>
    scrollStudy(
      stage,
      fixed + '<div class="filler"></div>',
      (s, root) =>
        nativeScrollAnimation($(root, ".orb"), s, [
          { transform: "translateX(-100px) rotate(0deg)" },
          { transform: "translateX(100px) rotate(180deg)" },
        ]),
      (root) => new DOMMatrix(getComputedStyle($(root, ".orb")).transform).m41,
      (a, b, c, d) => a < -90 && Math.abs(b) < 12 && c > 90 && d < -90,
    ),
);
add(
  "Scroll",
  "horizontal",
  "Horizontal gallery on vertical scroll",
  "Scroll vertically to move a wide strip of panels.",
  (stage) =>
    scrollStudy(
      stage,
      '<div class="sticky gallery"><div class="strip"><i>01</i><i>02</i><i>03</i></div></div><div class="filler"></div>',
      (s, root) =>
        bindScroll(s, (p) => {
          const strip = $(root, ".strip"),
            view = $(root, ".gallery");
          strip.style.transform =
            "translateX(" + -p * (strip.scrollWidth - view.clientWidth) + "px)";
        }),
      (root) =>
        new DOMMatrix(getComputedStyle($(root, ".strip")).transform).m41,
      (a, b, c, d) => close(a, 0) && b < -100 && c < b - 100 && close(d, 0),
    ),
);
add(
  "Scroll",
  "velocity",
  "Velocity-responsive distortion",
  "Fast scroll bends the scene. It straightens when idle.",
  (stage) => {
    const s = scrollShell(
      stage,
      '<div class="sticky"><div class="tiles"><i></i><i></i><i></i></div></div><div class="filler"></div>',
    );
    let peak = 0;
    const el = $(stage, ".tiles"),
      fx = velocitySkew(el),
      binding = bindScroll(s, (_, v) => {
        peak = Math.max(peak, Math.abs(v));
        fx.update(v);
      });
    const b = button(stage, "Jump", () => {
      s.scrollTop = s.scrollTop ? 0 : s.scrollHeight;
    });
    return {
      async test() {
        await frame();
        b.click();
        await frame();
        check(scrollFraction(s) > 0.5, "Scroll did not move");
        check(peak > 0, "No velocity sample");
        fx.update(peak);
        fx.finish();
        check(Math.abs(value(el, "skewY")) > 0.1, "No skew response");
        await delay(500);
        fx.finish();
        check(Math.abs(value(el, "skewY")) < 0.1, "Velocity did not settle");
        b.click();
        await frame();
        return "Scroll velocity · idle recovery";
      },
      dispose() {
        binding.dispose();
        fx.dispose();
      },
    };
  },
);
add(
  "Scroll",
  "scrollto",
  "Animated chapter navigation",
  "Jump to a measured chapter with ScrollTo.",
  (stage) => {
    const s = scrollShell(
      stage,
      '<div class="scroll-block">Moon</div><div class="scroll-block">Sun</div><div class="scroll-block">Sea</div>',
    );
    let active;
    const buttons = [
      button(stage, "Moon", () => {
        active?.kill();
        active = scrollToChapter(s, 0);
      }),
      button(stage, "Sea", () => {
        active?.kill();
        active = scrollToChapter(s, 1);
      }),
    ];
    return {
      async test() {
        buttons[1].click();
        active.progress(1);
        await frame();
        check(scrollFraction(s) > 0.98, "End failed");
        buttons[0].click();
        active.progress(1);
        await frame();
        check(scrollFraction(s) < 0.02, "Start failed");
        buttons[1].click();
        active.progress(0.7);
        return "ScrollTo · measured destination · reverse";
      },
      dispose() {
        active?.kill();
      },
    };
  },
);
add(
  "SVG",
  "morph",
  "Bespoke path morph",
  "Morph a rounded leaf into a sharp original emblem.",
  (stage) =>
    timelineStudy(
      stage,
      svg(
        '<path fill="#a9f5bc" d="M160 26 C245 35 245 112 160 174 C85 116 82 48 160 26Z"/>',
      ),
      (root) =>
        pathMorph(
          $(root, "path"),
          "M160 16 184 72 250 64 206 112 230 178 160 144 90 178 114 112 70 64 136 72Z",
        ),
      (root) => {
        const p = $(root, "path"),
          len = p.getTotalLength();
        return Array.from({ length: 7 }, (_, i) => {
          const q = p.getPointAtLength((len * i) / 7);
          return [Math.round(q.x), Math.round(q.y)];
        })
          .flat()
          .join(",");
      },
      (a, b, c, d) => a !== b && b !== c && a === d,
    ),
);
add(
  "SVG",
  "draw",
  "Stroke choreography",
  "Draw a custom curved route with DrawSVG.",
  (stage) =>
    timelineStudy(
      stage,
      svg(path),
      (root) => strokeReveal($(root, "path")),
      (root) => getComputedStyle($(root, "path")).strokeDasharray,
      (a, b, c, d) => a !== b && b !== c && a === d,
    ),
);
add(
  "SVG",
  "path",
  "Path travel and tangent",
  "Move an arrow along an original curve with automatic rotation.",
  (stage) =>
    timelineStudy(
      stage,
      svg(
        path + '<path class="travel" d="M-11 -8 12 0 -11 8Z" fill="#ffd47a"/>',
      ),
      (root) => pathTravel($(root, ".travel"), $(root, "path")),
      (root) => {
        const m = $(root, ".travel").getCTM();
        return [m.e, m.f, m.a, m.b]
          .map((x) => Math.round(x * 100) / 100)
          .join(",");
      },
      (a, b, c, d) => a !== b && b !== c && a === d,
    ),
);
add(
  "SVG",
  "radial",
  "Procedural outline",
  "Change the amplitude and phase of a mathematical contour.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        svg(
          '<path fill="#a9f5bc" stroke="#f8f0d8" stroke-width="2" d="' +
            radialPath() +
            '"/>',
        ),
      ),
    );
    const p = $(stage, "path"),
      ctl = vectorField(p, { lobes: 9 }),
      r = slider(stage, ctl.update);
    seek(r, 0);
    return {
      test() {
        const a = p.getAttribute("d");
        seek(r, 0.5);
        const b = p.getAttribute("d");
        seek(r, 1);
        check(
          a !== b &&
            b !== p.getAttribute("d") &&
            !p.getAttribute("d").includes("NaN"),
          "Path invalid",
        );
        seek(r, 0);
        check(p.getAttribute("d") === a, "Reset failed");
        seek(r, 0.75);
        return "96 finite points · reversible";
      },
      dispose() {},
    };
  },
);
add(
  "SVG",
  "lens",
  "Pointer gradient lens",
  "Move a radial gradient with the pointer.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        svg(
          '<defs><radialGradient id="lens"><stop stop-color="#fff1c1"/><stop offset="1" stop-color="#352a66"/></radialGradient></defs><rect width="320" height="200" fill="url(#lens)"/>',
        ),
      ),
    );
    const v = $(stage, "svg"),
      g = $(stage, "radialGradient"),
      update = gradientLens(g),
      off = pointerSurface(v, { hover: true, move: (p) => update(p.x, p.y) });
    return {
      test() {
        drag(v, [0.5, 0.5], [0.78, 0.24]);
        check(
          g.getAttribute("cx") === "78%" ||
            close(parseFloat(g.getAttribute("cx")), 78, 0.5),
          "Gradient did not move",
        );
        check(
          close(parseFloat(g.getAttribute("cy")), 24, 0.5),
          "Vertical gradient failed",
        );
        return "Live SVG gradient coordinates";
      },
      dispose: off,
    };
  },
);
add(
  "SVG",
  "mask",
  "Vector mask reveal",
  "Reveal a second original landscape with an SVG mask.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        svg(
          '<defs><mask id="mask"><rect width="0" height="200" fill="white"/></mask></defs><rect width="320" height="200" fill="#253654"/><circle cx="160" cy="80" r="58" fill="#a9f5bc"/><g mask="url(#mask)"><rect width="320" height="200" fill="#722e44"/><circle cx="160" cy="80" r="58" fill="#ffd47a"/></g><path d="M0 145 100 102 170 155 250 90 320 130V200H0Z" fill="#172236"/>',
        ),
      ),
    );
    const rect = $(stage, "mask rect"),
      r = slider(stage, (p) => maskReveal(rect, p));
    return {
      test() {
        seek(r, 0.5);
        check(attr(rect, "width") === 160, "Midpoint failed");
        seek(r, 1);
        check(attr(rect, "width") === 320, "Mask incomplete");
        seek(r, 0);
        check(attr(rect, "width") === 0, "Mask reset failed");
        seek(r, 0.67);
        return "0 · 160 · 320 mask units";
      },
      dispose() {},
    };
  },
);
add(
  "SVG",
  "distortion",
  "SVG turbulence displacement",
  "Distort the contour with a real SVG filter.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        svg(
          '<defs><filter id="warp" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves="2" seed="8" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#warp)">' +
            circle +
            "</g>",
        ),
      ),
    );
    const f = $(stage, "feDisplacementMap"),
      r = slider(stage, (p) => displacement(f, p));
    return {
      test() {
        seek(r, 0.5);
        check(attr(f, "scale") === 36, "Scale failed");
        seek(r, 1);
        check(attr(f, "scale") === 72, "End failed");
        seek(r, 0);
        check(attr(f, "scale") === 0, "Reset failed");
        seek(r, 0.8);
        return "Live displacement · 0–72 px";
      },
      dispose() {},
    };
  },
);
add(
  "SVG",
  "wave",
  "Procedural contour field",
  "Change multiple vector curves from one parameter.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        svg(
          Array.from(
            { length: 13 },
            () => '<path fill="none" stroke="#a9f5bc" stroke-width="2"/>',
          ).join(""),
        ),
      ),
    );
    const paths = $$(stage, "path"),
      r = slider(stage, (p) => waveMesh(paths, p));
    seek(r, 0);
    return {
      test() {
        const a = paths.map((p) => p.getAttribute("d")).join();
        seek(r, 0.25);
        check(
          paths.every((p) => !p.getAttribute("d").includes("NaN")) &&
            paths.map((p) => p.getAttribute("d")).join() !== a,
          "Field unchanged",
        );
        seek(r, 0);
        check(
          paths.map((p) => p.getAttribute("d")).join() === a,
          "Reset failed",
        );
        seek(r, 0.25);
        return "13 independently generated paths";
      },
      dispose() {},
    };
  },
);
add(
  "Colour",
  "perceptual",
  "Perceptual palette blend",
  "Compare OKLab interpolation across a coordinated palette.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="palette"><div></div><div></div><div></div><span>Colour study</span></div>',
      ),
    );
    const box = $(stage, ".palette"),
      r = slider(stage, (p) =>
        colorVariables(box, palettes[0], palettes[1], p),
      );
    seek(r, 0);
    return {
      test() {
        const a = getComputedStyle(box).backgroundColor;
        seek(r, 0.5);
        const b = getComputedStyle(box).backgroundColor;
        seek(r, 1);
        const c = getComputedStyle(box).backgroundColor;
        check(a !== b && b !== c, "Color midpoint failed");
        seek(r, 0);
        check(
          getComputedStyle(box).backgroundColor === a,
          "Palette reverse failed",
        );
        seek(r, 0.5);
        return "Computed CSS OKLab midpoint · endpoints";
      },
      dispose() {},
    };
  },
);
add(
  "Colour",
  "theme",
  "Shared theme and icon",
  "Switch the interface, SVG accent and actual document favicon together.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="palette brand">' +
          artwork() +
          "<span>Material / colour</span></div>",
      ),
    );
    const box = $(stage, ".palette"),
      icon = faviconManager();
    let selected = 0;
    const ctl = themeController(box, palettes[0], {
      onFrame: (s) => ($(box, "g").style.fill = s.accent),
      onCommit: (s) => icon.svg(s.accent, "diamond", s.bg),
    });
    icon.svg(palettes[0].accent, "diamond", palettes[0].bg);
    const buttons = palettes.map((p, i) =>
      button(stage, ["Moss", "Ember", "Tide"][i], () => {
        selected = i;
        ctl.to(p);
      }),
    );
    return {
      test() {
        const a = icon.href;
        buttons[1].click();
        ctl.finish();
        check(
          a !== icon.href &&
            selected === 1 &&
            decodeURIComponent(icon.href).includes(palettes[1].accent),
          "Icon/theme mismatch",
        );
        check(
          getComputedStyle($(box, "g")).fill ===
            getComputedStyle(box).getPropertyValue("--accent").trim() ||
            getComputedStyle($(box, "g")).fill === "rgb(255, 212, 122)",
          "SVG theme failed",
        );
        buttons[0].click();
        ctl.finish();
        check(icon.href === a, "Icon reset failed");
        buttons[2].click();
        ctl.finish();
        return "DOM + SVG + actual icon href synchronized";
      },
      dispose() {
        ctl.dispose();
        icon.dispose();
      },
    };
  },
);
add(
  "Colour",
  "wipe",
  "Point-centred colour wipe",
  "Reveal a theme from a click origin.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="wipe"><div class="old">' +
          artwork() +
          '</div><div class="new">' +
          artwork("#ffd47a") +
          "</div></div>",
      ),
    );
    const el = $(stage, ".new"),
      ctl = revealWipe(el),
      b = button(stage, "Reveal", () => ctl.set(true, 20, 75)),
      a = button(stage, "Restore", () => ctl.set(false, 20, 75));
    return {
      test() {
        b.click();
        ctl.finish();
        check(el.style.clipPath.includes("150%"), "Wipe not complete");
        a.click();
        ctl.finish();
        check(el.style.clipPath.includes("0%"), "Wipe did not close");
        b.click();
        ctl.finish();
        return "Full mask coverage · reversible";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "Favicon",
  "icon-shape",
  "Dynamic SVG tab icon",
  "Choose shapes that change the actual icon and enlarged preview.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="icon-preview"><img alt="Current favicon"></div>',
      ),
    );
    const icon = faviconManager(),
      img = $(stage, "img"),
      shapes = ["circle", "diamond", "flower"];
    const set = (i) =>
      (img.src = icon.svg(palettes[i].accent, shapes[i], palettes[i].bg));
    set(0);
    const buttons = shapes.map((s, i) => button(stage, s, () => set(i)));
    return {
      async test() {
        const a = icon.href;
        buttons[1].click();
        await img.decode();
        check(a !== icon.href && img.src === icon.href, "Icon unchanged");
        buttons[0].click();
        check(icon.href === a, "Icon reset failed");
        buttons[2].click();
        await img.decode();
        return "SVG data URL · actual link · decoded image";
      },
      dispose() {
        icon.dispose();
      },
    };
  },
);
add(
  "Favicon",
  "icon-progress",
  "Canvas progress in the tab",
  "Move progress and watch the ring change in the browser tab.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="icon-preview"><img alt="Progress favicon"></div>',
      ),
    );
    const icon = faviconManager(),
      img = $(stage, "img"),
      r = slider(stage, (p) => (img.src = progressIcon(icon, p)));
    seek(r, 0);
    return {
      async test() {
        const a = icon.href;
        seek(r, 0.5);
        await img.decode();
        const b = icon.href;
        seek(r, 1);
        await img.decode();
        check(
          a !== b && b !== icon.href && icon.type === "image/png",
          "Progress frames failed",
        );
        seek(r, 0);
        check(icon.href === a, "Progress reset failed");
        seek(r, 0.7);
        await img.decode();
        return "Distinct PNG frames · exact reset";
      },
      dispose() {
        icon.dispose();
      },
    };
  },
);
add(
  "Favicon",
  "icon-badge",
  "Notification badge",
  "Add and clear a small notification count.",
  (stage) => {
    html(
      stage,
      stageMarkup('<div class="icon-preview"><img alt="Badge favicon"></div>'),
    );
    const icon = faviconManager(),
      img = $(stage, "img");
    let n = 0;
    const paint = () => (img.src = badgeIcon(icon, n));
    paint();
    const a = button(stage, "Add", () => {
        n++;
        paint();
      }),
      b = button(stage, "Clear", () => {
        n = 0;
        paint();
      });
    return {
      async test() {
        const start = icon.href;
        a.click();
        a.click();
        await img.decode();
        check(n === 2 && start !== icon.href, "Badge unchanged");
        b.click();
        check(icon.href === start, "Clear failed");
        a.click();
        await img.decode();
        return "Badge count + bitmap · clear";
      },
      dispose() {
        icon.dispose();
      },
    };
  },
);
add(
  "Favicon",
  "icon-idle",
  "Idle and awake tab identity",
  "Wait four seconds or toggle idle and awake.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="icon-preview"><img alt="Tab state favicon"></div>',
      ),
    );
    const icon = faviconManager(),
      img = $(stage, "img"),
      ctl = idleIcon(icon);
    // On-page readout mirrors the managed icon even when its state changes through visibility.
    const update = () => {
      img.src = icon.href;
    };
    const ob = new MutationObserver(update);
    ob.observe(icon.link, { attributes: true, attributeFilter: ["href"] });
    update();
    const a = button(stage, "Idle", ctl.sleep),
      b = button(stage, "Awake", ctl.wake);
    return {
      test() {
        a.click();
        const idle = icon.href;
        check(document.title.startsWith("Away"), "Idle title failed");
        b.click();
        check(
          document.title === "Motion Lab" && icon.href !== idle,
          "Awake failed",
        );
        a.click();
        return "Icon + title · explicit idle/awake";
      },
      dispose() {
        ob.disconnect();
        ctl.dispose();
      },
    };
  },
);
add(
  "Interaction",
  "magnet",
  "Magnetic pointer",
  "Move across the surface and return the button to rest.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="magnetic"><button type="button">Explore</button></div>',
      ),
    );
    const el = $(stage, ".magnetic"),
      target = $(el, "button"),
      ctl = magnet(el, target);
    return {
      test() {
        pointer(el, "pointermove", 0.9, 0.2);
        ctl.finish();
        check(
          value(target, "x") > 30 && value(target, "y") < -20,
          "Magnet did not track",
        );
        pointer(el, "pointerleave", 1, 0.2);
        ctl.finish();
        check(close(value(target, "x"), 0), "Magnet did not reset");
        pointer(el, "pointermove", 0.8, 0.3);
        ctl.finish();
        return "Two-axis target · neutral on exit";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "Interaction",
  "hold",
  "Hold to confirm",
  "Hold the button until its progress ring finishes.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="hold"><button type="button">Hold</button><span>Ready</span></div>',
      ),
    );
    const el = $(stage, "button"),
      label = $(stage, "span");
    let commits = 0;
    const ctl = holdAction(el, {
      milliseconds: 700,
      onProgress: (p) => el.style.setProperty("--progress", p * 360 + "deg"),
      onCommit: () => {
        commits++;
        label.textContent = "Confirmed " + commits;
      },
    });
    return {
      async test() {
        pointer(el, "pointerdown", 0.5, 0.5);
        await delay(120);
        pointer(el, "pointerup", 0.5, 0.5);
        check(
          commits === 0 && el.style.getPropertyValue("--progress") === "0deg",
          "Early hold committed",
        );
        pointer(el, "pointerdown", 0.5, 0.5);
        await delay(1100);
        await frame();
        check(commits === 1, "Hold did not commit");
        await delay(120);
        check(commits === 1, "Duplicate commit");
        pointer(el, "pointerup", 0.5, 0.5);
        return "Early cancel · exactly one commit";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "Interaction",
  "pinch",
  "Two-pointer zoom and rotation",
  "Pinch and rotate with touch, or use zoom buttons.",
  (stage) => {
    html(stage, stageMarkup('<div class="pinch">' + artwork() + "</div>"));
    const surface = $(stage, ".pinch"),
      art = $(stage, "svg");
    let scale = 1,
      angle = 0;
    const ctl = pinchRotate(surface, (s, a) => {
      scale = s;
      angle = a;
      art.style.transform = "scale(" + s + ") rotate(" + a + "rad)";
    });
    button(stage, "Zoom +", () => ctl.zoom(1.25));
    button(stage, "Zoom −", () => ctl.zoom(0.8));
    button(stage, "Reset", ctl.reset);
    return {
      test() {
        pointer(surface, "pointerdown", 0.35, 0.5, 1);
        pointer(surface, "pointerdown", 0.65, 0.5, 2);
        pointer(surface, "pointermove", 0.83, 0.75, 2);
        check(scale > 1.3 && Math.abs(angle) > 0.15, "Pinch/rotation failed");
        pointer(surface, "pointercancel", 0.35, 0.5, 1);
        const a = scale;
        pointer(surface, "pointermove", 0.95, 0.8, 2);
        check(scale === a, "Cancel left pinch active");
        pointer(surface, "pointerup", 0.95, 0.8, 2);
        ctl.reset();
        check(scale === 1 && angle === 0, "Reset failed");
        ctl.zoom(1.5);
        return "Two pointer IDs · zoom/rotation · cancel";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "Interaction",
  "lens-mask",
  "Gesture-driven spotlight",
  "Drag the lens across an original pattern.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="spotlight"><div></div><div class="bright"></div></div>',
      ),
    );
    const surface = $(stage, ".spotlight"),
      bright = $(stage, ".bright"),
      update = (p) =>
        (bright.style.clipPath =
          "circle(56px at " + p.x * 100 + "% " + p.y * 100 + "%)");
    update({ x: 0.5, y: 0.5 });
    const off = pointerSurface(surface, {
      hover: true,
      move: update,
      end: () => update({ x: 0.5, y: 0.5 }),
    });
    return {
      test() {
        pointer(surface, "pointermove", 0.2, 0.7);
        check(
          bright.style.clipPath.includes("20%") &&
            bright.style.clipPath.includes("70%"),
          "Spotlight failed",
        );
        pointer(surface, "pointerleave", 1, 0.7);
        check(
          bright.style.clipPath.includes("50% 50%"),
          "Spotlight reset failed",
        );
        pointer(surface, "pointermove", 0.72, 0.35);
        return "Pointer coordinates drive clip-path";
      },
      dispose: off,
    };
  },
);
add(
  "Advanced",
  "view-transition",
  "Native snapshot transition",
  "Switch the layout with the browser View Transition API.",
  (stage) => {
    html(
      stage,
      stageMarkup('<div class="vt"><i></i><span>Compact</span></div>'),
    );
    const root = $(stage, ".vt"),
      label = $(stage, "span");
    let pending, mode;
    const b = button(
      stage,
      "Switch layout",
      () =>
        (pending = scopedTransition(root, () => {
          root.classList.toggle("expanded");
          label.textContent = root.classList.contains("expanded")
            ? "Expanded"
            : "Compact";
        }).then((v) => (mode = v))),
    );
    return {
      async test() {
        const a = $(root, "i").getBoundingClientRect().width;
        b.click();
        await pending;
        check(
          root.classList.contains("expanded") &&
            $(root, "i").getBoundingClientRect().width > a,
          "Transition layout failed",
        );
        b.click();
        await pending;
        check(
          !root.classList.contains("expanded"),
          "Transition restore failed",
        );
        b.click();
        await pending;
        return mode + " · layout committed";
      },
      dispose() {},
    };
  },
);
add(
  "Advanced",
  "combined",
  "Scroll-synchronised identity",
  "Scroll drives an animated emblem, palette and actual favicon.",
  (stage) => {
    const s = scrollShell(
      stage,
      '<div class="sticky combined">' +
        svg('<path d="' + radialPath() + '" fill="#a9f5bc"/>') +
        '<span>CHAPTER 1</span></div><div class="filler"></div>',
    );
    const root = $(stage, ".combined"),
      pathEl = $(root, "path"),
      icon = faviconManager(),
      field = vectorField(pathEl, { lobes: 6 });
    let index = -1;
    const bind = bindScroll(s, (p) => {
      field.update(p);
      const position = p * (palettes.length - 1);
      const left = Math.floor(position);
      const right = Math.min(left + 1, palettes.length - 1);
      colorVariables(root, palettes[left], palettes[right], position - left);
      pathEl.style.fill = "var(--accent)";
      const next = Math.min(2, Math.floor(p * 3));
      if (next !== index) {
        index = next;
        icon.svg(
          palettes[index].accent,
          ["circle", "diamond", "flower"][index],
          palettes[index].bg,
        );
        $(root, "span").textContent = "CHAPTER " + (index + 1);
      }
    });
    const b = scrollButtons(stage, s);
    return {
      async test() {
        const a = icon.href,
          d = pathEl.getAttribute("d");
        b[2].click();
        await frame();
        await frame();
        check(
          index === 2 &&
            icon.href !== a &&
            pathEl.getAttribute("d") !== d &&
            root.style
              .getPropertyValue("--accent")
              .includes(palettes[2].accent) &&
            decodeURIComponent(icon.href).includes(palettes[2].accent),
          "Composite end failed",
        );
        b[0].click();
        await frame();
        await frame();
        check(
          index === 0 && a === icon.href && d === pathEl.getAttribute("d"),
          "Composite reverse failed",
        );
        b[1].click();
        await frame();
        await frame();
        return "One scroll state · SVG + theme + favicon";
      },
      dispose() {
        bind.dispose();
        icon.dispose();
      },
    };
  },
);

add(
  "Advanced",
  "view-timeline",
  "Element view-progress timeline",
  "Scroll a graphic into view using the browser visibility timeline.",
  (stage) => {
    const s = scrollShell(
      stage,
      '<div class="scroll-block">Approach</div><div class="scroll-block subject">' +
        artwork() +
        '</div><div class="scroll-block">Beyond</div>',
    );
    const target = $(stage, ".subject");
    $(stage, ".scroll-block:first-child").style.height =
      s.clientHeight + 40 + "px";
    $(stage, ".scroll-block:last-child").style.height = s.clientHeight + "px";
    const ctl = viewReveal(target, s);
    const b = scrollButtons(stage, s);
    return {
      async test() {
        await frame();
        const first = Number(getComputedStyle(target).opacity);
        b[1].click();
        await frame();
        await frame();
        const last = Number(getComputedStyle(target).opacity);
        check(
          last > first + 0.1,
          "View progress failed: " + first + " / " + last,
        );
        b[0].click();
        await frame();
        await frame();
        check(
          close(Number(getComputedStyle(target).opacity), first, 0.06),
          "View reverse failed",
        );
        b[1].click();
        await frame();
        return ctl.kind + " · visibility progress";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "Advanced",
  "snap",
  "Native chapter snapping",
  "Scroll between three full-height chapters with native snap points.",
  (stage) => {
    const s = scrollShell(
      stage,
      '<div class="snap-block">FIELD</div><div class="snap-block">WAVE</div><div class="snap-block">LIGHT</div>',
    );
    const nodes = $$(stage, ".snap-block");
    nodes.forEach((n) => (n.style.height = s.clientHeight + "px"));
    const ctl = scrollSnap(s, nodes);
    const b = nodes.map((n, i) =>
      button(stage, n.textContent, () => ctl.go(i)),
    );
    return {
      async test() {
        b[2].click();
        await frame();
        check(
          close(s.scrollTop, nodes[2].offsetTop - nodes[0].offsetTop, 3),
          "Snap target failed",
        );
        b[0].click();
        await frame();
        check(s.scrollTop === 0, "Snap return failed");
        b[1].click();
        await frame();
        return "Native snap positions · measured anchors";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "Advanced",
  "shader",
  "GSAP-driven WebGL2 uniform",
  "Scrub a real GPU distance field and material from one timeline.",
  (stage) => {
    html(stage, stageMarkup('<canvas class="shader-canvas"></canvas>'));
    const canvas = $(stage, "canvas"),
      ctl = shaderTimeline(canvas);
    const r = slider(stage, (p) => ctl.animation.progress(p));
    const gl = ctl.renderer.gl;
    function sample() {
      const px = new Uint8Array(4);
      gl.readPixels(4, 4, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return [...px].join(",");
    }
    return {
      test() {
        ctl.draw();
        const a = sample();
        seek(r, 0.5);
        ctl.draw();
        const b = sample();
        seek(r, 1);
        ctl.draw();
        check(
          a !== b && b !== sample() && gl.getError() === 0,
          "GPU progress did not render",
        );
        seek(r, 0);
        ctl.draw();
        check(a === sample(), "GPU rewind failed");
        seek(r, 0.75);
        ctl.draw();
        return "Actual WebGL2 pixels · uniform timeline · reverse";
      },
      capture() {
        ctl.draw();
        return canvas.toDataURL();
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
add(
  "Advanced",
  "animated-icon",
  "Animated canvas favicon",
  "Start and stop a tiny animated orbital symbol.",
  (stage) => {
    html(
      stage,
      stageMarkup(
        '<div class="icon-preview"><img alt="Animated favicon"></div>',
      ),
    );
    const icon = faviconManager(),
      img = $(stage, "img");
    const ctl = timedIcon(
      icon,
      (c, i) => {
        c.fillStyle = "#172236";
        c.fillRect(0, 0, 32, 32);
        c.fillStyle = "#a9f5bc";
        c.beginPath();
        c.arc(16, 16, 5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#ffd47a";
        c.beginPath();
        c.arc(
          16 + 10 * Math.cos(i * 0.6),
          16 + 10 * Math.sin(i * 0.6),
          4,
          0,
          Math.PI * 2,
        );
        c.fill();
      },
      { onFrame: (href) => (img.src = href) },
    );
    ctl.tick();
    const a = button(stage, "Start", ctl.start),
      b = button(stage, "Stop", ctl.stop);
    return {
      async test() {
        const before = icon.href;
        a.click();
        await delay(500);
        check(before !== icon.href, "Animation frame unchanged");
        b.click();
        const stopped = icon.href;
        await delay(400);
        check(stopped === icon.href, "Icon did not stop");
        await img.decode();
        return "Canvas frames · rate limit · stop";
      },
      dispose() {
        ctl.dispose();
      },
    };
  },
);
