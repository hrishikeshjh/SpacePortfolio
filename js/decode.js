/**
 * Signal decode reveal animation + occasional chromatic glyph glitch bursts
 * across Katakana, Cyrillic, and Greek alphabets.
 */

const GLITCH_SCRIPTS = [
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン",
  "БГДЖЗИЙЛПФЦЧШЩЪЫЬЭЮЯ",
  "ΓΔΘΛΞΠΣΦΨΩαβγδεζηθλμξπσφψω",
];
const DECODE_GLYPHS = "░▒▚▞/\\|-_=+<>01";

const pick = (str) => str[Math.floor(Math.random() * str.length)];

export function createSignalText(text, { className = "", delay = 0, reducedMotion = false } = {}) {
  const wrapper = document.createElement("span");
  if (className) wrapper.className = className;

  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = text;

  const visible = document.createElement("span");
  visible.setAttribute("aria-hidden", "true");
  visible.className = "tx-signal";
  visible.dataset.glitch = "false";
  visible.textContent = reducedMotion ? text : "\u00a0";

  wrapper.append(sr, visible);

  let raf = 0;
  let glitchTimer = 0;
  let resetTimer = 0;
  let destroyed = false;

  if (!reducedMotion) {
    let frame = 0;
    const start = performance.now() + delay;
    const step = (now) => {
      if (destroyed) return;
      const elapsed = now - start;
      if (elapsed >= 0) {
        frame += 1;
        const resolved = Math.floor(elapsed / 26);
        const out = [...text]
          .map((ch, idx) =>
            idx < resolved || ch === " "
              ? ch
              : idx > resolved + 6
              ? ""
              : DECODE_GLYPHS[(7 * idx + frame) % DECODE_GLYPHS.length]
          )
          .join("");
        visible.textContent = out || "\u00a0";
        if (resolved >= text.length) return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    const scheduleGlitch = () => {
      glitchTimer = window.setTimeout(() => {
        if (destroyed) return;
        const script = pick(GLITCH_SCRIPTS);
        const chars = [...text];
        const count = 1 + Math.floor(Math.random() * Math.min(4, chars.length / 4));
        for (let i = 0; i < count; i += 1) {
          const idx = Math.floor(Math.random() * chars.length);
          if (chars[idx] !== " ") chars[idx] = pick(script);
        }
        visible.textContent = chars.join("");
        visible.dataset.glitch = "true";
        resetTimer = window.setTimeout(() => {
          if (destroyed) return;
          visible.textContent = text;
          visible.dataset.glitch = "false";
          scheduleGlitch();
        }, 90 + 140 * Math.random());
      }, delay + 2500 + 5000 * Math.random());
    };
    scheduleGlitch();
  }

  return {
    el: wrapper,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      clearTimeout(glitchTimer);
      clearTimeout(resetTimer);
    },
  };
}
