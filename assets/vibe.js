// Handspan Vibe Pack Gallery — cross-platform v1 Base64URL codec & live interactive workbench.
// Wire schema matches Shared/ControllerEngine.swift and Android ControllerVibe.kt byte-for-byte.
// Zero network calls, zero cookies, zero external URLs.
(() => {
  const VERSION = 1;
  const MAX_INPUT_CHARS = 4096;
  const MAX_NAME_LENGTH = 40;
  const DEFAULT_NAME = "Handspan Vibe";
  const SCHEME_PREFIX = "handspan://vibe/";

  const VALID_PRESETS = new Set(["standard", "racing", "retro2d", "motion"]);
  const VALID_MODES = new Set(["touch", "grip", "motion"]);
  const VALID_FEELS = new Set(["thockyPro", "clickyArcade", "featherweightEsports"]);

  const FEEL_META = {
    thockyPro: {
      title: "Thocky Pro",
      metrics: "0.84 int · 0.36 sharp · 22 ms body",
      copy: "Deep, warm mechanical thud with crisp bottom-out.",
      path: "M 14 70 L 22 70 Q 30 14 40 20 Q 48 26 56 44 L 178 44 Q 198 44 212 70 L 246 70",
      fill: "M 14 70 L 22 70 Q 30 14 40 20 Q 48 26 56 44 L 178 44 Q 198 44 212 70 L 246 70 L 246 70 L 14 70 Z",
      peaks: [[35, 19], [118, 44]],
      color: "var(--mac)",
    },
    clickyArcade: {
      title: "Clicky Arcade",
      metrics: "0.88 int · 0.94 sharp · 14 ms snap",
      copy: "Sharp microswitch snap on press and crisp return.",
      path: "M 14 70 L 24 70 L 31 12 L 38 70 L 116 70 L 122 42 L 128 70 L 246 70",
      fill: "M 14 70 L 24 70 L 31 12 L 38 70 L 116 70 L 122 42 L 128 70 L 246 70 Z",
      peaks: [[31, 12], [122, 42]],
      color: "var(--console)",
    },
    featherweightEsports: {
      title: "Featherweight Esports",
      metrics: "0.46 int · 0.74 sharp · 6 ms gap",
      copy: "Ultra-fast, light hair-trigger ticks for rapid input.",
      path: "M 14 70 L 24 70 L 31 36 L 40 70 L 246 70",
      fill: "M 14 70 L 24 70 L 31 36 L 40 70 L 246 70 Z",
      peaks: [[31, 36]],
      color: "var(--pc)",
    },
  };

  const PRESET_TITLES = {
    standard: "Standard",
    racing: "Racing",
    retro2d: "Retro 2D",
    motion: "Motion",
  };

  const MODE_TITLES = {
    touch: "Touch",
    grip: "Grip + Gyro",
    motion: "Motion",
  };

  const GENRE_PACKS = [
    {
      id: "arena",
      genre: "Rocket League / Arena",
      pack: {
        v: 1,
        name: "Rocket League Arena",
        preset: "standard",
        inputMode: "grip",
        feel: "thockyPro",
        octagonalGate: true,
        triggerDetents: true,
        thumbFlatten: true,
        shiftChord: false,
        confidenceFade: true,
        antiPalmRim: true,
        gyroAim: false,
        tiltSteer: false,
        motionGestures: false,
        gyroSens: 1.0,
        tiltRangeDeg: 35,
        deadzone: 0.05,
        backTap: true,
        barometerSqueeze: false,
      },
    },
    {
      id: "racing",
      genre: "Forza / Sim Racing",
      pack: {
        v: 1,
        name: "Forza Sim Racing",
        preset: "racing",
        inputMode: "motion",
        feel: "thockyPro",
        octagonalGate: false,
        triggerDetents: true,
        thumbFlatten: false,
        shiftChord: false,
        confidenceFade: true,
        antiPalmRim: true,
        gyroAim: false,
        tiltSteer: true,
        motionGestures: false,
        gyroSens: 1.0,
        tiltRangeDeg: 30,
        deadzone: 0.06,
        backTap: true,
        barometerSqueeze: false,
      },
    },
    {
      id: "souls",
      genre: "Souls-like / Action",
      pack: {
        v: 1,
        name: "Souls-like Action",
        preset: "standard",
        inputMode: "touch",
        feel: "thockyPro",
        octagonalGate: true,
        triggerDetents: true,
        thumbFlatten: true,
        shiftChord: true,
        confidenceFade: true,
        antiPalmRim: true,
        gyroAim: false,
        tiltSteer: false,
        motionGestures: false,
        gyroSens: 1.0,
        tiltRangeDeg: 35,
        deadzone: 0.08,
        backTap: false,
        barometerSqueeze: false,
      },
    },
    {
      id: "fps",
      genre: "Competitive FPS",
      pack: {
        v: 1,
        name: "Competitive FPS",
        preset: "motion",
        inputMode: "grip",
        feel: "featherweightEsports",
        octagonalGate: false,
        triggerDetents: true,
        thumbFlatten: true,
        shiftChord: false,
        confidenceFade: true,
        antiPalmRim: true,
        gyroAim: true,
        tiltSteer: false,
        motionGestures: false,
        gyroSens: 1.5,
        tiltRangeDeg: 35,
        deadzone: 0.04,
        backTap: true,
        barometerSqueeze: false,
      },
    },
    {
      id: "helldivers",
      genre: "Helldivers / Stratagem Deck",
      pack: {
        v: 1,
        name: "Helldivers Stratagem",
        preset: "standard",
        inputMode: "touch",
        feel: "clickyArcade",
        octagonalGate: true,
        triggerDetents: true,
        thumbFlatten: true,
        shiftChord: true,
        confidenceFade: true,
        antiPalmRim: true,
        gyroAim: true,
        tiltSteer: false,
        motionGestures: false,
        gyroSens: 1.2,
        tiltRangeDeg: 35,
        deadzone: 0.07,
        backTap: true,
        barometerSqueeze: false,
      },
    },
    {
      id: "retro",
      genre: "Retro 2D / Switch",
      pack: {
        v: 1,
        name: "Retro 2D Arcade",
        preset: "retro2d",
        inputMode: "touch",
        feel: "clickyArcade",
        octagonalGate: true,
        triggerDetents: false,
        thumbFlatten: false,
        shiftChord: false,
        confidenceFade: false,
        antiPalmRim: true,
        gyroAim: false,
        tiltSteer: false,
        motionGestures: false,
        gyroSens: 1.0,
        tiltRangeDeg: 35,
        deadzone: 0.1,
        backTap: false,
        barometerSqueeze: false,
      },
    },
  ];

  const BOOL_KEYS = [
    "octagonalGate",
    "triggerDetents",
    "thumbFlatten",
    "shiftChord",
    "confidenceFade",
    "antiPalmRim",
    "gyroAim",
    "tiltSteer",
    "motionGestures",
    "backTap",
    "barometerSqueeze",
  ];

  function clamp(value, min, max, fallback) {
    const n = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function round1(n) { return Math.round(n * 10) / 10; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function round3(n) { return Math.round(n * 1000) / 1000; }

  function sanitizeName(raw) {
    if (typeof raw !== "string") return DEFAULT_NAME;
    // Strip ISO control chars and invisible format/bidi controls cleanly.
    const clean = raw
      .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, "")
      .trim()
      .slice(0, MAX_NAME_LENGTH);
    return clean || DEFAULT_NAME;
  }

  function normalizePreset(raw) {
    const s = String(raw ?? "").toLowerCase();
    if (s === "racing") return "racing";
    if (s === "retro2d" || s === "retro") return "retro2d";
    if (s === "motion") return "motion";
    return "standard";
  }

  function normalizeInputMode(raw) {
    const s = String(raw ?? "").toLowerCase();
    if (s === "grip" || s === "gripgyro" || s === "grip_gyro") return "grip";
    if (s === "motion") return "motion";
    return "touch";
  }

  function normalizeFeel(raw) {
    const s = String(raw ?? "");
    return VALID_FEELS.has(s) ? s : "thockyPro";
  }

  function boolOr(val, fallback) {
    return typeof val === "boolean" ? val : fallback;
  }

  /** Returns a sanitized v1 VibePack with keys in exact alphabetical order (matches Swift .sortedKeys). */
  function sanitizePack(raw) {
    const p = raw && typeof raw === "object" ? raw : {};
    return {
      antiPalmRim: boolOr(p.antiPalmRim, true),
      backTap: boolOr(p.backTap, false),
      barometerSqueeze: boolOr(p.barometerSqueeze, false),
      confidenceFade: boolOr(p.confidenceFade, true),
      deadzone: round3(clamp(p.deadzone, 0.04, 0.25, 0.08)),
      feel: normalizeFeel(p.feel),
      gyroAim: boolOr(p.gyroAim, false),
      gyroSens: round2(clamp(p.gyroSens, 0.5, 2.5, 1.0)),
      inputMode: normalizeInputMode(p.inputMode),
      motionGestures: boolOr(p.motionGestures, false),
      name: sanitizeName(p.name),
      octagonalGate: boolOr(p.octagonalGate, true),
      preset: normalizePreset(p.preset),
      shiftChord: boolOr(p.shiftChord, false),
      thumbFlatten: boolOr(p.thumbFlatten, true),
      tiltRangeDeg: round1(clamp(p.tiltRangeDeg, 15, 65, 35)),
      tiltSteer: boolOr(p.tiltSteer, false),
      triggerDetents: boolOr(p.triggerDetents, true),
      v: VERSION,
    };
  }

  function encodeBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeBase64Url(token) {
    if (typeof token !== "string" || !token || token.length > MAX_INPUT_CHARS) return null;
    if (!/^[A-Za-z0-9_-]+$/.test(token)) return null;
    const rem = token.length % 4;
    if (rem === 1) return null;
    let b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    if (rem === 2) b64 += "==";
    else if (rem === 3) b64 += "=";
    try {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      return null;
    }
  }

  function encodePack(pack) {
    const clean = sanitizePack(pack);
    const json = JSON.stringify(clean);
    const token = encodeBase64Url(json);
    return { pack: clean, json, token };
  }

  function extractToken(raw) {
    const trimmed = String(raw ?? "").trim();
    if (!trimmed || trimmed.length > MAX_INPUT_CHARS) return null;
    if (trimmed.startsWith("{")) return { kind: "json", payload: trimmed };
    if (trimmed.startsWith("#")) {
      const frag = trimmed.slice(1).trim();
      return frag ? { kind: "b64", payload: frag } : null;
    }
    const lower = trimmed.toLowerCase();
    if (lower.startsWith(SCHEME_PREFIX)) {
      const token = trimmed.slice(SCHEME_PREFIX.length).split(/[?#]/)[0].replace(/^\/+|\/+$/g, "").trim();
      return token ? { kind: "b64", payload: token } : null;
    }
    if (trimmed.includes("://")) {
      try {
        const u = new URL(trimmed);
        const host = u.hostname.toLowerCase();
        const ownHost = (location.hostname || "").toLowerCase();
        const allowedHost = host === "handspan.io" || host === "www.handspan.io" || (ownHost && host === ownHost);
        if ((u.protocol !== "https:" && u.protocol !== "http:") || !allowedHost) return null;
        if (!u.pathname.toLowerCase().startsWith("/vibe")) return null;
        if (u.hash && u.hash.length > 1) {
          return { kind: "b64", payload: u.hash.slice(1).trim() };
        }
        const m = u.pathname.match(/\/vibe\/([^/?#]+)/i);
        if (m && m[1]) return { kind: "b64", payload: m[1].trim() };
        return null;
      } catch {
        return null;
      }
    }
    if (/\s/.test(trimmed)) return null;
    return { kind: "b64", payload: trimmed };
  }

  function decodePack(raw) {
    const extracted = extractToken(raw);
    if (!extracted) return null;
    const jsonText = extracted.kind === "json" ? extracted.payload : decodeBase64Url(extracted.payload);
    if (!jsonText || jsonText.length > MAX_INPUT_CHARS) return null;
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return null;
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    if (parsed.v !== VERSION) return null;
    return sanitizePack(parsed);
  }

  function packsEqual(a, b) {
    return JSON.stringify(sanitizePack(a)) === JSON.stringify(sanitizePack(b));
  }

  function buildWebUrl(token) {
    const cleanPath = (location.pathname || "/vibe").replace(/\/index\.html$/i, "").replace(/\/+$/, "") || "/vibe";
    const origin = location.origin && location.origin !== "null" ? location.origin : "";
    return origin ? `${origin}${cleanPath}#${token}` : `#${token}`;
  }

  // Expose pure codec for deterministic testing & debugging.
  window.HandspanVibeCodec = {
    VERSION,
    GENRE_PACKS,
    sanitizePack,
    encodePack,
    decodePack,
    buildWebUrl,
  };

  const root = document.getElementById("vibe-workbench");
  if (!root) return;

  const els = {
    banner: document.getElementById("vibe-shared-banner"),
    bannerText: document.getElementById("vibe-banner-text"),
    bannerDismiss: document.getElementById("vibe-banner-dismiss"),
    genreButtons: [...document.querySelectorAll(".vibe-genre[data-genre]")],
    nameInput: document.getElementById("vibe-name"),
    resetBtn: document.getElementById("vibe-reset"),
    metaStrip: document.getElementById("vibe-meta-strip"),
    openLink: document.getElementById("vibe-open"),
    copyWebBtn: document.getElementById("vibe-copy-web"),
    copyUriBtn: document.getElementById("vibe-copy-uri"),
    toast: document.getElementById("vibe-toast"),
    jsonOut: document.getElementById("vibe-json-out"),
    jsonMeta: document.getElementById("vibe-json-meta"),
    importInput: document.getElementById("vibe-import-input"),
    importBtn: document.getElementById("vibe-import-btn"),
    feelButtons: [...document.querySelectorAll("[data-feel]")],
    presetButtons: [...document.querySelectorAll("[data-preset]")],
    modeButtons: [...document.querySelectorAll("[data-mode]")],
    deadzoneSlider: document.getElementById("ctrl-deadzone"),
    deadzoneVal: document.getElementById("val-deadzone"),
    gyroSlider: document.getElementById("ctrl-gyroSens"),
    gyroVal: document.getElementById("val-gyroSens"),
    tiltSlider: document.getElementById("ctrl-tiltRangeDeg"),
    tiltVal: document.getElementById("val-tiltRangeDeg"),
    // Live SVG telemetry elements
    feelMetrics: document.getElementById("svg-feel-metrics"),
    feelCopy: document.getElementById("svg-feel-copy"),
    feelPath: document.getElementById("svg-feel-path"),
    feelFill: document.getElementById("svg-feel-fill"),
    feelPeak1: document.getElementById("svg-feel-peak-1"),
    feelPeak2: document.getElementById("svg-feel-peak-2"),
    stickLabel: document.getElementById("svg-stick-label"),
    stickFoot: document.getElementById("svg-stick-foot"),
    stickDz: document.getElementById("svg-stick-dz"),
    stickGateOuter: document.getElementById("svg-stick-gate-outer"),
    stickGateInner: document.getElementById("svg-stick-gate-inner"),
    stickNotches: document.getElementById("svg-stick-notches"),
    motionLabel: document.getElementById("svg-motion-label"),
    motionFoot: document.getElementById("svg-motion-foot"),
    trigHalf: document.getElementById("svg-trig-half"),
    trigFull: document.getElementById("svg-trig-full"),
    trigState: document.getElementById("svg-trig-state"),
    tiltArc: document.getElementById("svg-tilt-arc"),
    tiltText: document.getElementById("svg-tilt-text"),
    gyroBar: document.getElementById("svg-gyro-bar"),
    gyroText: document.getElementById("svg-gyro-text"),
  };

  const switches = Object.create(null);
  for (const key of BOOL_KEYS) {
    const input = document.getElementById(`ctrl-${key}`);
    if (input) switches[key] = input;
  }

  let activeGenreId = GENRE_PACKS[0].id;
  let baselinePack = sanitizePack(GENRE_PACKS[0].pack);
  let state = sanitizePack(GENRE_PACKS[0].pack);
  let lastEncoded = encodePack(state);
  let toastTimer = 0;

  function genreById(id) {
    return GENRE_PACKS.find((g) => g.id === id) || GENRE_PACKS[0];
  }

  function matchGenreId(pack) {
    const hit = GENRE_PACKS.find((g) => packsEqual(g.pack, pack));
    return hit ? hit.id : null;
  }

  function showToast(msg, isError = false) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.toggle("is-error", isError);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (els.toast.textContent === msg) els.toast.textContent = "";
    }, 2800);
  }

  function showBanner(msg, isError = false) {
    if (!els.banner || !els.bannerText) return;
    els.bannerText.textContent = msg;
    els.banner.classList.toggle("is-error", isError);
    els.banner.hidden = false;
  }

  function hideBanner() {
    if (els.banner) els.banner.hidden = true;
  }

  function polarArcPath(cx, cy, r, degHalf) {
    const rad = (degHalf * Math.PI) / 180;
    const x1 = cx - r * Math.sin(rad);
    const y1 = cy - r * Math.cos(rad);
    const x2 = cx + r * Math.sin(rad);
    const y2 = cy - r * Math.cos(rad);
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  function renderTelemetry(clean) {
    // 1. Feel Envelope SVG
    const fm = FEEL_META[clean.feel] || FEEL_META.thockyPro;
    if (els.feelMetrics) els.feelMetrics.textContent = fm.metrics;
    if (els.feelCopy) els.feelCopy.textContent = fm.copy;
    if (els.feelPath) {
      els.feelPath.setAttribute("d", fm.path);
      els.feelPath.style.stroke = fm.color;
    }
    if (els.feelFill) {
      els.feelFill.setAttribute("d", fm.fill);
      els.feelFill.style.fill = fm.color;
    }
    if (els.feelPeak1) {
      els.feelPeak1.setAttribute("cx", String(fm.peaks[0][0]));
      els.feelPeak1.setAttribute("cy", String(fm.peaks[0][1]));
      els.feelPeak1.style.fill = fm.color;
    }
    if (els.feelPeak2) {
      if (fm.peaks[1]) {
        els.feelPeak2.setAttribute("cx", String(fm.peaks[1][0]));
        els.feelPeak2.setAttribute("cy", String(fm.peaks[1][1]));
        els.feelPeak2.style.fill = fm.color;
        els.feelPeak2.style.display = "";
      } else {
        els.feelPeak2.style.display = "none";
      }
    }

    // 2. Stick Gate & Deadzone Polar SVG (R = 64px)
    const dzPct = Math.round(clean.deadzone * 100);
    const dzRadius = Math.max(4, 64 * clean.deadzone);
    if (els.stickDz) els.stickDz.setAttribute("r", dzRadius.toFixed(1));
    if (els.stickLabel) {
      els.stickLabel.textContent = `${dzPct}% DZ · ${clean.octagonalGate ? "8-way" : "360°"}`;
    }
    if (els.stickFoot) {
      els.stickFoot.textContent = clean.octagonalGate
        ? "Octagonal rim enter 84% / exit 74% hysteresis."
        : "Unrestricted 360° analog rim without notches.";
    }
    const gateOpacity = clean.octagonalGate ? "1" : "0.18";
    if (els.stickGateOuter) els.stickGateOuter.style.opacity = gateOpacity;
    if (els.stickGateInner) els.stickGateInner.style.opacity = clean.octagonalGate ? "0.65" : "0.1";
    if (els.stickNotches) els.stickNotches.style.opacity = gateOpacity;

    // 3. Trigger Detents + Tilt Arc + Gyro Gain SVG
    const motionParts = [];
    if (clean.gyroAim) motionParts.push(`Gyro ${clean.gyroSens.toFixed(2)}×`);
    if (clean.tiltSteer) motionParts.push(`Tilt ±${Math.round(clean.tiltRangeDeg)}°`);
    if (clean.backTap) motionParts.push("Back-Tap");
    if (clean.barometerSqueeze) motionParts.push("Squeeze");
    if (els.motionLabel) {
      els.motionLabel.textContent = motionParts.length ? motionParts.join(" · ") : "Pure Touch / Grip";
    }
    if (els.trigHalf) els.trigHalf.style.opacity = clean.triggerDetents ? "1" : "0.22";
    if (els.trigFull) els.trigFull.style.opacity = clean.triggerDetents ? "1" : "0.22";
    if (els.trigState) {
      els.trigState.textContent = clean.triggerDetents ? "2-Stage Detents" : "Linear Analog";
    }
    if (els.tiltArc) {
      els.tiltArc.setAttribute("d", polarArcPath(276, 56, 36, clean.tiltRangeDeg));
      els.tiltArc.style.opacity = clean.tiltSteer ? "1" : "0.25";
    }
    if (els.tiltText) {
      els.tiltText.textContent = clean.tiltSteer ? `±${Math.round(clean.tiltRangeDeg)}°` : "Off";
    }
    if (els.gyroBar) {
      const frac = (clean.gyroSens - 0.5) / 2.0;
      els.gyroBar.setAttribute("width", (12 + frac * 62).toFixed(1));
      els.gyroBar.style.opacity = clean.gyroAim ? "1" : "0.28";
    }
    if (els.gyroText) {
      els.gyroText.textContent = clean.gyroAim ? `${clean.gyroSens.toFixed(2)}×` : "Off";
    }
    if (els.motionFoot) {
      const activeAssists = [];
      if (clean.triggerDetents) activeAssists.push("2-stage triggers");
      if (clean.thumbFlatten) activeAssists.push("Thumb-flatten L3/R3");
      if (clean.shiftChord) activeAssists.push("Shift-chord D-pad");
      if (clean.backTap) activeAssists.push("200 Hz Back-Tap");
      if (clean.barometerSqueeze) activeAssists.push("IP68 Squeeze");
      els.motionFoot.textContent = activeAssists.length
        ? `Active: ${activeAssists.join(" · ")}.`
        : "Minimal assist profile — raw analog sticks and triggers.";
    }
  }

  function renderMetaPills(clean, isCustom) {
    if (!els.metaStrip) return;
    els.metaStrip.textContent = "";
    const pills = [
      { text: FEEL_META[clean.feel].title, cls: "vibe-pill vibe-pill-live" },
      { text: PRESET_TITLES[clean.preset] || clean.preset, cls: "vibe-pill" },
      { text: MODE_TITLES[clean.inputMode] || clean.inputMode, cls: "vibe-pill" },
      { text: `${Math.round(clean.deadzone * 100)}% DZ`, cls: "vibe-pill vibe-pill-muted" },
    ];
    if (isCustom) pills.push({ text: "Customized", cls: "vibe-pill vibe-pill-muted" });
    for (const item of pills) {
      const span = document.createElement("span");
      span.className = item.cls;
      span.textContent = item.text;
      els.metaStrip.appendChild(span);
    }
  }

  function render(syncHash = false) {
    lastEncoded = encodePack(state);
    const clean = lastEncoded.pack;
    const exactGenre = matchGenreId(clean);
    const isModified = !packsEqual(clean, baselinePack);

    // Sync genre card pressed states (none lit when viewing a custom shared pack)
    for (const btn of els.genreButtons) {
      const isSelected = exactGenre
        ? btn.dataset.genre === exactGenre
        : (activeGenreId !== null && btn.dataset.genre === activeGenreId);
      btn.setAttribute("aria-pressed", String(isSelected));
    }

    // Sync name input without clobbering active typing cursor
    if (els.nameInput && document.activeElement !== els.nameInput) {
      els.nameInput.value = clean.name;
    }
    if (els.resetBtn) {
      els.resetBtn.disabled = !isModified;
    }

    // Sync segmented controls
    for (const btn of els.feelButtons) {
      btn.setAttribute("aria-pressed", String(btn.dataset.feel === clean.feel));
    }
    for (const btn of els.presetButtons) {
      btn.setAttribute("aria-pressed", String(btn.dataset.preset === clean.preset));
    }
    for (const btn of els.modeButtons) {
      btn.setAttribute("aria-pressed", String(btn.dataset.mode === clean.inputMode));
    }

    // Sync sliders
    if (els.deadzoneSlider) els.deadzoneSlider.value = clean.deadzone.toFixed(2);
    if (els.deadzoneVal) els.deadzoneVal.textContent = `${Math.round(clean.deadzone * 100)}%`;
    if (els.gyroSlider) els.gyroSlider.value = clean.gyroSens.toFixed(2);
    if (els.gyroVal) els.gyroVal.textContent = `${clean.gyroSens.toFixed(2)}×`;
    if (els.tiltSlider) els.tiltSlider.value = String(Math.round(clean.tiltRangeDeg));
    if (els.tiltVal) els.tiltVal.textContent = `±${Math.round(clean.tiltRangeDeg)}°`;

    // Sync switches
    for (const key of BOOL_KEYS) {
      if (switches[key]) switches[key].checked = Boolean(clean[key]);
    }

    // Sync deep link, JSON payload & telemetry SVGs
    if (els.openLink) {
      els.openLink.href = `${SCHEME_PREFIX}${lastEncoded.token}`;
    }
    if (els.jsonOut) els.jsonOut.textContent = lastEncoded.json;
    if (els.jsonMeta) {
      const byteLen = new TextEncoder().encode(lastEncoded.json).length;
      els.jsonMeta.textContent = `Schema v${VERSION} · ${byteLen} bytes JSON · ${lastEncoded.token.length} chars Base64URL · iPhone & Android parity`;
    }

    renderMetaPills(clean, !exactGenre);
    renderTelemetry(clean);

    if (syncHash && history.replaceState) {
      history.replaceState(null, "", `#${lastEncoded.token}`);
    }
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch {
      // Fall through to execCommand fallback below.
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove();
    showToast(ok ? successMsg : "Clipboard unavailable — expand Raw JSON to copy.", !ok);
  }

  function applyIncoming(raw, sourceLabel) {
    const decoded = decodePack(raw);
    if (!decoded) {
      showBanner("That Vibe Pack link isn’t valid v1 Base64URL JSON. Showing the current preset instead.", true);
      return false;
    }
    state = decoded;
    baselinePack = decoded;
    const matched = matchGenreId(decoded);
    activeGenreId = matched;
    render(true);
    showBanner(`Loaded ${sourceLabel}: “${decoded.name}” (${FEEL_META[decoded.feel].title}, ${Math.round(decoded.deadzone * 100)}% deadzone).`, false);
    return true;
  }

  // Event bindings: Genre cards
  for (const btn of els.genreButtons) {
    btn.addEventListener("click", () => {
      const g = genreById(btn.dataset.genre);
      activeGenreId = g.id;
      baselinePack = sanitizePack(g.pack);
      state = sanitizePack(g.pack);
      hideBanner();
      render(true);
    });
  }

  // Pack name
  if (els.nameInput) {
    els.nameInput.addEventListener("input", () => {
      state = { ...state, name: els.nameInput.value };
      render(true);
    });
    els.nameInput.addEventListener("blur", () => {
      state = sanitizePack(state);
      els.nameInput.value = state.name;
      render(true);
    });
  }

  // Reset to baseline (selected genre preset or loaded shared pack)
  if (els.resetBtn) {
    els.resetBtn.addEventListener("click", () => {
      state = sanitizePack(baselinePack);
      render(true);
      showToast("Reset to preset defaults.");
    });
  }

  // Feel presets
  for (const btn of els.feelButtons) {
    btn.addEventListener("click", () => {
      if (!VALID_FEELS.has(btn.dataset.feel)) return;
      state = { ...state, feel: btn.dataset.feel };
      render(true);
    });
  }

  // Layout presets
  for (const btn of els.presetButtons) {
    btn.addEventListener("click", () => {
      if (!VALID_PRESETS.has(btn.dataset.preset)) return;
      state = { ...state, preset: btn.dataset.preset };
      render(true);
    });
  }

  // Input modes
  for (const btn of els.modeButtons) {
    btn.addEventListener("click", () => {
      if (!VALID_MODES.has(btn.dataset.mode)) return;
      state = { ...state, inputMode: btn.dataset.mode };
      render(true);
    });
  }

  // Sliders
  if (els.deadzoneSlider) {
    els.deadzoneSlider.addEventListener("input", () => {
      state = { ...state, deadzone: Number(els.deadzoneSlider.value) };
      render(true);
    });
  }
  if (els.gyroSlider) {
    els.gyroSlider.addEventListener("input", () => {
      state = { ...state, gyroSens: Number(els.gyroSlider.value) };
      render(true);
    });
  }
  if (els.tiltSlider) {
    els.tiltSlider.addEventListener("input", () => {
      state = { ...state, tiltRangeDeg: Number(els.tiltSlider.value) };
      render(true);
    });
  }

  // Switches
  for (const key of BOOL_KEYS) {
    const input = switches[key];
    if (!input) continue;
    input.addEventListener("change", () => {
      state = { ...state, [key]: Boolean(input.checked) };
      render(true);
    });
  }

  // Export & Copy buttons
  if (els.copyWebBtn) {
    els.copyWebBtn.addEventListener("click", () => {
      const url = buildWebUrl(lastEncoded.token);
      if (history.replaceState) history.replaceState(null, "", `#${lastEncoded.token}`);
      copyText(url, "Copied shareable Vibe Link.");
    });
  }
  if (els.copyUriBtn) {
    els.copyUriBtn.addEventListener("click", () => {
      copyText(`${SCHEME_PREFIX}${lastEncoded.token}`, "Copied handspan://vibe link.");
    });
  }

  // Import pasted link/JSON
  if (els.importBtn && els.importInput) {
    const runImport = () => {
      const raw = els.importInput.value.trim();
      if (!raw) {
        showToast("Paste a handspan://vibe link, web link, or JSON first.", true);
        return;
      }
      if (applyIncoming(raw, "imported Vibe Pack")) {
        els.importInput.value = "";
        showToast("Imported Vibe Pack.");
      } else {
        showToast("Couldn’t decode that Vibe Pack link.", true);
      }
    };
    els.importBtn.addEventListener("click", runImport);
    els.importInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runImport();
      }
    });
  }

  if (els.bannerDismiss) {
    els.bannerDismiss.addEventListener("click", hideBanner);
  }

  // Incoming #<b64url> fragment handler (initial load + hashchange)
  function checkHash() {
    const rawHash = (location.hash || "").replace(/^#/, "").trim();
    if (!rawHash) return false;
    // Ignore internal section anchor links like #main, #gallery, #how-it-works
    if (document.getElementById(rawHash)) return false;
    return applyIncoming(rawHash, "shared Vibe Pack");
  }

  addEventListener("hashchange", () => {
    checkHash();
  });

  if (!checkHash()) {
    render(false);
  }
})();
