// Open Controller shared motion kit — built directly from motion/motion.js.
// Provides the responsive stage (wide 16:9 desktop, tall screen-above-phone mobile < 700 px),
// exact 353 x 737 true-shaped phone (150.0 x 71.9 mm, never stretched), Retina dot-wave canvas,
// IntersectionObserver start/stop, 44 px Pause/Play/Replay button, and prefers-reduced-motion support.

import { createTimeline, stagger, spring } from './timeline.js';

export { createTimeline, stagger, spring };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const inout = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const part = (t, a, b) => clamp((t - a) / (b - a));
export const bez = (u, a, b, c, d) => {
  const v = 1 - u;
  return v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * c + u ** 3 * d;
};

// Device tints matching site.css icon palette
export const TINT = {
  mac: [37, 99, 235],
  pc: [18, 150, 168],
  tv: [124, 77, 255],
  game: [44, 143, 208],
  stick: [178, 117, 0]
};

const darkMQ = matchMedia('(prefers-color-scheme: dark)');
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const tallMQ = matchMedia('(max-width: 699px)');

export const isDark = () => matchMedia('(prefers-color-scheme: dark)').matches;
export const isReduced = () => reduceMQ.matches;
export const isTall = () => tallMQ.matches;

// Screen asset helper: picks dark capture in dark mode when available; always eager so no phone screen is ever blank.
export function screenImg(base, name, { dark = false, eager = false, alt = '' } = {}) {
  const src = `${base}s-${name}-${dark && isDark() ? 'dark' : 'light'}.webp`;
  const attrs = `class="m-simg" width="353" height="737" data-screen-base="${base}" data-screen-name="${name}" data-has-dark="${dark ? '1' : '0'}" src="${src}" alt="${alt}" loading="eager" decoding="sync"${eager ? ' fetchpriority="high"' : ''}`;
  return `<img ${attrs}>`;
}

// Refresh dark/light screen captures whenever OS color scheme flips
darkMQ.addEventListener('change', () => {
  for (const img of document.querySelectorAll('img[data-has-dark="1"]')) {
    img.src = `${img.dataset.screenBase}s-${img.dataset.screenName}-${isDark() ? 'dark' : 'light'}.webp`;
  }
});

// Exact 353 x 737 phone shell (150.0 x 71.9 mm at 4.91 px/mm, never stretched)
export function phoneShell(innerFaceHtml, { secondFinger = false, pulse = false, extraClass = '' } = {}) {
  return `
    <div class="m-phone ${extraClass}">
      <i class="m-abs m-key" style="left:-3px;top:150px;height:32px"></i>
      <i class="m-abs m-key" style="left:-3px;top:210px;height:58px"></i>
      <i class="m-abs m-key" style="left:-3px;top:284px;height:58px"></i>
      <i class="m-abs m-key" style="right:-3px;top:232px;height:92px"></i>
      <div class="m-abs m-shell"></div>
      <div class="m-abs m-face">
        ${innerFaceHtml}
        ${pulse ? '<div class="m-abs m-pulse"></div>' : ''}
        <div class="m-abs m-isle"></div>
      </div>
      <div class="m-abs m-finger" data-f="1"></div>
      ${secondFinger ? '<div class="m-abs m-finger" data-f="2" style="opacity:0"></div>' : ''}
    </div>`;
}

// Global registry of mounted stages so snap.mjs / checks can seek deterministically
window.__stages = window.__stages || [];
window.__seek = (ms) => {
  const first = window.__stages[0];
  if (first) first.seek(ms);
  return Math.round(ms);
};
window.__seekAll = (ms) => {
  for (const st of window.__stages) st.seek(ms == null ? st.stillAt : ms);
  return window.__stages.length;
};

/**
 * Mounts a responsive motion stage inside `mountEl`.
 * @param {HTMLElement} mountEl - container element with data attributes or explicit options
 * @param {object} opts
 *  - label: accessible aria-label describing the stage
 *  - wideW/wideH: desktop virtual canvas (default 1600 x 900)
 *  - tallW/tallH: mobile (<700px) virtual canvas (default 760 x 1240)
 *  - widePhone: [x, y] of 353x737 phone in wide mode (default [1115, 86])
 *  - tallPhone: [x, y] of 353x737 phone in tall mode (default [203.5, 474])
 *  - wideTarget: [x, y] target center for dot waves in wide mode (default [506, 444])
 *  - tallTarget: [x, y] target center for dot waves in tall mode (default [380, 234])
 *  - loop: boolean (default true)
 *  - once: boolean (play once when seen and rest, e.g. Private piece)
 *  - staticOnly: boolean (no play loop / no pause button, e.g. Privacy P1 lanes)
 *  - stillAt: ms for reduced-motion / initial still frame
 *  - html: inner stage markup (devices, phone, captions)
 *  - build: (ctx) => { duration, onDraw(t) }
 */
