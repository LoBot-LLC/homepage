/**
 * Hand-written GLSL used by the world. Kept in one module so the shader strings
 * can be shared between zones (noise helpers are prepended where needed).
 */

export const NOISE = /* glsl */ `
  float hash31(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }
`;

/** Organic, displaced polyhedron with a fresnel rim — the LoBot "core". */
export const CORE_VERT = /* glsl */ `
  uniform float uAmp;
  uniform float uTime;
  uniform float uFocus;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;
  varying vec3 vPos;

  ${NOISE}

  void main() {
    vec3 pos = position;
    float n = fbm(normal * 1.6 + vec3(0.0, uTime * 0.16, 0.0));
    float pulse = 0.5 + 0.5 * sin(uTime * 0.9);
    float displacement = (n - 0.5) * uAmp * (0.6 + pulse * 0.5) + uFocus * 0.12 * sin(uTime + pos.y * 2.0);
    pos += normal * displacement;

    vNoise = n;
    vPos = pos;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

export const CORE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAccent;
  uniform vec3 uBase;
  uniform float uFocus;
  /* 0 = invisible, 1 = solid. The hero wants a structure, not a disc. */
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;
  varying vec3 vPos;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    float fres = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.1);
    float veins = smoothstep(0.42, 0.62, vNoise);
    float scan = smoothstep(0.48, 0.52, fract(vPos.y * 0.34 - uTime * 0.15));

    vec3 col = uBase * 0.7;
    col += uAccent * (0.25 + veins * 0.85);
    col += uAccent * fres * (1.35 + uFocus * 0.8);
    col += vec3(0.75, 1.0, 0.97) * pow(fres, 5.0) * 0.9;
    col += uAccent * scan * 0.1;

    float alpha = (0.82 + fres * 0.18) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Holographic slab: grid, scanline, forecast curve and fresnel edge. */
export const SLAB_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

export const SLAB_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uFocus;
  uniform vec3 uAccent;
  uniform vec3 uAlert;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  float grid(vec2 uv, float scale, float width) {
    vec2 g = abs(fract(uv * scale) - 0.5) / fwidth(uv * scale);
    float line = min(g.x, g.y);
    return 1.0 - min(line / width, 1.0);
  }

  void main() {
    vec2 uv = vUv;
    float fres = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vView))), 0.0, 1.0), 2.0);

    float g = grid(uv, 14.0, 1.2) * 0.16;
    g += grid(uv, 3.5, 1.8) * 0.1;

    // Forecast band: three smooth curves stacked against the baseline.
    float x = uv.x;
    float c1 = 0.38 + 0.16 * sin(x * 5.2 + uTime * 0.5) + x * 0.18;
    float c2 = 0.30 + 0.12 * sin(x * 4.1 + uTime * 0.35 + 1.4) + x * 0.14;
    float line1 = smoothstep(0.012, 0.0, abs(uv.y - c1));
    float line2 = smoothstep(0.01, 0.0, abs(uv.y - c2));
    float fill = step(c2, uv.y) * step(uv.y, c1) * 0.1;

    float scan = smoothstep(0.0, 0.06, abs(fract(uv.y * 1.2 - uTime * 0.18) - 0.5)) * 0.0
               + smoothstep(0.02, 0.0, abs(fract(uv.y * 1.2 - uTime * 0.18) - 0.5)) * 0.35;

    vec3 col = uAccent * (g + line1 * 1.5 + line2 * 0.8 + fill + fres * 0.9);
    col += uAccent * 0.06;
    col += uAlert * smoothstep(0.75, 1.0, uv.x) * 0.04;
    col += uAccent * scan * (0.35 + uFocus * 0.4);

    gl_FragColor = vec4(col, 0.24 + g + line1 * 0.7 + fres * 0.5);
  }
`;

/** Sun-burst style additive glow sprite for stars, nodes and portals. */
export const GLOW_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const GLOW_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float glow = pow(clamp(1.0 - d, 0.0, 1.0), 2.6);
    gl_FragColor = vec4(uColor * glow * uIntensity, glow);
  }
`;

/** Particle field with soft round sprites. */
export const DUST_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.25 + aPhase * 6.28) * 0.6;
    p.x += cos(uTime * 0.18 + aPhase * 3.14) * 0.5;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aScale * (140.0 / max(-mv.z, 0.001));
    vAlpha = clamp(1.0 - (-mv.z) / 190.0, 0.0, 1.0) * (0.35 + 0.65 * aScale);
    gl_Position = projectionMatrix * mv;
  }
`;

export const DUST_FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.1, d);
    gl_FragColor = vec4(uColor, a * vAlpha * 0.85);
  }
`;
