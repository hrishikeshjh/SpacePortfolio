/**
 * Contact / Vent — interactive prompt morphing into particle type,
 * dissolving into rising curl wind, answering with a dry quote,
 * optionally delivering via Formspree, plus CV download.
 */

import { DESCRIBE_PROMPTS, PROFILE, QUOTES } from "./config.js";
import { createSignalText } from "./decode.js";
import { dissolve, makeAmbientTargets, makeTextTargets, morphTo, pause } from "./stages.js";

export function mountDescribeStation({ field, receiver, container, reducedMotion }) {
  const abort = new AbortController();
  const { signal } = abort;
  const wind = field.uniforms.uWind.value;

  const byline = document.createElement("p");
  byline.className = "tx-fade station-byline";
  byline.dataset.on = "false";

  const dock = document.createElement("div");
  dock.className = "describe-dock";

  const form = document.createElement("form");
  form.className = "tx-fade describe-form";
  form.dataset.on = "false";

  const label = document.createElement("label");
  label.className = "sr-only";
  label.htmlFor = "tx-problem";
  label.textContent = "complain about something";

  const placeholder = document.createElement("span");
  placeholder.setAttribute("aria-hidden", "true");
  placeholder.className = "describe-placeholder";

  let promptIdx = 0;
  let placeholderSig = createSignalText(DESCRIBE_PROMPTS[0], { reducedMotion });
  placeholder.appendChild(placeholderSig.el);

  const rotateTimer = window.setInterval(() => {
    if (input.value) return;
    promptIdx = (promptIdx + 1) % DESCRIBE_PROMPTS.length;
    placeholderSig.destroy();
    placeholder.innerHTML = "";
    placeholderSig = createSignalText(DESCRIBE_PROMPTS[promptIdx], { reducedMotion });
    placeholder.appendChild(placeholderSig.el);
  }, 4200);

  const input = document.createElement("input");
  input.id = "tx-problem";
  input.type = "text";
  input.maxLength = 60;
  input.autocomplete = "off";
  input.spellcheck = false;
  input.enterKeyHint = "send";
  input.className = "describe-input";

  input.addEventListener("input", () => {
    placeholder.style.display = input.value ? "none" : "";
  });
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") input.blur();
    else ev.stopPropagation();
  });

  const extras = document.createElement("div");
  extras.className = "tx-fade describe-extras";
  extras.dataset.on = "true";

  const resumeLink = document.createElement("a");
  resumeLink.className = "tx-kbd describe-resume-btn";
  resumeLink.href = PROFILE.resumeUrl;
  resumeLink.download = "Hrishikesh_Jha_Resume.pdf";
  resumeLink.textContent = "download resume ↓";

  const statusNote = document.createElement("span");
  statusNote.className = "describe-status";
  statusNote.textContent = PROFILE.contactEndpoint
    ? "enter to send straight to my inbox"
    : "local echo for now · enter to morph";

  extras.append(resumeLink, statusNote);
  form.append(label, placeholder, input);
  dock.append(form, extras);
  container.append(byline, dock);

  let mode = "ask";
  let bylineSig = null;

  const setMode = (next) => {
    mode = next;
    form.dataset.on = String(next === "ask");
    input.disabled = next !== "ask";
    byline.dataset.on = String(next === "answered");
    bylineSig?.destroy();
    byline.innerHTML = "";
    if (next === "answered") {
      bylineSig = createSignalText(`— ${QUOTES.describe.by}`, { reducedMotion });
      byline.appendChild(bylineSig.el);
    }
  };

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const text = input.value.trim();
    if (!text || mode !== "ask") return;
    input.value = "";
    placeholder.style.display = "";
    input.blur();
    setMode("sending");

    let sendState = "local";
    const endpoint = (PROFILE.contactEndpoint || "").trim();
    const deliveryPromise = endpoint
      ? fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: "hrishikeshjha.xyz — new message",
            message: text,
            source: location.href,
            sentAt: new Date().toISOString(),
          }),
        })
          .then((res) => (res.ok ? "sent" : "failed"))
          .catch(() => "failed")
      : Promise.resolve("local");

    await morphTo(
      field,
      makeTextTargets(field, [text], { maxSize: 0.12, centerY: 0.06 * field.h }),
      1.8,
      0
    );
    sendState = await deliveryPromise;
    if (signal.aborted) return;
    if (sendState === "sent") {
      statusNote.textContent = "delivered. i'll probably read it eventually.";
    } else if (sendState === "failed") {
      statusNote.textContent = "delivery failed — blame the endpoint or wifi.";
    } else {
      statusNote.textContent = "local echo only — no backend hooked up yet.";
    }
    await pause(1.3, signal).catch(() => {});
    if (signal.aborted) return;

    receiver.hold("think", true);
    await pause(0.3, signal).catch(() => {});
    if (signal.aborted) return;
    wind.set(0, 520);
    await dissolve(field, 3);
    if (signal.aborted) return;
    field.setTargets(makeAmbientTargets(field, 0.4));
    field.tween("morph", 1, 2.5);
    await pause(1.4, signal).catch(() => {});
    if (signal.aborted) return;

    receiver.hold("think", false);
    await pause(0.6, signal).catch(() => {});
    if (signal.aborted) return;
    wind.set(240, 10);
    field.glitch(1);
    await pause(0.5, signal).catch(() => {});
    if (signal.aborted) return;

    field.glitch(0.6);
    await morphTo(
      field,
      makeTextTargets(field, [QUOTES.describe.text], { maxSize: 0.1, centerY: 0.06 * field.h }),
      2.6,
      0
    );
    if (signal.aborted) return;
    setMode("answered");
  });

  (async () => {
    field.tween("repel", 0.4, 0.5);
    setMode("ask");
    await dissolve(field, 0.55);
    if (signal.aborted) return;
    await morphTo(
      field,
      makeTextTargets(field, ["what broke this time?"], { maxSize: 0.11, centerY: 0.08 * field.h }),
      1.35,
      0.02
    );
  })();

  return {
    destroy() {
      abort.abort();
      clearInterval(rotateTimer);
      receiver.hold("think", false);
      wind.set(240, 10);
      placeholderSig.destroy();
      bylineSig?.destroy();
      byline.remove();
      dock.remove();
    },
  };
}
