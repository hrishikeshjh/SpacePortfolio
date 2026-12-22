/**
 * India → West Bengal → Kolkata scroll-driven map chapter (with pulsing city beacon),
 * plus Kolkata's cumulative monsoon rainfall chart chapter (2025 vs 2024, Open-Meteo).
 */

import { RAIN_DATA } from "./rain-data.js";
import { createTargets, scatterAmbient } from "./sampler.js";
import { createSignalText } from "./decode.js";
import { createNumberFlow } from "./number-flow.js";
import { dissolve, morphTo } from "./stages.js";

const smoothstep = (edge0, edge1, x) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

// Exact Kolkata coordinates in local equirectangular km frame (relative to geo/kolkata-geo.json origin)
const KOLKATA_KM = [35.87, -501.36];

let cachedGeo = null;
export function preloadKolkataGeo() {
  const getBuf = (url) => fetch(url).then((r) => r.arrayBuffer());
  return (cachedGeo ??= Promise.all([
    getBuf("./geo/india-outline.f32"),
    getBuf("./geo/india-states.f32"),
    getBuf("./geo/west-bengal.f32"),
    getBuf("./geo/west-bengal-districts.f32"),
    fetch("./geo/kolkata-geo.json").then((r) => r.json()),
  ]).then(([outline, states, wb, wbDistricts, meta]) => ({
    outline: new Float32Array(outline),
    states: new Float32Array(states),
    wb: new Float32Array(wb),
    wbDistricts: new Float32Array(wbDistricts),
    meta,
  })));
}

class IndiaKolkataScene {
  constructor(field, geo) {
    this.field = field;
    this.meta = geo.meta;
    this.progress = 0;
    this.target = 0;

    const isMobile = field.w < 768;
    const gx = [];
    const gy = [];
    const ga = [];
    const push = (x, y, a) => {
      gx.push(x);
      gy.push(y);
      ga.push(a);
    };

    const sampleSegments = (segs, step, alpha) => {
      for (let i = 0; i < segs.length; i += 4) {
        const x1 = segs[i],
          y1 = segs[i + 1],
          x2 = segs[i + 2],
          y2 = segs[i + 3];
        const count = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step));
        for (let k = 0; k < count; k += 1) {
          const t = (k + Math.random()) / count;
          push(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, alpha * (0.65 + 0.35 * Math.random()));
        }
      }
    };

    // Dense crisp layers directly on India, state lines, glowing WB, and WB districts
    sampleSegments(geo.outline, isMobile ? 8 : 3.2, 0.72);
    sampleSegments(geo.states, isMobile ? 14 : 6.0, 0.34);
    sampleSegments(geo.wb, isMobile ? 1.5 : 0.75, 0.96);
    sampleSegments(geo.wbDistricts, isMobile ? 2.5 : 1.0, 0.44);

    // Extra soft glowing particle halo right around Kolkata (22.57° N, 88.36° E)
    const haloCount = isMobile ? 600 : 1800;
    for (let i = 0; i < haloCount; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.random() ** 1.8 * 24;
      push(
        KOLKATA_KM[0] + Math.cos(ang) * rad,
        KOLKATA_KM[1] + Math.sin(ang) * rad,
        (1 - rad / 24) * 0.95
      );
    }

    this.count = Math.min(gx.length, field.n - 3500);
    this.gx = Float32Array.from(gx.slice(0, this.count));
    this.gy = Float32Array.from(gy.slice(0, this.count));
    this.ga = Float32Array.from(ga.slice(0, this.count));
  }

  scale(p) {
    const { w, h } = this.field;
    const [spanX, spanY] = this.meta.indiaSpan;
    const sIndia = Math.min((0.76 * h) / spanY, (0.72 * w) / spanX);
    const sWb = Math.min((0.76 * h) / 635, (0.72 * w) / 420);
    const sKol = Math.min((0.76 * h) / 190, (0.72 * w) / 210);
    if (p <= 0.48) {
      return sIndia * (sWb / sIndia) ** smoothstep(0.0, 0.48, p);
    }
    return sWb * (sKol / sWb) ** smoothstep(0.52, 1.0, p);
  }

  center(p) {
    const [ix, iy] = this.meta.indiaCenter;
    const [wx, wy] = this.meta.wbCenter;
    const [kx, ky] = KOLKATA_KM;
    if (p <= 0.48) {
      const k = smoothstep(0.0, 0.45, p);
      return [ix + (wx - ix) * k, iy + (wy - iy) * k];
    }
    const k = smoothstep(0.5, 0.95, p);
    return [wx + (kx - wx) * k, wy + (ky - wy) * k];
  }

  place(x, y, p) {
    const s = this.scale(p);
    const [cx, cy] = this.center(p);
    return [(x - cx) * s, (y - cy) * s];
  }

  targets() {
    const { n, w, h } = this.field;
    const t = createTargets(n);
    const p = Math.min(1, this.progress);
    for (let i = 0; i < n; i += 1) {
      if (i < this.count) {
        const [x, y] = this.place(this.gx[i], this.gy[i], p);
        t.xy[2 * i] = x;
        t.xy[2 * i + 1] = y;
        t.z[i] = 0;
        t.alpha[i] = this.ga[i];
      } else {
        scatterAmbient(t, i, w, h);
        t.alpha[i] *= 0.7;
      }
    }
    return t;
  }

  step(dt) {
    this.progress += (this.target - this.progress) * (1 - Math.exp(-5.5 * dt));
    const p = Math.min(1, this.progress);
    for (let i = 0; i < this.count; i += 1) {
      const [x, y] = this.place(this.gx[i], this.gy[i], p);
      this.field.write(i, x, y, 0, this.ga[i]);
    }
    this.field.flag(this.count, false, 0);
    const [px, py] = this.place(KOLKATA_KM[0], KOLKATA_KM[1], p);
    return {
      pin: { x: px, y: py },
      altitude: Math.max(8, (this.field.w / this.scale(p)) * 0.9),
      progress: p,
    };
  }
}

