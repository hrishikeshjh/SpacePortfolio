/**
 * Miniature oscilloscope waveform renderer driven by the Web Audio AnalyserNode
 * (or a subtle idle carrier wave when muted).
 */

export function createWaveform(receiver, width = 88, height = 22) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "waveform-canvas";
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  if (ctx) ctx.scale(dpr, dpr);

  let raf = 0;
  let frame = 0;

  const draw = () => {
    raf = requestAnimationFrame(draw);
    if (!ctx) return;
    frame += 1;
    const wave = receiver.waveform();
    ctx.clearRect(0, 0, width, height);
    ctx.beginPath();
    for (let x = 0; x <= width; x += 1) {
      const sample = wave
        ? (wave[Math.floor((x / width) * (wave.length - 1))] - 128) / 128
        : 0.02 * Math.sin(0.4 * x + 0.05 * frame) * Math.sin(0.013 * frame);
      const y = height / 2 + sample * height * 1.6 * Math.sin((x / width) * Math.PI);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const isLight = document.documentElement.dataset.theme === "light";
    ctx.strokeStyle = isLight ? "rgba(2,132,199,0.78)" : "rgba(186,230,253,0.72)";
    ctx.lineWidth = 1;
    ctx.stroke();
  };
  raf = requestAnimationFrame(draw);

  return {
    el: canvas,
    destroy() {
      cancelAnimationFrame(raf);
    },
  };
}
