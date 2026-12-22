/**
 * Grid — interactive particle registration simulation.
 * Scrolling pulls drifting particles onto the typographic nodes of
 * a quote; scrolling back releases them.
 */

import { QUOTES } from "./config.js";
import { createTargets, sampleText, scatterAmbient } from "./sampler.js";
import { createSignalText } from "./decode.js";
import { createNumberFlow } from "./number-flow.js";
import { dissolve, morphTo, pause } from "./stages.js";

class GridEngine {
  constructor(field, receiver, onProgress, onComplete) {
    this.field = field;
    this.receiver = receiver;
    this.onProgress = onProgress;
    this.onComplete = onComplete;
    this.assigned = 0;
    this.locked = 0;
    this.time = 0;
    this.lastLock = 0;
    this.complete = false;
    this.glow = 0;
    this.target = 0;
    this.eased = 0;

    const { w, h } = field;
    const isMobile = w < 768;
    const size = isMobile ? 0.1 * w : Math.min(Math.max(0.056 * w, 44), 86);
    const makeSample = (step, jitter) =>
      sampleText({
        blocks: [QUOTES.grid.text],
        w,
        h,
        size,
        step,
        weight: 480,
        tracking: 0.01,
        maxWidth: isMobile ? 0.88 * w : Math.min(0.8 * w, 1180),
        leading: 1.28,
        jitter,
        centerY: 0.03 * h,
      });

    const nodeSample = makeSample(isMobile ? 4 : 5, false);
    this.nodes = nodeSample.xy;
    this.owner = new Int32Array(nodeSample.count).fill(-1);

    let maxY = -Infinity;
    for (let i = 0; i < nodeSample.count; i += 1) {
      maxY = Math.max(maxY, this.nodes[2 * i + 1]);
    }
    const topBase = maxY - 0.36 * size;
    const lineStep = 1.28 * size;
    const keys = new Float64Array(nodeSample.count);
    for (let i = 0; i < nodeSample.count; i += 1) {
      const row = Math.max(0, Math.round((topBase - this.nodes[2 * i + 1]) / lineStep));
      keys[i] = 1e6 * row + this.nodes[2 * i] + Math.random() * size * 0.5;
    }
    this.order = Int32Array.from({ length: nodeSample.count }, (_, i) => i).sort(
      (a, b) => keys[a] - keys[b]
    );

    this.count = Math.min(field.n, Math.ceil(1.3 * nodeSample.count));
    const ghostSample = makeSample(isMobile ? 2 : 2.2, true);
    const ghostCount = Math.min(Math.max(0, field.n - this.count - 1200), ghostSample.count);
    this.ghost = new Float32Array(2 * ghostCount);
    for (let i = 0; i < ghostCount; i += 1) {
      const pick =
        ghostCount === ghostSample.count ? i : Math.floor(Math.random() * ghostSample.count);
      this.ghost[2 * i] = ghostSample.xy[2 * pick];
      this.ghost[2 * i + 1] = ghostSample.xy[2 * pick + 1];
    }

    this.px = new Float32Array(this.count);
    this.py = new Float32Array(this.count);
    this.vx = new Float32Array(this.count);
    this.vy = new Float32Array(this.count);
    this.pz = new Float32Array(this.count);
    this.rest = new Float32Array(this.count);
    this.state = new Uint8Array(this.count);
    this.claim = new Int32Array(this.count).fill(-1);
    this.free = Int32Array.from({ length: this.count }, (_, i) => i);
    this.freeCount = this.count;

    for (let i = 0; i < this.count; i += 1) {
      this.px[i] = (Math.random() - 0.5) * w;
      this.py[i] = (Math.random() - 0.5) * h;
      this.rest[i] = (Math.random() < 0.5 ? -1 : 1) * (70 + 220 * Math.random());
      this.pz[i] = this.rest[i];
    }
  }

  targets() {
    const { n, w, h } = this.field;
    const t = createTargets(n);
    const ghostCount = this.ghost.length / 2;
    for (let i = 0; i < n; i += 1) {
      if (i < this.count) {
        t.xy[2 * i] = this.px[i];
        t.xy[2 * i + 1] = this.py[i];
        t.z[i] = this.pz[i];
        t.alpha[i] = 0.4;
      } else if (i < this.count + ghostCount) {
        const g = i - this.count;
        t.xy[2 * i] = this.ghost[2 * g];
        t.xy[2 * i + 1] = this.ghost[2 * g + 1];
        t.z[i] = 0;
        t.alpha[i] = 0.5;
      } else {
        scatterAmbient(t, i, w, h);
        t.alpha[i] *= 0.5;
      }
    }
    return t;
  }

