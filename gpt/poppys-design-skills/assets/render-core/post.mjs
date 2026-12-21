// render-core/post.mjs: the finishing chain every premium WebGL page has and generated ones skip.
// Scene target -> (bloom: bright pass, blur down, blur up) -> grade (exposure, contrast,
// saturation, vignette, grain, tone map) -> FXAA onto the canvas.
//
//   const post = createPost(gpu, { bloom: { threshold: .8, strength: .5 }, grade: { exposure: 1 } });
//   gpu.pass(sceneProgram, { target: post.input, uniforms });
//   post.run();

const GRADE = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uScene, uBloom;
uniform float uExposure, uContrast, uSaturation, uVignette, uGrain, uBloomStrength, uTime, uToneMap, uLinearIn;
vec3 aces(vec3 x){ return clamp((x*(2.51*x + .03))/(x*(2.43*x + .59) + .14), 0., 1.); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
void main(){
  vec3 c = texture(uScene, vUv).rgb;
  if(uLinearIn < .5) c = pow(c, vec3(2.2));
  c += texture(uBloom, vUv).rgb*uBloomStrength;
  c *= uExposure;
  if(uToneMap > .5) c = aces(c);
  c = pow(max(c, 0.), vec3(1./2.2));
  c = (c - .5)*uContrast + .5;
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, uSaturation);
  vec2 d = vUv - .5; c *= 1. - uVignette*dot(d, d)*2.2;
  c += (hash(vUv*1e3 + uTime) - .5)*uGrain;
  o = vec4(clamp(c, 0., 1.), 1.);
}`;

// FXAA 3.11-style, luma from the graded image.
const FXAA = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uSrc; uniform vec2 uSrcSize;
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
void main(){
  vec2 px = 1./uSrcSize;
  vec3 m = texture(uSrc, vUv).rgb;
  float lM = lum(m), lNW = lum(texture(uSrc, vUv + vec2(-1, 1)*px).rgb), lNE = lum(texture(uSrc, vUv + vec2(1, 1)*px).rgb),
        lSW = lum(texture(uSrc, vUv + vec2(-1, -1)*px).rgb), lSE = lum(texture(uSrc, vUv + vec2(1, -1)*px).rgb);
  float lo = min(lM, min(min(lNW, lNE), min(lSW, lSE))), hi = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if(hi - lo < max(.0312, hi*.125)){ o = vec4(m, 1.); return; }
  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
  float red = max((lNW + lNE + lSW + lSE)*.03125, .0078125);
  dir = clamp(dir/(min(abs(dir.x), abs(dir.y)) + red), -8., 8.)*px;
  vec3 a = .5*(texture(uSrc, vUv + dir*(1./3. - .5)).rgb + texture(uSrc, vUv + dir*(2./3. - .5)).rgb);
  vec3 b = a*.5 + .25*(texture(uSrc, vUv - dir*.5).rgb + texture(uSrc, vUv + dir*.5).rgb);
  float lb = lum(b);
  o = vec4((lb < lo || lb > hi) ? a : b, 1.);
}`;

const BRIGHT = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uSrc; uniform float uThreshold, uLinearIn;
void main(){ vec3 c = texture(uSrc, vUv).rgb; if(uLinearIn < .5) c = pow(c, vec3(2.2));
  float l = max(c.r, max(c.g, c.b)); o = vec4(c*smoothstep(uThreshold, uThreshold + .25, l), 1.); }`;

// 13-tap dual-filter style blur (down and up share it, radius by uDir)
const BLUR = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uSrc; uniform vec2 uSrcSize; uniform float uRadius;
void main(){ vec2 p = uRadius/uSrcSize; vec3 c = texture(uSrc, vUv).rgb*4.;
  c += texture(uSrc, vUv + vec2(-p.x, -p.y)).rgb + texture(uSrc, vUv + vec2(p.x, -p.y)).rgb + texture(uSrc, vUv + vec2(-p.x, p.y)).rgb + texture(uSrc, vUv + vec2(p.x, p.y)).rgb;
  c += 2.*(texture(uSrc, vUv + vec2(0, p.y*2.)).rgb + texture(uSrc, vUv - vec2(0, p.y*2.)).rgb + texture(uSrc, vUv + vec2(p.x*2., 0)).rgb + texture(uSrc, vUv - vec2(p.x*2., 0)).rgb);
  o = vec4(c/16., 1.); }`;

export function createPost(gpu, { fxaa = true, bloom = null, grade = {}, linearScene = false } = {}) {
  const g = { exposure: 1, contrast: 1, saturation: 1, vignette: 0, grain: 0, toneMap: false, ...grade };
  const input = gpu.target({ float: true });
  const graded = gpu.target({});
  const gradeP = gpu.program(GRADE, { label: 'grade' });
  const fxaaP = fxaa ? gpu.program(FXAA, { label: 'fxaa' }) : null;
  let bloomChain = null, brightP, blurP;
  if (bloom) {
    brightP = gpu.program(BRIGHT, { label: 'bright' });
    blurP = gpu.program(BLUR, { label: 'blur' });
    bloomChain = [0.5, 0.25, 0.125, 0.0625].map((s) => gpu.target({ scale: s, float: true }));
  }
  const black = gpu.target({ w: 1, h: 1 });
  return {
    input,
    settings: g,
    bloom,
    run({ time = 0 } = {}) {
      let bloomTex = black;
      if (bloomChain) {
        gpu.pass(brightP, { target: bloomChain[0], textures: { uSrc: input }, uniforms: { uThreshold: bloom.threshold ?? 0.8, uLinearIn: linearScene ? 1 : 0 } });
        for (let i = 1; i < bloomChain.length; i++) gpu.pass(blurP, { target: bloomChain[i], textures: { uSrc: bloomChain[i - 1] }, uniforms: { uRadius: 1 } });
        for (let i = bloomChain.length - 1; i > 0; i--) gpu.pass(blurP, { target: bloomChain[i - 1], textures: { uSrc: bloomChain[i] }, uniforms: { uRadius: 0.5 } });
        bloomTex = bloomChain[0];
      }
      const u = { uExposure: g.exposure, uContrast: g.contrast, uSaturation: g.saturation, uVignette: g.vignette, uGrain: g.grain, uBloomStrength: bloom ? bloom.strength ?? 0.5 : 0, uTime: time % 100, uToneMap: g.toneMap ? 1 : 0, uLinearIn: linearScene ? 1 : 0 };
      gpu.pass(gradeP, { target: fxaaP ? graded : null, textures: { uScene: input, uBloom: bloomTex }, uniforms: u });
      if (fxaaP) gpu.pass(fxaaP, { target: null, textures: { uSrc: graded } });
    },
  };
}
