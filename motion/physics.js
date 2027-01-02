// Open Controller shared Anime.js v4.5.0 physics, optical signal, and accessibility primitives.
// Strictly uses canonical v4.5.0 `spring()` (never deprecated `createSpring()`),
// GPU-only properties (transform, opacity, SVG stroke-dashoffset), zero external URLs.

import {
  animate,
  createTimeline,
  spring,
  createAnimatable,
  onScroll,
  stagger,
  svg,
  createScope,
  utils
} from '../assets/vendor/anime-4.5.0.esm.min.js';

export {
  animate,
  createTimeline,
  spring,
  createAnimatable,
  onScroll,
  stagger,
  svg,
  createScope,
  utils
};

export const DARK_MQ = matchMedia('(prefers-color-scheme: dark)');
export const REDUCE_MQ = matchMedia('(prefers-reduced-motion: reduce)');
export const isDark = () => DARK_MQ.matches;
export const isReduced = () => REDUCE_MQ.matches;

// Precision physical spring presets (bounce strictly 0.12..0.34, Apple Taptic feel)
export const SPRING = {
  tab: () => spring({ bounce: 0.16, duration: 360 }),
  chassis: () => spring({ bounce: 0.20, duration: 520 }),
  stick: () => spring({ bounce: 0.34, duration: 340 }),
  tap: () => spring({ bounce: 0.28, duration: 290 }),
  stage: () => spring({ bounce: 0.12, duration: 460 })
};

// Off-screen pause helper: zero active rAF loops outside the viewport
export function observeInView(el, { onEnter, onLeave, threshold = 0.15 } = {}) {
  if (!el || !(el instanceof Element) || typeof IntersectionObserver !== 'function') {
    onEnter?.();
    return { disconnect() {} };
  }
  const io = new IntersectionObserver((entries) => {
    const entry = entries[0];
    if (!entry) return;
    if (entry.isIntersecting) onEnter?.();
    else onLeave?.();
  }, { threshold });
  io.observe(el);
  return io;
}

// Accessible keyboard navigation for all [role="tablist"] controls
export function wireTablistKeys(items, activate, vertical = false) {
  items.forEach((item, idx) => {
    item.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight' || (vertical && e.key === 'ArrowDown')) next = (idx + 1) % items.length;
      else if (e.key === 'ArrowLeft' || (vertical && e.key === 'ArrowUp')) next = (idx - 1 + items.length) % items.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = items.length - 1;
      if (next === null) return;
      e.preventDefault();
      activate(items[next]);
      items[next].focus();
    });
  });
}

// Pre-decode an image before swapping so frames never flash blank
export function decodeSrc(imgEl, src, alt) {
  if (!imgEl) return Promise.resolve();
  if (alt !== undefined) imgEl.alt = alt;
  if (imgEl.loading === 'lazy') imgEl.loading = 'eager';
  const same = imgEl.getAttribute('src') === src;
  if (!same) imgEl.src = src;
  if (imgEl.complete && imgEl.naturalWidth > 0) {
    return imgEl.decode ? imgEl.decode().catch(() => {}) : Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => (imgEl.decode ? imgEl.decode().then(resolve, resolve) : resolve());
    imgEl.addEventListener('load', done, { once: true });
    imgEl.addEventListener('error', resolve, { once: true });
  });
}

