/**
 * Image plane with a liquid "sweep" transition between two textures (Experiences carousel).
 *
 * uProgress 0 → 1 sweeps from uTex0 (old) to uTex1 (new) along uDir (+1 → left-to-right),
 * pushing both images with noise and tinting the seam cyan.
 * uReveal 0 → 1 wipes the plane in from the top (scroll entrance).
 * Corners are rounded with an SDF (uRadius, in the same px units as uSize).
 *
 * Textures are sampled raw (NoColorSpace) and written as-is, so colours match the <img>.
 */

export const slideDistortVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const slideDistortFragment = /* glsl */ `
  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform vec2 uImg0;      // source image sizes, px
  uniform vec2 uImg1;
  uniform vec2 uSize;      // plane size, px
  uniform float uRadius;   // corner radius, px
  uniform float uProgress;
  uniform float uReveal;
  uniform float uDir;
  uniform float uTime;
  varying vec2 vUv;

  // object-fit: cover
  vec2 coverUv(vec2 uv, vec2 size, vec2 img) {
    float rs = size.x / size.y;
    float ri = img.x / img.y;
    vec2 s = rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);
    return (uv - 0.5) * s + 0.5;
  }

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) { return 0.6 * noise(p) + 0.3 * noise(p * 2.1) + 0.1 * noise(p * 4.3); }

  void main() {
    vec2 uv = vUv;
    float n = fbm(uv * vec2(3.0, 2.2) + uTime * 0.08);

    // --- transition sweep ---
    float p = uProgress;
    float along = uDir > 0.0 ? uv.x : 1.0 - uv.x;
    float sweep = along * 0.75 + n * 0.25;            // 0..1, wobbly seam
    float edge = p * 1.3 - 0.15;
    float m = smoothstep(edge - 0.12, edge + 0.12, sweep); // 1 = still the old image
    float k = sin(p * 3.14159265);                    // distortion peaks mid-transition

    vec2 push = vec2(uDir * (n - 0.5), (n - 0.5) * 0.45) * 0.22 * k;
    vec3 oldCol = texture2D(uTex0, coverUv(uv + push * (1.0 - m) + vec2(uDir * 0.04 * p, 0.0), uSize, uImg0)).rgb;

    // slight RGB split on the incoming image while it moves
    vec2 nuv = coverUv(uv - push * m - vec2(uDir * 0.04 * (1.0 - p), 0.0), uSize, uImg1);
    vec2 split = vec2(0.006 * k * uDir, 0.0);
    vec3 newCol = vec3(
      texture2D(uTex1, nuv + split).r,
      texture2D(uTex1, nuv).g,
      texture2D(uTex1, nuv - split).b
    );

    vec3 col = mix(newCol, oldCol, m);
    float seam = (1.0 - abs(m * 2.0 - 1.0)) * k;
    col += vec3(0.25, 0.74, 0.86) * seam * 0.35;      // brand cyan on the seam

    // --- scroll reveal (top → bottom, wobbly edge) ---
    float r = uReveal * 1.3 - 0.15;
    float hidden = smoothstep(r - 0.1, r + 0.1, (1.0 - uv.y) * 0.8 + n * 0.2);

    // --- rounded corners ---
    vec2 px = (uv - 0.5) * uSize;
    vec2 q = abs(px) - (uSize * 0.5 - uRadius);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    float alpha = 1.0 - smoothstep(-0.75, 0.75, d);

    gl_FragColor = vec4(col, alpha * (1.0 - hidden));
  }
`;
