/**
 * 22-particle orbiting cursor trail with radial sprites that expand
 * into an ice-blue ring when hovering interactive controls.
 */

const BASE_COLOR = [220, 244, 255];
const HOVER_COLOR = [110, 205, 255];
const LIGHT_BASE_COLOR = [15, 42, 70];
const LIGHT_HOVER_COLOR = [2, 132, 199];

export function mountParticleCursor(parent) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "cursor-canvas";
  parent.prepend(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return { destroy() {} };

  let dpr = 1;
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
  };
  resize();
  window.addEventListener("resize", resize);

  const sprite = document.createElement("canvas");
  sprite.width = 64;
  sprite.height = 64;
  const sCtx = sprite.getContext("2d");
  if (sCtx) {
    const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 64, 64);
  }

  const tinted = document.createElement("canvas");
  tinted.width = 64;
  tinted.height = 64;
  const tCtx = tinted.getContext("2d");

  const dots = Array.from({ length: 22 }, (_, i) => ({
    x: -100,
    y: -100,
    ease: 26 - (i / 22) * 20,
    phase: Math.random() * Math.PI * 2,
    speed: 0.6 + 1.4 * Math.random(),
    size: 1.2 + 1.8 * Math.random(),
  }));

  const target = { x: -100, y: -100 };
  let alpha = 0;
  let visible = false;
  let hover = 0;
  let hovering = false;
  let press = 0;
  let pressed = false;
  let raf = 0;
  let last = performance.now();

  const onMove = (ev) => {
    if (ev.pointerType !== "mouse") return;
    target.x = ev.clientX;
    target.y = ev.clientY;
    if (!visible) {
      for (const dot of dots) {
        dot.x = target.x;
        dot.y = target.y;
      }
    }
    visible = true;
    hovering = !!ev.target?.closest?.('a, button, [role="button"], label, select, input[type="range"]');
  };
  const onDown = () => { pressed = true; };
  const onUp = () => { pressed = false; };
  const onLeave = () => { visible = false; };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  document.documentElement.addEventListener("pointerleave", onLeave);

  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    alpha += ((visible ? 1 : 0) - alpha) * (1 - Math.exp(-10 * dt));
    hover += ((hovering ? 1 : 0) - hover) * (1 - Math.exp(-9 * dt));
    press += ((pressed ? 1 : 0) - press) * (1 - Math.exp(-18 * dt));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (alpha < 0.01 || !tCtx) return;

    const isLight = document.documentElement.dataset.theme === "light";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = isLight ? "source-over" : "lighter";

    const baseCol = isLight ? LIGHT_BASE_COLOR : BASE_COLOR;
    const hoverCol = isLight ? LIGHT_HOVER_COLOR : HOVER_COLOR;
    const rgb = baseCol.map((c, idx) => Math.round(c + (hoverCol[idx] - c) * hover));
    tCtx.globalCompositeOperation = "source-over";
    tCtx.clearRect(0, 0, 64, 64);
    tCtx.drawImage(sprite, 0, 0);
    tCtx.globalCompositeOperation = "source-in";
    tCtx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
    tCtx.fillRect(0, 0, 64, 64);

    const stamp = (x, y, r, a) => {
      ctx.globalAlpha = Math.min(1, a) * alpha;
      ctx.drawImage(tinted, x - r, y - r, 2 * r, 2 * r);
    };

    const ringRadius = (13 + 3 * hover) * (1 - 0.45 * press);
    dots.forEach((dot, i) => {
      const ang = (i / 22) * Math.PI * 2 + 1.1 * t;
      const orbit = hover * ringRadius;
      const wobble = (1 - hover) * 3;
      const tx = target.x + Math.cos(ang) * orbit + Math.sin(t * dot.speed + dot.phase) * wobble;
      const ty = target.y + Math.sin(ang) * orbit + Math.cos(t * dot.speed * 1.3 + dot.phase) * wobble;
      const k = 1 - Math.exp(-dt * (dot.ease + 14 * hover));
      dot.x += (tx - dot.x) * k;
      dot.y += (ty - dot.y) * k;
      stamp(dot.x, dot.y, dot.size * (2.2 + 1.2 * hover), 0.22 + 0.35 * (1 - i / 22) + 0.25 * hover);
    });

    stamp(target.x, target.y, 16 + 18 * hover, 0.12 + 0.3 * hover);
    stamp(target.x, target.y, 4.5 - 1.5 * press, 0.95);
    ctx.globalAlpha = 1;
  };
  raf = requestAnimationFrame(draw);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      canvas.remove();
    },
  };
}