  start() {
    this.field.setFrameHook(this.step);
  }

  stop() {
    this.field.setFrameHook(null);
  }

  scroll(delta) {
    this.target = Math.min(1, Math.max(0, this.target + delta));
  }

  takeFree(x, y) {
    if (this.freeCount === 0) return -1;
    let bestIdx = 0;
    let bestDist = Infinity;
    const tries = Math.min(this.freeCount, 24);
    for (let k = 0; k < tries; k += 1) {
      const idx = Math.floor(Math.random() * this.freeCount);
      const p = this.free[idx];
      const d2 = (this.px[p] - x) ** 2 + (this.py[p] - y) ** 2;
      if (d2 < bestDist) {
        bestDist = d2;
        bestIdx = idx;
      }
    }
    const chosen = this.free[bestIdx];
    this.freeCount -= 1;
    this.free[bestIdx] = this.free[this.freeCount];
    return chosen;
  }

  setNode(nodeIdx) {
    const p = this.takeFree(this.nodes[2 * nodeIdx], this.nodes[2 * nodeIdx + 1]);
    if (p < 0) return;
    this.owner[nodeIdx] = p;
    this.claim[p] = nodeIdx;
    this.state[p] = 1;
  }

  unsetNode(nodeIdx) {
    const p = this.owner[nodeIdx];
    this.owner[nodeIdx] = -1;
    if (p < 0) return;
    if (this.state[p] === 2) this.locked -= 1;
    this.state[p] = 0;
    this.claim[p] = -1;
    this.vx[p] = (Math.random() - 0.5) * 420;
    this.vy[p] = (Math.random() - 0.2) * 300;
    this.free[this.freeCount] = p;
    this.freeCount += 1;
  }

  lockSound(x) {
    const now = performance.now();
    if (now - this.lastLock < 45) return;
    this.lastLock = now;
    const norm = x / this.field.w + 0.5;
    this.receiver.play("lock", { pitch: Math.floor(11 * norm), pan: 2 * norm - 1 });
  }

  follow(dt) {
    this.eased += (this.target - this.eased) * (1 - Math.exp(-5 * dt));
    if (Math.abs(this.target - this.eased) < 5e-4) this.eased = this.target;
    const want = Math.round(this.eased * this.owner.length);
    while (this.assigned < want) {
      this.setNode(this.order[this.assigned]);
      this.assigned += 1;
    }
    while (this.assigned > want) {
      this.assigned -= 1;
      this.unsetNode(this.order[this.assigned]);
    }
  }

  brighten(dt) {
    const want = this.complete ? 1 : 0;
    if (this.glow === want) return;
    const step = dt / 1.2;
    this.glow = want > this.glow ? Math.min(1, this.glow + step) : Math.max(0, this.glow - 2 * step);
    const alpha = 0.5 + 0.45 * (1 - (1 - this.glow) ** 3);
    const ghostCount = this.ghost.length / 2;
    for (let i = 0; i < ghostCount; i += 1) {
      this.field.write(this.count + i, this.ghost[2 * i], this.ghost[2 * i + 1], 0, alpha);
    }
    this.field.flag(this.count + ghostCount, false, this.count);
  }

