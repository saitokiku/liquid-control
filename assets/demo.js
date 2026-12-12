// "Try it here": a pretend phone drives a pretend Mac, TV, or Custom Deck. Drag on the trackpad to move the pointer
// (on the TV, to move between tiles), tap to click (on the TV, to play), type, hold the mic for a spoken line, or
// tap programmable buttons on the Custom Deck. Nothing leaves the page.
(() => {
  const demo = document.querySelector(".demo");
  if (!demo) return;
  const $ = (s) => demo.querySelector(s);
  const live = $(".demo-live");
  const question = $(".demo-question");
  const screen = $(".demo-screen");
  const pad = $(".demo-pad");
  const deckEl = $(".demo-deck");
  const input = $(".demo-type input");
  const mic = $(".demo-mic");
  const pointer = $(".pointer");
  const ripple = $(".ripple");
  const notes = $(".mac-text");
  const term = $(".term-out");
  const termWin = $(".mac-term");
  const play = $(".tv-play");
  const tiles = [...demo.querySelectorAll(".tv-tile")];
  const keys = [...demo.querySelectorAll(".demo-keys button")];
  const stageKicker = $(".stage-kicker");
  const stageTitle = $(".stage-title");
  const stageSub = $(".stage-sub");
  const stageCounter = $(".stage-counter");
  const stageProfile = $(".stage-profile");
  const stageStatus = $(".stage-status");
  const typed = { mac: $(".mac-text .typed"), tv: $(".tv-search .typed") };
  const KEYS = { mac: ["Approve ↩", "Stop esc"], tv: ["Back", "Home"], deck: ["Slides profile", "Dev profile"] };
  const SPOKEN = {
    mac: "Book a table for two at eight tonight.",
    tv: "space documentaries",
    deck: "Open Q4 roadmap and advance slide.",
  };
  const TASKS = ["edit index.html", "run the tests", "commit the change"];
  const DONE = ["✓ Edited index.html.", "✓ The tests passed.", "✓ Committed."];
  const SLIDES = [
    { kicker: "SLIDE 01 · LAUNCH", title: "Every device. One controller.", sub: "Bluetooth HID, local Wi-Fi, USB Stick, and infrared—all from one app." },
    { kicker: "SLIDE 02 · PRIVACY", title: "Zero accounts. Zero cloud.", sub: "Your keystrokes, voice, and passwords go strictly to the device you choose." },
    { kicker: "SLIDE 03 · OPEN", title: "Shareable JSON Deck profiles", sub: "Build programmable grids for slides, media, or dev workflows—no subscription." },
    { kicker: "SLIDE 04 · GAMING", title: "Touch, physical grips, and motion", sub: "Snap on a controller grip or steer with gyro aim over Stick or Android Bluetooth." },
  ];
  const PROFILES = {
    slides: [
      { label: "Prev slide", hint: "←", run: () => stepSlide(-1) },
      { label: "Next slide", hint: "→", run: () => stepSlide(1) },
      { label: "Laser pointer", hint: "Air", run: () => hud("Air pointer active · tilt to aim") },
      { label: "Black screen", hint: "B", run: () => hud("Display paused · tap again to resume") },
      { label: "Mute audio", hint: "F10", run: () => hud("System audio muted") },
      { label: "Start timer", hint: "5:00", run: () => hud("Speaker timer started · 05:00") },
    ],
    dev: [
      { label: "Run tests", hint: "⌘U", run: () => hud("swift test · 148 passed in 1.4s") },
      { label: "Approve", hint: "↩", run: () => hud("Agent prompt approved") },
      { label: "Screenshot", hint: "⌘⇧4", run: () => hud("Screenshot copied to clipboard") },
      { label: "Format", hint: "⇧⌥F", run: () => hud("Formatted active workspace") },
      { label: "Mute mic", hint: "⇧⌘M", run: () => hud("Call microphone muted") },
      { label: "Lock Mac", hint: "⌃⌘Q", run: () => hud("Lock screen triggered") },
    ],
  };

  let mode = "mac";
  let deckProfile = "slides";
  let slide = 0;
  let lastDeckHud = "Ready · tap any button on the phone";
  const text = { mac: "", tv: "", deck: "" };
  const left = { mac: [], tv: [], deck: [] };
  let px = 0.46, py = 0.42;
  let focus = 1;
  let task = 0, asking = false, nextTask = 0;
  let lines = [];

  let saying = 0;
  const say = (t) => {
    clearTimeout(saying);
    live.textContent = "";
    saying = setTimeout(() => { live.textContent = t; }, 100);
  };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const capture = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* not an active pointer */ } };

  function hud(msg) {
    lastDeckHud = msg;
    show();
    say(msg);
  }

  function stepSlide(delta) {
    slide = (slide + delta + SLIDES.length) % SLIDES.length;
    lastDeckHud = `Slide ${slide + 1} of ${SLIDES.length} · ${SLIDES[slide].title}`;
    show();
    say(lastDeckHud);
  }

  function renderDeckButtons() {
    if (!deckEl) return;
    const buttons = [...deckEl.querySelectorAll("button")];
    const items = PROFILES[deckProfile];
    buttons.forEach((btn, i) => {
      const item = items[i];
      if (!item) return;
      btn.innerHTML = "";
      const title = document.createElement("strong");
      title.textContent = item.label;
      const hint = document.createElement("span");
      hint.textContent = item.hint;
      btn.append(title, hint);
    });
  }

  function write(m, s) {
    if (!s) return;
    text[m] += s;
    left[m] = [];
    if (m === "deck") lastDeckHud = `Typed: ${s.trim()}`;
  }

  function show() {
    typed.mac.textContent = text.mac + (mode === "mac" ? input.value : "");
    typed.tv.textContent = text.tv + (mode === "tv" ? input.value : "");
    pointer.style.left = px * 100 + "%";
    pointer.style.top = py * 100 + "%";
    tiles.forEach((t, i) => t.classList.toggle("focus", i === focus));
    term.textContent = lines.join("\n");
    if (stageTitle) {
      const cur = SLIDES[slide];
      stageKicker.textContent = cur.kicker;
      stageTitle.textContent = cur.title;
      stageSub.textContent = cur.sub;
      stageCounter.textContent = `0${slide + 1} / 0${SLIDES.length}`;
      stageProfile.textContent = deckProfile === "slides" ? "DECK · SLIDES.JSON" : "DECK · DEV.JSON";
      stageStatus.textContent = mode === "deck" && input.value ? `Typing: ${input.value}` : lastDeckHud;
    }
    notes.scrollTop = notes.scrollHeight;
    typed.tv.scrollLeft = typed.tv.scrollWidth;
    while (lines.length > 2 && term.getBoundingClientRect().bottom > termWin.getBoundingClientRect().bottom + 0.5) {
      lines.shift();
      term.textContent = lines.join("\n");
    }
  }

  function ask(quiet) {
    asking = true;
    question.textContent = `The agent wants to ${TASKS[task]}.`;
    lines = lines.slice(-3).concat([`● ${question.textContent}`, "  ↩ Approve   esc Stop"]);
    labelKeys(mode);
    if (!quiet && mode === "mac") say(question.textContent);
    show();
  }

  function answer(ok) {
    if (!asking) return say("Nothing to answer yet.");
    asking = false;
    labelKeys(mode);
    question.textContent = "";
    lines = lines.slice(0, -2).concat([ok ? DONE[task] : "✕ Stopped."]);
    say(ok ? `Approved: the agent will ${TASKS[task]}.` : "Stopped the agent.");
    task = (task + 1) % TASKS.length;
    show();
    clearTimeout(nextTask);
    nextTask = setTimeout(() => ask(false), 1800);
  }

  function setMode(m) {
    if (m === mode) return;
    stopTalk();
    write(mode, input.value);
    input.value = "";
    mode = m;
    demo.dataset.mode = m;
    demo.querySelectorAll(".demo-bar button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    labelKeys(m);
    if (m === "mac") say(`Now controlling the Mac.${asking ? " " + question.textContent : ""}`);
    else if (m === "tv") say("Now controlling the TV.");
    else say("Now using the Custom Deck.");
    show();
  }

  function labelKeys(m) {
    keys.forEach((k, i) => {
      k.textContent = KEYS[m][i];
      if (m === "mac") k.setAttribute("aria-describedby", question.id);
      else k.removeAttribute("aria-describedby");
      if (m === "mac" && !asking) k.setAttribute("aria-disabled", "true");
      else if (m === "deck" && ((i === 0 && deckProfile === "slides") || (i === 1 && deckProfile === "dev"))) {
        k.setAttribute("aria-pressed", "true");
        k.removeAttribute("aria-disabled");
      } else {
        k.removeAttribute("aria-disabled");
        k.removeAttribute("aria-pressed");
      }
    });
  }

  function moveFocus(step) {
    if (play.classList.contains("on")) return;
    focus = clamp(focus + step, 0, tiles.length - 1);
    show();
  }

  function tap() {
    if (mode === "mac") {
      ripple.style.left = px * 100 + "%";
      ripple.style.top = py * 100 + "%";
      ripple.classList.remove("on");
      void ripple.offsetWidth;
      ripple.classList.add("on");
      say("Clicked.");
    } else if (mode === "tv") {
      const name = tiles[focus].textContent.trim();
      play.querySelector("strong").textContent = name;
      play.classList.add("on");
      say(`Playing ${name}.`);
    }
  }

  let drag = null, padUp = -Infinity;
  pad.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    capture(pad, e);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, swipe: 0 };
  });
  pad.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (mode === "mac") {
      const r = screen.getBoundingClientRect();
      px = clamp(px + (dx * 1.8) / r.width, 0.01, 0.97);
      py = clamp(py + (dy * 1.8) / r.height, 0.06, 0.95);
      show();
    } else if (mode === "tv") {
      drag.swipe += dx;
      if (Math.abs(drag.swipe) > 40) {
        moveFocus(Math.sign(drag.swipe));
        drag.swipe = 0;
      }
    }
  });
  pad.addEventListener("pointerup", (e) => {
    padUp = performance.now();
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved < 8 && padUp - drag.t < 350) tap();
    drag = null;
  });
  pad.addEventListener("pointercancel", (e) => { if (drag && e.pointerId === drag.id) drag = null; });
  pad.addEventListener("click", () => { if (performance.now() - padUp > 500) tap(); });
  pad.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) {
      e.preventDefault();
      if (mode === "mac") {
        px = clamp(px + step[0] * 0.05, 0.01, 0.97);
        py = clamp(py + step[1] * 0.06, 0.06, 0.95);
        show();
      } else if (mode === "tv" && step[0]) moveFocus(step[0]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      tap();
    }
  });

  if (deckEl) {
    [...deckEl.querySelectorAll("button")].forEach((btn, i) => {
      btn.addEventListener("click", () => {
        const item = PROFILES[deckProfile][i];
        if (item) item.run();
      });
    });
  }

  keys.forEach((k, i) => k.addEventListener("click", () => {
    if (mode === "mac") answer(i === 0);
    else if (mode === "tv" && i === 0) { play.classList.remove("on"); say("Back."); }
    else if (mode === "tv") { play.classList.remove("on"); focus = 0; text.tv = ""; left.tv = []; input.value = ""; say("Home."); show(); }
    else {
      deckProfile = i === 0 ? "slides" : "dev";
      renderDeckButtons();
      labelKeys("deck");
      hud(deckProfile === "slides" ? "Loaded Slides profile (local JSON)" : "Loaded Dev profile (local JSON)");
    }
  }));

  input.addEventListener("input", show);
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    write(mode, input.value + (mode === "mac" ? "\n" : ""));
    input.value = "";
    say(mode === "mac" ? "Typed on the Mac." : mode === "tv" ? "Searching on the TV." : "Sent snippet to active host.");
    show();
  });

  let talking = 0, into = mode, heard = 0, micUp = -Infinity;
  function startTalk(e) {
    if (talking) return;
    e.preventDefault();
    if (e.type === "pointerdown") capture(mic, e);
    into = mode;
    write(into, input.value);
    input.value = "";
    if (!left[into].length) {
      left[into] = SPOKEN[into].split(" ");
      if (text[into] && !/\s$/.test(text[into])) text[into] += " ";
    }
    heard = 0;
    demo.classList.add("listening");
    talking = setInterval(() => {
      if (!left[into].length) return stopTalk();
      const nextWord = left[into].shift();
      text[into] += nextWord + (left[into].length ? " " : "");
      if (into === "deck") lastDeckHud = `Dictating: ${text.deck.trim()}`;
      heard++;
      show();
    }, 170);
  }
  function stopTalk() {
    if (!talking) return;
    clearInterval(talking);
    talking = 0;
    demo.classList.remove("listening");
    if (heard) {
      say(into === "mac" ? "Dictated into Notes on the Mac."
        : into === "tv" ? "Dictated into the TV's search."
        : "Dictated on the active host.");
    }
  }
  function release() {
    micUp = performance.now();
    if (heard) stopTalk();
  }
  mic.addEventListener("pointerdown", (e) => { if (e.button === 0) startTalk(e); });
  mic.addEventListener("pointerup", (e) => { if (e.button === 0) release(); });
  mic.addEventListener("pointercancel", stopTalk);
  mic.addEventListener("keydown", (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) startTalk(e);
  });
  mic.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") release(); });
  mic.addEventListener("click", (e) => { if (performance.now() - micUp > 500) startTalk(e); });
  mic.addEventListener("contextmenu", (e) => e.preventDefault());

  demo.querySelectorAll(".demo-bar button").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  let frame = 0;
  addEventListener("resize", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(show);
  });
  renderDeckButtons();
  labelKeys("mac");
  lines = ["$ agent"];
  demo.closest("section").hidden = false;
  ask(true);
})();