// Dual-buffer crossfade (handles single-image fallback, rapid-click safety, and silhouette cross-dissolve)
export function createImageCrossfader(imgA, imgB) {
  let token = 0;
  let pendingSrc = null;
  let pendingAlt = undefined;
  return async function swap(src, alt, { immediate = false, scaleFrom = 0.988, crossDissolve = false } = {}) {
    if (!imgA) return;
    const myToken = ++token;
    if (!imgB || immediate || isReduced()) {
      await decodeSrc(imgA, src, alt);
      if (myToken !== token) return;
      pendingSrc = null;
      if (imgB) {
        utils.remove(imgB);
        imgB.style.opacity = '0';
        imgB.style.transform = '';
      }
      utils.remove(imgA);
      imgA.style.opacity = '1';
      imgA.style.transform = '';
      return;
    }

    // If interrupting an in-flight fade where imgB is already mostly visible, promote it to imgA first
    if (pendingSrc && parseFloat(getComputedStyle(imgB).opacity) > 0.45) {
      imgA.src = pendingSrc;
      if (pendingAlt !== undefined) imgA.alt = pendingAlt;
      imgA.style.opacity = '1';
    }

    await decodeSrc(imgB, src, alt);
    if (myToken !== token) return;

    pendingSrc = src;
    pendingAlt = alt;
    utils.remove(imgA);
    utils.remove(imgB);
    imgA.style.opacity = '1';
    imgB.style.opacity = '0';
    imgB.style.transform = `scale(${scaleFrom})`;

    if (crossDissolve) {
      animate(imgA, {
        opacity: [1, 0],
        duration: 240,
        ease: 'out(2)'
      });
    }

    animate(imgB, {
      opacity: [0, 1],
      scale: [scaleFrom, 1],
      duration: 340,
      ease: 'out(3)',
      onComplete: () => {
        if (myToken !== token) return;
        pendingSrc = null;
        imgA.src = src;
        if (alt !== undefined) imgA.alt = alt;
        imgA.style.opacity = '1';
        imgB.style.opacity = '0';
        imgB.style.transform = '';
      }
    });
  };
}

// One-shot monochrome optical signal pulse along an SVG <path>
export function fireOpticalPulse(pathEl, durationOrColor = 300, maybeDuration) {
  if (!pathEl || isReduced()) return;
  const duration = typeof durationOrColor === 'number' ? durationOrColor : (maybeDuration || 300);
  pathEl.style.removeProperty('stroke');
  utils.remove(pathEl);
  const [drawable] = svg.createDrawable(pathEl, 0, 0);
  animate(drawable, {
    draw: ['0 0', '0.28 0.78', '1 1'],
    opacity: [0, 0.9, 0],
    duration,
    ease: 'out(3)'
  });
}

// Tactile spring button depress feedback
export function pulseTap(el) {
  if (!el || isReduced()) return;
  utils.remove(el);
  animate(el, {
    scale: [1, 0.91, 1],
    ease: SPRING.tap()
  });
}

// Fine-pointer-only 3D studio perspective tilt + subtle softbox specular sheen.
// Strictly GPU transform/opacity only, zero .glass drift, zero mobile/reduced-motion overhead.
export function attachStudioTilt(stageEl, targetEl, sheenEl, { maxDeg = 3.2, perspective = 1100 } = {}) {
  const noop = { reset() {}, setSuspended() {} };
  if (!stageEl || !targetEl) return noop;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return noop;

  let suspended = false;
  let active = false;

  stageEl.style.perspective = `${perspective}px`;
  targetEl.style.transformStyle = 'preserve-3d';

  const rotAnim = createAnimatable(targetEl, {
    rotateX: 210,
    rotateY: 210,
    ease: 'out(3)'
  });
  const sheenAnim = sheenEl
    ? createAnimatable(sheenEl, { x: 180, y: 180, opacity: 220, ease: 'out(3)' })
    : null;

  function reset(immediate = false) {
    active = false;
    if (immediate || isReduced()) {
      rotAnim.rotateX(0, 0);
      rotAnim.rotateY(0, 0);
      if (sheenAnim) sheenAnim.opacity(0, 0);
      return;
    }
    utils.remove(targetEl);
    animate(targetEl, { rotateX: 0, rotateY: 0, ease: SPRING.stage() });
    if (sheenAnim) sheenAnim.opacity(0);
  }

  stageEl.addEventListener('pointermove', (e) => {
    if (suspended || isReduced() || e.pointerType !== 'mouse') return;
    const r = stageEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    active = true;
    const nx = utils.clamp((e.clientX - r.left) / r.width, 0, 1);
    const ny = utils.clamp((e.clientY - r.top) / r.height, 0, 1);
    const ry = (nx - 0.5) * 2 * maxDeg;
    const rx = (0.5 - ny) * 2 * maxDeg;
    rotAnim.rotateX(rx);
    rotAnim.rotateY(ry);
    if (sheenAnim && sheenEl) {
      sheenAnim.x((nx - 0.5) * r.width * 0.65);
      sheenAnim.y((ny - 0.5) * r.height * 0.65);
      sheenAnim.opacity(1);
    }
  });

  stageEl.addEventListener('pointerleave', () => {
    if (active) reset(false);
  });

  REDUCE_MQ.addEventListener('change', () => {
    if (isReduced()) reset(true);
  });

  return {
    reset,
    setSuspended(flag) {
      suspended = !!flag;
      if (suspended) reset(true);
    }
  };
}

