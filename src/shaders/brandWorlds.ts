/**
 * Brands page "worlds": one rounded panel that shows two brands at a time.
 * uProgress 0 → 1 (scrubbed by scroll): the new brand rises over the old one behind a liquid
 * front, while the old panel shrinks back and darkens.
 *
 * Each world = its photo in part of the panel (right side, or the top on phones), melting into
 * the brand's own colour where the copy sits. The same picture is built in CSS in BrandList.tsx
 * for the no-WebGL fallback: keep REGION/FADE there and here in step.
 * Textures and colours are raw sRGB, written as-is.
 */

export const brandWorldsVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const brandWorldsFragment = /* glsl */ `
  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform vec2 uImg0;
  uniform vec2 uImg1;
  uniform vec2 uFocus0;
  uniform vec2 uFocus1;
  uniform vec3 uBg0;
  uniform vec3 uBg1;
  uniform vec3 uAccent;    // incoming brand
  uniform vec2 uSize;      // panel, px
  uniform float uRadius;   // px
  uniform float uProgress;
  uniform float uStacked;  // 1 = phone layout (photo on top)
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  vec3 world(sampler2D tex, vec2 img, vec2 focus, vec3 bg, vec2 uv, float split) {
    vec2 lo = uStacked > 0.5 ? vec2(0.0, 0.52) : vec2(0.3, 0.0);
    vec2 span = 1.0 - lo;
    vec2 r = (uv - lo) / span;
    float fade = uStacked > 0.5 ? smoothstep(0.0, 0.5, r.y) : smoothstep(0.0, 0.42, r.x);

    // object-fit: cover + object-position, 4% larger than its box so it can lean with the pointer
    vec2 box = span * uSize;
    float rs = box.x / box.y;
    float ri = img.x / img.y;
    vec2 s = (rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs)) / 1.04;
    vec2 t = (1.0 - s) * vec2(focus.x, 1.0 - focus.y) + clamp(r, 0.0, 1.0) * s;
    t += uPointer * 0.018 * s;
    vec3 col = vec3(texture2D(tex, t + vec2(split, 0.0)).r, texture2D(tex, t).g, texture2D(tex, t - vec2(split, 0.0)).b);

    col = mix(bg, col, fade);
    // foot of the panel: calm enough for the brand index
    return mix(col, bg, (1.0 - smoothstep(0.0, 0.24, uv.y)) * 0.88);
  }

  float panelAlpha(vec2 uv, float scale) {
    vec2 q = abs((uv - 0.5) * uSize) - (uSize * 0.5 * scale - uRadius);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    return 1.0 - smoothstep(-0.75, 0.75, d);
  }

  void main() {
    vec2 uv = vUv;
    float p = uProgress;
    float k = sin(p * 3.14159265); // the liquid is strongest half-way
    float n = noise(vec2(uv.x * 3.2, uTime * 0.25 + p * 2.0)) - 0.5;
    float n2 = noise(uv * vec2(5.0, 4.0) + uTime * 0.15) - 0.5;

    // old panel: shrinks back
    float scale = 1.0 - 0.07 * p;
    vec2 ouv = (uv - 0.5) / scale + 0.5;
    float front = p * 1.04 - 0.02 + (n * 0.2 + n2 * 0.05) * k;
    float gap = uv.y - front;                          // > 0 = above the front
    float near = exp(-max(gap, 0.0) * 9.0) * k;        // old photo is pushed up by the wave
    vec3 col = world(uTex0, uImg0, uFocus0, uBg0, ouv + vec2(n2 * 0.1, -0.05) * near, 0.0) * (1.0 - 0.45 * p);
    float alpha = panelAlpha(uv, scale);

    if (p > 0.0) {
      // new panel: rides up behind the front, refracted near its edge
      float inside = exp(min(gap, 0.0) * 7.0) * k;
      vec2 nuv = uv + vec2(n2 * 0.12, (1.0 - p) * 0.35 + n * 0.12) * vec2(inside, 1.0) * vec2(1.0, 1.0 - p * p);
      vec3 inc = world(uTex1, uImg1, uFocus1, uBg1, nuv, 0.008 * inside);
      inc += uAccent * exp(-abs(gap) * 46.0) * k * 0.5; // lit rim in the brand's colour
      float m = 1.0 - smoothstep(-0.0015, 0.0015, gap);
      col = mix(col, inc, m);
      alpha = mix(alpha, panelAlpha(uv, 1.0), m);
    }

    gl_FragColor = vec4(col, alpha);
  }
`;
