// render-core/materials.glsl.mjs: tested surface models for sphere-traced or rasterised objects.
// jelly · glass · liquid · metal · pearl · frosted · candy. Each refracts or reflects the real page
// behind it, absorbs light by thickness (Beer-Lambert), and picks up the page colour in its
// reflections, which is what makes an object look like it sits *in* the page.
//
// Before including MATERIALS, declare:
//   vec3 iwmBackdrop(vec2 px);   // the page behind, in LINEAR colour, at drawing-buffer px
// Then call:
//   Mat m = matPreset(MAT_JELLY, tint);           // or build a Mat yourself
//   vec3 c = shadeMat(m, n, rd, thick, px, pxPerUnit, room);
// thick: 0..1, how much material lies behind this point. For an SDF: clamp(-sdf(p - n*k)/k, 0., 1.)
// pxPerUnit: drawing-buffer px per scene unit (how far refraction may bend the backdrop)
// room: the page colour (linear) so reflections and rims take it on.

export const MAT = { jelly: 0, glass: 1, liquid: 2, metal: 3, pearl: 4, frosted: 5, candy: 6 };

export const MATERIALS = /* glsl */ `
#define MAT_JELLY 0
#define MAT_GLASS 1
#define MAT_LIQUID 2
#define MAT_METAL 3
#define MAT_PEARL 4
#define MAT_FROSTED 5
#define MAT_CANDY 6
struct Mat { int kind; vec3 tint; float ior; float absorb; float rough; float glow; float spec; };
uniform vec3 uKeyLight;   // optional; zero means the default upper-left key

Mat matPreset(int kind, vec3 tint){
  if(kind == MAT_GLASS)   return Mat(kind, tint, 1.5, .25, .02, .0, 1.);
  if(kind == MAT_LIQUID)  return Mat(kind, tint, 1.33, .9, .02, .25, 1.);
  if(kind == MAT_METAL)   return Mat(kind, tint, 1., 0., .18, 0., 1.);
  if(kind == MAT_PEARL)   return Mat(kind, tint, 1., 0., .25, .1, .8);
  if(kind == MAT_FROSTED) return Mat(kind, tint, 1.45, .35, .6, .05, .6);
  if(kind == MAT_CANDY)   return Mat(kind, tint, 1.45, 3., .08, .35, 1.);
  return Mat(MAT_JELLY, tint, 1.38, 1.35, .03, .32, 1.);
}
vec3 keyLight(){ return dot(uKeyLight, uKeyLight) > 0. ? normalize(uKeyLight) : normalize(vec3(-.55, .8, .6)); }
float schlick(float c, float f0){ return f0 + (1. - f0)*pow(1. - c, 5.); }

// A photo studio wrapped around the object: a big softbox above-left, a strip light on the
// right, the page colour as the room, a darker floor. Used for every reflection.
vec3 studio(vec3 r, vec3 room){
  vec3 c = mix(room*.55, mix(room, vec3(1), .35), smoothstep(-.35, .5, r.y));
  c += vec3(1.7)*smoothstep(.5, .66, r.y)*smoothstep(.95, .25, abs(r.x + .3))*smoothstep(-.4, .3, r.z);
  c += vec3(.9)*smoothstep(.72, .86, r.x)*smoothstep(.55, .05, abs(r.y - .05));
  return c;
}
vec3 studioBlur(vec3 r, vec3 room, float rough){
  if(rough < .05) return studio(r, room);
  vec3 t = normalize(cross(r, vec3(0, 1, .001))), b = cross(r, t); vec3 s = vec3(0);
  for(int i = 0; i < 6; i++){ float a = float(i)*1.047; s += studio(normalize(r + (t*cos(a) + b*sin(a))*rough), room); }
  return s/6.;
}

vec3 seeThrough(Mat m, vec3 n, vec3 rd, vec2 px, float pxPerUnit, float thick){
  vec3 t = refract(rd, n, 1./m.ior);
  vec2 off = (t.xy - rd.xy)*pxPerUnit*(.35 + thick*.5);
  if(m.kind == MAT_GLASS){ // a little dispersion
    return vec3(iwmBackdrop(px + off*1.06).r, iwmBackdrop(px + off).g, iwmBackdrop(px + off*.94).b);
  }
  if(m.kind == MAT_FROSTED){
    vec3 s = vec3(0); float r = pxPerUnit*.06*m.rough*4.;
    for(int i = 0; i < 8; i++){ float a = float(i)*.785 + .3; s += iwmBackdrop(px + off + vec2(cos(a), sin(a))*r*(.5 + .5*fract(float(i)*.618))); }
    return s/8.;
  }
  return iwmBackdrop(px + off);
}

vec3 shadeMat(Mat m, vec3 n, vec3 rd, float thick, vec2 px, float pxPerUnit, vec3 room){
  vec3 v = -rd, L = keyLight();
  float nv = max(dot(n, v), 0.), wrap = max(dot(n, L)*.5 + .5, 0.);
  vec3 r = reflect(rd, n);
  float sp = max(dot(reflect(-L, n), v), 0.);
  vec3 highlight = vec3(pow(sp, mix(260., 30., m.rough))*mix(2., .6, m.rough) + pow(sp, 16.)*.06)*m.spec;
  vec3 refl = studioBlur(r, room, m.rough);

  if(m.kind == MAT_METAL){
    vec3 f = mix(m.tint, vec3(1), pow(1. - nv, 5.));
    return refl*f + highlight*m.tint;
  }
  if(m.kind == MAT_CANDY){
    vec3 body = m.tint*(.22 + .7*wrap) + m.tint*m.tint*m.glow*(1. - nv);
    return mix(body, refl, schlick(nv, .05)) + highlight;
  }
  if(m.kind == MAT_PEARL){
    vec3 film = .5 + .5*cos(6.2832*(vec3(0, .33, .67) + (1. - nv)*1.6 + .1));
    vec3 body = m.tint*(.35 + .6*wrap)*mix(vec3(1), film, .35);
    return mix(body, refl*mix(vec3(1), film, .5), schlick(nv, .08)) + highlight;
  }
  // transmissive family: jelly, glass, liquid, frosted
  vec3 seen = seeThrough(m, n, rd, px, pxPerUnit, thick);
  vec3 sigma = -log(max(m.tint, vec3(.01)))*m.absorb;
  vec3 trans = seen*exp(-sigma*(.22 + thick*1.1)); // the floor keeps thin parts coloured, not see-through
  vec3 glow = m.tint*m.glow*((.15 + .6*thick)*wrap + .6*smoothstep(.0, -.9, n.y)*(.4 + thick));
  float F = schlick(nv, m.kind == MAT_GLASS ? .06 : .035);
  vec3 c = mix(trans + glow, refl, F);
  c += pow(1. - nv, 3.)*.22*mix(m.tint, room, .4);   // light caught in the rim
  return c + highlight;
}
`;

// JS side: presets for parameter panels and CSS twins.
export const presets = {
  jelly: { kind: MAT.jelly, ior: 1.38, absorb: 2.1, rough: 0.03, glow: 0.32 },
  glass: { kind: MAT.glass, ior: 1.5, absorb: 0.25, rough: 0.02, glow: 0 },
  liquid: { kind: MAT.liquid, ior: 1.33, absorb: 0.9, rough: 0.02, glow: 0.25 },
  metal: { kind: MAT.metal, ior: 1, absorb: 0, rough: 0.18, glow: 0 },
  pearl: { kind: MAT.pearl, ior: 1, absorb: 0, rough: 0.25, glow: 0.1 },
  frosted: { kind: MAT.frosted, ior: 1.45, absorb: 0.35, rough: 0.6, glow: 0.05 },
  candy: { kind: MAT.candy, ior: 1.45, absorb: 3, rough: 0.08, glow: 0.35 },
};

// sRGB hex -> linear triplet, for uniforms
export function linear(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
}