export function mountMapChapter({ field, receiver, container, reducedMotion, getProgress }) {
  const abort = new AbortController();
  const { signal } = abort;

  const pin = document.createElement("div");
  pin.className = "kolkata-pin";
  pin.style.opacity = "0";
  let pinSig = createSignalText("kolkata · west bengal", { reducedMotion });
  const pinLine = document.createElement("span");
  pinLine.className = "kolkata-pin-line";
  const pinBeacon = document.createElement("span");
  pinBeacon.className = "kolkata-beacon";
  pin.append(pinSig.el, pinLine, pinBeacon);

  const readout = document.createElement("p");
  readout.className = "tx-fade station-readout";
  readout.dataset.on = "false";
  readout.append("altitude ");
  const altSpan = document.createElement("span");
  altSpan.textContent = "6,000";
  readout.append(altSpan, " km");

  const hint = document.createElement("p");
  hint.className = "station-hint";
  let hintSig = createSignalText("scroll to zoom straight into kolkata.", { reducedMotion });
  hint.appendChild(hintSig.el);

  container.append(pin, readout, hint);

  let scene = null;
  let stageLabel = "india";

  (async () => {
    field.tween("repel", 0, 0.4);
    field.tween("scale", 1.1, 0.6);
    field.tween("haze", 0.45, 0.6);
    const geoPromise = preloadKolkataGeo();
    await dissolve(field, 0.55);
    if (signal.aborted) return;
    const geo = await geoPromise;
    if (signal.aborted) return;

    scene = new IndiaKolkataScene(field, geo);
    scene.target = Math.min(1, Math.max(0, getProgress()));
    scene.progress = scene.target;
    await morphTo(field, scene.targets(), 1.3, 0);
    if (signal.aborted) return;
    readout.dataset.on = "true";

    let prev = scene.progress;
    field.setFrameHook((dt) => {
      scene.target = Math.min(1, Math.max(0, getProgress()));
      const info = scene.step(dt);
      const p = info.progress;
      receiver.scrub((p - prev) / Math.max(dt, 0.001) / 0.6);
      prev = p;
      field.uniforms.uFocus.value = 0;

      // Anchor bottom center of pinBeacon directly over Kolkata coordinate
      pin.style.transform = `translate(calc(-50% + ${info.pin.x}px), calc(-100% + ${-info.pin.y + 4}px))`;
      pin.style.opacity = "1";
      altSpan.textContent = Math.round(info.altitude).toLocaleString("en");

      const nextStage = p > 0.72 ? "kolkata" : p > 0.34 ? "wb" : "india";
      if (nextStage !== stageLabel) {
        stageLabel = nextStage;
        pinSig.destroy();
        pin.innerHTML = "";
        const pinText =
          nextStage === "kolkata"
            ? "kolkata · 22.57° n, 88.36° e (9 m)"
            : nextStage === "wb"
            ? "kolkata · west bengal"
            : "kolkata (stuck here)";
        pinSig = createSignalText(pinText, { reducedMotion });
        pin.append(pinSig.el, pinLine, pinBeacon);

        hintSig.destroy();
        hint.innerHTML = "";
        const hintText =
          nextStage === "kolkata"
            ? "elevation 9 m. basically a submarine in july. scroll for rainfall."
            : nextStage === "wb"
            ? "west bengal, all 23 districts. keep scrolling toward home."
            : "scroll to zoom straight into kolkata.";
        hintSig = createSignalText(hintText, { reducedMotion });
        hint.appendChild(hintSig.el);
      }
    });
  })();

  return {
    destroy() {
      abort.abort();
      receiver.scrub(0);
      field.setFrameHook(null);
      field.tween("scale", 1, 0.6);
      field.tween("haze", 0.6, 0.6);
      pinSig.destroy();
      hintSig.destroy();
      pin.remove();
      readout.remove();
      hint.remove();
    },
  };
}

