/**
 * "HOSPITALITY & PHILOSOPHY" marquee band as a twisted 3D ribbon (Home Philosophy section).
 *
 * The plane is 1 × 1 (x, y ∈ −0.5…0.5) and is sized in the shader (uSize, world units),
 * so the twist is computed on true proportions. Each column of the strip is rotated about
 * the band's long axis by an angle that travels along x; a rotation about that axis keeps
 * every column straight, so the plane only needs one segment in y.
 *
 * Colours are written raw (sRGB in, sRGB out — no tone mapping), like slideDistort, so the
 * band matches the CSS gradient of its DOM fallback.
 */

export const ribbonBandVertex = /* glsl */ `
  uniform vec2 uSize;     // world units
  uniform float uTime;
  uniform float uTwist;   // travelling twist amplitude, radians
  uniform float uUnroll;  // extra twist while the band enters (0 = settled)
  uniform float uWave;    // depth / height undulation, fraction of band height
  uniform float uPhase;
  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    float x = position.x;
    float y = position.y * uSize.y;

    // travelling twist + a long, slow unroll that settles as the band scrolls in
    float ang = uTwist * sin(x * 6.5 + uTime * 0.9 + uPhase)
              + uUnroll * (0.5 - x) * 3.14159265;
    float c = cos(ang);
    float s = sin(ang);

    vec3 p = vec3(x * uSize.x, y * c, y * s);
    p.z += uWave * uSize.y * 1.6 * sin(x * 4.2 + uTime * 0.7 + uPhase);
    p.y += uWave * uSize.y * 0.35 * sin(x * 3.1 - uTime * 0.5 + uPhase * 1.7);

    vNormal = normalize(normalMatrix * vec3(0.0, -s, c));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const ribbonBandFragment = /* glsl */ `
  uniform sampler2D uText;  // white glyphs on transparent, one repeat unit
  uniform float uRepeat;    // units across the band
  uniform float uOffset;    // marquee offset, in units
  uniform vec3 uColA;       // #4e89b2 (right end)
  uniform vec3 uColB;       // #4dcbe7
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    vec3 n = normalize(vNormal);
    if (!gl_FrontFacing) n = -n;

    // Figma: linear-gradient(-80.54deg, #4e89b2 17.67%, #4dcbe7 58.16%) — runs right → left
    float t = clamp((1.0 - vUv.x - 0.1767) / (0.5816 - 0.1767), 0.0, 1.0);
    vec3 col = mix(uColA, uColB, t);

    if (gl_FrontFacing) {
      float a = texture2D(uText, vec2(vUv.x * uRepeat + uOffset, vUv.y)).a;
      col = mix(col, vec3(1.0), a);
    } else {
      col *= 0.8; // plain, deeper back side
    }

    // turned-away parts darken, tilts toward the light catch a glossy streak
    float facing = clamp(abs(n.z), 0.0, 1.0);
    col *= mix(0.7, 1.0, facing);
    vec3 L = normalize(vec3(0.0, 0.62, 1.0));
    col += vec3(0.85, 0.97, 1.0) * pow(max(dot(n, L), 0.0), 48.0) * 0.45;

    gl_FragColor = vec4(col, uOpacity);
  }
`;