// Shared 4-arc infrared optical wave choreography (used by Home #stick and /stick/#how)
export function fireIrWave(svgEl, { onPeak, reverse = false } = {}) {
  if (!svgEl) {
    onPeak?.();
    return null;
  }
  const arcs = [...svgEl.querySelectorAll('.ir-arc, [data-ir-arc]')];
  const beam = svgEl.querySelector('.ir-beam-trace, [data-ir-beam]');
  const led = svgEl.querySelector('.ir-tv-led, [data-ir-led]');

  if (isReduced()) {
    onPeak?.();
    for (const a of arcs) {
      a.style.opacity = '0.7';
      setTimeout(() => { a.style.opacity = '0'; }, 280);
    }
    return null;
  }

  for (const el of [...arcs, beam, led].filter(Boolean)) utils.remove(el);

  const tl = createTimeline({ defaults: { ease: 'out(3)' } });

  if (arcs.length) {
    const drawables = svg.createDrawable(arcs, 0, 0);
    tl.add(drawables, {
      draw: ['0 0', '0 1', '1 1'],
      opacity: [0, 0.92, 0],
      scale: reverse ? [0.9, 1.08] : [0.76, 1.16],
      duration: reverse ? 240 : 440,
      delay: stagger(reverse ? 25 : 55)
    }, 0);
  }

  if (beam) {
    const [beamDraw] = svg.createDrawable(beam, 0, 0);
    tl.add(beamDraw, {
      draw: ['0 0', '0.28 0.85', '1 1'],
      opacity: [0, 0.65, 0],
      duration: reverse ? 200 : 380
    }, 35);
  }

  if (led) {
    tl.add(led, {
      opacity: [0, 1, 0.25, 0],
      scale: [0.7, 1.45, 1],
      duration: reverse ? 220 : 360
    }, reverse ? 80 : 250);
  }

  if (onPeak) {
    tl.call(onPeak, reverse ? 110 : 300);
  }

  return tl;
}

// Shared 10-color Handspan Stick catalog
export const STICK_COLORS = [
  { id: 'berry', name: 'Berry', hex: '#7B2948' },
  { id: 'rust', name: 'Rust', hex: '#B14F2B' },
  { id: 'tangerine', name: 'Tangerine', hex: '#EC7420' },
  { id: 'marigold', name: 'Marigold', hex: '#F0AE1C' },
  { id: 'stone', name: 'Stone', hex: '#A8A49B' },
  { id: 'mint', name: 'Mint', hex: '#AEDCC4' },
  { id: 'forest', name: 'Forest', hex: '#23503E' },
  { id: 'sky', name: 'Sky', hex: '#4C8DE0' },
  { id: 'slate', name: 'Slate', hex: '#566371' },
  { id: 'lilac', name: 'Lilac', hex: '#B8A2E6' }
];

