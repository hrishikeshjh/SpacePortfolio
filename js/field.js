/**
 * WebGL2 particle field built on Three.js r187.
 * Three render passes:
 *   1. Additive 52k (desktop) / 22k (mobile) particles with curl-noise wind,
 *      drift, dolly tunnel wrap, depth-of-field bokeh, lens flare spikes, and repel.
 *   2. Quarter-resolution separable Gaussian bloom + procedural 3D simplex haze.
 *   3. Post-process composite: glitch tear/jitter, chromatic aberration, bloom,
 *      haze, ambient lift, film grain, scanlines, and vignette.
 */

import * as THREE from "../vendor/three.module.min.js";
import { createTargets, scatterAmbient } from "./sampler.js";

const SIMPLEX_NOISE_GLSL = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
    i.y + vec4(0.0, i1.y, i2.y, 1.0)) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const PARTICLE_VERT = `
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec2 aAlpha;
attribute vec2 aDrift;
attribute vec4 aSeed;
attribute vec4 aColorFrom;
attribute vec4 aColorTo;

uniform float uTime;
uniform float uMorph;
uniform float uScatter;
uniform float uPixelRatio;
uniform float uPointScale;
uniform float uRepel;
uniform float uLight;
uniform float uLightRadius;
uniform float uAudio;
uniform float uFocus;
uniform float uAperture;
uniform float uDepth;
uniform float uFall;
uniform float uDolly;
uniform vec2 uCam;
uniform vec2 uMouse;
uniform vec2 uResolution;
uniform vec2 uWind;

varying float vAlpha;
varying float vTint;
varying float vBokeh;
varying float vFlare;
varying vec4 vColor;

${SIMPLEX_NOISE_GLSL}

float easeInOut(float t) {
  return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
}

vec2 curl(vec2 q, float t) {
  float e = 0.12;
  float a = snoise(vec3(q + vec2(0.0, e), t));
  float b = snoise(vec3(q - vec2(0.0, e), t));
  float c = snoise(vec3(q + vec2(e, 0.0), t));
  float d = snoise(vec3(q - vec2(e, 0.0), t));
  return vec2(a - b, -(c - d)) / (2.0 * e);
}

void main() {
  float m = easeInOut(clamp(uMorph * 1.6 - aSeed.x * 0.6, 0.0, 1.0));
  vec3 p = mix(aFrom, aTo, m);
  vColor = mix(aColorFrom, aColorTo, m);

  // Atmosphere particles fall slowly and sway, like ash or snow.
  float drift = mix(aDrift.x, aDrift.y, m);
  if (drift > 0.0) {
    float span = uResolution.y * 1.3;
    float fall = uTime * uFall * (0.35 + aSeed.w) * (1.0 + max(p.z, 0.0) / 300.0);
    float y = mod(p.y + span * 0.5 - fall, span) - span * 0.5;
    p.y = mix(p.y, y, drift);
    p.x += sin(uTime * (0.15 + aSeed.y * 0.2) + aSeed.x * 30.0) * 22.0 * drift;
  }

  // The wind. Ordered left to right so words leave the way they were read.
  float sweep = clamp(p.x / uResolution.x + 0.5, 0.0, 1.0);
  float order = sweep * 0.65 + aSeed.y * 0.35;
  float s = clamp(uScatter * 1.8 - order * 0.8, 0.0, 1.0);
  float g = 1.0 - pow(1.0 - s, 2.8);
  vec2 q = p.xy * 0.0017;
  float tt = uTime * 0.045 + aSeed.x * 0.35;
  float reach = 0.3 + aSeed.z * 0.9 + aSeed.w * 0.6;
  vec2 flow = uWind * (0.45 + aSeed.w * 0.9) + curl(q, tt) * 150.0;
  flow += vec2(
    snoise(vec3(q * 4.0, tt + 3.0)),
    snoise(vec3(q * 4.0 + 9.0, tt + 5.0))
  ) * 70.0 * g;
  p.xy += flow * g * reach;
  p.z += (snoise(vec3(q * 2.0 + 17.0, tt)) * 520.0 - 160.0) * g * reach;

  // Barely-there life, a little more when the music swells.
  p.xy += vec2(
    snoise(vec3(p.xy * 0.004, uTime * 0.1 + aSeed.x * 4.0)),
    snoise(vec3(p.xy * 0.004 + 31.7, uTime * 0.1 + aSeed.y * 4.0))
  ) * (0.8 + uAudio * 3.0);

  // Dolly: the camera travels forward; atmosphere wraps into an endless tunnel.
  p.z += uDolly;
  if (drift > 0.0) {
    float zw = mod(p.z + 1800.0, 2400.0) - 1800.0;
    p.z = mix(p.z, zw, drift);
  }
  // Solid things the camera has passed clear out quickly, so the beat in
  // front is never crowded by the one behind; the atmosphere lingers longer.
  float behind = mix(
    smoothstep(620.0, 1000.0, p.z),
    smoothstep(uDepth * 0.55, uDepth * 0.8, p.z),
    drift
  );

  // Perspective about the focal plane (z = 0 is 1:1 with the page).
  float k = uDepth / max(uDepth - p.z, 40.0);
  vec2 screen = p.xy * k + uCam * (1.0 - k);

  vec2 dm = screen - uMouse;
  float d = length(dm);
  float push = uRepel * smoothstep(140.0, 0.0, d) * clamp(k, 0.0, 1.5);
  screen += (dm / max(d, 0.001)) * push * 38.0;

  gl_Position = projectionMatrix * vec4(screen, 0.0, 1.0);

  // Depth of field.
  float coc = min(abs(p.z - uFocus) * uAperture, 26.0);
  float base = (0.8 + aSeed.z * 1.5) * uPointScale * clamp(k, 0.4, 2.5);
  float size = base + coc;
  vBokeh = clamp(coc / 5.0, 0.0, 1.0);

  float alpha = mix(aAlpha.x, aAlpha.y, m);
  alpha *= clamp(pow(base / size, 1.5) * 1.7, 0.0, 1.0);
  alpha *= 1.0 - behind;
  // Depth fog: solid things far down the tunnel stay hidden until approached.
  alpha *= mix(smoothstep(-950.0, -420.0, p.z), 1.0, drift);
  vFlare = step(0.92, aSeed.w) * step(0.6, aSeed.z) * (1.0 - vBokeh) * drift;
  alpha *= 0.78 + 0.22 * sin(uTime * (0.6 + aSeed.w * 2.0) + aSeed.x * 40.0);
  float lamp = smoothstep(uLightRadius, uLightRadius * 0.1, d);
  alpha *= mix(1.0, 0.3 + lamp * 1.3, uLight);
  vAlpha = alpha;
  vTint = aSeed.y;

  gl_PointSize = size * uPixelRatio * (1.0 + vFlare * 5.0);
  // Invisible particles (fogged, faded, behind the camera) are never
  // rasterised: a zero-size point off screen costs the GPU nothing.
  if (alpha < 0.003) {
    gl_PointSize = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
}
`;