  step = (dt) => {
    const { w, h } = this.field;
    this.time += dt;
    const t = this.time;
    this.follow(dt);
    const ptr = this.field.pointerPosition;

    for (let i = 0; i < this.count; i += 1) {
      let x = this.px[i];
      let y = this.py[i];
      const st = this.state[i];
      if (st === 2) {
        this.field.write(i, x, y, 0, 1);
        continue;
      }
      if (st === 1) {
        const nodeIdx = this.claim[i];
        const nx = this.nodes[2 * nodeIdx];
        const ny = this.nodes[2 * nodeIdx + 1];
        this.vx[i] = (nx - x) * 9;
        this.vy[i] = (ny - y) * 9;
        if (Math.abs(nx - x) < 0.6 && Math.abs(ny - y) < 0.6) {
          this.px[i] = nx;
          this.py[i] = ny;
          this.state[i] = 2;
          this.locked += 1;
          this.pz[i] = 0;
          this.lockSound(nx);
          this.field.write(i, nx, ny, 0, 1);
          continue;
        }
      } else {
        const ang =
          1.7 * Math.sin(0.0035 * x + 0.25 * t) +
          1.7 * Math.cos(0.0042 * y - 0.18 * t) +
          (i % 7) * 0.12;
        const speed = 34 + (i % 5) * 7;
        this.vx[i] += (Math.cos(ang) * speed - this.vx[i]) * dt * 0.9;
        this.vy[i] += (Math.sin(ang) * speed - this.vy[i]) * dt * 0.9;
        const dx = x - ptr.x;
        const dy = y - ptr.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const push = (1 - dist / 140) * 900 * dt;
          this.vx[i] += (dx / (dist + 1)) * push;
          this.vy[i] += (dy / (dist + 1)) * push;
        }
      }

      x += this.vx[i] * dt;
      y += this.vy[i] * dt;
      if (st === 0) {
        x = ((((x + w / 2) % w) + w) % w) - w / 2;
        y = ((((y + h / 2) % h) + h) % h) - h / 2;
      }
      this.px[i] = x;
      this.py[i] = y;
      const seeking = st === 1;
      const targetZ = seeking ? 0 : this.rest[i];
      this.pz[i] += (targetZ - this.pz[i]) * (1 - Math.exp(-dt * (seeking ? 10 : 1.5)));
      this.field.write(i, x, y, this.pz[i], seeking ? 0.8 : 0.28);
    }

    this.field.flag(this.count);
    const total = this.owner.length;
    this.onProgress(this.locked / total);
    const done = this.target >= 1 && this.locked >= total;
    if (done !== this.complete) {
      this.complete = done;
      if (done) this.receiver.play("transmit");
      this.onComplete(done);
    }
    this.brighten(dt);
  };
}