const RAIN_RECENT = RAIN_DATA.seasons.recent;
const RAIN_PRIOR = RAIN_DATA.seasons.prior;
const MAX_DAY = RAIN_RECENT.days.length - 1;
const MONTH_FMT = new Intl.DateTimeFormat("en-GB", { month: "short" });
const MONTHS = ["may", "jun", "jul", "aug", "sep", "oct"];

function chartLayout(field) {
  const width = Math.min(0.84 * field.w, 1040);
  const height = Math.min(0.4 * field.h, 360);
  const peak = Math.max(RAIN_RECENT.days.at(-1)?.total ?? 0, RAIN_PRIOR.days.at(-1)?.total ?? 0);
  return {
    left: -width / 2,
    bottom: -height / 2 - 0.03 * field.h,
    width,
    height,
    max: 500 * Math.ceil(peak / 500),
  };
}

function interpRain(days, idx) {
  const clamped = Math.min(MAX_DAY, Math.max(0, idx));
  const lo = Math.floor(clamped);
  const a = days[lo].total;
  return a + (days[Math.min(MAX_DAY, lo + 1)].total - a) * (clamped - lo);
}

const dayX = (layout, d) => layout.left + (d / MAX_DAY) * layout.width;
const rainY = (layout, mm) => layout.bottom + (mm / layout.max) * layout.height;
const cursorStreamCount = (n) => Math.floor(0.016 * n);