const PARTICLE_FRAG = `
varying float vAlpha;
varying float vTint;
varying float vBokeh;
varying float vFlare;
varying vec4 vColor;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  float soft = smoothstep(0.5, 0.05, r);
  float disc = smoothstep(0.5, 0.43, r) * (0.72 + 0.28 * smoothstep(0.22, 0.46, r));
  float a = mix(soft, disc, vBokeh);
  // A few bright motes catch the lens: a small core and four thin spikes.
  // Only the rare flare particles pay for the core and spikes.
  if (vFlare > 0.001) {
    float core = exp(-r * r * 260.0);
    float spikes = (exp(-abs(c.x) * 90.0) + exp(-abs(c.y) * 90.0)) * smoothstep(0.5, 0.0, r) * 0.45;
    a = mix(a, core + spikes, vFlare);
  }
  a *= vAlpha;
  if (a < 0.002) discard;
  vec3 snow = vec3(0.92, 0.97, 1.0);
  vec3 cold = vec3(0.54, 0.84, 1.0);
  vec3 color = mix(snow, cold, smoothstep(0.5, 1.0, vTint) + vBokeh * 0.28);
  // Particles that carry their own colour (the portrait) use it instead.
  color = mix(color, vColor.rgb, vColor.a);
  gl_FragColor = vec4(color * a, a);
}
`;