// Shared 10-color Stick Studio initializer (used by both Home #stick and /stick/)
export function initStickColorStudio(root, { assetPrefix = 'assets/' } = {}) {
  const group = root.querySelector('[data-stick-colors], [data-home-stick-colors]');
  const imgA = root.querySelector('[data-stick-img-a], #stick-hero-img, #home-stick-img');
  const imgB = root.querySelector('[data-stick-img-b]');
  const label = root.querySelector('[data-stick-name], #stick-color-name, #home-stick-color');
  const allBtn = root.querySelector('[data-stick-all]');
  const plinth = root.querySelector('.stick-plinth, .stick-stage-card') || (root instanceof Element ? root : group);
  const canvasStage = plinth?.querySelector('.stick-plinth-canvas, .stick-render-frame');
  const tiltTarget = plinth?.querySelector('.stick-tilt-wrap');
  const sheenEl = plinth?.querySelector('[data-studio-sheen]');
  if (!group || !imgA) return null;

  const radios = [...group.querySelectorAll('[role="radio"]')];
  const crossfade = createImageCrossfader(imgA, imgB);
  const preloaded = new Set();

  if (canvasStage && tiltTarget) {
    attachStudioTilt(canvasStage, tiltTarget, sheenEl, { maxDeg: 3.0, perspective: 1100 });
  }

  function preloadAll() {
    for (const c of STICK_COLORS) {
      if (preloaded.has(c.id)) continue;
      preloaded.add(c.id);
      const im = new Image();
      im.src = `${assetPrefix}stick-${c.id}.webp`;
    }
    if (allBtn && !preloaded.has('__row')) {
      preloaded.add('__row');
      const im = new Image();
      im.src = `${assetPrefix}stick-row.webp`;
    }
  }

  observeInView(plinth, { onEnter: preloadAll, threshold: 0.05 });

  const initialIdx = Math.max(0, radios.findIndex((r) => r.getAttribute('aria-checked') === 'true'));
  plinth.style.removeProperty('--active-stick');

  let currentIdx = initialIdx;
  let showingAll = false;

  function setLabelText(text, animateLabel) {
    if (!label) return;
    label.textContent = text;
    if (animateLabel && !isReduced()) {
      utils.remove(label);
      animate(label, { opacity: [0.35, 1], y: [4, 0], duration: 220, ease: 'out(3)' });
    }
  }

  function select(idx, moveFocus = false) {
    const c = STICK_COLORS[idx];
    if (!c) return;
    const wasAll = showingAll;
    const changed = idx !== currentIdx || wasAll;
    currentIdx = idx;
    showingAll = false;

    plinth.classList.remove('is-all');
    if (allBtn) {
      allBtn.classList.remove('is-active');
      allBtn.setAttribute('aria-pressed', 'false');
    }

    const src = `${assetPrefix}stick-${c.id}.webp`;
    const alt = `Open Controller Relay in ${c.name}, rendered from our design files, showing pairing code 472 913 on its small screen`;

    if (changed) {
      crossfade(src, alt, { scaleFrom: 0.986, crossDissolve: wasAll });
    }

    setLabelText(c.name, changed);

    radios.forEach((btn, i) => {
      const active = i === idx;
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
      if (active && changed && !isReduced()) {
        utils.remove(btn);
        animate(btn, { scale: [0.88, 1.07, 1], ease: SPRING.tap() });
      }
    });

    if (moveFocus) radios[idx].focus();
  }

  function toggleAllFinishes() {
    if (!allBtn) return;
    pulseTap(allBtn);
    if (showingAll) {
      select(currentIdx, false);
      return;
    }
    showingAll = true;
    plinth.classList.add('is-all');
    allBtn.classList.add('is-active');
    allBtn.setAttribute('aria-pressed', 'true');
    radios.forEach((btn, i) => {
      btn.setAttribute('aria-checked', 'false');
      btn.tabIndex = i === currentIdx ? 0 : -1;
    });
    const src = allBtn.dataset.allSrc || `${assetPrefix}stick-row.webp`;
    const alt = 'All ten colors of Open Controller Relay lined up side by side, rendered from our design files';
    crossfade(src, alt, { scaleFrom: 0.986, crossDissolve: true });
    setLabelText('Full lineup', true);
  }

  if (allBtn) {
    allBtn.addEventListener('pointerenter', preloadAll, { once: true });
    allBtn.addEventListener('click', toggleAllFinishes);
  }

  radios.forEach((btn, idx) => {
    btn.addEventListener('pointerenter', preloadAll, { once: true });
    btn.addEventListener('focus', preloadAll, { once: true });
    btn.addEventListener('click', () => select(idx));
    btn.addEventListener('keydown', (e) => {
      let next = idx;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % radios.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + radios.length) % radios.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = radios.length - 1;
      else return;
      e.preventDefault();
      select(next, true);
    });
  });

  return { select, toggleAllFinishes };
}

