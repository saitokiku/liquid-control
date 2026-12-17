// Try it here: a pretend phone that drives a pretend screen, in three modes.
// 1) Trackpad: the pointer glides, a tap clicks, right-click opens a menu, two fingers or the wheel scroll; typing and the mic.
// 2) TV: the D-pad moves between tiles, OK plays, the volume ring and mute, and the mic types a search.
// 3) Agent keys: Approve, Stop, 1 2 3, Control-C and Mode answer a pretend coding agent's questions.
// Strictly local to this page: no network calls, no cookies, nothing loaded from anywhere else.
(() => {
  const section = document.querySelector("#try");
  const demo = section?.querySelector(".demo");
  if (!section || !demo) return;

  const $ = (s) => section.querySelector(s);
  const $$ = (s) => [...section.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const capture = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ } };

  const live = $(".demo-live");
  const screen = $(".demo-screen");
  const phone = $(".demo-phone");
  const phoneLabel = $(".phone-bar-label");
  const phoneMeta = $(".phone-bar-meta");
  const tabBtns = $$(".demo-tabs button");

  let saying = 0;
  const say = (t) => {
    clearTimeout(saying);
    live.textContent = "";
    saying = setTimeout(() => { live.textContent = t; }, 90);
  };

  let mode = "mac";
  let kbArmed = false;

  const MODE_META = {
    mac: ["MacBook Pro", "Bluetooth"],
    tv: ["Living Room TV", "Wi-Fi"],
    agents: ["MacBook Pro", "Agent keys"],
  };

  /* ---------- Mode 1: Trackpad ---------- */
  const pad = $(".demo-pad");
  const padGlow = $(".pad-glow");
  const pointer = $(".pointer");
  const ripple = $(".ripple");
  const macCtx = $(".mac-ctx");
  const macScrollBadge = $(".mac-scroll-badge");
  const notes = $(".mac-text");
  const macTyped = $(".mac-text .typed");
  const macThumb = $(".mac-thumb");
  const macInput = $(".face-mac .demo-type input");
  const macSend = $(".face-mac .send-btn");
  const macMic = $(".face-mac .demo-mic");
  const leftClickBtn = $('[data-click="left"]');
  const rightClickBtn = $('[data-click="right"]');

  let macText =
    "Today\n" +
    "• Drag on the pad to move the pointer\n" +
    "• Two fingers scroll this note\n" +
    "• Right-click on the pad\n" +
    "• Hold the blue mic and talk\n" +
    "• Then try the TV and the agent keys\n\n";
  let px = 0.52, py = 0.44, vx = 0, vy = 0;
  let scrollPos = 0, scrollVel = 0, scrollTimer = 0;
  let inertiaFrame = 0;

  function updateMacScrollThumb() {
    const maxScroll = Math.max(0, notes.scrollHeight - notes.clientHeight);
    if (maxScroll <= 1) {
      macThumb.style.height = "72%";
      macThumb.style.top = "0%";
      return;
    }
    const ratio = clamp(notes.clientHeight / notes.scrollHeight, 0.24, 0.85);
    const pct = clamp(notes.scrollTop / maxScroll, 0, 1);
    macThumb.style.height = (ratio * 100).toFixed(1) + "%";
    macThumb.style.top = (pct * (1 - ratio) * 100).toFixed(1) + "%";
  }

  function flashScrollBadge(dir) {
    macScrollBadge.textContent = dir > 0 ? "Scroll ↓" : "Scroll ↑";
    macScrollBadge.classList.add("on");
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => macScrollBadge.classList.remove("on"), 750);
  }

  function renderMac() {
    macTyped.textContent = macText + macInput.value;
    pointer.style.left = (px * 100).toFixed(2) + "%";
    pointer.style.top = (py * 100).toFixed(2) + "%";
    updateMacScrollThumb();
  }

  function tickInertia() {
    inertiaFrame = 0;
    let keep = false;
    if (Math.abs(vx) > 0.0004 || Math.abs(vy) > 0.0004) {
      px = clamp(px + vx, 0.02, 0.96);
      py = clamp(py + vy, 0.08, 0.94);
      vx *= 0.88;
      vy *= 0.88;
      pointer.style.left = (px * 100).toFixed(2) + "%";
      pointer.style.top = (py * 100).toFixed(2) + "%";
      keep = true;
    } else {
      vx = vy = 0;
    }
    if (Math.abs(scrollVel) > 0.2) {
      const maxScroll = Math.max(0, notes.scrollHeight - notes.clientHeight);
      scrollPos = clamp(scrollPos + scrollVel, 0, maxScroll);
      notes.scrollTop = scrollPos;
      scrollVel *= 0.86;
      updateMacScrollThumb();
      keep = true;
    } else {
      scrollVel = 0;
    }
    if (keep && !reduced) inertiaFrame = requestAnimationFrame(tickInertia);
  }

  function kickInertia() {
    if (!inertiaFrame && !reduced) inertiaFrame = requestAnimationFrame(tickInertia);
  }

  function fireClick(secondary) {
    ripple.style.left = (px * 100).toFixed(2) + "%";
    ripple.style.top = (py * 100).toFixed(2) + "%";
    ripple.classList.toggle("secondary", Boolean(secondary));
    ripple.classList.remove("on");
    void ripple.offsetWidth;
    ripple.classList.add("on");
    if (secondary) {
      macCtx.style.left = clamp(px * 100, 6, 74).toFixed(1) + "%";
      macCtx.style.top = clamp(py * 100, 14, 58).toFixed(1) + "%";
      macCtx.classList.add("on");
      say("Right-clicked on Mac.");
    } else {
      macCtx.classList.remove("on");
      say("Clicked on Mac.");
    }
  }

  function scrollNotes(deltaY) {
    const maxScroll = Math.max(0, notes.scrollHeight - notes.clientHeight);
    scrollPos = clamp(notes.scrollTop + deltaY, 0, maxScroll);
    notes.scrollTop = scrollPos;
    if (!reduced) {
      scrollVel = clamp(deltaY * 0.28, -14, 14);
      kickInertia();
    }
    flashScrollBadge(deltaY);
    updateMacScrollThumb();
  }

  const activePointers = new Map();
  let padDrag = null, padUp = -Infinity;

  function placePadGlow(e) {
    const r = pad.getBoundingClientRect();
    padGlow.style.left = (e.clientX - r.left) + "px";
    padGlow.style.top = (e.clientY - r.top) + "px";
    padGlow.classList.add("on");
  }

  pad.addEventListener("pointerdown", (e) => {
    kbArmed = true;
    if (e.button === 2) {
      e.preventDefault();
      fireClick(true);
      return;
    }
    if (e.button !== 0) return;
    capture(pad, e);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    placePadGlow(e);
    vx = vy = 0;
    if (activePointers.size === 1) {
      padDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, multi: false };
    } else if (padDrag) {
      padDrag.multi = true;
    }
  });

  pad.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;
    const prev = activePointers.get(e.pointerId);
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    placePadGlow(e);

    if (activePointers.size >= 2) {
      if (padDrag) padDrag.moved += Math.abs(dx) + Math.abs(dy);
      scrollNotes(-dy * 1.4);
      return;
    }
    if (!padDrag || e.pointerId !== padDrag.id) return;
    padDrag.moved += Math.abs(dx) + Math.abs(dy);
    const r = screen.getBoundingClientRect();
    const nx = (dx * 1.85) / Math.max(200, r.width);
    const ny = (dy * 1.85) / Math.max(140, r.height);
    px = clamp(px + nx, 0.02, 0.96);
    py = clamp(py + ny, 0.08, 0.94);
    vx = nx * 0.72;
    vy = ny * 0.72;
    pointer.style.left = (px * 100).toFixed(2) + "%";
    pointer.style.top = (py * 100).toFixed(2) + "%";
  });

  function endPadPointer(e) {
    activePointers.delete(e.pointerId);
    if (!activePointers.size) padGlow.classList.remove("on");
    if (!padDrag || e.pointerId !== padDrag.id) return;
    padUp = performance.now();
    if (padDrag.moved < 8 && padUp - padDrag.t < 320) {
      fireClick(padDrag.multi);
    } else if (!padDrag.multi) {
      kickInertia();
    }
    padDrag = null;
  }
  pad.addEventListener("pointerup", endPadPointer);
  pad.addEventListener("pointercancel", endPadPointer);
  pad.addEventListener("contextmenu", (e) => { e.preventDefault(); fireClick(true); });
  pad.addEventListener("wheel", (e) => {
    e.preventDefault();
    scrollNotes(e.deltaY * 0.6);
  }, { passive: false });
  pad.addEventListener("click", () => { if (performance.now() - padUp > 450) fireClick(false); });
  pad.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) {
      e.preventDefault();
      px = clamp(px + step[0] * 0.05, 0.02, 0.96);
      py = clamp(py + step[1] * 0.06, 0.08, 0.94);
      renderMac();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fireClick(e.shiftKey);
    }
  });

  leftClickBtn.addEventListener("click", () => fireClick(false));
  rightClickBtn.addEventListener("click", () => fireClick(true));

  function commitMacInput() {
    if (!macInput.value) return;
    macText += macInput.value + "\n";
    macInput.value = "";
    renderMac();
    notes.scrollTop = notes.scrollHeight;
    scrollPos = notes.scrollTop;
    updateMacScrollThumb();
    say("Typed on Mac.");
  }
  macInput.addEventListener("input", renderMac);
  macInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); commitMacInput(); }
  });
  macSend.addEventListener("click", commitMacInput);

  /* ---------- Mode 2: TV ---------- */
  const tvTyped = $(".tv-search .typed");
  const tvTiles = $$(".tv-tile");
  const tvPlay = $(".tv-play");
  const tvVolOsd = $(".tv-vol-osd");
  const tvVolOsdText = $(".tv-vol-osd-text");
  const tvVolOsdArc = $(".tv-vol-arc .arc-fg");
  const tvArcVal = $(".tv-arc-val");
  const tvPhoneArc = $(".tv-arc-btn .ring-fg");
  const tvMuteBtn = $(".tv-arc-btn");
  const tvDpad = $(".tv-dpad");
  const tvDirBtns = $$(".tv-dir");
  const tvOkBtn = $(".tv-ok");
  const tvBackBtn = $('[data-tv="back"]');
  const tvHomeBtn = $('[data-tv="home"]');
  const tvMic = $(".face-tv .demo-mic");
  const tvVolDown = $('[data-vol="-1"]');
  const tvVolUp = $('[data-vol="1"]');

  let tvFocus = 1;
  let tvVol = 42;
  let tvMuted = false;
  let tvText = "";
  let tvVolTimer = 0;

  function renderTV() {
    tvTyped.textContent = tvText;
    tvTiles.forEach((t, i) => t.classList.toggle("focus", i === tvFocus));
    const shown = tvMuted ? 0 : tvVol;
    const osdC = 2 * Math.PI * 10;
    const phoneC = 2 * Math.PI * 26;
    tvVolOsdArc.setAttribute("stroke-dasharray", osdC.toFixed(1));
    tvVolOsdArc.setAttribute("stroke-dashoffset", (osdC * (1 - shown / 100)).toFixed(1));
    tvPhoneArc.setAttribute("stroke-dasharray", phoneC.toFixed(1));
    tvPhoneArc.setAttribute("stroke-dashoffset", (phoneC * (1 - shown / 100)).toFixed(1));
    tvVolOsdText.textContent = tvMuted ? "Muted" : `${tvVol}%`;
    tvArcVal.textContent = tvMuted ? "Mute" : `${tvVol}%`;
    tvMuteBtn.setAttribute("aria-pressed", String(tvMuted));
  }

  function flashChevron(dir) {
    const el = tvDirBtns.find((b) => b.dataset.dir === dir);
    if (!el) return;
    el.classList.add("flash");
    setTimeout(() => el.classList.remove("flash"), 210);
  }

  function stepTV(dir) {
    flashChevron(dir);
    if (tvPlay.classList.contains("on")) {
      if (dir === "up") adjustVol(8);
      else if (dir === "down") adjustVol(-8);
      return;
    }
    if (dir === "left") tvFocus = clamp(tvFocus - 1, 0, tvTiles.length - 1);
    else if (dir === "right") tvFocus = clamp(tvFocus + 1, 0, tvTiles.length - 1);
    else if (dir === "up") adjustVol(6);
    else if (dir === "down") adjustVol(-6);
    renderTV();
    say(`Selected ${tvTiles[tvFocus].textContent.trim()}.`);
  }

  function pressOK() {
    tvOkBtn.classList.add("flash");
    setTimeout(() => tvOkBtn.classList.remove("flash"), 200);
    const title = tvTiles[tvFocus].textContent.trim();
    tvPlay.querySelector("strong").textContent = title;
    tvPlay.classList.toggle("on");
    say(tvPlay.classList.contains("on") ? `Playing ${title}.` : "Paused playback.");
  }

  function adjustVol(delta) {
    tvMuted = false;
    tvVol = clamp(tvVol + delta, 0, 100);
    renderTV();
    tvVolOsd.classList.add("pulse");
    clearTimeout(tvVolTimer);
    tvVolTimer = setTimeout(() => tvVolOsd.classList.remove("pulse"), 550);
    say(`Volume ${tvVol} percent.`);
  }

  tvDirBtns.forEach((btn) => btn.addEventListener("click", () => stepTV(btn.dataset.dir)));
  tvOkBtn.addEventListener("click", pressOK);
  tvBackBtn.addEventListener("click", () => { tvPlay.classList.remove("on"); say("Back."); });
  tvHomeBtn.addEventListener("click", () => { tvPlay.classList.remove("on"); tvFocus = 0; tvText = ""; renderTV(); say("Home."); });
  tvVolDown.addEventListener("click", () => adjustVol(-8));
  tvVolUp.addEventListener("click", () => adjustVol(8));
  tvMuteBtn.addEventListener("click", () => {
    tvMuted = !tvMuted;
    renderTV();
    tvVolOsd.classList.add("pulse");
    clearTimeout(tvVolTimer);
    tvVolTimer = setTimeout(() => tvVolOsd.classList.remove("pulse"), 550);
    say(tvMuted ? "Muted." : `Volume ${tvVol} percent.`);
  });

  let dpadSwipe = null;
  tvDpad.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || e.button !== 0) return;
    capture(tvDpad, e);
    dpadSwipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  tvDpad.addEventListener("pointermove", (e) => {
    if (!dpadSwipe || e.pointerId !== dpadSwipe.id) return;
    const dx = e.clientX - dpadSwipe.x, dy = e.clientY - dpadSwipe.y;
    if (Math.hypot(dx, dy) > 26) {
      const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
      stepTV(dir);
      dpadSwipe = null;
    }
  });
  tvDpad.addEventListener("pointerup", () => { dpadSwipe = null; });
  tvDpad.addEventListener("pointercancel", () => { dpadSwipe = null; });

  /* ---------- Mode 3: Agent keys (as on the Apple Watch) ---------- */
  const agentTerm = $(".agent-term");
  const agentModePill = $(".agent-mode-pill");
  const watchKeys = $$(".watch-key");
  const agentInput = $(".agent-dock input");
  const agentMic = $(".agent-dock .demo-mic");

  // A pretend coding agent in a terminal: its questions, its numbered answers and its modes.
  const AGENT_MODES = ["Ask", "Edit", "Plan"];
  let agentModeIdx = 0;
  const PROMPTS = [
    { ask: "Run the tests?", choices: "1 Yes   2 Yes, always   3 No", ok: "✓ 148 passed in 1.2 s." },
    { ask: "Edit theme.css?", choices: "1 Yes   2 Yes, always   3 No", ok: "✓ theme.css edited." },
    { ask: "Build the release?", choices: "1 Yes   2 Yes, always   3 No", ok: "✓ Release built." },
  ];
  let promptIdx = 0;
  let agentLines = ["$ agent"];

  function showPrompt() {
    const p = PROMPTS[promptIdx];
    agentLines = agentLines.slice(-4).concat([`● ${p.ask}`, `  ${p.choices}`]);
    agentTerm.textContent = agentLines.join("\n");
    agentModePill.textContent = `Mode: ${AGENT_MODES[agentModeIdx]}`;
  }

  function flashKey(el) {
    if (!el) return;
    el.classList.add("pressed");
    setTimeout(() => el.classList.remove("pressed"), 180);
  }

  function triggerAgent(action, btnEl) {
    flashKey(btnEl);
    const p = PROMPTS[promptIdx];
    if (action === "mode") {
      agentModeIdx = (agentModeIdx + 1) % AGENT_MODES.length;
      agentModePill.textContent = `Mode: ${AGENT_MODES[agentModeIdx]}`;
      agentLines = agentLines.slice(-4).concat([`⇧⇥ Mode switched → ${AGENT_MODES[agentModeIdx]}`]);
      agentTerm.textContent = agentLines.join("\n");
      say(`Agent mode ${AGENT_MODES[agentModeIdx]}.`);
      return;
    }
    if (action === "ctrlc") {
      agentLines = agentLines.slice(-3).concat(["^C", "$ agent"]);
      promptIdx = (promptIdx + 1) % PROMPTS.length;
      showPrompt();
      say("Sent Control-C.");
      return;
    }
    if (action === "stop") {
      agentLines = agentLines.slice(0, -2).concat(["✕ Stopped by user."]);
      promptIdx = (promptIdx + 1) % PROMPTS.length;
      showPrompt();
      say("Stopped agent.");
      return;
    }
    if (action === "approve") {
      agentLines = agentLines.slice(0, -2).concat([p.ok]);
      promptIdx = (promptIdx + 1) % PROMPTS.length;
      showPrompt();
      say("Approved prompt.");
      return;
    }
    if (action === "1" || action === "2" || action === "3") {
      agentLines = agentLines.slice(0, -2).concat([`→ Option ${action} selected · ${action === "3" ? "Skipped." : p.ok}`]);
      promptIdx = (promptIdx + 1) % PROMPTS.length;
      showPrompt();
      say(`Selected option ${action}.`);
    }
  }

  watchKeys.forEach((btn) => btn.addEventListener("click", () => triggerAgent(btn.dataset.agent, btn)));

  agentInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !agentInput.value.trim()) return;
    e.preventDefault();
    const val = agentInput.value.trim();
    agentInput.value = "";
    agentLines = agentLines.slice(-4).concat([`> ${val}`, "✓ Queued follow-up."]);
    agentTerm.textContent = agentLines.join("\n");
    say("Sent a follow-up to the agent.");
  });

  /* ---------- Hold the mic: a pretend dictation (Mac, TV, agent) ---------- */
  const SPOKEN = {
    mac: "Ship the release notes after the tests pass.",
    tv: "space documentaries",
    agents: "Fix dark contrast and re-run the test suite.",
  };
  let talking = 0, talkTarget = "mac", talkQueue = [], heard = 0, micUp = -Infinity;

  function startTalk(target, el, e) {
    if (talking) return;
    e.preventDefault();
    if (e.type === "pointerdown") capture(el, e);
    talkTarget = target;
    talkQueue = SPOKEN[target].split(" ");
    heard = 0;
    demo.classList.add("listening");
    if (target === "mac" && macText && !/[\s\n]$/.test(macText)) macText += " ";
    if (target === "tv") tvText = "";
    if (target === "agents") agentLines = agentLines.slice(-4).concat(["> "]);

    talking = setInterval(() => {
      if (!talkQueue.length) return stopTalk();
      const word = talkQueue.shift();
      const sep = talkQueue.length ? " " : "";
      if (talkTarget === "mac") {
        macText += word + sep;
        renderMac();
        notes.scrollTop = notes.scrollHeight;
        scrollPos = notes.scrollTop;
        updateMacScrollThumb();
      } else if (talkTarget === "tv") {
        tvText += word + sep;
        renderTV();
      } else if (talkTarget === "agents") {
        agentLines[agentLines.length - 1] += word + sep;
        agentTerm.textContent = agentLines.join("\n");
      }
      heard++;
    }, 155);
  }

  function stopTalk() {
    if (!talking) return;
    clearInterval(talking);
    talking = 0;
    demo.classList.remove("listening");
    if (heard) say("Dictated on device.");
  }

  function bindMic(el, target) {
    const release = () => { micUp = performance.now(); if (heard) stopTalk(); };
    el.addEventListener("pointerdown", (e) => { if (e.button === 0) startTalk(target, el, e); });
    el.addEventListener("pointerup", (e) => { if (e.button === 0) release(); });
    el.addEventListener("pointercancel", stopTalk);
    el.addEventListener("keydown", (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) startTalk(target, el, e);
    });
    el.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") release(); });
    el.addEventListener("click", (e) => { if (performance.now() - micUp > 450) startTalk(target, el, e); });
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  bindMic(macMic, "mac");
  bindMic(tvMic, "tv");
  bindMic(agentMic, "agents");

  /* ---------- Mode Switching & Keyboard Support ---------- */
  function setMode(next) {
    if (next === mode) return;
    stopTalk();
    mode = next;
    demo.dataset.mode = next;
    tabBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === next)));
    const [label, meta] = MODE_META[next];
    phoneLabel.textContent = label;
    phoneMeta.textContent = meta;
    kbArmed = true;
    if (next === "mac") renderMac();
    else if (next === "tv") renderTV();
    else agentTerm.textContent = agentLines.join("\n");
    say(`Switched preview to ${label}.`);
  }

  tabBtns.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));

  section.addEventListener("pointerdown", () => { kbArmed = true; });
  document.addEventListener("pointerdown", (e) => { if (!section.contains(e.target)) kbArmed = false; });

  addEventListener("keydown", (e) => {
    if (!kbArmed) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (mode === "agents") {
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        e.preventDefault();
        triggerAgent(e.key, $(`[data-agent="${e.key}"]`));
      } else if (e.key === "Escape") {
        e.preventDefault();
        triggerAgent("stop", $('[data-agent="stop"]'));
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        triggerAgent("mode", $('[data-agent="mode"]'));
      }
    }
  });

  /* ---------- Init ---------- */
  section.hidden = false;
  renderMac();
  renderTV();
  showPrompt();
})();