const FULLSCREEN_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const BLUR_FRAG = `
uniform sampler2D uInput;
uniform vec2 uStep;
uniform float uThreshold;
uniform float uHazePass;
uniform float uTime;
uniform float uAspect;
varying vec2 vUv;

${SIMPLEX_NOISE_GLSL}

vec3 tap(vec2 uv) {
  return max(texture2D(uInput, uv).rgb - uThreshold, 0.0);
}
void main() {
  vec3 c = tap(vUv) * 0.2270;
  c += tap(vUv + uStep * 1.3846) * 0.3162;
  c += tap(vUv - uStep * 1.3846) * 0.3162;
  c += tap(vUv + uStep * 3.2308) * 0.0703;
  c += tap(vUv - uStep * 3.2308) * 0.0703;
  float h = 0.0;
  if (uHazePass > 0.5) {
    vec2 hq = vec2(vUv.x * uAspect, vUv.y) * 1.2;
    float t = uTime * 0.012;
    h = snoise(vec3(hq, t)) * 0.6 + snoise(vec3(hq * 2.3 + 7.0, t * 1.7)) * 0.3
      + snoise(vec3(hq * 5.1 + 3.0, t * 2.3)) * 0.1;
    h = smoothstep(-0.2, 1.0, h);
  }
  gl_FragColor = vec4(c, h);
}
`;

const POST_FRAG = `
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform float uTime;
uniform float uGlitch;
uniform float uGrain;
uniform float uBloomStrength;
uniform float uHaze;
uniform float uLift;
uniform float uLightMode;
uniform float uAudio;
uniform vec2 uResolution;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = vUv;
  float frame = floor(uTime * 24.0);

  float band = floor(uv.y * 48.0);
  float tear = step(1.0 - uGlitch * 0.45, hash(vec2(band, frame)));
  float fine = floor(uv.y * uResolution.y / 3.0);
  float jitter = step(0.985, hash(vec2(fine, frame + 7.0))) * uGlitch;
  uv.x += (hash(vec2(band, frame + 1.0)) - 0.5) * 0.08 * tear * uGlitch;
  uv.x += (hash(vec2(fine, frame)) - 0.5) * 0.02 * jitter;

  vec2 dir = uv - 0.5;
  float ca = mix(0.0035, 0.0012, uLightMode) + uGlitch * 0.012;
  vec3 raw;
  raw.r = texture2D(uScene, uv - dir * ca).r;
  raw.g = texture2D(uScene, uv).g;
  raw.b = texture2D(uScene, uv + dir * ca).b;

  vec3 bloom = texture2D(uBloom, uv).rgb;
  // Haze, computed at quarter resolution in the blur pass (alpha).
  float h = texture2D(uBloom, vUv).a;
  float grain = hash(vUv * uResolution + frame) - 0.5;
  vec2 v = vUv - 0.5;

  // Dark mode composite
  vec3 darkCol = raw + bloom * uBloomStrength;
  vec3 haze = mix(vec3(0.008, 0.022, 0.044), vec3(0.024, 0.056, 0.095), h);
  darkCol += haze * h * uHaze * (1.0 + uAudio * 0.8);
  float lum = dot(darkCol, vec3(0.333));
  darkCol += vec3(0.002, 0.004, 0.009) * uLift;
  darkCol += tear * uGlitch * 0.04 * hash(vec2(frame, band + 3.0));
  darkCol += grain * (uGrain + uGlitch * 0.08) * (0.6 + lum);
  float scan = sin(vUv.y * uResolution.y * 1.5708) * 0.5 + 0.5;
  darkCol *= 1.0 - scan * 0.035;
  darkCol *= 1.0 - dot(v, v) * 1.1;
  darkCol = max(darkCol, 0.0);

  // Light mode composite: ice-white paper + crisp navy/cerulean ink particles
  vec3 paper = mix(
    vec3(0.949, 0.969, 0.988),
    vec3(0.845, 0.914, 0.972),
    h * clamp(uHaze, 0.0, 1.0) * 0.65
  );
  float bloomLum = max(max(bloom.r, bloom.g), bloom.b);
  paper = mix(paper, vec3(0.75, 0.89, 0.98), clamp(bloomLum * 0.22, 0.0, 0.34));
  float rawEnergy = max(max(raw.r, raw.g), raw.b);
  float blueBias = clamp((raw.b - raw.r) * 2.2, 0.0, 1.0);
  float warmBias = clamp((raw.r - raw.b) * 1.8, 0.0, 1.0);
  vec3 ink = mix(vec3(0.043, 0.118, 0.205), vec3(0.008, 0.435, 0.715), blueBias * 0.78);
  ink = mix(ink, vec3(0.11, 0.15, 0.22), warmBias * 0.45);
  float inkDensity = 1.0 - exp(-rawEnergy * 1.95);
  vec3 lightCol = mix(paper, ink, clamp(inkDensity, 0.0, 0.96));
  lightCol += grain * 0.013;
  lightCol *= 1.0 - dot(v, v) * 0.09;
  lightCol = clamp(lightCol, 0.0, 1.0);

  gl_FragColor = vec4(mix(darkCol, lightCol, uLightMode), 1.0);
}
`;