function buildRainChartTargets(field) {
  const { n, w, h } = field;
  const layout = chartLayout(field);
  const t = createTargets(n);
  const lineN = Math.floor(0.12 * n);
  const areaN = Math.floor(0.4 * n);
  const priorN = Math.floor(0.07 * n);
  const axisN = Math.floor(0.025 * n);
  const gridN = Math.floor(0.025 * n);
  let i = 0;

  for (; i < cursorStreamCount(n); i += 1) {
    t.xy[2 * i] = layout.left;
    t.xy[2 * i + 1] = layout.bottom;
  }
  const push = (x, y, z, a) => {
    t.xy[2 * i] = x;
    t.xy[2 * i + 1] = y;
    t.z[i] = z;
    t.alpha[i] = a;
    i += 1;
  };
  for (let k = 0; k < lineN; k += 1) {
    const d = Math.random() * MAX_DAY;
    push(
      dayX(layout, d),
      rainY(layout, interpRain(RAIN_RECENT.days, d)) + (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 6,
      0.95
    );
  }
  for (let k = 0; k < areaN; k += 1) {
    const d = Math.random() * MAX_DAY;
    const top = rainY(layout, interpRain(RAIN_RECENT.days, d));
    const f = 1 - Math.random() ** 2.4;
    push(dayX(layout, d), layout.bottom + (top - layout.bottom) * f, (Math.random() - 0.5) * 50, 0.12 + 0.45 * f ** 3);
  }
  for (let k = 0; k < priorN; ) {
    const d = Math.random() * MAX_DAY;
    const x = dayX(layout, d);
    if (Math.floor((x - layout.left) / 5) % 2 === 0) {
      push(x, rainY(layout, interpRain(RAIN_PRIOR.days, d)), 0, 0.5);
      k += 1;
    }
  }
  for (let k = 0; k < axisN; k += 1) {
    push(layout.left + Math.random() * layout.width, layout.bottom - 1, 0, 0.3);
  }
  for (let k = 0; k < gridN; k += 1) {
    const row = (1 + Math.floor(4 * Math.random())) / 4;
    const x = layout.left + Math.random() * layout.width;
    if (Math.floor(x / 3) % 3 === 0) {
      push(x, layout.bottom + layout.height * row, 0, 0.09);
    } else {
      k -= 1;
    }
  }
  for (; i < n; i += 1) {
    scatterAmbient(t, i, w, h);
  }
  return t;
}

export function mountRainChapter({ field, container, reducedMotion }) {
  const abort = new AbortController();
  const { signal } = abort;
  const layout = chartLayout(field);

  const root = document.createElement("div");
  root.className = "snow-chart";

  const pxLeft = (x) => `calc(50% + ${x}px)`;
  const pxTop = (y) => `calc(50% - ${y}px)`;

  const header = document.createElement("div");
  header.className = "snow-header";
  header.style.left = pxLeft(layout.left);
  header.style.bottom = `calc(50% + ${layout.bottom + layout.height + 28}px)`;

  const title = document.createElement("span");
  title.className = "snow-title";
  const titleSig = createSignalText("rainfall in kolkata (free swimming pools)", { reducedMotion });
  title.appendChild(titleSig.el);

  const legend = document.createElement("span");
  legend.className = "snow-legend";
  legend.innerHTML = `<span><span style="color:var(--accent)">━</span> ${RAIN_RECENT.label.toLowerCase()} · ${Math.round(RAIN_RECENT.days.at(-1)?.total ?? 0)} mm</span><span><span style="color:var(--fg-muted)">┅</span> ${RAIN_PRIOR.label.toLowerCase()} · ${Math.round(RAIN_PRIOR.days.at(-1)?.total ?? 0)} mm</span>`;
  header.append(title, legend);
  root.appendChild(header);

  const monthEls = MONTHS.map((m, idx) => {
    const el = document.createElement("span");
    el.className = "snow-month-label";
    el.style.left = pxLeft(layout.left + (layout.width * idx) / 6 + layout.width / 12);
    el.style.top = pxTop(layout.bottom);
    el.textContent = m;
    root.appendChild(el);
    return el;
  });

  for (const frac of [0.5, 1]) {
    const el = document.createElement("span");
    el.className = "snow-y-label";
    el.style.right = `calc(50% - ${layout.left}px)`;
    el.style.top = pxTop(layout.bottom + layout.height * frac);
    el.textContent = String(Math.round(layout.max * frac));
    root.appendChild(el);
  }

  const pill = document.createElement("div");
  pill.className = "tx-glass-pill snow-pill";
  pill.style.top = `calc(${pxTop(layout.bottom)} + 8px)`;
  pill.style.opacity = "0";
  const pillDay = createNumberFlow(1);
  const pillMonth = document.createElement("span");
  pillMonth.className = "tx-month";
  pillMonth.textContent = "may";
  pill.append(pillDay.el, pillMonth);

  const markerRecent = document.createElement("span");
  markerRecent.className = "snow-marker-recent";
  markerRecent.style.opacity = "0";

  const markerPrior = document.createElement("span");
  markerPrior.className = "snow-marker-prior";
  markerPrior.style.opacity = "0";

  const tooltip = document.createElement("div");
  tooltip.className = "tx-kbd snow-tooltip";
  tooltip.style.opacity = "0";
  const tipDateRow = document.createElement("span");
  tipDateRow.style.color = "var(--fg-muted)";
  const tipDay = createNumberFlow(1);
  const tipMonthText = document.createTextNode(" may");
  tipDateRow.append(tipDay.el, tipMonthText);
  const tipRecentRow = document.createElement("span");
  tipRecentRow.className = "snow-tooltip-recent";
  const tipRecent = createNumberFlow(0);
  tipRecentRow.append(tipRecent.el, " mm");
  const tipPriorRow = document.createElement("span");
  tipPriorRow.className = "snow-tooltip-prior";
  const tipPrior = createNumberFlow(0);
  tipPriorRow.append("last monsoon ", tipPrior.el, " mm");
  tooltip.append(tipDateRow, tipRecentRow, tipPriorRow);

  const source = document.createElement("p");
  source.className = "snow-source";
  source.style.top = `calc(50% - ${layout.bottom}px + 48px)`;
  source.textContent = RAIN_DATA.source.toLowerCase();

  root.append(pill, markerRecent, markerPrior, tooltip, source);
  container.appendChild(root);

  let activeDay = null;
  let lastMonthKey = "";
  const updateReadout = (idx) => {
    const r = RAIN_RECENT.days[idx];
    const p = RAIN_PRIOR.days[idx];
    const dt = new Date(r.date);
    const mName = MONTH_FMT.format(dt).toLowerCase();
    const mKey = r.date.slice(0, 7);
    pillDay.update(dt.getDate());
    tipDay.update(dt.getDate());
    if (mKey !== lastMonthKey) {
      lastMonthKey = mKey;
      pillMonth.textContent = mName;
      tipMonthText.textContent = ` ${mName}`;
    }
    tipRecent.update(Math.round(r.total));
    tipPrior.update(Math.round(p.total));
  };

  const onMove = (ev) => {
    const x = ev.clientX - field.w / 2;
    const y = field.h / 2 - ev.clientY;
    const inside =
      x >= layout.left - 20 &&
      x <= layout.left + layout.width + 20 &&
      y >= layout.bottom - 60 &&
      y <= layout.bottom + layout.height + 60;
    if (!inside) {
      activeDay = null;
      monthEls.forEach((el) => (el.style.opacity = "1"));
      field.tween("light", 0, 0.4);
      return;
    }
    const idx = Math.min(MAX_DAY, Math.max(0, Math.round(((x - layout.left) / layout.width) * MAX_DAY)));
    activeDay = idx;
    monthEls.forEach((el) => (el.style.opacity = "0.25"));
    updateReadout(idx);
    field.tween("light", 0.55, 0.25);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerdown", onMove);

  const streamN = cursorStreamCount(field.n);
  const spanY = layout.height + 64;
  let smoothedDay = null;
  let opacity = 0;
  let last = performance.now();
  let raf = 0;

  const draw = (now) => {
    if (signal.aborted) return;
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (activeDay !== null) {
      smoothedDay =
        smoothedDay === null
          ? activeDay
          : smoothedDay + (activeDay - smoothedDay) * (1 - Math.exp(-9 * dt));
    }
    opacity += ((activeDay !== null ? 1 : 0) - opacity) * (1 - Math.exp(-8 * dt));
    const day = smoothedDay ?? 0;
    const x = dayX(layout, day);
    const yR = rainY(layout, interpRain(RAIN_RECENT.days, day));
    const yP = rainY(layout, interpRain(RAIN_PRIOR.days, day));
    const t = now / 1000;
    for (let i = 0; i < streamN; i += 1) {
      const f = (i / streamN + 0.04 * t + ((0.6180339 * i) % 1) * 0.02) % 1;
      const a = Math.sin(Math.PI * f) ** 1.8 * 0.8 * opacity;
      const jitter = (((0.6180339 * i) % 1) - 0.5) * 1.4;
      field.write(i, x + jitter, layout.bottom + layout.height + 40 - f * spanY, 0, a);
    }
    field.flag(streamN);
    if (activeDay !== null) field.pointer(x + field.w / 2, field.h / 2 - yR);

    const op = String(opacity);
    const flip = x > layout.left + 0.7 * layout.width;
    tooltip.style.left = pxLeft(x);
    tooltip.style.top = pxTop(yR + 18);
    tooltip.style.opacity = op;
    tooltip.style.transform = `translate(${flip ? "calc(-100% - 14px)" : "14px"}, -100%)`;
    pill.style.left = pxLeft(x);
    pill.style.opacity = op;
    markerRecent.style.left = pxLeft(x);
    markerRecent.style.top = pxTop(yR);
    markerRecent.style.opacity = op;
    markerPrior.style.left = pxLeft(x);
    markerPrior.style.top = pxTop(yP);
    markerPrior.style.opacity = op;
  };

  (async () => {
    field.tween("repel", 0, 0.4);
    field.tween("light", 0, 0.4);
    field.tween("fall", 48, 0.8);
    field.uniforms.uLightRadius.value = 120;
    await dissolve(field, 0.55);
    if (signal.aborted) return;
    await morphTo(field, buildRainChartTargets(field), 1.35, 0);
    if (signal.aborted) return;
    raf = requestAnimationFrame(draw);
  })();

  return {
    destroy() {
      abort.abort();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      for (let i = 0; i < streamN; i += 1) {
        field.write(i, layout.left, layout.bottom, 0, 0);
      }
      field.flag(streamN);
      field.tween("light", 0, 0.4);
      field.tween("fall", 9, 0.8);
      titleSig.destroy();
      pillDay.destroy();
      tipDay.destroy();
      tipRecent.destroy();
      tipPrior.destroy();
      root.remove();
    },
  };
}
