/**
 * Smooth rolling numeric display matching NumberFlow's timing & visual feel
 * without a framework dependency.
 */

const SPRING_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function createNumberFlow(value, format = {}) {
  const formatter = new Intl.NumberFormat(undefined, format);
  const root = document.createElement("span");
  root.className = "tx-numflow";
  root.style.fontVariantNumeric = "tabular-nums";

  let current = value;
  const renderImmediate = (val) => {
    root.textContent = formatter.format(val);
    root.setAttribute("aria-label", formatter.format(val));
  };
  renderImmediate(value);

  let raf = 0;
  let anim = null;

  return {
    el: root,
    update(next) {
      if (next === current) return;
      const from = current;
      current = next;
      const prefersReduced =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      if (prefersReduced || root.offsetWidth === 0) {
        renderImmediate(next);
        return;
      }
      cancelAnimationFrame(raf);
      const start = performance.now();
      const duration = 600;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - p) ** 3;
        renderImmediate(from + (next - from) * eased);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      anim?.cancel();
      const dir = next > from ? 1 : -1;
      anim = root.animate(
        [
          { transform: `translateY(${dir * 2.5}px)`, opacity: 0.72 },
          { transform: "translateY(0px)", opacity: 1 },
        ],
        { duration: 380, easing: SPRING_EASE }
      );
    },
    destroy() {
      cancelAnimationFrame(raf);
      anim?.cancel();
    },
  };
}