const EASINGS = {
  linear: (t) => t,
  in: (t) => t * t * t,
  out: (t) => 1 - (1 - t) ** 4,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
};

const QUALITY_TIERS = [1, 0.85, 0.7];

export class Field {
  constructor(canvas, opts = {}) {
    this.level = opts.level;
    this.fixed =
      opts.width && opts.height
        ? { w: opts.width, h: opts.height, ratio: opts.pixelRatio }
        : undefined;

    const isMobile = (opts.width ?? window.innerWidth) < 768;
    this.n = isMobile ? 22000 : 52000;
    this.w = 0;
    this.h = 0;
    this.depth = 1000;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: opts.preserveDrawingBuffer ?? false,
    });

    const rtOpts = {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    };
    this.sceneTarget = new THREE.WebGLRenderTarget(1, 1, rtOpts);
    this.blurA = new THREE.WebGLRenderTarget(1, 1, rtOpts);
    this.blurB = new THREE.WebGLRenderTarget(1, 1, rtOpts);

    this.camera = new THREE.OrthographicCamera();
    this.scene = new THREE.Scene();
    this.quadScene = new THREE.Scene();
    this.geometry = new THREE.BufferGeometry();

    const n = this.n;
    this.from = new Float32Array(3 * n);
    this.to = new Float32Array(3 * n);
    this.alpha = new Float32Array(2 * n);
    this.drift = new Float32Array(2 * n);
    this.colorFrom = new Float32Array(4 * n);
    this.colorTo = new Float32Array(4 * n);
    this.seed = new Float32Array(4 * n);
    for (let i = 0; i < 4 * n; i += 1) this.seed[i] = Math.random();
    for (let i = 0; i < n; i += 1) this.seed[4 * i + 2] = Math.random() ** 3;

    this.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
    this.geometry.setAttribute("aFrom", new THREE.BufferAttribute(this.from, 3));
    this.geometry.setAttribute("aTo", new THREE.BufferAttribute(this.to, 3));
    this.geometry.setAttribute("aAlpha", new THREE.BufferAttribute(this.alpha, 2));
    this.geometry.setAttribute("aDrift", new THREE.BufferAttribute(this.drift, 2));
    this.geometry.setAttribute("aSeed", new THREE.BufferAttribute(this.seed, 4));
    this.geometry.setAttribute("aColorFrom", new THREE.BufferAttribute(this.colorFrom, 4));
    this.geometry.setAttribute("aColorTo", new THREE.BufferAttribute(this.colorTo, 4));

    this.mouse = new THREE.Vector2(99999, 99999);
    this.mouseTarget = new THREE.Vector2(99999, 99999);
    this.tilt = new THREE.Vector2();

    this.material = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 1 },
        uScatter: { value: 0.15 },
        uPixelRatio: { value: 1 },
        uPointScale: { value: 1 },
        uRepel: { value: 0.6 },
        uLight: { value: 0 },
        uLightRadius: { value: 220 },
        uAudio: { value: 0 },
        uFocus: { value: 0 },
        uAperture: { value: isMobile ? 0.016 : 0.022 },
        uDepth: { value: 1000 },
        uFall: { value: 9 },
        uDolly: { value: 0 },
        uCam: { value: new THREE.Vector2() },
        uMouse: { value: this.mouse },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uWind: { value: new THREE.Vector2(240, 10) },
      },
    });

    const points = new THREE.Points(this.geometry, this.material);
    points.frustumCulled = false;
    this.scene.add(points);

    this.blur = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLUR_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uInput: { value: null },
        uStep: { value: new THREE.Vector2() },
        uThreshold: { value: 0 },
        uHazePass: { value: 0 },
        uTime: { value: 0 },
        uAspect: { value: 1 },
      },
    });

    this.post = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: POST_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uScene: { value: this.sceneTarget.texture },
        uBloom: { value: this.blurB.texture },
        uTime: { value: 0 },
        uGlitch: { value: 0 },
        uGrain: { value: 0.032 },
        uBloomStrength: { value: 0.82 },
        uHaze: { value: 0.42 },
        uLift: { value: 1.0 },
        uLightMode: { value: 0.0 },
        uAudio: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
      },
    });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post);
    this.quadScene.add(this.quad);

    this.tweens = new Map();
    this.timeOverride = null;
    this.glitchHold = null;
    this.glitchLevel = 0;
    this.dirtyFrom = Infinity;
    this.dirtyTo = 0;
    this.dirtyAll = false;
    this.dollyTarget = 0;
    this.dollyMax = 0;
    this.raf = 0;
    this.startTime = performance.now();
    this.lastDraw = 0;
    this.quality = 0;
    this.slowFrames = 0;
    this.onFrame = null;
    this.last = performance.now();
    this.offline = false;

    this.resize();
    const initial = createTargets(n);
    for (let i = 0; i < n; i += 1) {
      scatterAmbient(initial, i, this.w, this.h);
      initial.alpha[i] *= 0.6;
    }
    this.setTargets(initial, true);
    this.loop();
  }

  get canvas() {
    return this.renderer.domElement;
  }

  get uniforms() {
    return this.material.uniforms;
  }

  get dolly() {
    return this.uniforms.uDolly.value;
  }

  get pointerPosition() {
    return this.mouse;
  }

  get elapsed() {
    return (performance.now() - this.startTime) / 1000;
  }

  resize() {
    const w = this.fixed?.w ?? window.innerWidth;
    const h = this.fixed?.h ?? window.innerHeight;
    const maxRatio = (w < 768 ? 1.25 : 1.5) * QUALITY_TIERS[this.quality];
    const ratio =
      this.fixed?.ratio ?? Math.max(1, Math.min(window.devicePixelRatio, maxRatio));

    this.w = w;
    this.h = h;
    this.depth = 1.1 * Math.max(w, h);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, !this.fixed);

    const pw = Math.round(w * ratio);
    const ph = Math.round(h * ratio);
    this.sceneTarget.setSize(pw, ph);
    const bw = Math.max(1, Math.round(pw / 4));
    const bh = Math.max(1, Math.round(ph / 4));
    this.blurA.setSize(bw, bh);
    this.blurB.setSize(bw, bh);

    Object.assign(this.camera, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
      near: -1,
      far: 1,
    });
    this.camera.updateProjectionMatrix();

    this.uniforms.uPixelRatio.value = ratio;
    this.uniforms.uDepth.value = this.depth;
    this.uniforms.uResolution.value.set(w, h);
    this.post.uniforms.uResolution.value.set(pw, ph);
  }

  pointer(x, y = 0) {
    if (x === null) {
      this.mouseTarget.set(99999, 99999);
      return;
    }
    const px = x - this.w / 2;
    const py = this.h / 2 - y;
    if (this.mouse.x > 5e4) this.mouse.set(px, py);
    this.mouseTarget.set(px, py);
  }

  setTilt(x, y) {
    this.tilt.set(x, y);
  }

  setDollyRange(max) {
    this.dollyMax = max;
    this.dollyTarget = Math.min(this.dollyTarget, max);
  }

  travel(delta) {
    this.dollyTarget = Math.min(this.dollyMax, Math.max(0, this.dollyTarget + delta));
  }

  travelTo(target) {
    this.dollyTarget = Math.min(this.dollyMax, Math.max(0, target));
  }

  setTargets(targets, immediate = false) {
    const morph = this.uniforms.uMorph.value;
    for (let i = 0; i < this.n; i += 1) {
      const clamped = Math.min(1, Math.max(0, 1.6 * morph - 0.6 * this.seed[4 * i]));
      const m = EASINGS.inOut(clamped);
      for (let k = 0; k < 3; k += 1) {
        const idx = 3 * i + k;
        const current = this.from[idx] + (this.to[idx] - this.from[idx]) * m;
        const next = k < 2 ? targets.xy[2 * i + k] : targets.z[i];
        this.from[idx] = immediate ? next : current;
        this.to[idx] = next;
      }
      const curAlpha = this.alpha[2 * i] + (this.alpha[2 * i + 1] - this.alpha[2 * i]) * m;
      const curDrift = this.drift[2 * i] + (this.drift[2 * i + 1] - this.drift[2 * i]) * m;
      this.alpha[2 * i] = immediate ? targets.alpha[i] : curAlpha;
      this.alpha[2 * i + 1] = targets.alpha[i];
      this.drift[2 * i] = immediate ? targets.drift[i] : curDrift;
      this.drift[2 * i + 1] = targets.drift[i];
      for (let k = 0; k < 4; k += 1) {
        const idx = 4 * i + k;
        const curCol = this.colorFrom[idx] + (this.colorTo[idx] - this.colorFrom[idx]) * m;
        const nextCol = targets.color ? targets.color[idx] : k < 3 ? curCol : 0;
        this.colorFrom[idx] = immediate ? nextCol : curCol;
        this.colorTo[idx] = nextCol;
      }
    }
    this.uniforms.uMorph.value = immediate ? 1 : 0;
    this.tweens.get("morph")?.resolve();
    this.tweens.delete("morph");
    this.flag(this.n, true);
  }

  write(i, x, y, z, alpha) {
    const idx = 3 * i;
    this.from[idx] = x;
    this.from[idx + 1] = y;
    this.from[idx + 2] = z;
    this.to[idx] = x;
    this.to[idx + 1] = y;
    this.to[idx + 2] = z;
    this.alpha[2 * i] = alpha;
    this.alpha[2 * i + 1] = alpha;
    this.drift[2 * i] = 0;
    this.drift[2 * i + 1] = 0;
  }

  place(i, x, y, z) {
    const idx = 3 * i;
    this.from[idx] = x;
    this.from[idx + 1] = y;
    this.from[idx + 2] = z;
    this.to[idx] = x;
    this.to[idx + 1] = y;
    this.to[idx + 2] = z;
  }

  flag(end, all = false, start = 0) {
    this.dirtyFrom = Math.min(this.dirtyFrom, start);
    this.dirtyTo = Math.max(this.dirtyTo, end);
    this.dirtyAll = this.dirtyAll || all;
  }

  upload() {
    if (this.dirtyTo <= this.dirtyFrom) return;
    const attrs = this.dirtyAll
      ? ["aFrom", "aTo", "aAlpha", "aDrift", "aColorFrom", "aColorTo"]
      : ["aFrom", "aTo", "aAlpha"];
    for (const name of attrs) {
      const attr = this.geometry.getAttribute(name);
      attr.clearUpdateRanges();
      attr.addUpdateRange(
        this.dirtyFrom * attr.itemSize,
        (this.dirtyTo - this.dirtyFrom) * attr.itemSize
      );
      attr.needsUpdate = true;
    }
    this.dirtyFrom = Infinity;
    this.dirtyTo = 0;
    this.dirtyAll = false;
  }

  channelUniform(name) {
    const u = this.uniforms;
    const p = this.post.uniforms;
    return {
      morph: u.uMorph,
      scatter: u.uScatter,
      light: u.uLight,
      repel: u.uRepel,
      scale: u.uPointScale,
      focus: u.uFocus,
      aperture: u.uAperture,
      fall: u.uFall,
      grain: p.uGrain,
      haze: p.uHaze,
      lift: p.uLift,
      lightMode: p.uLightMode,
      bloom: p.uBloomStrength,
    }[name];
  }

  tween(channel, target, durationSec, ease = "inOut") {
    const uniform = this.channelUniform(channel);
    this.tweens.get(channel)?.resolve();
    this.tweens.delete(channel);
    return new Promise((resolve) => {
      if (durationSec <= 0) {
        uniform.value = target;
        resolve();
        return;
      }
      this.tweens.set(channel, {
        from: uniform.value,
        to: target,
        dur: 1000 * durationSec,
        start: performance.now(),
        ease,
        resolve,
      });
    });
  }

  glitch(amount = 1) {
    this.glitchLevel = Math.max(this.glitchLevel, amount);
  }

  setFrameHook(fn) {
    this.onFrame = fn;
  }

  pass(material, target) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.camera);
  }

  adapt(frameMs) {
    if (this.fixed || frameMs > 120 || this.quality >= QUALITY_TIERS.length - 1) return;
    this.slowFrames = frameMs > 24 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 90) {
      this.slowFrames = 0;
      this.quality += 1;
      this.resize();
    }
  }

  loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (this.offline) return;
    const now = performance.now();
    if (now - this.lastDraw < 1000 / 60 - 2) return;
    this.adapt(now - this.lastDraw);
    this.lastDraw = now;
    this.frame(now);
  };

  frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;

    for (const [name, tw] of this.tweens) {
      const p = Math.min(1, (now - tw.start) / tw.dur);
      this.channelUniform(name).value = tw.from + (tw.to - tw.from) * EASINGS[tw.ease](p);
      if (p >= 1) {
        this.tweens.delete(name);
        tw.resolve();
      }
    }

    this.mouse.lerp(this.mouseTarget, 1 - Math.exp(-10 * dt));
    this.onFrame?.(dt);

    const t = this.timeOverride ?? (now - this.startTime) / 1000;
    const cam = this.uniforms.uCam.value;
    const hasMouse = this.mouseTarget.x < 5e4;
    const tx = (hasMouse ? 0.06 * this.mouseTarget.x : 0) + 40 * this.tilt.x + 9 * Math.sin(0.13 * t);
    const ty = (hasMouse ? 0.06 * this.mouseTarget.y : 0) + 40 * this.tilt.y + 6 * Math.cos(0.17 * t);
    cam.x += (tx - cam.x) * (1 - Math.exp(-2 * dt));
    cam.y += (ty - cam.y) * (1 - Math.exp(-2 * dt));

    const dolly = this.uniforms.uDolly;
    dolly.value += (this.dollyTarget - dolly.value) * (1 - Math.exp(-3.2 * dt));

    const audioLevel = this.level?.() ?? 0;
    this.uniforms.uTime.value = t;
    this.uniforms.uAudio.value += (audioLevel - this.uniforms.uAudio.value) * 0.2;
    this.post.uniforms.uAudio.value = this.uniforms.uAudio.value;
    this.glitchLevel = this.glitchHold ?? this.glitchLevel * Math.exp(-7 * dt);
    this.post.uniforms.uGlitch.value = this.glitchLevel;
    this.post.uniforms.uTime.value = t;

    this.upload();

    this.renderer.setRenderTarget(this.sceneTarget);
    this.renderer.setClearColor(0, 1);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);

    const bw = this.blurA.width;
    const bh = this.blurA.height;
    this.blur.uniforms.uInput.value = this.sceneTarget.texture;
    this.blur.uniforms.uThreshold.value = 0.4;
    this.blur.uniforms.uStep.value.set(2.5 / bw, 0);
    this.pass(this.blur, this.blurA);

    this.blur.uniforms.uThreshold.value = 0;
    this.blur.uniforms.uInput.value = this.blurA.texture;
    this.blur.uniforms.uStep.value.set(0, 2.5 / bh);
    this.blur.uniforms.uHazePass.value = 1;
    this.blur.uniforms.uTime.value = this.uniforms.uTime.value;
    this.blur.uniforms.uAspect.value = bw / bh;
    this.pass(this.blur, this.blurB);

    this.blur.uniforms.uHazePass.value = 0;
    this.pass(this.post, null);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    for (const tw of this.tweens.values()) tw.resolve();
    this.geometry.dispose();
    this.material.dispose();
    this.blur.dispose();
    this.post.dispose();
    this.sceneTarget.dispose();
    this.blurA.dispose();
    this.blurB.dispose();
    this.renderer.dispose();
  }
}