export function mountStage(mountEl, opts) {
  const wideW = opts.wideW || 1600;
  const wideH = opts.wideH || 900;
  const tallW = opts.tallW || 760;
  const tallH = opts.tallH || 1240;
  const widePhone = opts.widePhone || [1115, 86];
  const tallPhone = opts.tallPhone || [203.5, 474];
  const wideTarget = opts.wideTarget || [506, 444];
  const tallTarget = opts.tallTarget || [380, 234];
  const loop = opts.once ? false : (opts.loop ?? true);
  const stillAt = opts.stillAt ?? 1800;
  const conePow = opts.conePow ?? 5;
  const dotClip = opts.dotClip || null;

  mountEl.classList.add('m-mount');
  mountEl.innerHTML = `
    <div class="m-fit">
      <div class="m-stage" role="img" aria-label="${opts.label || ''}">
        <canvas class="m-canvas"></canvas>
        ${opts.html}
      </div>
      ${opts.staticOnly ? '' : '<button type="button" class="m-ctrl" aria-pressed="false">Pause</button>'}
    </div>`;

  const fitEl = mountEl.querySelector('.m-fit');
  const stageEl = mountEl.querySelector('.m-stage');
  const canvas = mountEl.querySelector('.m-canvas');
  const ctx2d = canvas.getContext('2d');
  const ctrlBtn = mountEl.querySelector('.m-ctrl');

  const $ = (s) => stageEl.querySelector(s);
  const $$ = (s) => [...stageEl.querySelectorAll(s)];

  let curTall = isTall();
  let curW = curTall ? tallW : wideW;
  let curH = curTall ? tallH : wideH;

  function applyLayout() {
    curTall = isTall();
    curW = curTall ? tallW : wideW;
    curH = curTall ? tallH : wideH;
    stageEl.classList.toggle('is-tall', curTall);
    stageEl.style.width = `${curW}px`;
    stageEl.style.height = `${curH}px`;
    fitEl.style.aspectRatio = `${curW} / ${curH}`;
    const dpr = Math.min(2, window.devicePixelRatio || 2);
    if (canvas.width !== Math.round(curW * dpr) || canvas.height !== Math.round(curH * dpr)) {
      canvas.width = Math.round(curW * dpr);
      canvas.height = Math.round(curH * dpr);
      canvas.style.width = `${curW}px`;
      canvas.style.height = `${curH}px`;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const scale = fitEl.clientWidth / curW;
    if (scale > 0) stageEl.style.transform = `scale(${scale})`;
  }

  // Coordinate helpers that adapt cleanly between wide and tall layouts
  const port = (x, y) => {
    const p = curTall ? tallPhone : widePhone;
    return [p[0] + 13 + x, p[1] + 13 + y];
  };
  const targetXY = (customWide, customTall) => {
    if (curTall) return customTall || tallTarget;
    return customWide || wideTarget;
  };

  // Wave list: each entry { t, fx, fy, amp, tint, to, rawXY }
  // Using functions or normalized coords lets waves automatically re-aim on tall vs wide!
  const waves = [];
  const addWave = (t, originFn, amp, tint, toFn) => {
    waves.push({ t, originFn, amp, tint, toFn });
  };
  // Live impulse waves (e.g., from visitor clicking Switch Bar buttons)
  const liveWaves = [];
  const pulseWave = (originFn, amp, tint, toFn) => {
    liveWaves.push({ wall: performance.now(), originFn, amp, tint, toFn });
  };

  function drawDots(t, { wallNow = 0, staticWaves = null } = {}) {
    ctx2d.clearRect(0, 0, curW, curH);
    const dark = isDark();
    const baseR = dark ? 225 : 60;
    const baseG = dark ? 225 : 60;
    const baseB = dark ? 235 : 67;
    const baseA = dark ? 0.16 : 0.17;
    const step = curTall ? 24 : 25;

    const active = [];
    if (staticWaves) {
      for (const sw of staticWaves) active.push(sw);
    } else {
      for (const w of waves) {
        if (t >= w.t && t < w.t + 920) {
          const orig = typeof w.originFn === 'function' ? w.originFn(curTall) : w.originFn;
          const dest = typeof w.toFn === 'function' ? w.toFn(curTall) : w.toFn;
          active.push({ dt: t - w.t, x: orig[0], y: orig[1], amp: w.amp, tint: w.tint, to: dest });
        }
      }
      if (wallNow && liveWaves.length) {
        for (let i = liveWaves.length - 1; i >= 0; i--) {
          const lw = liveWaves[i];
          const dt = wallNow - lw.wall;
          if (dt > 920) { liveWaves.splice(i, 1); continue; }
          const orig = typeof lw.originFn === 'function' ? lw.originFn(curTall) : lw.originFn;
          const dest = typeof lw.toFn === 'function' ? lw.toFn(curTall) : lw.toFn;
          active.push({ dt, x: orig[0], y: orig[1], amp: lw.amp, tint: lw.tint, to: dest });
        }
      }
    }

    const restStyle = `rgba(${baseR},${baseG},${baseB},${baseA})`;
    for (let y = 12; y < curH; y += step) {
      for (let x = 12; x < curW; x += step) {
        let e = 0, r = 0, gr = 0, b = 0;
        if (!dotClip || dotClip(x, y, curTall)) {
          for (const w of active) {
            const dx = x - w.x, dy = y - w.y;
            const d = Math.hypot(dx, dy) || 1;
            const far = Math.hypot(w.to[0] - w.x, w.to[1] - w.y) || 1;
            const front = 40 + w.dt * 1.35;
            const c = (dx * (w.to[0] - w.x) + dy * (w.to[1] - w.y)) / d / far;
            if (c <= 0 || Math.abs(d - front) > 95) continue;
            const k = w.amp * Math.exp(-(((d - front) / 34) ** 2)) * (c ** conePow) * Math.exp(-d / 900);
            e += k; r += k * w.tint[0]; gr += k * w.tint[1]; b += k * w.tint[2];
          }
        }
        const m = clamp(e * 1.5);
        if (m < 0.02) {
          ctx2d.fillStyle = restStyle;
          ctx2d.beginPath();
          ctx2d.arc(x, y, 1.5, 0, 6.2832);
          ctx2d.fill();
        } else {
          const cr = (baseR * (1 - m) + (r / e) * m) | 0;
          const cg = (baseG * (1 - m) + (gr / e) * m) | 0;
          const cb = (baseB * (1 - m) + (b / e) * m) | 0;
          ctx2d.fillStyle = `rgba(${cr},${cg},${cb},${(baseA + 0.8 * m).toFixed(3)})`;
          ctx2d.beginPath();
          ctx2d.arc(x, y, 1.5 + 3.6 * m, 0, 6.2832);
          ctx2d.fill();
        }
      }
    }
  }

  let userPaused = false;
  let inView = false;
  let playedOnce = false;
  let customDraw = () => {};
  let tl = null;

  function syncButton() {
    if (!ctrlBtn) return;
    if (opts.once && playedOnce && tl && tl.paused) {
      ctrlBtn.textContent = 'Replay';
      ctrlBtn.setAttribute('aria-pressed', 'false');
      ctrlBtn.setAttribute('aria-label', 'Replay animation');
      return;
    }
    const isPaused = !tl || tl.paused;
    ctrlBtn.textContent = isPaused ? 'Play' : 'Pause';
    ctrlBtn.setAttribute('aria-pressed', String(isPaused));
    ctrlBtn.setAttribute('aria-label', isPaused ? 'Play animation' : 'Pause animation');
  }

  tl = createTimeline({
    root: stageEl,
    loop,
    autoplay: false,
    defaults: { ease: 'out(4)', duration: 700 },
    onUpdate: (s) => {
      drawDots(s.currentTime);
      customDraw(s.currentTime, curTall);
    },
    onComplete: () => {
      if (opts.once) {
        playedOnce = true;
        syncButton();
      }
    }
  });

  // Convenience timeline builders mirroring motion/motion.js
  const helpers = {
    $, $$, stageEl, tl, addWave, pulseWave, drawDots, port, targetXY,
    isTall: () => curTall,
    cap(sel, a, b) {
      const spans = $$(`${sel} span`);
      if (!spans.length) return;
      tl.add(spans, { y: ['110%', '0%'], delay: stagger(55), duration: 800 }, a);
      if (b != null) tl.add(spans, { y: ['0%', '-115%'], delay: stagger(28), duration: 420, ease: 'in(3)' }, b);
    },
    tap(sel, at, hold = 90) {
      tl.add(sel, { scale: [1, 0.78], duration: 110, ease: 'out(2)' }, at - 110)
        .add(sel, { scale: 0.78, duration: hold }, at)
        .add(sel, { scale: 1, duration: 420, ease: spring({ bounce: 0.35, duration: 380 }) }, at + hold);
    },
    glow(devSel, at) {
      tl.add(`${devSel} .m-hit`, { opacity: [0, 0.95], duration: 90, ease: 'linear' }, at)
        .add(`${devSel} .m-hit`, { opacity: [0.95, 0], duration: 620 }, at + 90);
    },
    go(sel, x, y, at, d = 420) {
      tl.add(sel, { x: x + 13, y: y + 13, duration: d, ease: 'inOut(3)' }, at);
    }
  };

  applyLayout();
  const built = opts.build ? opts.build(helpers) : {};
  if (built && typeof built.onDraw === 'function') customDraw = built.onDraw;

  // Initial still frame so SSR/first paint and reduced-motion look crisp immediately
  tl.seek(stillAt);
  syncButton();

  // Keep layout scaled cleanly on resize and orientation changes
  const ro = new ResizeObserver(() => {
    applyLayout();
    drawDots(tl.currentTime);
    customDraw(tl.currentTime, curTall);
  });
  ro.observe(fitEl);
  darkMQ.addEventListener('change', () => {
    drawDots(tl.currentTime);
    customDraw(tl.currentTime, curTall);
  });

  // Impulse wave animator for interactive clicks when timeline is paused
  let impulseRaf = 0;
  function kickImpulse() {
    if (impulseRaf) return;
    const tick = (now) => {
      if (!liveWaves.length) { impulseRaf = 0; drawDots(tl.currentTime); return; }
      drawDots(tl.currentTime, { wallNow: now });
      impulseRaf = requestAnimationFrame(tick);
    };
    impulseRaf = requestAnimationFrame(tick);
  }

  // Wait until every image (img + CSS background-image) in this stage has loaded and decoded before starting motion;
  // until then the stage holds its still frame cleanly and never shows a lone finger on a blank screen.
  let assetsReady = false;
  stageEl.classList.add('is-loading');
  const imgPromises = [...stageEl.querySelectorAll('img')].map((img) => {
    if (img.complete && img.naturalWidth > 0) return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    return new Promise((resolve) => {
      const done = () => (img.decode ? img.decode().then(resolve, resolve) : resolve());
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', resolve, { once: true });
    });
  });
  for (const bgEl of stageEl.querySelectorAll('[style*="background-image"]')) {
    const m = bgEl.style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
    if (m) {
      const pre = new Image();
      pre.src = m[1];
      imgPromises.push(new Promise((resolve) => {
        const done = () => (pre.decode ? pre.decode().then(resolve, resolve) : resolve());
        if (pre.complete && pre.naturalWidth > 0) return done();
        pre.addEventListener('load', done, { once: true });
        pre.addEventListener('error', resolve, { once: true });
      }));
    }
  }

  function maybeStart() {
    if (!assetsReady || !inView || isReduced() || userPaused) return;
    if (opts.once) {
      if (!playedOnce) { tl.seek(0); tl.play(); }
    } else {
      if (tl.currentTime === stillAt && !tl._startedOnce) {
        tl._startedOnce = true;
        tl.seek(0);
      }
      tl.play();
    }
    syncButton();
  }

  Promise.all(imgPromises).then(() => {
    assetsReady = true;
    stageEl.classList.remove('is-loading');
    drawDots(tl.currentTime);
    customDraw(tl.currentTime, curTall);
    maybeStart();
  });

  // IntersectionObserver: start when seen (after assets load), pause when out of view
  if (!opts.staticOnly) {
    const io = new IntersectionObserver((entries) => {
      const e = entries[0];
      inView = !!(e && e.isIntersecting);
      if (inView) {
        maybeStart();
      } else {
        tl.pause();
      }
      syncButton();
    }, { threshold: 0.18 });
    io.observe(mountEl);

    ctrlBtn.addEventListener('click', () => {
      if (!assetsReady) return;
      if (opts.once && playedOnce && tl.paused) {
        userPaused = false;
        playedOnce = false;
        tl.restart();
        syncButton();
        return;
      }
      if (tl.paused) {
        userPaused = false;
        if (!tl._startedOnce) { tl._startedOnce = true; tl.seek(0); }
        tl.play();
      } else {
        userPaused = true;
        tl.pause();
      }
      syncButton();
    });
  }

  const api = {
    tl,
    stillAt,
    stageEl,
    seek(ms) {
      userPaused = true;
      tl.pause();
      tl.seek(ms);
      syncButton();
    },
    pauseUser() {
      userPaused = true;
      tl.pause();
      syncButton();
    },
    fireWave(originFn, amp, tint, toFn) {
      pulseWave(originFn, amp, tint, toFn);
      kickImpulse();
    },
    redraw() {
      drawDots(tl.currentTime);
      customDraw(tl.currentTime, curTall);
    }
  };

  window.__stages.push(api);
  return api;
}
