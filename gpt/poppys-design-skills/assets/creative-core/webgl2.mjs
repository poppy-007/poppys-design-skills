const fullscreenVertexSource = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to allocate shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compilation failed: ${message}`);
  }
  return shader;
}

// The caller owns input, requestAnimationFrame, context-restoration and fallback.
export function createFragmentRenderer(canvas, fragmentSource, { maxDpr = 2 } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!gl) throw new Error('WebGL 2 is unavailable');
  const vertex = compile(gl, gl.VERTEX_SHADER, fullscreenVertexSource);
  let fragment;
  let program;
  try {
    fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    program = gl.createProgram();
    if (!program) throw new Error('Unable to allocate shader program');
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Program link failed: ${gl.getProgramInfoLog(program)}`);
    }
  } catch (error) {
    if (program) gl.deleteProgram(program);
    throw error;
  } finally {
    gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
  }
  const vao = gl.createVertexArray();
  if (!vao) {
    gl.deleteProgram(program);
    throw new Error('Unable to allocate vertex array');
  }
  const locations = new Map();
  let disposed = false;

  function uniform(name) {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.max(0.25, Math.min(maxDpr, globalThis.devicePixelRatio || 1));
    const limit = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
    const width = Math.max(1, Math.min(limit[0], Math.round(bounds.width * dpr)));
    const height = Math.max(1, Math.min(limit[1], Math.round(bounds.height * dpr)));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    return [gl.drawingBufferWidth, gl.drawingBufferHeight];
  }

  return {
    gl,
    uniform,
    resize,
    draw(setUniforms = () => {}) {
      if (disposed || gl.isContextLost()) return false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(uniform('uResolution'), gl.drawingBufferWidth, gl.drawingBufferHeight);
      setUniforms(gl, uniform);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
      return true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      locations.clear();
    },
  };
}