// Interactive 3-piece nested Handspan Stick plug anatomy (shared by Home #stick & /stick/#plug)
export function initStickPlugAnatomy(root = document) {
  const diagrams = [...root.querySelectorAll('[data-stick-plug-diagram]')];
  if (!diagrams.length) return;

  for (const diagram of diagrams) {
    const btns = [...diagram.querySelectorAll('[data-plug-state]')];
    const parts = [...diagram.querySelectorAll('[data-plug-part]')];
    const axes = [...diagram.querySelectorAll('[data-plug-axis], .plug-axis')];
    const cavities = [...diagram.querySelectorAll('.plug-cavity')];
    if (!btns.length || !parts.length) continue;

    let state = 'exploded';

    function applyState(next, animateMove = true) {
      state = next === 'assembled' ? 'assembled' : 'exploded';
      const assembled = state === 'assembled';
      diagram.dataset.plugView = state;
      diagram.classList.toggle('is-assembled', assembled);

      btns.forEach((b) => {
        const on = b.dataset.plugState === state;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });

      const immediate = !animateMove || isReduced();

      parts.forEach((part, idx) => {
        const targetX = assembled ? (Number(part.dataset.assembleX) || 0) : 0;
        if (immediate) {
          utils.remove(part);
          part.style.transform = `translateX(${targetX}px)`;
        } else {
          utils.remove(part);
          animate(part, {
            x: targetX,
            ease: SPRING.stage(),
            delay: assembled ? idx * 35 : (parts.length - 1 - idx) * 30
          });
        }
      });

      if (axes.length) {
        if (immediate) {
          utils.remove(axes);
          axes.forEach((a) => { a.style.opacity = assembled ? '0' : '1'; });
        } else {
          utils.remove(axes);
          animate(axes, {
            opacity: assembled ? 0 : 1,
            duration: assembled ? 180 : 280,
            delay: assembled ? 0 : 140,
            ease: 'out(2)'
          });
        }
      }

      if (cavities.length) {
        if (immediate) {
          utils.remove(cavities);
          cavities.forEach((c) => { c.style.opacity = assembled ? '0.08' : ''; });
        } else {
          utils.remove(cavities);
          animate(cavities, {
            opacity: assembled ? 0.08 : 0.72,
            duration: 240,
            ease: 'out(2)'
          });
        }
      }
    }

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        pulseTap(btn);
        applyState(btn.dataset.plugState, true);
      });
    });
    wireTablistKeys(btns, (btn) => applyState(btn.dataset.plugState, true));

    applyState('exploded', false);
  }
}

// ISO/IEC 18004 single-block EC-L QR SVG (Versions 2-L to 5-L, up to 106 bytes, 100% local)
const QR_VERSIONS = [
  { max: 32, dataCw: 34, ecCw: 10, N: 25, align: 18 },
  { max: 53, dataCw: 55, ecCw: 15, N: 29, align: 22 },
  { max: 78, dataCw: 80, ecCw: 20, N: 33, align: 26 },
  { max: 106, dataCw: 108, ecCw: 26, N: 37, align: 30 }
];

