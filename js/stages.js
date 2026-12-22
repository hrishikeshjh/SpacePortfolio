/**
 * Choreography helpers for morphing, dissolving, timing pauses, and building
 * the deep Z-tunnel scene (3D portrait + titled milestones + icon beat).
 */

import {
  createTargets,
  fillTargets,
  getDisplayFont,
  sampleSvgPath,
  sampleText,
  scatterAmbient,
} from "./sampler.js";

export const TUNNEL_STEP = 1150;

let measureCtx = null;

export function measureText(text, size, weight) {
  measureCtx ??= document.createElement("canvas").getContext("2d");
  if (!measureCtx) return text.length * size * 0.5;
  measureCtx.font = `${weight} ${size}px ${getDisplayFont()}`;
  measureCtx.letterSpacing = `${-0.005 * size}px`;
  return measureCtx.measureText(text).width;
}

export async function morphTo(field, targets, duration = 2.4, scatterEnd = 0) {
  field.setTargets(targets);
  field.tween("morph", 1, duration, "linear");
  field.uniforms.uFocus.value = Math.max(field.uniforms.uFocus.value, 160);
  field.tween("focus", 0, 1.05 * duration, "out");
  await field.tween("scatter", scatterEnd, duration, "out");
}

export function dissolve(field, duration = 1.6) {
  field.tween("focus", 240, 1.2 * duration, "out");
  return field.tween("scatter", 1, duration, "linear");
}

export function makeAmbientTargets(field, alphaScale = 1) {
  const targets = fillTargets(null, field.n, field.w, field.h);
  if (alphaScale !== 1) {
    for (let i = 0; i < targets.alpha.length; i += 1) {
      targets.alpha[i] *= alphaScale;
    }
  }
  return targets;
}

export function makeTextTargets(field, blocks, opts = {}) {
  const { w, h } = field;
  const weight = opts.weight ?? 560;
  const maxRefWidth = Math.max(...blocks.map((b) => measureText(b, 100, weight)));
  let size = Math.min(Math.min(h * (opts.maxSize ?? 0.2), 230), (100 * w * 0.82) / maxRefWidth);
  let maxWidth = 0.9 * w;
  const minSize = Math.min(0.115 * w, 64);
  if (size < minSize) {
    size = minSize;
    maxWidth = 0.86 * w;
  }
  const sample = sampleText({
    blocks,
    w,
    h,
    size,
    weight,
    maxWidth,
    step: size > 90 ? 2 : 1,
    centerY: opts.centerY,
  });
  return fillTargets(sample, field.n, w, h, opts.dust ?? 0.1);
}

export function buildTunnelTargets(field, beats) {
  const { n, w, h } = field;
  const targets = createTargets(n);
  targets.color = new Float32Array(4 * n);
  const hasPortrait = beats.some((b) => b.portrait);
  const portraitCount = hasPortrait ? Math.floor(0.36 * n) : 0;
  const nonPortraitCount = beats.filter((b) => !b.portrait).length;
  const perBeatCount = Math.floor(
    (n * (hasPortrait ? 0.3 : 0.68)) / Math.max(1, nonPortraitCount)
  );
  let offset = 0;
  let portraitMeta = null;
  const depth = field.depth;

  for (const beat of beats) {
    if (beat.portrait) {
      const p = beat.portrait;
      const pointCount = p.length / 6;
      const scale = Math.min(0.62 * h, 0.8 * w);
      const base = new Float32Array(3 * portraitCount);
      const offsetX = beat.x * w;
      const offsetY = 0.03 * h;
      const indices = Uint32Array.from({ length: pointCount }, (_, i) => i);
      for (let i = pointCount - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      for (let i = 0; i < portraitCount; i += 1) {
        const dst = offset + i;
        const src = 6 * indices[i % pointCount];
        const jx = (Math.random() - 0.5) / 180;
        const jy = (Math.random() - 0.5) / 180;
        base[3 * i] = (p[src] + jx) * scale;
        base[3 * i + 1] = (p[src + 1] + jy) * scale;
        base[3 * i + 2] = p[src + 2] * scale * 0.55;
        targets.xy[2 * dst] = base[3 * i] + offsetX;
        targets.xy[2 * dst + 1] = base[3 * i + 1] + offsetY;
        targets.z[dst] = base[3 * i + 2] - beat.depth;
        const maxC = Math.max(p[src + 3], p[src + 4], p[src + 5], 1e-4);
        targets.alpha[dst] = 0.1 + 1.15 * maxC;
        targets.drift[dst] = 0;
        targets.color[4 * dst] = Math.min(1, (p[src + 3] / maxC) * 0.95);
        targets.color[4 * dst + 1] = Math.min(1, (p[src + 4] / maxC) * 0.95);
        targets.color[4 * dst + 2] = Math.min(1, (p[src + 5] / maxC) * 0.95);
        targets.color[4 * dst + 3] = 1;
      }
      portraitMeta = {
        base,
        count: portraitCount,
        depth: beat.depth,
        offsetX,
        offsetY,
        start: offset,
      };
      offset += portraitCount;
      continue;
    }

    const sample = beat.icon
      ? sampleSvgPath(beat.icon, w, h, Math.min(0.5 * w, 0.42 * h), 2, 0.05 * h)
      : sampleText({
          blocks: [beat.title],
          w,
          h,
          size: Math.min(w * (w < 768 ? 0.16 : 0.1), 150),
          step: 2,
          maxWidth: 0.9 * w,
          weight: 560,
          centerY: 0.04 * h,
        });
    const shiftX = beat.x * w;
    const zSpread = beat.icon ? 0.3 * depth : 6;
    for (let i = 0; i < perBeatCount && sample.count > 0; i += 1) {
      const dst = offset + i;
      const pick = Math.floor(Math.random() * sample.count);
      const dz = (2 * Math.random() - 1) * zSpread;
      const proj = beat.icon ? (depth - dz) / depth : 1;
      targets.xy[2 * dst] = (sample.xy[2 * pick] + shiftX) * proj;
      targets.xy[2 * dst + 1] = sample.xy[2 * pick + 1] * proj;
      targets.z[dst] = -beat.depth + dz;
      targets.alpha[dst] = (hasPortrait ? 0.9 : 1.1) * sample.weight[pick];
      targets.drift[dst] = 0;
    }
    offset += perBeatCount;
  }

  for (let i = offset; i < n; i += 1) {
    scatterAmbient(targets, i, w, h);
  }
  return { targets, portrait: portraitMeta };
}

export function pause(seconds, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const timer = setTimeout(resolve, 1000 * seconds);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true }
    );
  });
}
