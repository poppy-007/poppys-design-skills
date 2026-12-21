import { createFragmentRenderer } from "./webgl2.mjs";
export const finishes = ["chrome", "glass", "pearl", "dissolve"];
export const filters = ["print", "mirage", "ember", "water", "bloom"];
export const sculpture = String.raw`
float model(vec3 p){
 p.xz=rotate(uPointer.x*3.2+uTime*.19)*p.xz;
 p.yz=rotate(.32+uPointer.y*1.45)*p.yz;
 p.xy=rotate(.62*p.z+.32)*p.xy;
 vec3 q=abs(p)-vec3(.72,.72,.29);
 float block=length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.17;
 float hole=length(p.xy)-.43;
 vec2 r=vec2(block,hole);
 return min(max(r.x,-r.y),0.)+length(max(vec2(r.x,-r.y),0.))-.035;
}`;
const prelude = String.raw`#version 300 es
precision highp float;
out vec4 color;
uniform vec2 uResolution,uPointer;
uniform float uTime,uAmount;
uniform sampler2D uImage;
uniform bool uHasImage;
mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
 float t=0.,k=.5;
 for(int i=0;i<5;i++){t+=k*noise(p);p=rotate(.51)*p*2.02+8.9;k*=.5;}
 return t;
}
vec3 plate(vec2 p){
 if(uHasImage)return texture(uImage,clamp(p*vec2(.5*uResolution.y/uResolution.x,.5)+.5,0.,1.)).rgb;
 vec3 sky=mix(vec3(.09,.12,.31),vec3(.94,.47,.39),smoothstep(-.6,.38,p.y));
 float sun=1.-smoothstep(.44,.45,length(p-vec2(.19,.11)));
 sky=mix(sky,vec3(1.,.94,.62),sun);
 for(int i=0;i<4;i++){
 float f=float(i);
 float y=p.y+.12+.132*f-.19*sin(p.x*3.2+2.*f)-.095*cos(p.x*6.-f);
 sky=mix(sky,mix(vec3(.39,.2,.42),vec3(.018,.03,.11),f*.315),1.-smoothstep(.0,.01,y));
 }
 return sky;
}
vec3 studio(vec3 d){
 float h=d.y+.15*sin(5.*d.x+3.*d.z);
 vec3 c=mix(vec3(.035,.044,.091),vec3(.54,.65,.92),smoothstep(-.17,.58,h));
 c+=vec3(.98,.63,.33)*exp(-abs(h+.35)*4.);
 c+=vec3(1.2)*smoothstep(.78,.83,sin(h*7.+1.1))*smoothstep(-.68,.14,d.z);
 c+=vec3(1.,.94,.89)*pow(max(0.,dot(d,normalize(vec3(-.7,.3,-.65)))),20.);
 return c;
}
`;
const lighting = String.raw`
vec3 normalAt(vec3 p){
 vec2 e=vec2(.002,0.);
 return normalize(vec3(model(p+e.xyy)-model(p-e.xyy),model(p+e.yxy)-model(p-e.yxy),model(p+e.yyx)-model(p-e.yyx)));
}
vec3 material(vec2 uv){
 vec3 ro=vec3(0.,0.,4.1),rd=normalize(vec3(uv*1.44,-4.));
 vec3 bg=vec3(.045,.057,.10)+vec3(.12,.16,.27)*exp(-dot(uv,uv)*2.);
 #if MODE == 1
 bg=plate(uv);
 #endif
 float travel=2.4;
 vec3 p;
 bool hit=false;
 for(int i=0;i<88;i++){
 p=ro+rd*travel;
 float d=model(p);
 if(d<.0014){hit=true;break;}
 travel+=d*.53;
 if(travel>6.)break;
 }
 if(!hit)return bg;
 vec3 n=normalAt(p),r=reflect(rd,n);
 float edge=pow(1.-clamp(dot(-rd,n),0.,1.),3.);
 vec3 col=studio(r);
 #if MODE == 1
 vec3 ray=refract(rd,n,.68);
 vec2 bend=uv+ray.xy*.58;
 vec3 rgb=vec3(plate(bend+ray.xy*.06).r,plate(bend).g,plate(bend-ray.xy*.06).b);
 col=mix(rgb*vec3(.89,.98,1.06),col,.12+.8*edge)+.13*col;
 #elif MODE == 2
 vec3 film=.62+.38*cos(vec3(0.,2.,4.)+dot(rd,n)*10.+p.y*3.+uTime*.6);
 col=film*(.43+.42*n.y+.33*n.z)+col*.48+edge*.21;
 #elif MODE == 3
 float v=fbm(p.xy*4.+p.z*1.5)+p.y*.24-.44-uPointer.x*.31;
 if(v<0.)return bg;
 col=col*vec3(.32,.6,.94)+vec3(1.,.41,.06)*exp(-v*38.);
 #endif
 return col+vec3(.08,.12,.22)*edge;
}`;
const post = String.raw`
vec3 effect(vec2 uv){
 vec2 delta=uv-uPointer;
 float d=length(delta);
 #if MODE == 4
 float grid=48.+uPointer.x*25.;
 vec2 cell=rotate(.54)*uv*grid;
 vec3 c=plate(rotate(-.54)*(floor(cell)+.5)/grid);
 float lum=dot(c,vec3(.299,.587,.114));
 float edge=length(fract(cell)-.5)-sqrt(1.-lum)*.61;
 return mix(c*.35,vec3(1.,.90,.72),smoothstep(-.045,.045,edge+hash(gl_FragCoord.xy)*.08));
 #elif MODE == 5
 vec2 warp=vec2(fbm(uv*6.-vec2(.0,uTime*2.)),fbm(uv*5.+uTime))-.5;
 return plate(uv+warp*(.08+.55*exp(-3.*d*d)));
 #elif MODE == 6
 vec2 a=uv-vec2(uPointer.x*.8,uPointer.y*.48);
 float t=uTime*1.75;
 float f=fbm(a*vec2(3.6,2.2)-vec2(.0,t));
 float plume=fbm(a*vec2(7.,3.7)+f*4.-vec2(0.,t*1.7));
 float w=abs(a.x+.18*sin(3.*a.y+t)+.37*(f-.5));
 float fuel=clamp(1.-w*2.2-(a.y+.84)*.61+plume*.83,0.,1.);
 float soot=exp(-w*w*3.)*smoothstep(.08,1.,a.y)*plume;
 return vec3(.042,.036,.091)+vec3(.43,.47,.58)*soot+vec3(1.6,.6,.15)*pow(vec3(fuel),vec3(2.,4.,8.));
 #elif MODE == 7
 float wave=.086*cos(28.*d-6.*uTime)*exp(-1.6*d);
 vec2 bend=delta/max(.001,d)*wave;
 bend.y+=.013*sin(60.*uv.y+uTime*3.+fbm(uv*6.)*5.);
 return plate(uv+bend)*vec3(.77,.94,1.04)+max(0.,wave)*1.6;
 #else
 vec3 c=plate(uv)*.54;
 vec3 glint=vec3(0.);
 for(int i=0;i<20;i++){
 float fi=float(i);
 vec2 q=uv+rotate(2.4*fi)*vec2(sqrt(fi)*.049,0.);
 vec3 sampleColor=plate(q);
 glint+=max(sampleColor-.6,0.)*exp(-.08*fi);
 }
 return c+glint*(.17+.78*exp(-4.*d*d));
 #endif
}`;
export function shader(mode, { model = sculpture } = {}) {
  const index = [...finishes, ...filters].indexOf(mode);
  if (index < 0) throw RangeError("Unknown finish or filter");
  return (
    prelude +
    "\n#define MODE " +
    index +
    "\n" +
    (index < 4 ? model + "\n" + lighting : post) +
    `
 void main(){
 vec2 uv=(gl_FragCoord.xy*2.-uResolution)/uResolution.y;
 vec3 result=` +
    (index < 4 ? "material" : "effect") +
    `(uv);
 color=vec4(mix(plate(uv),result,uAmount),1.);
 }`
  );
}
export function createEffect(canvas, mode, { model, maxDpr = 1, image } = {}) {
  const renderer = createFragmentRenderer(canvas, shader(mode, { model }), {
    maxDpr,
  });
  const { gl } = renderer,
    tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 255]),
  );
  let loaded = false;
  function upload(source) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    loaded = true;
  }
  if (image) upload(image);
  return {
    gl,
    upload,
    resize: renderer.resize,
    draw({ time = 0, x = 0, y = 0, amount = 1 } = {}) {
      return renderer.draw((g, loc) => {
        g.activeTexture(g.TEXTURE0);
        g.bindTexture(g.TEXTURE_2D, tex);
        g.uniform1i(loc("uHasImage"), loaded ? 1 : 0);
        g.uniform1f(loc("uTime"), time);
        g.uniform1f(loc("uAmount"), amount);
        g.uniform2f(loc("uPointer"), x, y);
      });
    },
    dispose() {
      gl.deleteTexture(tex);
      renderer.dispose();
    },
  };
}