export function mountGridStation({ field, receiver, container, reducedMotion, getProgress }) {
  const abort = new AbortController();
  const { signal } = abort;
  const cleanup = [];

  const barWrap = document.createElement("div");
  barWrap.setAttribute("aria-hidden", "true");
  barWrap.className = "tx-fade grid-progress-wrap";
  barWrap.dataset.on = "true";

  const barInner = document.createElement("div");
  barInner.className = "grid-progress-inner";

  const track = document.createElement("div");
  track.className = "grid-progress-track";

  const fill = document.createElement("div");
  fill.className = "grid-progress-fill";

  const dot = document.createElement("div");
  dot.className = "grid-progress-dot";

  const shardsWrap = document.createElement("div");
  for (let i = 0; i < 6; i += 1) {
    const s = document.createElement("span");
    s.className = "grid-progress-shard";
    s.style.opacity = "0";
    shardsWrap.appendChild(s);
  }
  barInner.append(track, fill, dot, shardsWrap);
  barWrap.appendChild(barInner);

  const byline = document.createElement("p");
  byline.className = "tx-fade station-byline";
  byline.dataset.on = "false";

  const hint = document.createElement("p");
  hint.className = "station-hint";
  const hintSig = createSignalText("scroll to align the chaos. scroll back to ruin it again.", {
    reducedMotion,
  });
  hint.appendChild(hintSig.el);

  const readout = document.createElement("p");
  readout.className = "station-readout";
  readout.append("aligned ");
  const numFlow = createNumberFlow(0, { style: "percent", maximumFractionDigits: 0 });
  readout.appendChild(numFlow.el);

  container.append(barWrap, byline, hint, readout);

  let progTarget = 0;
  let progShown = 0;
  let glitchEnergy = 0;
  let lastPctTime = 0;
  let lastProgRaf = performance.now();
  let progRaf = 0;
  let bylineSig = null;
  let lastExtProgress = getProgress ? getProgress() : 0;

  const animateBar = (now) => {
    if (signal.aborted) return;
    progRaf = requestAnimationFrame(animateBar);
    const dt = Math.min(0.05, (now - lastProgRaf) / 1000);
    lastProgRaf = now;
    if (getProgress && engine) {
      const ext = Math.min(1, Math.max(0, getProgress()));
      if (Math.abs(ext - lastExtProgress) > 0.002) {
        glitchEnergy = Math.min(1, glitchEnergy + 0.25);
        lastExtProgress = ext;
      }
      engine.target = ext;
    }
    progShown += (progTarget - progShown) * (1 - Math.exp(-10 * dt));
    const spark = Math.random() < 0.012 ? 0.5 : 0;
    glitchEnergy *= Math.exp(-3.5 * dt);
    const energy = Math.max(glitchEnergy, spark);
    fill.style.transform = `scaleX(${progShown})`;
    const spread = 4 * energy;
    dot.style.left = `${100 * progShown}%`;
    dot.style.boxShadow = `${-spread}px 0 0 oklch(0.62 0.22 25 / ${0.9 * energy}), ${spread}px 0 0 oklch(0.76 0.14 218 / ${0.9 * energy}), 0 0 ${6 + 10 * energy}px oklch(0.84 0.10 220 / 0.78)`;
    const isLight = document.documentElement.dataset.theme === "light";
    for (const s of shardsWrap.children) {
      if (Math.random() < 0.5 * energy) {
        s.style.left = `${100 * Math.random() * progShown}%`;
        s.style.width = `${(4 + 40 * Math.random()).toFixed(0)}px`;
        s.style.transform = `translate(${((Math.random() - 0.5) * 24 * energy).toFixed(1)}px, ${(Math.random() < 0.5 ? -1 : 1) * (1 + 3 * Math.random() * energy)}px)`;
        s.style.opacity = String(0.4 + 0.6 * Math.random());
        s.style.background =
          Math.random() < 0.5
            ? "oklch(0.62 0.22 25 / 0.8)"
            : Math.random() < 0.5
            ? isLight
              ? "oklch(0.56 0.16 232 / 0.82)"
              : "oklch(0.72 0.15 220 / 0.8)"
            : isLight
            ? "rgba(11, 28, 46, 0.22)"
            : "oklch(0.07 0 0)";
      } else if (Math.random() < 0.3) {
        s.style.opacity = "0";
      }
    }
    barInner.style.translate =
      energy > 0.3 && Math.random() < 0.4 * energy
        ? `${((Math.random() - 0.5) * 6 * energy).toFixed(1)}px 0`
        : "";
  };
  progRaf = requestAnimationFrame(animateBar);

  let engine = null;
  if (!getProgress) {
    const scrollBy = (delta) => {
      engine?.scroll(delta);
      glitchEnergy = Math.min(1, glitchEnergy + 0.35);
    };
    const onWheel = (ev) => {
      if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) scrollBy(ev.deltaY / 2400);
    };
    const onKey = (ev) => {
      const map = { ArrowDown: 0.08, ArrowUp: -0.08, " ": 0.12, PageDown: 0.2, PageUp: -0.2 };
      if (map[ev.key]) {
        ev.preventDefault();
        scrollBy(map[ev.key]);
      }
    };
    let touchY = 0;
    const onTouchStart = (ev) => { touchY = ev.touches[0].clientY; };
    const onTouchMove = (ev) => {
      const y = ev.touches[0].clientY;
      scrollBy((touchY - y) / 900);
      touchY = y;
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    cleanup.push(() => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    });
  }

  (async () => {
    field.tween("repel", 0, 0.4);
    field.tween("scale", 1.5, 1.0);
    field.tween("haze", 0.25, 1.0);
    await dissolve(field, 0.55);
    if (signal.aborted) return;

    engine = new GridEngine(
      field,
      receiver,
      (progress) => {
        progTarget = progress;
        const now = performance.now();
        if (now - lastPctTime > 120) {
          lastPctTime = now;
          numFlow.update(progress);
        }
      },
      (done) => {
        if (done) numFlow.update(1);
        barWrap.dataset.on = String(!done);
        hint.style.display = done ? "none" : "";
        byline.dataset.on = String(done);
        bylineSig?.destroy();
        byline.innerHTML = "";
        if (done) {
          bylineSig = createSignalText(`— ${QUOTES.grid.by}`, { reducedMotion });
          byline.appendChild(bylineSig.el);
          field.glitch(0.5);
        }
      }
    );
    if (getProgress) {
      engine.target = Math.min(1, Math.max(0, getProgress()));
      engine.eased = engine.target;
    }
    await morphTo(field, engine.targets(), 1.25, 0);
    if (signal.aborted) return;
    await pause(0.05, signal).catch(() => {});
    if (signal.aborted) return;
    engine.start();
  })();

  return {
    destroy() {
      abort.abort();
      cancelAnimationFrame(progRaf);
      engine?.stop();
      field.tween("scale", 1, 1);
      field.tween("haze", 0.6, 1);
      cleanup.forEach((fn) => fn());
      hintSig.destroy();
      bylineSig?.destroy();
      numFlow.destroy();
      barWrap.remove();
      byline.remove();
      hint.remove();
      readout.remove();
    },
  };
}
