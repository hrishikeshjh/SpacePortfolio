/**
 * Single unified scroll-only portfolio experience powered by Lenis + Three.js r187.
 * Flow: gate → intro (skippable) → continuous scroll journey:
 *   bio → 3d tunnel (portrait, awards, leadership, languages, github) →
 *   projects & stack tunnel → grid → india/wb/kolkata map → monsoon rainfall →
 *   contact / vent + resume download
 */

import Lenis from "../vendor/lenis.mjs";
import {
  BIO_PARAGRAPHS,
  CHAPTERS,
  INTRO_SEQUENCE,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  SOCIALS,
  TUNNEL_BEATS,
} from "./config.js";
import { Receiver } from "./audio.js";
import { mountParticleCursor } from "./cursor.js";
import { createSignalText } from "./decode.js";
import { Field } from "./field.js";
import { createPortraitWidget, loadPortrait, turn } from "./portrait.js";
import { fillTargets, sampleDom } from "./sampler.js";
import {
  TUNNEL_STEP,
  buildTunnelTargets,
  dissolve,
  makeAmbientTargets,
  makeTextTargets,
  morphTo,
  pause,
} from "./stages.js";
import { createWaveform } from "./waveform.js";
import { mountGridStation } from "./grid-station.js";
import { mountDescribeStation } from "./describe-station.js";
import { mountMapChapter, mountRainChapter, preloadKolkataGeo } from "./kolkata-station.js";

