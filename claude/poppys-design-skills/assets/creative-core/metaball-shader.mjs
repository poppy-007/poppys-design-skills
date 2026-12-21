// Original WebGL2 sample. uPointer is normalized with bottom-left origin.
// uTheme is a linear-light RGB triplet. The example is a render mechanism,
// while a separate simulation should own any logical split/merge state.
export const metaballFragmentSource = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec3 uTheme;
uniform float uTime;
out vec4 fragColor;

float sdSphere(vec3 p, float radius) { return length(p) - radius; }

float smoothUnion(float a, float b, float width) {
  float blend = clamp(0.5 + 0.5 * (b - a) / width, 0.0, 1.0);
  return mix(b, a, blend) - width * blend * (1.0 - blend);
}

float sceneDistance(vec3 p) {
  float aspect = uResolution.x / uResolution.y;
  vec2 target = (uPointer - 0.5) * vec2(aspect, 1.0) * 2.8;
  float primary = sdSphere(p - vec3(-0.25, 0.0, 0.0), 0.76);
  float satellite = sdSphere(p - vec3(target, 0.12 * sin(uTime)), 0.36);
  return smoothUnion(primary, satellite, 0.42);
}

float trace(vec3 eye, vec3 ray) {
  float distance = 0.0;
  for (int i = 0; i < 96; i++) {
    float field = sceneDistance(eye + ray * distance);
    if (field < 0.0015) return distance;
    distance += max(field * 0.8, 0.0004);
    if (distance > 12.0) break;
  }
  return -1.0;
}

vec3 surfaceNormal(vec3 p) {
  const float epsilon = 0.001;
  const vec3 x = vec3(epsilon, 0.0, 0.0);
  const vec3 y = vec3(0.0, epsilon, 0.0);
  const vec3 z = vec3(0.0, 0.0, epsilon);
  return normalize(vec3(
    sceneDistance(p+x) - sceneDistance(p-x),
    sceneDistance(p+y) - sceneDistance(p-y),
    sceneDistance(p+z) - sceneDistance(p-z)
  ));
}

vec3 linearToDisplay(vec3 linearColor) {
  vec3 color = max(linearColor, 0.0);
  vec3 low = 12.92 * color;
  vec3 high = 1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, lessThanEqual(color, vec3(0.0031308)));
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution) / uResolution.y;
  vec3 eye = vec3(0.0, 0.0, 4.2);
  vec3 ray = normalize(vec3(uv, -2.0));
  vec3 color = mix(vec3(0.02, 0.025, 0.035), vec3(0.10, 0.11, 0.13), exp(-dot(uv, uv)));
  float distance = trace(eye, ray);
  if (distance >= 0.0) {
    vec3 p = eye + distance * ray;
    vec3 n = surfaceNormal(p);
    vec3 light = normalize(vec3(-0.5, 0.9, 1.0));
    vec3 halfVector = normalize(light - ray);
    float diffuse = max(0.0, dot(n, light));
    float highlight = pow(max(0.0, dot(n, halfVector)), 42.0);
    float rim = pow(1.0 - max(0.0, dot(n, -ray)), 3.0);
    color = uTheme * (0.24 + 0.64 * diffuse) + vec3(highlight * 0.8 + rim * 0.22);
  }
  fragColor = vec4(linearToDisplay(clamp(color, 0.0, 1.0)), 1.0);
}`;