export function renderQR(slot, text) {
  const bytes = [...new TextEncoder().encode(text)];
  const spec = QR_VERSIONS.find((v) => bytes.length <= v.max);
  if (!spec) return;
  const { dataCw, ecCw, N, align } = spec;
  const exp = new Uint8Array(512);
  const log = new Uint8Array(256);
  for (let x = 1, i = 0; i < 255; i++) {
    exp[i] = x;
    log[x] = i;
    x = (x << 1) ^ (x & 128 ? 0x11d : 0);
  }
  for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
  const mul = (a, b) => (a && b ? exp[log[a] + log[b]] : 0);
  const bits = [];
  const push = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  push(0, Math.min(4, dataCw * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    data.push(v);
  }
  for (let p = 0; data.length < dataCw; p++) data.push(p % 2 ? 0x11 : 0xec);
  let gen = [1];
  for (let i = 0; i < ecCw; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= mul(gen[j], exp[i]);
    }
    gen = next;
  }
  const ec = new Uint8Array(ecCw);
  for (const b of data) {
    const f = b ^ ec[0];
    ec.copyWithin(0, 1);
    ec[ecCw - 1] = 0;
    for (let j = 0; j < ecCw; j++) ec[j] ^= mul(gen[j + 1], f);
  }
  const cw = [...data, ...ec];
  const g = Array.from({ length: N }, () => new Int8Array(N).fill(-1));
  const fn = Array.from({ length: N }, () => new Uint8Array(N));
  const setF = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) { g[r][c] = v; fn[r][c] = 1; } };
  const finder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const on = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (
          r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        );
        setF(r0 + r, c0 + c, on ? 1 : 0);
      }
    }
  };
  finder(0, 0);
  finder(0, N - 7);
  finder(N - 7, 0);
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      setF(align + r, align + c, Math.max(Math.abs(r), Math.abs(c)) !== 1 ? 1 : 0);
    }
  }
  for (let i = 8; i < N - 8; i++) {
    setF(6, i, i % 2 === 0 ? 1 : 0);
    setF(i, 6, i % 2 === 0 ? 1 : 0);
  }
  setF(N - 8, 8, 1);
  const fmt = 0x77c4;
  const p1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  const p2 = [
    [N - 1, 8], [N - 2, 8], [N - 3, 8], [N - 4, 8], [N - 5, 8], [N - 6, 8], [N - 7, 8],
    [8, N - 8], [8, N - 7], [8, N - 6], [8, N - 5], [8, N - 4], [8, N - 3], [8, N - 2], [8, N - 1]
  ];
  for (let i = 0; i < 15; i++) {
    const bit = (fmt >> (14 - i)) & 1;
    setF(p1[i][0], p1[i][1], bit);
    setF(p2[i][0], p2[i][1], bit);
  }
  let bi = 0;
  for (let col = N - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    const up = (((col > 6 ? col - 1 : col) >> 1) & 1) === 1;
    for (let step = 0; step < N; step++) {
      const r = up ? N - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx;
        if (fn[r][c]) continue;
        const b = bi < cw.length * 8 ? (cw[bi >> 3] >> (7 - (bi & 7))) & 1 : 0;
        bi++;
        g[r][c] = b ^ ((r + c) % 2 === 0 ? 1 : 0);
      }
    }
  }
  let d = '';
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (g[r][c] === 1) d += `M${c + 2},${r + 2}h1v1h-1z`;
    }
  }
  const vb = N + 4;
  slot.innerHTML = `<svg viewBox="0 0 ${vb} ${vb}" role="img" aria-label="QR code for ${text.replace(/"/g, '')}"><path fill="currentColor" d="${d}"/></svg>`;
}

// OS-aware primary CTA promotion + local QR hydration
export function initPageHelpers() {
  if (/Android/i.test(navigator.userAgent)) {
    for (const grp of document.querySelectorAll('[data-os-ctas], [data-os-actions]')) {
      const ios = grp.querySelector('[data-os="iphone"]');
      const and = grp.querySelector('[data-os="android"]');
      if (ios && and) {
        grp.insertBefore(and, ios);
        and.classList.remove('btn-secondary');
        and.classList.add('btn-primary');
        ios.classList.remove('btn-primary');
        ios.classList.add('btn-secondary');
      }
    }
  }
  for (const slot of document.querySelectorAll('[data-qr-url]')) {
    renderQR(slot, slot.dataset.qrUrl);
  }
}
