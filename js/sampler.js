/**
 * Offscreen 2D canvas samplers for converting typography, DOM text nodes,
 * SVG paths, and ambient space into particle target buffers.
 */

export function getDisplayFont() {
  return (
    getComputedStyle(document.documentElement)
      .getPropertyValue("--font-cal-sans")
      .trim() || "system-ui, sans-serif"
  );
}

function makeCtx(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  return ctx;
}

function sampleCanvas(ctx, w, h, step, jitter) {
  const { data } = ctx.getImageData(0, 0, w, h);
  const xy = [];
  const weight = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const alpha = data[(Math.round(y) * w + Math.round(x)) * 4] / 255;
      if (alpha < 0.25) continue;
      const jx = jitter ? (Math.random() - 0.5) * step : 0;
      const jy = jitter ? (Math.random() - 0.5) * step : 0;
      xy.push(x + jx - w / 2, h / 2 - (y + jy));
      weight.push(alpha);
    }
  }
  return {
    xy: new Float32Array(xy),
    weight: new Float32Array(weight),
    count: weight.length,
  };
}

export function createTargets(n) {
  return {
    xy: new Float32Array(2 * n),
    z: new Float32Array(n),
    alpha: new Float32Array(n),
    drift: new Float32Array(n),
  };
}

export function scatterAmbient(targets, index, w, h) {
  const near = Math.random() < 0.12;
  targets.z[index] = near
    ? 140 + 420 * Math.random()
    : -(1600 * Math.random() ** 0.7);
  const spread = near ? 0.9 : 1.1 + (-targets.z[index] / 1600) * 1.2;
  targets.xy[2 * index] = (Math.random() - 0.5) * w * spread;
  targets.xy[2 * index + 1] = (Math.random() - 0.5) * h * spread;
  targets.alpha[index] =
    Math.random() < 0.08 ? 0.6 : 0.06 + 0.2 * Math.random();
  targets.drift[index] = 1;
}

export function sampleDom(rootEl, w, h, step) {
  const ctx = makeCtx(w, h);
  ctx.textBaseline = "middle";
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent) continue;
    const style = getComputedStyle(parent);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.letterSpacing =
      style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    ctx.fillStyle = style.color;
    const text = node.textContent ?? "";
    const wordRe = /\S+/gu;
    for (let m = wordRe.exec(text); m; m = wordRe.exec(text)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const rect = range.getBoundingClientRect();
      ctx.fillText(m[0], rect.left, rect.top + rect.height / 2);
    }
  }
  return sampleCanvas(ctx, w, h, step, true);
}

export function sampleSvgPath(pathData, w, h, size, step, centerY = 0) {
  const ctx = makeCtx(w, h);
  ctx.translate(w / 2 - size / 2, h / 2 - centerY - size / 2);
  ctx.scale(size / 24, size / 24);
  ctx.fillStyle = "#fff";
  ctx.fill(new Path2D(pathData));
  return sampleCanvas(ctx, w, h, step, true);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function sampleText(opts) {
  const {
    blocks,
    w,
    h,
    size,
    step,
    maxWidth,
    centerY = 0,
    weight = 560,
    leading = 1.08,
    jitter = true,
    tracking = -0.005,
  } = opts;
  const ctx = makeCtx(w, h);
  ctx.font = `${weight} ${size}px ${getDisplayFont()}`;
  ctx.letterSpacing = `${tracking * size}px`;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = blocks.flatMap((block) => wrapText(ctx, block, maxWidth));
  const lineH = size * leading;
  const startY = h / 2 - centerY - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * lineH);
  });
  return sampleCanvas(ctx, w, h, step, jitter);
}

export function fillTargets(sample, n, w, h, dust = 0.1, alphaScale = 1) {
  const targets = createTargets(n);
  const solidCount = sample?.count ? Math.floor(n * (1 - dust)) : 0;
  const density = sample?.count
    ? Math.min(1, (2.2 * sample.count) / solidCount)
    : 1;
  for (let i = 0; i < n; i += 1) {
    if (sample && i < solidCount) {
      const pick = Math.floor(Math.random() * sample.count);
      targets.xy[2 * i] = sample.xy[2 * pick];
      targets.xy[2 * i + 1] = sample.xy[2 * pick + 1];
      targets.z[i] = (Math.random() - 0.5) * 10;
      targets.alpha[i] = sample.weight[pick] * alphaScale * (0.45 + 0.55 * density);
    } else {
      scatterAmbient(targets, i, w, h);
    }
  }
  return targets;
}
