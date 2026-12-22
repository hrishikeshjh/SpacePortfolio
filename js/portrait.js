/**
 * 3D RGB portrait point-cloud loader, Euler rotation helper, and the floating
 * mini portrait button that jumps the tunnel to the portrait depth.
 */

import { PROFILE } from "./config.js";

let cachedPortrait = null;

export function loadPortrait() {
  return (cachedPortrait ??= fetch(PROFILE.portraitUrl)
    .then((r) => r.arrayBuffer())
    .then((buf) => new Float32Array(buf)));
}

export function turn(x, y, z, yaw, pitch) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const rz = -x * sy + z * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return [x * cy + z * sy, y * cp - rz * sp, y * sp + rz * cp];
}

export function createPortraitWidget({ onHover, onSelect }) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.setAttribute("aria-label", "jump to hrishikesh's portrait");
  btn.className = "tx-kbd tx-fade portrait-btn";
  btn.dataset.on = "false";
  btn.dataset.ownGlitch = "true";

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.width = "88px";
  canvas.style.height = "88px";
  btn.appendChild(canvas);

  let glitchAt = -Infinity;
  btn.addEventListener("click", onSelect);
  btn.addEventListener("pointerenter", (ev) => {
    const now = performance.now();
    if (ev.pointerType === "mouse" && now - glitchAt > 1400) {
      glitchAt = now;
      onHover();
    }
  });

  const ctx = canvas.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = 88 * dpr;
  canvas.height = 88 * dpr;

  let raf = 0;
  let disposed = false;
  let data = null;

  loadPortrait().then((loaded) => {
    if (disposed || !ctx) return;
    data = loaded;
    const draw = (t) => {
      if (disposed) return;
      raf = requestAnimationFrame(draw);
      if (!data) return;
      const yaw = 0.45 * Math.sin(t / 2600);
      const elapsed = (t - glitchAt) / 1100;
      const strength =
        elapsed < 1 && Math.random() < 0.85 - 0.6 * elapsed
          ? (1 - elapsed) ** 1.5
          : 0;
      const bands = new Float32Array(16);
      for (let i = 0; i < 16; i += 1) {
        bands[i] =
          Math.random() < 0.7 * strength
            ? (Math.random() - 0.5) * 26 * strength
            : 0;
      }
      const split = 3.5 * strength;
      const isLight = document.documentElement.dataset.theme === "light";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, 88, 88);
      ctx.globalCompositeOperation = isLight ? "source-over" : "lighter";
      for (let i = 0; i < data.length; i += 18) {
        const [rx, ry] = turn(data[i], data[i + 1], 0.55 * data[i + 2], yaw, 0);
        const r = Math.round(255 * Math.min(1, 1.5 * data[i + 3]));
        const g = Math.round(255 * Math.min(1, 1.5 * data[i + 4]));
        const b = Math.round(255 * Math.min(1, 1.5 * data[i + 5]));
        const py = 44 - 88 * ry * 0.95;
        const bandIdx = Math.min(15, Math.max(0, Math.floor(py / 5.5)));
        const px = 44 + 88 * rx * 0.95 + bands[bandIdx];
        if (isLight) {
          const lum = (0.3 * r + 0.5 * g + 0.2 * b) / 255;
          const inkA = Math.min(0.75, 0.14 + lum * 0.62);
          if (split > 0.2) {
            ctx.fillStyle = `rgba(210,45,65,${(inkA * 0.7).toFixed(2)})`;
            ctx.fillRect(px - split, py, 0.95, 0.95);
            ctx.fillStyle = `rgba(2,132,199,${(inkA * 0.85).toFixed(2)})`;
            ctx.fillRect(px + split, py, 0.95, 0.95);
          } else {
            ctx.fillStyle = `rgba(11,34,58,${inkA.toFixed(2)})`;
            ctx.fillRect(px, py, 0.95, 0.95);
          }
        } else if (split > 0.2) {
          ctx.fillStyle = `rgba(${r},0,0,0.6)`;
          ctx.fillRect(px - split, py, 0.9, 0.9);
          ctx.fillStyle = `rgba(0,${g},0,0.6)`;
          ctx.fillRect(px, py, 0.9, 0.9);
          ctx.fillStyle = `rgba(0,0,${b},0.6)`;
          ctx.fillRect(px + split, py, 0.9, 0.9);
        } else {
          ctx.fillStyle = `rgba(${r},${g},${b},0.55)`;
          ctx.fillRect(px, py, 0.9, 0.9);
        }
      }
    };
    raf = requestAnimationFrame(draw);
  });

  return {
    el: btn,
    setHidden(hidden) {
      btn.dataset.on = String(!hidden);
      btn.style.pointerEvents = hidden ? "none" : "";
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(raf);
      btn.remove();
    },
  };
}