const HEADPHONES_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.75 13.75V12C3.75 7.44365 7.44365 3.75 12 3.75C16.5563 3.75 20.25 7.44365 20.25 12V13.75M3.75 13.75V20.25H7.75V13.75H3.75ZM20.25 13.75V20.25H16.25V13.75H20.25Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>`;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const chapterById = (id) => CHAPTERS.find((c) => c.id === id);
const localProgress = (p, id) => {
  const c = chapterById(id);
  return clamp01((p - c.start) / Math.max(c.end - c.start, 1e-4));
};

const BEATS_WITH_DEPTH = TUNNEL_BEATS.map((b, i) => ({
  ...b,
  depth: (i + 1) * TUNNEL_STEP,
}));
const TUNNEL_MAX_DOLLY = TUNNEL_STEP * (TUNNEL_BEATS.length + 0.35);

const PROJECT_BEATS = [
  ...PROJECTS.map((proj) => ({
    title: proj.title,
    caption: `${proj.index} · ${proj.blurb}`,
    details: proj.details,
    href: proj.href,
    live: proj.live,
    index: proj.index,
    x: proj.x ?? 0,
  })),
  {
    title: "stack",
    caption: "python, ts, c++, c, sql, asm · ros 2, esp32, opencv, local llms · react, next, node, mongo",
    index: "++",
    x: 0,
  },
];
const PROJECT_BEATS_WITH_DEPTH = PROJECT_BEATS.map((b, i) => ({
  ...b,
  depth: (i + 0.85) * TUNNEL_STEP,
}));
const PROJECTS_MAX_DOLLY = TUNNEL_STEP * (PROJECT_BEATS.length + 0.25);

const SCROLL_RUNWAY_PX = 26000;

function buildBioCopy(bioCopyEl, handleEl, waveformSlot, receiver) {
  let wordIdx = 0;
  const wrapWords = (text) => {
    const frag = document.createDocumentFragment();
    for (const part of text.split(/(\s+)/u)) {
      if (part.trim()) {
        wordIdx += 1;
        const span = document.createElement("span");
        span.className = "tx-word";
        span.style.setProperty("--i", String(wordIdx));
        span.textContent = part;
        frag.appendChild(span);
      } else if (part) {
        frag.appendChild(document.createTextNode(part));
      }
    }
    return frag;
  };

  bioCopyEl.innerHTML = "";
  for (const para of BIO_PARAGRAPHS) {
    const p = document.createElement("p");
    for (const seg of para) {
      if (seg.href) {
        const a = document.createElement("a");
        a.className = "tx-link";
        a.href = seg.href;
        a.target = "_blank";
        a.rel = "noopener";
        a.appendChild(wrapWords(seg.text));
        p.appendChild(a);
      } else {
        const span = document.createElement("span");
        span.appendChild(wrapWords(seg.text));
        p.appendChild(span);
      }
    }
    bioCopyEl.appendChild(p);
  }

  handleEl.textContent = PROFILE.handle;
  const wave = createWaveform(receiver, 88, 22);
  waveformSlot.appendChild(wave.el);
  return wave;
}

function mountProjectsTunnelChapter({ field, receiver, container, reducedMotion, getProgress }) {
  const abort = new AbortController();
  const { signal } = abort;

  const readout = document.createElement("p");
  readout.className = "station-readout";
  readout.textContent = "projects · scroll to fly through";
  container.appendChild(readout);

  const captionEls = PROJECT_BEATS_WITH_DEPTH.map((beat) => {
    const p = document.createElement("p");
    p.className = "tx-fade tunnel-caption";
    p.dataset.on = "false";
    p.style.transform = `translateX(${100 * beat.x}vw)`;
    container.appendChild(p);
    return p;
  });
  const captionSigs = PROJECT_BEATS_WITH_DEPTH.map(() => null);

  let activeIdx = -1;
  let built = null;
  let lastDolly = 0;

  const update = (dt) => {
    const lp = getProgress();
    const dollyTarget = lp * PROJECTS_MAX_DOLLY;
    field.setDollyRange(PROJECTS_MAX_DOLLY);
    field.travelTo(dollyTarget);
    const dolly = field.dolly;
    if (dt > 0) {
      receiver.scrub((dolly - lastDolly) / dt / 2600);
      lastDolly = dolly;
    }

    const idx = PROJECT_BEATS_WITH_DEPTH.findIndex(
      (b) => Math.abs(b.depth - dolly) < 0.42 * TUNNEL_STEP
    );
    if (idx !== activeIdx) {
      activeIdx = idx;
      if (idx >= 0) {
        const b = PROJECT_BEATS_WITH_DEPTH[idx];
        readout.textContent = b.index === "++"
          ? "stack · somehow fits on one line"
          : `${b.index} / 0${PROJECTS.length} · ${b.title}`;
        receiver.play("decode", {
          volume: 0.45,
          seconds: 0.32 + 0.022 * b.caption.length,
        });
      } else {
        readout.textContent = "projects · scroll to fly through";
      }

      captionEls.forEach((el, i) => {
        const on = i === idx;
        el.dataset.on = String(on);
        captionSigs[i]?.destroy();
        captionSigs[i] = null;
        el.innerHTML = "";
        if (on) {
          const b = PROJECT_BEATS_WITH_DEPTH[i];
          const sig = createSignalText(b.caption, { reducedMotion });
          captionSigs[i] = sig;
          el.appendChild(sig.el);

          if (b.details || b.href || b.live) {
            const links = document.createElement("span");
            links.className = "tunnel-caption-links";
            if (b.details) {
              const a = document.createElement("a");
              a.className = "tx-key";
              a.href = b.details;
              a.textContent = "project details";
              links.appendChild(a);
            }
            if (b.href) {
              const a = document.createElement("a");
              a.className = "tx-key";
              a.href = b.href;
              a.target = "_blank";
              a.rel = "noopener";
              a.textContent = "github ↗";
              links.appendChild(a);
            }
            if (b.live) {
              const a = document.createElement("a");
              a.className = "tx-key";
              a.href = b.live;
              a.target = "_blank";
              a.rel = "noopener";
              a.textContent = "live ↗";
              links.appendChild(a);
            }
            el.appendChild(links);
          }
        }
      });
    }
  };

  (async () => {
    await document.fonts.ready;
    if (signal.aborted) return;
    field.tween("repel", 0.6, 0.7);
    built = buildTunnelTargets(field, PROJECT_BEATS_WITH_DEPTH);
    field.setDollyRange(PROJECTS_MAX_DOLLY);
    const initialDolly = getProgress() * PROJECTS_MAX_DOLLY;
    field.uniforms.uDolly.value = initialDolly;
    field.dollyTarget = initialDolly;
    lastDolly = initialDolly;
    await morphTo(field, built.targets, 1.35, 0);
  })();

  let raf = 0;
  let lastNow = performance.now();
  const loop = (now) => {
    if (signal.aborted) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.max(0.001, (now - lastNow) / 1000);
    lastNow = now;
    update(dt);
  };
  raf = requestAnimationFrame(loop);

  return {
    destroy() {
      abort.abort();
      cancelAnimationFrame(raf);
      receiver.scrub(0);
      field.setDollyRange(0);
      field.travelTo(0);
      field.uniforms.uDolly.value = 0;
      captionSigs.forEach((s) => s?.destroy());
      container.innerHTML = "";
    },
  };
}

const profile = document.getElementById("profile");

function profileButton(label) {
  const button = document.createElement("button");
  button.className = "tx-key profile-button";
  button.textContent = label;
  button.setAttribute("aria-haspopup", "dialog");
  button.addEventListener("click", () => profile.showModal());
  return button;
}

function init() {
  const root = document.getElementById("app");
  const scrollTrack = document.getElementById("scroll-track");
  const fieldCanvas = document.getElementById("field-canvas");
  const bioLayer = document.getElementById("bio-layer");
  const bioWrap = document.getElementById("bio-wrap");
  const bioCopy = document.getElementById("bio-copy");
  const bioHandle = document.getElementById("bio-handle");
  const bioWaveformSlot = document.getElementById("bio-waveform-slot");
  const captionsLayer = document.getElementById("captions-layer");
  const stationLayer = document.getElementById("station-layer");
  const uiLayer = document.getElementById("ui-layer");

  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion)").matches;
  if (isTouch || reducedMotion) root.removeAttribute("data-cursor");

  const receiver = new Receiver();
  buildBioCopy(bioCopy, bioHandle, bioWaveformSlot, receiver);

  const cursor = !isTouch && !reducedMotion ? mountParticleCursor(root) : null;
  const field = new Field(fieldCanvas, { level: receiver.level });
  let hudRefs = null;

  // Theme system: light mode + 3 dark shades (ice | void | abyss)
  const THEMES = {
    ice: { label: "ice", lightMode: 0.0, haze: 0.42, lift: 1.0, grain: 0.032, bloom: 0.82, meta: "#010204" },
    void: { label: "void", lightMode: 0.0, haze: 0.12, lift: 0.0, grain: 0.018, bloom: 0.68, meta: "#000000" },
    abyss: { label: "abyss", lightMode: 0.0, haze: 0.78, lift: 2.2, grain: 0.038, bloom: 0.92, meta: "#03070e" },
    light: { label: "light", lightMode: 1.0, haze: 0.35, lift: 0.0, grain: 0.014, bloom: 0.45, meta: "#f2f7fc" },
  };
  const DARK_ORDER = ["ice", "void", "abyss"];
  const storedTheme = (() => {
    try { return localStorage.getItem("hrishikesh:theme") || "ice"; } catch { return "ice"; }
  })();
  const storedLastDark = (() => {
    try { return localStorage.getItem("hrishikesh:lastDark") || "ice"; } catch { return "ice"; }
  })();
  let lastDarkTheme = DARK_ORDER.includes(storedLastDark) ? storedLastDark : "ice";
  let currentTheme = THEMES[storedTheme] ? storedTheme : "ice";
  if (currentTheme !== "light") lastDarkTheme = currentTheme;
  const modeSyncFns = new Set();

  const applyTheme = (name, animate = true) => {
    currentTheme = THEMES[name] ? name : "ice";
    if (currentTheme !== "light") {
      lastDarkTheme = currentTheme;
      try { localStorage.setItem("hrishikesh:lastDark", lastDarkTheme); } catch {}
    }
    const t = THEMES[currentTheme];
    const isLight = currentTheme === "light";
    document.documentElement.dataset.theme = currentTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.meta);
    try { localStorage.setItem("hrishikesh:theme", currentTheme); } catch {}
    const dur = animate ? 0.55 : 0;
    field.tween("lightMode", t.lightMode, dur);
    field.tween("haze", t.haze, dur);
    field.tween("lift", t.lift, dur);
    field.tween("grain", t.grain, dur);
    field.tween("bloom", t.bloom, dur);
    if (hudRefs?.themeLabel) hudRefs.themeLabel.textContent = `shade: ${lastDarkTheme}`;
    if (hudRefs?.themeBtn) hudRefs.themeBtn.hidden = isLight;
    modeSyncFns.forEach((fn) => fn(isLight));
  };
  const toggleLightDark = () => {
    applyTheme(currentTheme === "light" ? lastDarkTheme : "light", true);
  };
  const cycleTheme = () => {
    const base = currentTheme === "light" ? lastDarkTheme : currentTheme;
    const next = DARK_ORDER[(DARK_ORDER.indexOf(base) + 1) % DARK_ORDER.length];
    applyTheme(next, true);
  };
  const createModeSwitch = (extraClass = "") => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("role", "switch");
    btn.setAttribute("aria-label", "toggle light mode");
    btn.className = extraClass ? `tx-key mode-switch ${extraClass}` : "tx-key mode-switch";
    const track = document.createElement("span");
    track.className = "mode-switch-track";
    track.setAttribute("aria-hidden", "true");
    const thumb = document.createElement("span");
    thumb.className = "mode-switch-thumb";
    track.appendChild(thumb);
    const label = document.createElement("span");
    label.className = "mode-switch-label";
    btn.append(track, label);
    const sync = (isLight) => {
      btn.setAttribute("aria-checked", String(isLight));
      label.textContent = isLight ? "light" : "dark";
    };
    sync(currentTheme === "light");
    btn.addEventListener("click", toggleLightDark);
    modeSyncFns.add(sync);
    return { el: btn, destroy: () => modeSyncFns.delete(sync) };
  };
  applyTheme(currentTheme, false);

  // Idle background prefetch of portrait + India/WB geo so scroll chapters never stall
  const prefetch = () => {
    loadPortrait().catch(() => {});
    preloadKolkataGeo().catch(() => {});
  };
  if ("requestIdleCallback" in window) requestIdleCallback(prefetch, { timeout: 1200 });
  else setTimeout(prefetch, 600);

  // Pointer forwarding for particle repel & portrait head tracking
  window.addEventListener("pointermove", (ev) => field.pointer(ev.clientX, ev.clientY));
  window.addEventListener("pointerdown", (ev) => field.pointer(ev.clientX, ev.clientY));
  window.addEventListener("pointerup", (ev) => {
    if (ev.pointerType !== "mouse") field.pointer(null);
  });
  document.documentElement.addEventListener("pointerleave", () => field.pointer(null));

  // Magnetic button nudge
  if (!isTouch && !reducedMotion) {
    const nudged = new Set();
    let magRaf = 0;
    let mx = 0;
    let my = 0;
    const applyMagnet = () => {
      magRaf = 0;
      const next = new Set();
      for (const el of root.querySelectorAll("a, button")) {
        if (el.className.includes("translate")) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0) continue;
        const dist = Math.hypot(
          Math.max(r.left - mx, 0, mx - r.right),
          Math.max(r.top - my, 0, my - r.bottom)
        );
        if (dist > 80) continue;
        const dx = r.left + r.width / 2 - mx;
        const dy = r.top + r.height / 2 - my;
        const len = Math.hypot(dx, dy) || 1;
        const pull = dist === 0 ? 0 : 5 * (1 - dist / 80) ** 1.5;
        el.style.translate = `${((dx / len) * pull).toFixed(2)}px ${((dy / len) * pull).toFixed(2)}px`;
        next.add(el);
      }
      for (const el of nudged) if (!next.has(el)) el.style.translate = "";
      nudged.clear();
      next.forEach((el) => nudged.add(el));
    };
    window.addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse") return;
      mx = ev.clientX;
      my = ev.clientY;
      if (!magRaf) magRaf = requestAnimationFrame(applyMagnet);
    });
  }

  document.addEventListener("pointerover", (ev) => {
    if (ev.pointerType === "mouse" && ev.target?.closest?.("a, button")) {
      receiver.play("hover", { pan: (ev.clientX / window.innerWidth) * 2 - 1 });
    }
  });
  document.addEventListener("pointerdown", (ev) => {
    if (ev.target?.closest?.("a, button")) {
      receiver.play("click", { pan: (ev.clientX / window.innerWidth) * 2 - 1 });
    }
  });
  document.addEventListener("visibilitychange", () =>
    document.hidden ? receiver.pause() : receiver.resume()
  );

  // Smooth scrolling controller (Lenis)
  let lenis = null;
  let scrollProgress = 0;

  let phase = "gate"; // gate | intro | live
  let muted = true;
  let revealed = false;
  let activeChapterId = null;
  let chapterCleanup = null;
  let tunnelState = null;
  let activeBeat = -1;
  let phaseAbort = null;
  let uiCleanups = [];
  let skipIntroFn = () => {};

  const setModeAttr = (mode) => {
    document.documentElement.dataset.mode = mode;
    root.dataset.mode = mode;
    if (mode === "live") {
      scrollTrack.style.height = `${SCROLL_RUNWAY_PX}px`;
    } else {
      scrollTrack.style.height = "0px";
      window.scrollTo(0, 0);
      scrollProgress = 0;
    }
  };

  const scrollToProgress = (targetP, immediate = false) => {
    const maxScroll = Math.max(1, scrollTrack.scrollHeight - window.innerHeight);
    const y = clamp01(targetP) * maxScroll;
    if (lenis) lenis.scrollTo(y, { immediate, duration: immediate ? 0 : 1.1 });
    else window.scrollTo({ top: y, behavior: immediate ? "instant" : "smooth" });
  };

  const clearUi = () => {
    uiCleanups.forEach((fn) => fn());
    uiCleanups = [];
    uiLayer.innerHTML = "";
    hudRefs = null;
  };

  const setRevealed = (val) => {
    revealed = val;
    bioWrap.dataset.revealed = String(val && phase === "live");
  };

  const toggleSound = () => {
    if (receiver.started) receiver.setMuted(!muted);
    else {
      receiver.start(true);
      receiver.setClarity(1, 0.1);
    }
    muted = !muted;
    if (hudRefs?.soundLabel) hudRefs.soundLabel.textContent = `sound ${muted ? "off" : "on"}`;
  };

  const enter = (withSound) => {
    receiver.start(withSound);
    muted = !withSound;
    receiver.setClarity(0, 0.1);
    if (reducedMotion) goLive();
    else goIntro();
  };

  const renderGate = () => {
    clearUi();
    setModeAttr("gate");
    const wrap = document.createElement("div");
    wrap.className = "gate-overlay";

    const status = document.createElement("p");
    status.className = "gate-status";
    const statusSig = createSignalText("totally necessary incoming transmission", { reducedMotion });
    const blink = document.createElement("span");
    blink.className = "tx-blink";
    blink.textContent = "_";
    status.append(statusSig.el, blink);

    const actions = document.createElement("div");
    actions.className = "gate-actions";
    const btnSound = document.createElement("button");
    btnSound.type = "button";
    btnSound.className = "gate-enter-sound";
    btnSound.textContent = "enter with sound (fancy)";
    btnSound.addEventListener("click", () => enter(true));

    const divider = document.createElement("span");
    divider.className = "gate-divider";

    const btnSilence = document.createElement("button");
    btnSilence.type = "button";
    btnSilence.className = "tx-key gate-enter-silence";
    btnSilence.textContent = "enter in silence (smart)";
    btnSilence.addEventListener("click", () => enter(false));
    actions.append(btnSound, divider, btnSilence);

    const hp = document.createElement("p");
    hp.className = "gate-headphones";
    hp.innerHTML = HEADPHONES_SVG;
    const hpSig = createSignalText("headphones on. or don't, i'm not your dad.", { reducedMotion });
    hp.appendChild(hpSig.el);

    const gateSwitch = createModeSwitch("gate-mode-switch");
    wrap.append(status, actions, profileButton("Hrishikesh Jha · text portfolio"), hp);
    uiLayer.append(wrap, gateSwitch.el);
    uiCleanups.push(() => {
      statusSig.destroy();
      hpSig.destroy();
      gateSwitch.destroy();
    });
  };

  const renderIntro = () => {
    clearUi();
    setModeAttr("intro");
    const acq = document.createElement("p");
    acq.className = "intro-acquired";
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "tx-key intro-skip";
    skip.textContent = "skip the drama";
    skip.addEventListener("click", () => skipIntroFn());
    uiLayer.append(acq, skip);
    let acqSig = null;
    uiCleanups.push(() => acqSig?.destroy());
    return {
      showAcquired() {
        if (acqSig) return;
        acqSig = createSignalText(`supposedly locked on · ${PROFILE.coordinates}`, { reducedMotion });
        acq.appendChild(acqSig.el);
      },
    };
  };

  const renderHud = () => {
    clearUi();
    const top = document.createElement("div");
    top.className = "hud-top";

    const ident = document.createElement("div");
    ident.className = "hud-identity";

    const headRow = document.createElement("div");
    headRow.className = "hud-head-row";

    const domain = document.createElement("a");
    domain.className = "tx-key hud-domain";
    domain.href = "#";
    domain.textContent = PROFILE.domain;
    domain.addEventListener("click", (ev) => {
      ev.preventDefault();
      scrollToProgress(0);
    });

    const coordsP = document.createElement("span");
    coordsP.className = "hud-coords";
    coordsP.textContent = `kolkata · ${PROFILE.coordinates}`;
    headRow.append(domain, coordsP);

    const roleP = document.createElement("p");
    roleP.className = "hud-role";
    let roleIdx = 0;
    let roleSig = createSignalText(PROFILE.rotatingRoles[0], { reducedMotion });
    roleP.appendChild(roleSig.el);
    const roleTimer = window.setInterval(() => {
      roleIdx = (roleIdx + 1) % PROFILE.rotatingRoles.length;
      roleSig.destroy();
      roleP.innerHTML = "";
      roleSig = createSignalText(PROFILE.rotatingRoles[roleIdx], { reducedMotion });
      roleP.appendChild(roleSig.el);
    }, 4800);

    const socials = document.createElement("ul");
    socials.className = "hud-socials";
    for (const s of SOCIALS) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "tx-key";
      a.href = s.href;
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("aria-label", s.label);
      a.innerHTML = `<svg aria-hidden="true" fill="currentColor" height="12" viewBox="0 0 24 24" width="12"><path d="${s.path}"/></svg>`;
      li.appendChild(a);
      socials.appendChild(li);
    }

    const textItem = document.createElement("li");
    textItem.append(profileButton("text portfolio"));
    socials.append(textItem);

    const chapterP = document.createElement("p");
    chapterP.className = "hud-freq";
    chapterP.textContent = "signal · 00%";
    ident.append(headRow, roleP, socials, chapterP);

    // Pure minimal visual scroll rail on top-right (no separate menus/tabs!)
    const progressWrap = document.createElement("div");
    progressWrap.className = "scroll-meter";
    progressWrap.setAttribute("aria-hidden", "true");
    const meterLabel = document.createElement("span");
    meterLabel.className = "scroll-meter-label";
    meterLabel.textContent = "signal";
    const meterTrack = document.createElement("div");
    meterTrack.className = "scroll-meter-track";
    const meterFill = document.createElement("div");
    meterFill.className = "scroll-meter-fill";
    meterTrack.appendChild(meterFill);
    progressWrap.append(meterLabel, meterTrack);

    top.append(ident, progressWrap);

    const bottom = document.createElement("div");
    bottom.className = "hud-bottom";
    const bottomLeft = document.createElement("div");
    bottomLeft.className = "hud-bottom-left";
    const soundBtn = document.createElement("button");
    soundBtn.type = "button";
    soundBtn.className = "tx-key hud-sound-btn";
    soundBtn.addEventListener("click", toggleSound);
    const miniWave = createWaveform(receiver, 30, 14);
    const soundLabel = document.createTextNode(`sound ${muted ? "off" : "on"}`);
    soundBtn.append(miniWave.el, soundLabel);

    const modeSwitch = createModeSwitch();

    const themeBtn = document.createElement("button");
    themeBtn.type = "button";
    themeBtn.className = "tx-key theme-toggle-btn";
    themeBtn.setAttribute("aria-label", "cycle dark mode shade");
    themeBtn.hidden = currentTheme === "light";
    const themeDot = document.createElement("span");
    themeDot.className = "theme-dot";
    const themeLabel = document.createTextNode(`shade: ${lastDarkTheme}`);
    themeBtn.append(themeDot, themeLabel);
    themeBtn.addEventListener("click", cycleTheme);
    bottomLeft.append(soundBtn, modeSwitch.el, themeBtn);

    const scrollCue = document.createElement("button");
    scrollCue.type = "button";
    scrollCue.className = "tx-key scroll-cue-btn";
    scrollCue.textContent = "scroll ↓";
    scrollCue.addEventListener("click", () => {
      if (scrollProgress > 0.9) scrollToProgress(0);
      else scrollToProgress(Math.min(1, scrollProgress + 0.08));
    });
    bottom.append(bottomLeft, scrollCue);

    uiLayer.append(top, bottom);
    hudRefs = { chapterP, meterLabel, meterFill, soundLabel, themeBtn, themeLabel, scrollCue };
    uiCleanups.push(() => {
      clearInterval(roleTimer);
      roleSig.destroy();
      miniWave.destroy();
      modeSwitch.destroy();
    });
  };

  // Mount the bio + 3D tunnel chapter (covers both "bio" and "tunnel")
  const mountBioTunnelChapter = () => {
    const abort = new AbortController();
    const { signal } = abort;
    activeBeat = -1;

    const captionEls = BEATS_WITH_DEPTH.map((beat) => {
      const p = document.createElement("p");
      p.className = "tx-fade tunnel-caption";
      p.dataset.on = "false";
      p.style.transform = `translateX(${100 * beat.x}vw)`;
      if (beat.icon) p.style.top = "calc(50% + min(24vh, 200px))";
      else if (beat.portrait) p.style.top = "calc(50% + min(33vh, 290px))";
      captionsLayer.appendChild(p);
      return p;
    });
    const captionSigs = BEATS_WITH_DEPTH.map(() => null);

    const portraitBtn = createPortraitWidget({
      onHover: () => {
        receiver.play("avatar", { pan: 0.7, volume: 0.8 });
        field.glitch(0.25);
      },
      onSelect: () => {
        const target =
          chapterById("tunnel").start +
          (BEATS_WITH_DEPTH[0].depth / TUNNEL_MAX_DOLLY) *
            (chapterById("tunnel").end - chapterById("tunnel").start);
        scrollToProgress(target);
      },
    });
    captionsLayer.appendChild(portraitBtn.el);

    let portraitReady = false;
    let builtTargets = null;
    let tunnelEntered = false;

    const enterTunnelParticles = async () => {
      if (tunnelEntered || !builtTargets || signal.aborted) return;
      tunnelEntered = true;
      field.setDollyRange(TUNNEL_MAX_DOLLY);
      await morphTo(field, builtTargets.targets, 1.8, 0);
      if (signal.aborted || !builtTargets.portrait) return;
      const pm = builtTargets.portrait;
      let tAcc = 0;
      let yaw = 0;
      let pitch = 0;
      field.setFrameHook((dt) => {
        if (Math.abs(field.dolly - pm.depth) > 1300) return;
        tAcc += dt;
        const ptr = field.pointerPosition;
        const nx = ptr.x > 5e4 ? 0 : ptr.x / field.w;
        const ny = ptr.y > 5e4 ? 0 : ptr.y / field.h;
        const k = 1 - Math.exp(-3 * dt);
        yaw += (0.18 * Math.sin(0.35 * tAcc) + 0.4 * nx - yaw) * k;
        pitch += (0.05 * Math.cos(0.27 * tAcc) - 0.4 * ny - pitch) * k;
        for (let i = 0; i < pm.count; i += 1) {
          const [rx, ry, rz] = turn(pm.base[3 * i], pm.base[3 * i + 1], pm.base[3 * i + 2], yaw, pitch);
          field.place(pm.start + i, rx + pm.offsetX, ry + pm.offsetY, rz - pm.depth);
        }
        field.flag(pm.start + pm.count, false, pm.start);
      });
    };

    tunnelState = {
      captionEls,
      captionSigs,
      portraitBtn,
      updateScroll(p) {
        const tp = localProgress(p, "tunnel");
        const dolly = p < chapterById("tunnel").start ? 0 : tp * TUNNEL_MAX_DOLLY;
        field.setDollyRange(TUNNEL_MAX_DOLLY);
        field.travelTo(dolly);

        if (portraitReady && p > 0.015 && !tunnelEntered) {
          enterTunnelParticles();
        }
        portraitBtn.setHidden(activeBeat === 0 || !revealed || p > 0.32);
      },
    };

    (async () => {
      field.tween("repel", 0.6, 0.8);
      const portraitData = await loadPortrait().catch(() => null);
      if (signal.aborted) return;
      const beats = BEATS_WITH_DEPTH.map((b) => ({
        ...b,
        portrait: b.portrait && portraitData ? portraitData : undefined,
      }));
      builtTargets = buildTunnelTargets(field, beats);
      portraitReady = true;

      if (signal.aborted) return;
      const onStart = scrollProgress < chapterById("bio").end;
      if (scrollProgress > 0.02 || reducedMotion) {
        setRevealed(onStart);
        await enterTunnelParticles();
        return;
      }

      if (field.uniforms.uScatter.value < 0.9) {
        await dissolve(field, 0.65);
        if (signal.aborted) return;
      }
      await document.fonts.ready;
      if (signal.aborted) return;
      const domSample = sampleDom(bioCopy, field.w, field.h, 1);
      await morphTo(field, fillTargets(domSample, field.n, field.w, field.h, 0.08, 1.15), 1.6, 0);
      if (signal.aborted) return;
      setRevealed(true);
      await pause(0.5, signal).catch(() => {});
      if (signal.aborted) return;
      await enterTunnelParticles();
    })();

    return () => {
      abort.abort();
      tunnelState = null;
      field.setDollyRange(0);
      field.travelTo(0);
      field.uniforms.uDolly.value = 0;
      field.setFrameHook(null);
      portraitBtn.destroy();
      captionSigs.forEach((s) => s?.destroy());
      captionsLayer.innerHTML = "";
    };
  };

  const chapterGroupFor = (p) => {
    if (p < chapterById("work").start) return "story";
    if (p < chapterById("grid").start) return "work";
    if (p < chapterById("map").start) return "grid";
    if (p < chapterById("rain").start) return "map";
    if (p < chapterById("vent").start) return "rain";
    return "vent";
  };

  const syncChapter = (p) => {
    const group = chapterGroupFor(p);
    if (group === activeChapterId) {
      if (group === "story" && tunnelState) tunnelState.updateScroll(p);
      return;
    }

    activeChapterId = group;
    chapterCleanup?.();
    chapterCleanup = null;
    stationLayer.innerHTML = "";

    if (group === "story") {
      chapterCleanup = mountBioTunnelChapter();
      tunnelState?.updateScroll(p);
    } else if (group === "work") {
      setRevealed(false);
      const inst = mountProjectsTunnelChapter({
        field,
        receiver,
        container: stationLayer,
        reducedMotion,
        getProgress: () => localProgress(scrollProgress, "work"),
      });
      chapterCleanup = () => inst.destroy();
    } else if (group === "grid") {
      setRevealed(false);
      const inst = mountGridStation({
        field,
        receiver,
        container: stationLayer,
        reducedMotion,
        getProgress: () => localProgress(scrollProgress, "grid"),
      });
      chapterCleanup = () => {
        inst.destroy();
        applyTheme(currentTheme, true);
      };
    } else if (group === "vent") {
      setRevealed(false);
      const inst = mountDescribeStation({
        field,
        receiver,
        container: stationLayer,
        reducedMotion,
      });
      chapterCleanup = () => inst.destroy();
    } else if (group === "map") {
      setRevealed(false);
      const inst = mountMapChapter({
        field,
        receiver,
        container: stationLayer,
        reducedMotion,
        getProgress: () => localProgress(scrollProgress, "map"),
      });
      chapterCleanup = () => {
        inst.destroy();
        applyTheme(currentTheme, true);
      };
    } else if (group === "rain") {
      setRevealed(false);
      const inst = mountRainChapter({
        field,
        container: stationLayer,
        reducedMotion,
      });
      chapterCleanup = () => inst.destroy();
    }
  };

  const goGate = async () => {
    phaseAbort?.abort();
    const abort = new AbortController();
    phaseAbort = abort;
    phase = "gate";
    lenis?.destroy();
    lenis = null;
    chapterCleanup?.();
    chapterCleanup = null;
    activeChapterId = null;
    setRevealed(false);
    renderGate();
    field.tween("repel", 0.5, 1);
    await document.fonts.ready;
    if (abort.signal.aborted) return;
    await morphTo(
      field,
      makeTextTargets(field, [PROFILE.handle], {
        maxSize: 0.16,
        centerY: field.h * (field.w < 768 ? 0.2 : 0.16),
      }),
      2.4,
      0.02
    );
  };

  const goIntro = async () => {
    phaseAbort?.abort();
    const abort = new AbortController();
    phaseAbort = abort;
    phase = "intro";
    setRevealed(false);
    const introUi = renderIntro();
    let skipped = false;
    skipIntroFn = () => {
      skipped = true;
      goLive();
    };
    try {
      field.tween("repel", 0.35, 1);
      await dissolve(field, 0.9);
      if (abort.signal.aborted) return;
      introUi.showAcquired();
      await pause(1.2, abort.signal);
      for (const [idx, step] of INTRO_SEQUENCE.entries()) {
        const targets = makeTextTargets(field, step.blocks, { maxSize: idx === 0 ? 0.22 : 0.15 });
        receiver.setClarity(step.clarity, 2.2);
        if (idx === 2) field.glitch(0.8);
        await morphTo(field, targets, idx === 0 ? 2.1 : 1.7, 0);
        if (abort.signal.aborted) return;
        await pause(step.hold * 0.75, abort.signal);
        await dissolve(field, 1.3);
        if (abort.signal.aborted) return;
      }
      if (!skipped) goLive();
    } catch {
      // Skipped
    }
  };

  const startLenis = () => {
    lenis?.destroy();
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.6,
    });
    lenis.on("scroll", ({ progress }) => {
      scrollProgress = clamp01(progress);
      if (phase === "live") syncChapter(scrollProgress);
    });
  };

  const goLive = () => {
    phaseAbort?.abort();
    phase = "live";
    setModeAttr("live");
    renderHud();
    receiver.setClarity(1, 2.0);
    receiver.duck(1);
    startLenis();
    scrollProgress = 0;
    syncChapter(0);
  };

  // Continuous 60fps loop driving Lenis, bio zoom, HUD progress, and tunnel captions
  let lastScrubDolly = 0;
  let lastBioVisible = false;
  let lastTime = performance.now();

  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.max(0.001, (now - lastTime) / 1000);
    lastTime = now;

    if (lenis) lenis.raf(now);

    if (phase !== "live") return;

    const p = scrollProgress;
    const activeChapter =
      CHAPTERS.find((c) => p >= c.start && p < c.end) ?? CHAPTERS.at(-1);

    // Minimal HUD progress readout
    if (hudRefs) {
      const pct = Math.round(p * 100);
      hudRefs.chapterP.textContent = `${activeChapter.label} · ${String(pct).padStart(2, "0")}%`;
      hudRefs.meterLabel.textContent = activeChapter.label;
      hudRefs.meterFill.style.transform = `scaleX(${p.toFixed(4)})`;
      hudRefs.scrollCue.textContent = p > 0.9 ? "top ↑" : "scroll ↓";
    }

    // Bio zoom/blur only while inside story chapter
    const isStory = activeChapterId === "story";
    if (isStory) {
      const dolly = field.dolly;
      receiver.scrub((dolly - lastScrubDolly) / dt / 2600);
      lastScrubDolly = dolly;

      const scale = field.depth / Math.max(field.depth - dolly, 1);
      const blur = Math.min(24, 0.03 * dolly);
      const opacity = Math.max(0, 1 - dolly / (0.45 * field.depth));
      const visible = opacity > 0.01;
      if (visible || lastBioVisible) {
        bioLayer.style.transform = dolly > 0.5 ? `scale(${scale})` : "";
        bioLayer.style.filter = blur > 0.2 ? `blur(${blur}px)` : "";
        bioLayer.style.opacity = String(opacity);
        bioLayer.style.visibility = visible ? "" : "hidden";
        lastBioVisible = visible;
      }

      if (tunnelState) {
        const beat = BEATS_WITH_DEPTH.findIndex(
          (b) => Math.abs(b.depth - dolly) < 0.34 * TUNNEL_STEP
        );
        if (beat !== activeBeat) {
          activeBeat = beat;
          if (beat >= 0) {
            receiver.play("decode", {
              volume: 0.45,
              seconds: 0.35 + 0.026 * BEATS_WITH_DEPTH[beat].caption.length,
            });
          }
          tunnelState.captionEls.forEach((el, idx) => {
            const on = idx === beat;
            el.dataset.on = String(on);
            tunnelState.captionSigs[idx]?.destroy();
            tunnelState.captionSigs[idx] = null;
            el.innerHTML = "";
            if (on) {
              const b = BEATS_WITH_DEPTH[idx];
              const sig = createSignalText(b.caption, { reducedMotion });
              tunnelState.captionSigs[idx] = sig;
              if (b.href) {
                const a = document.createElement("a");
                a.className = "tx-key";
                a.href = b.href;
                a.target = "_blank";
                a.rel = "noopener";
                a.appendChild(sig.el);
                el.appendChild(a);
              } else {
                el.appendChild(sig.el);
              }
            }
          });
          tunnelState.portraitBtn.setHidden(beat === 0 || !revealed || p > 0.32);
        }
      }
    } else if (lastBioVisible) {
      bioLayer.style.opacity = "0";
      bioLayer.style.visibility = "hidden";
      lastBioVisible = false;
      receiver.scrub(0);
    }
  };
  requestAnimationFrame(frame);

  // Also add theme toggle button right on the gate screen bottom-right? Keep gate ultra-clean!
  // Global keyboard shortcuts (never hijack text input!)
  window.addEventListener("keydown", (ev) => {
    if (profile.open || ev.target?.closest?.("button, a")) return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.target?.tagName === "INPUT" || ev.target?.tagName === "TEXTAREA") return;
    if (phase === "gate") {
      if (ev.key === "Enter") enter(true);
      else if (ev.key === "l" || ev.key === "L") toggleLightDark();
    } else if (phase === "intro" && ["Escape", "Enter", " "].includes(ev.key)) skipIntroFn();
    else if (phase === "live") {
      if (ev.key === "m") toggleSound();
      else if (ev.key === "l" || ev.key === "L") toggleLightDark();
      else if (ev.key === "d" || ev.key === "D") cycleTheme();
      else if (ev.key === "r") goIntro();
      else if (ev.key === "Home") scrollToProgress(0);
      else if (ev.key === "End") scrollToProgress(1);
    }
  });

  // Resize handling
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      field.resize();
      if (phase === "gate") goGate();
    }, 250);
  });

  void cursor;
  goGate();
}

init();
// Keep the HTML portfolio available if the animation cannot start.
profile.close();
profile.querySelector("form").hidden = false;
