// render-core/gpu.mjs: a small multi-pass WebGL2 engine for full-screen shader work.
// Programs, render targets, uniform buffers, 2D and 3D textures, passes, resize at a
// governed resolution, and context-loss restore. No dependencies.
//
//   const gpu = createGPU(canvas, { maxDpr: 2 });
//   const scene = gpu.program(fragSource);            // full-screen triangle by default
//   const rt = gpu.target({ scale: 1, float: true });  // follows the canvas size
//   gpu.frame(() => { gpu.pass(scene, { target: rt, uniforms: { uTime: t } }); post.run(rt); });

export const FULLSCREEN_VS = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

function compile(gl, type, src, label) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s) || '';
    gl.deleteShader(s);
    // point at the failing line so errors are readable in the console
    const m = /ERROR: \d+:(\d+)/.exec(log);
    const line = m ? src.split('\n')[+m[1] - 1] : '';
    throw new Error(`${label} shader failed: ${log}${line ? `\n  > ${line.trim()}` : ''}`);
  }
  return s;
}

export function createGPU(canvas, { maxDpr = 2, alpha = false, premultipliedAlpha = true, preserveDrawingBuffer = false, onLost, onRestored } = {}) {
  const attrs = { alpha, antialias: false, depth: false, stencil: false, premultipliedAlpha, preserveDrawingBuffer, powerPreference: 'high-performance' };
  let gl = canvas.getContext('webgl2', attrs);
  if (!gl) throw new Error('WebGL 2 is unavailable');
  const caps = {};
  const resources = new Set(); // everything that must be rebuilt after a context loss
  let vao, lost = false, scale = 1, disposed = false;
  const size = { w: 1, h: 1, cssW: 1, cssH: 1, dpr: 1 };

  function readCaps() {
    caps.floatTargets = !!gl.getExtension('EXT_color_buffer_float');
    caps.halfFloatLinear = true; // core in WebGL2 for RGBA16F
    caps.floatLinear = !!gl.getExtension('OES_texture_float_linear');
    caps.max3D = gl.getParameter(gl.MAX_3D_TEXTURE_SIZE);
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    caps.renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    caps.software = /swiftshader|llvmpipe|software|basic render/i.test(caps.renderer || '');
  }
  function boot() { readCaps(); vao = gl.createVertexArray(); for (const r of resources) r.build(); }
  boot();

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; onLost?.(); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; boot(); onRestored?.(); });

  function track(r) { resources.add(r); r.build(); return r; }

  function program(fs, { vs = FULLSCREEN_VS, label = 'fragment' } = {}) {
    const p = { prog: null, loc: new Map(), blocks: new Map() };
    p.build = () => {
      const v = compile(gl, gl.VERTEX_SHADER, vs, 'vertex');
      const f = compile(gl, gl.FRAGMENT_SHADER, fs, label);
      const prog = gl.createProgram();
      gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
      gl.deleteShader(v); gl.deleteShader(f);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link failed: ' + gl.getProgramInfoLog(prog));
      p.prog = prog; p.loc.clear();
      for (const [name, ubo] of p.blocks) bindBlock(p, name, ubo);
    };
    p.uniform = (name) => { if (!p.loc.has(name)) p.loc.set(name, gl.getUniformLocation(p.prog, name)); return p.loc.get(name); };
    p.dispose = () => { gl.deleteProgram(p.prog); resources.delete(p); };
    return track(p);
  }

  // Render target that follows the canvas size times `scale` (or a fixed w/h).
  function target({ scale: s = 1, w, h, float = false, filter = 'linear', depth = false } = {}) {
    const t = { tex: null, fbo: null, w: 1, h: 1, float, fixed: !!(w && h) };
    t.build = () => {
      t.w = t.fixed ? w : Math.max(1, Math.round(size.w * s));
      t.h = t.fixed ? h : Math.max(1, Math.round(size.h * s));
      if (t.tex) gl.deleteTexture(t.tex);
      if (t.fbo) gl.deleteFramebuffer(t.fbo);
      t.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      const useFloat = float && caps.floatTargets;
      gl.texImage2D(gl.TEXTURE_2D, 0, useFloat ? gl.RGBA16F : gl.RGBA8, t.w, t.h, 0, gl.RGBA, useFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      const f = filter === 'nearest' ? gl.NEAREST : gl.LINEAR;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      t.fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('render target incomplete');
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };
    t.resize = () => { if (!t.fixed) t.build(); };
    t.dispose = () => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); resources.delete(t); };
    void depth;
    return track(t);
  }

  // Uniform buffer: a Float32Array you fill, bound to a std140 block by name.
  // Lay the block out as vec4s (`vec4 J[N]`) and std140 padding never bites.
  function ubo(vec4Count) {
    const u = { buf: null, data: new Float32Array(vec4Count * 4), binding: uboBindings++ };
    u.build = () => { u.buf = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, u.buf); gl.bufferData(gl.UNIFORM_BUFFER, u.data.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, u.binding, u.buf); };
    u.upload = () => { gl.bindBuffer(gl.UNIFORM_BUFFER, u.buf); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, u.data); gl.bindBufferBase(gl.UNIFORM_BUFFER, u.binding, u.buf); };
    u.attach = (p, blockName) => { p.blocks.set(blockName, u); bindBlock(p, blockName, u); };
    u.dispose = () => { gl.deleteBuffer(u.buf); resources.delete(u); };
    return track(u);
  }
  let uboBindings = 0;
  function bindBlock(p, name, u) { const i = gl.getUniformBlockIndex(p.prog, name); if (i !== gl.INVALID_INDEX) gl.uniformBlockBinding(p.prog, i, u.binding); }

  // 2D texture from an image, canvas, ImageBitmap or typed array.
  function texture(source, { w, h, format = 'rgba8', filter = 'linear', mipmap = false, wrap = 'clamp', flipY = false } = {}) {
    const t = { tex: null, w: 0, h: 0, source };
    t.build = () => upload(t.source);
    function upload(src) {
      if (t.dead) return; // a late upload after dispose must not land in whatever texture is bound
      t.source = src;
      if (!t.tex) t.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flipY);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (src && !ArrayBuffer.isView(src)) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); t.w = src.width; t.h = src.height; }
      else { const [ifmt, fmt, type] = FORMATS[format](gl); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, src || null); t.w = w; t.h = h; }
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      const f = filter === 'nearest' ? gl.NEAREST : gl.LINEAR;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmap ? gl.LINEAR_MIPMAP_LINEAR : f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
      const wr = wrap === 'repeat' ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
      if (mipmap) gl.generateMipmap(gl.TEXTURE_2D);
    }
    t.update = upload;
    t.dispose = () => { t.dead = true; gl.deleteTexture(t.tex); t.tex = null; resources.delete(t); };
    return track(t);
  }

  // 3D texture (for baked distance volumes). data: typed array of w*h*d texels.
  function texture3D(data, w, h, d, { format = 'r16f' } = {}) {
    const t = { tex: null, w, h, d, data };
    t.build = () => {
      t.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_3D, t.tex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      const [ifmt, fmt, type] = FORMATS[format](gl);
      gl.texImage3D(gl.TEXTURE_3D, 0, ifmt, w, h, d, 0, fmt, type, t.data);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE);
    };
    t.dispose = () => { gl.deleteTexture(t.tex); resources.delete(t); };
    return track(t);
  }

  // One full-screen draw. uniforms: numbers, arrays (length 2/3/4 -> vecN; longer -> float/vec4 arrays
  // by name suffix: name ending in [4] packs vec4s), booleans and ints via {int: n}.
  // textures: { uName: targetOrTexture } bound to units in order.
  function pass(p, { target: t = null, uniforms = {}, textures = {}, blend = false, clear = false, viewport } = {}) {
    if (lost || disposed) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fbo : null);
    const w = t ? t.w : size.w, h = t ? t.h : size.h;
    if (viewport) gl.viewport(...viewport); else gl.viewport(0, 0, w, h);
    if (clear) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    if (blend) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND);
    gl.useProgram(p.prog);
    gl.bindVertexArray(vao);
    set(p, 'uResolution', [w, h]);
    let unit = 0;
    for (const [name, tex] of Object.entries(textures)) {
      if (!tex || !tex.tex) continue;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(tex.d ? gl.TEXTURE_3D : gl.TEXTURE_2D, tex.tex);
      gl.uniform1i(p.uniform(name), unit++);
      const sz = p.uniform(name + 'Size'); if (sz) gl.uniform2f(sz, tex.w, tex.h);
    }
    for (const [name, v] of Object.entries(uniforms)) set(p, name, v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    return true;
  }
  function set(p, name, v) {
    const l = p.uniform(name); if (l == null) return;
    if (typeof v === 'number') gl.uniform1f(l, v);
    else if (typeof v === 'boolean') gl.uniform1i(l, v ? 1 : 0);
    else if (v && typeof v.int === 'number') gl.uniform1i(l, v.int);
    else if (v && v.ints) gl.uniform1iv(l, v.ints);
    else if (v && v.vec4) gl.uniform4fv(l, v.vec4);
    else if (v && v.vec3) gl.uniform3fv(l, v.vec3);
    else if (v && v.vec2) gl.uniform2fv(l, v.vec2);
    else if (v && v.mat3) gl.uniformMatrix3fv(l, false, v.mat3);
    else if (v && v.mat4) gl.uniformMatrix4fv(l, false, v.mat4);
    else if (v && v.length === 2) gl.uniform2fv(l, v);
    else if (v && v.length === 3) gl.uniform3fv(l, v);
    else if (v && v.length === 4) gl.uniform4fv(l, v);
    else if (v && v.length) gl.uniform1fv(l, v);
  }

  // Size the drawing buffer to the canvas box times dpr*scale; targets follow.
  function resize(force = false) {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.max(0.25, Math.min(maxDpr, globalThis.devicePixelRatio || 1)) * scale;
    const limit = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
    const w = Math.max(1, Math.min(limit[0], Math.round(r.width * dpr)));
    const h = Math.max(1, Math.min(limit[1], Math.round(r.height * dpr)));
    if (!force && w === size.w && h === size.h) return false;
    Object.assign(size, { w, h, cssW: r.width, cssH: r.height, dpr });
    canvas.width = w; canvas.height = h;
    for (const res of resources) res.resize?.();
    return true;
  }

  return {
    get gl() { return gl; }, caps, size, canvas, program, target, ubo, texture, texture3D, pass, resize,
    get lost() { return lost; },
    // quality: 0.35..1 multiplies the device pixel ratio (the governor drives this)
    setScale(s) { const n = Math.max(0.35, Math.min(1, s)); if (Math.abs(n - scale) > 0.01) { scale = n; resize(true); } },
    get scale() { return scale; },
    // CSS px (top-left origin) to drawing-buffer px (bottom-left origin)
    toBuffer(x, y) { return [x * size.dpr, size.h - y * size.dpr]; },
    dispose() { disposed = true; for (const r of [...resources]) r.dispose?.(); gl.deleteVertexArray(vao); },
  };
}

const FORMATS = {
  rgba8: (gl) => [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE],
  r8: (gl) => [gl.R8, gl.RED, gl.UNSIGNED_BYTE],
  r16f: (gl) => [gl.R16F, gl.RED, gl.FLOAT],      // upload Float32Array, stored as half, filterable
  r32f: (gl) => [gl.R32F, gl.RED, gl.FLOAT],      // needs OES_texture_float_linear to filter
  rgba16f: (gl) => [gl.RGBA16F, gl.RGBA, gl.FLOAT],
};
