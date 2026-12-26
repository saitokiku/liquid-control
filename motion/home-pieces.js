// Handspan Home & Get interactive module.
// Powers the interactive "Try it here" workbench, OS-aware button ordering, and local SVG QR code.
// Uses timeline.js for the one-shot intro preview; zero external requests.

import { createTimeline } from './timeline.js';

const darkMQ = matchMedia('(prefers-color-scheme: dark)');
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const isDark = () => darkMQ.matches;

const PAUSE_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2.5" width="3.5" height="11" rx="1"/><rect x="9.5" y="2.5" width="3.5" height="11" rx="1"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 2.6c0-.6.65-.95 1.15-.65l8.1 5.4c.45.3.45 1 0 1.3l-8.1 5.4c-.5.3-1.15-.05-1.15-.65V2.6z"/></svg>';

// Exact hotspot geometry (% of phone face) for Mac, Work PC, Living Room TV in the top device bar
const BAR_SLOTS = {
  mac: {
    mac: { left: 4, width: 49 },
    pc: { left: 56, width: 13 },
    tv: { left: 83, width: 13 }
  },
  pc: {
    mac: { left: 4, width: 13 },
    pc: { left: 18, width: 49 },
    tv: { left: 83, width: 13 }
  },
  tv: {
    mac: { left: 4, width: 13 },
    pc: { left: 17.5, width: 12.5 },
    tv: { left: 44, width: 52 }
  }
};

// Exact key coordinates (% of 327x711 s-composer-tv-light.webp face) for clickable phone keyboard
const KB_ROWS = [
  { top: 68.5, h: 5.5, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], left: 1.5, step: 9.7, w: 8.8 },
  { top: 75.0, h: 5.5, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], left: 6.2, step: 9.7, w: 8.8 },
  { top: 81.3, h: 5.5, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'], left: 15.8, step: 9.7, w: 8.8 }
];

const TV_ITEMS = [
  { id: 'ridge', title: 'Mountain Ridge', tags: 'mountain ridge alpine hills', img: 'assets/tile-1.webp', sub: 'Nature · 42 min' },
  { id: 'trail', title: 'Mountain Trail', tags: 'mountain trail ridge walk', img: 'assets/tile-4.webp', sub: 'Outdoors · 38 min' },
  { id: 'nebula', title: 'Cosmic Cliffs', tags: 'cosmic cliffs space nebula stars', img: 'assets/photo-nebula.webp', sub: 'Space · 54 min' },
  { id: 'coast', title: 'Coast Road', tags: 'coast road ocean drive mountain', img: 'assets/photo-coast.webp', sub: 'Travel · 46 min' },
  { id: 'beach', title: 'Golden Beach', tags: 'golden beach ocean surf', img: 'assets/tile-2.webp', sub: 'Travel · 29 min' },
  { id: 'town', title: 'Cliffside Town', tags: 'cliffside town coast evening', img: 'assets/tile-3.webp', sub: 'Travel · 34 min' }
];

const PC_FILMS = [
  { title: 'Coastline Drive', img: 'assets/photo-coast.webp', dur: '14:22' },
  { title: 'Carina Nebula', img: 'assets/photo-nebula.webp', dur: '08:40' }
];

const MAC_PHOTOS = [
  { id: 'nebula', title: 'Carina Nebula', sub: 'NASA, ESA, CSA, STScI', img: 'assets/photo-nebula.webp', split: false },
  { id: 'coast', title: 'Coast Road', sub: 'Evening light on the ridge', img: 'assets/photo-coast.webp', split: false },
  { id: 'highland', title: 'Highland Ridge', sub: 'Overcast afternoon', img: 'assets/tile-1.webp', split: true }
];

function initTryWorkbench(root) {
  const viewport = root.querySelector('.try-viewport');
  const screenImg = root.querySelector('.try-screen-img');
  const padZone = root.querySelector('.try-pad-zone');
  const clickBtn = root.querySelector('.try-click-btn');
  const typeBtn = root.querySelector('.try-type-btn');
  const searchBtn = root.querySelector('.try-search-btn');
  const kbLayer = root.querySelector('.try-kb-layer');
  const kbFieldText = root.querySelector('.try-kb-field-text');
  const kbKeysEl = root.querySelector('.try-kb-keys');
  const touchDot = root.querySelector('.try-touch-dot');
  const pointerEl = root.querySelector('.try-pointer');
  const rippleEl = root.querySelector('.try-ripple');
  const coachEl = root.querySelector('.try-coach');
  const playBtn = root.querySelector('.round-ctrl');
  const tvTypeToggle = root.querySelector('.try-input-btn');
  const devBtns = {
    mac: root.querySelector('[data-try-dev="mac"]'),
    pc: root.querySelector('[data-try-dev="pc"]'),
    tv: root.querySelector('[data-try-dev="tv"]')
  };

  // Mac gallery refs
  const macCards = [...root.querySelectorAll('.try-photo-card')];
  const lightbox = root.querySelector('.try-lightbox');
  const lightboxImg = lightbox.querySelector('img');
  const lightboxTitle = lightbox.querySelector('.try-lightbox-title');
  const lightboxSub = lightbox.querySelector('.try-lightbox-sub');
  const lightboxClose = lightbox.querySelector('[data-mac-close]');

  // Work PC player refs
  const pcImg = root.querySelector('.try-film-bg');
  const pcName = root.querySelector('.try-film-name');
  const pcState = root.querySelector('.try-film-state');
  const pcPlayBtn = root.querySelector('[data-pc-play]');
  const pcNextBtn = root.querySelector('[data-pc-next]');
  const pcBarFill = root.querySelector('.try-film-bar i');

  // Living Room TV refs
  const tvSearchBox = root.querySelector('.try-tv-search');
  const tvQueryEl = root.querySelector('.try-tv-query');
  const tvPhEl = root.querySelector('.try-tv-ph');
  const tvCountEl = root.querySelector('.try-tv-count');
  const tvTiles = [...root.querySelectorAll('.try-tv-tile')];
  const tvNow = root.querySelector('.try-tv-now');
  const tvNowImg = tvNow.querySelector('img');
  const tvNowTitle = tvNow.querySelector('strong');
  const tvNowSub = tvNow.querySelector('span');
  const tvNowBack = tvNow.querySelector('[data-tv-back]');

  // State
  let device = 'mac';
  let tvKeyboard = false;
  let tvQuery = '';
  let tvSelectedIdx = 0;
  let tvPlaying = null;
  let macOpenId = null;
  let pcFilmIdx = 0;
  let pcPlaying = true;
  let pcProgress = 0.28;
  let ptrX = 0.56;
  let ptrY = 0.44;
  let userEngaged = false;
  let demoRunning = false;
  let demoDone = false;
  let demoTl = null;

  const doneSteps = { drag: false, click: false, tv: false, type: false, pc: false };

  function updateCoach() {
    if (demoRunning) {
      coachEl.textContent = 'Playing once. Touch the phone any time.';
      return;
    }
    if (!doneSteps.drag) {
      coachEl.textContent = demoDone
        ? 'Your turn. Drag on the phone to move the pointer.'
        : 'Drag on the phone to move the pointer.';
    } else if (!doneSteps.click) {
      coachEl.textContent = device === 'pc'
        ? 'Tap the phone’s pad to play or pause the film.'
        : 'Tap the phone’s pad to open the photo under the pointer.';
    } else if (!doneSteps.tv) {
      coachEl.textContent = 'Tap Living Room TV at the top of the phone to switch.';
    } else if (!doneSteps.type) {
      coachEl.textContent = 'Type “mountain” on your keyboard or tap the phone’s keys.';
    } else if (!doneSteps.pc) {
      coachEl.textContent = 'Press Return to play, or tap Work PC at the top of the phone.';
    } else {
      coachEl.textContent = 'Mac, Work PC, and Living Room TV. One tap apart.';
    }
  }

  function phoneAssetFor() {
    const theme = isDark() ? 'dark' : 'light';
    if (device === 'tv' && tvKeyboard) return `assets/s-composer-tv-${theme}.webp`;
    if (device === 'mac') return `assets/s-mac-${theme}.webp`;
    if (device === 'pc') return `assets/s-pc-${theme}.webp`;
    return `assets/s-tv-${theme}.webp`;
  }

  function syncHotspots() {
    const slots = BAR_SLOTS[device];
    for (const key of ['mac', 'pc', 'tv']) {
      const btn = devBtns[key];
      btn.style.left = `${slots[key].left}%`;
      btn.style.width = `${slots[key].width}%`;
      btn.setAttribute('aria-pressed', String(device === key));
    }
    const isTvKb = device === 'tv' && tvKeyboard;
    kbLayer.classList.toggle('is-open', isTvKb);
    padZone.hidden = isTvKb;
    clickBtn.hidden = device === 'tv';
    typeBtn.hidden = device !== 'tv' || isTvKb;
    searchBtn.hidden = device !== 'tv' || isTvKb;
    tvTypeToggle.hidden = device !== 'tv';
    tvTypeToggle.textContent = isTvKb ? 'Show swipe pad' : 'Open TV keyboard';
    padZone.setAttribute(
      'aria-label',
      device === 'tv' ? 'TV swipe pad: drag to pick a tile, tap to open' : 'Phone trackpad: drag to move pointer, tap to click'
    );
  }

  function syncViews() {
    screenImg.src = phoneAssetFor();
    for (const v of root.querySelectorAll('.try-view')) {
      v.classList.toggle('is-active', v.dataset.view === device);
    }
    pointerEl.hidden = device === 'tv';
    syncHotspots();
    renderPointer();
  }

  function getInteractiveTargets() {
    if (device === 'mac') {
      if (macOpenId) return [{ el: lightboxClose, act: () => closeMacPhoto() }];
      return macCards.map((el) => ({ el, act: () => openMacPhoto(el.dataset.photo) }));
    }
    if (device === 'pc') {
      return [
        { el: pcPlayBtn, act: () => togglePcPlay() },
        { el: pcNextBtn, act: () => nextPcFilm() }
      ];
    }
    return [];
  }

  function findTargetAtPointer() {
    const vr = viewport.getBoundingClientRect();
    if (!vr.width || !vr.height) return null;
    const px = vr.left + ptrX * vr.width;
    const py = vr.top + ptrY * vr.height;
    for (const t of getInteractiveTargets()) {
      const r = t.el.getBoundingClientRect();
      if (px >= r.left - 6 && px <= r.right + 6 && py >= r.top - 6 && py <= r.bottom + 6) {
        return t;
      }
    }
    return null;
  }

  function renderPointer() {
    if (device === 'tv') return;
    pointerEl.style.left = `${(ptrX * 100).toFixed(2)}%`;
    pointerEl.style.top = `${(ptrY * 100).toFixed(2)}%`;
    const hit = findTargetAtPointer();
    for (const el of [...macCards, lightboxClose, pcPlayBtn, pcNextBtn]) {
      el.classList.toggle('is-hover', !!(hit && hit.el === el));
    }
  }

  function popRipple() {
    if (device === 'tv') return;
    rippleEl.style.left = `${(ptrX * 100).toFixed(2)}%`;
    rippleEl.style.top = `${(ptrY * 100).toFixed(2)}%`;
    rippleEl.classList.remove('is-pop');
    void rippleEl.offsetWidth;
    rippleEl.classList.add('is-pop');
  }

  function openMacPhoto(id) {
    const item = MAC_PHOTOS.find((p) => p.id === id) || MAC_PHOTOS[0];
    macOpenId = item.id;
    lightboxImg.src = item.img;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxSub.textContent = item.sub;
    lightbox.classList.toggle('is-split', !!item.split);
    lightbox.classList.add('is-open');
    renderPointer();
  }

  function closeMacPhoto() {
    macOpenId = null;
    lightbox.classList.remove('is-open');
    renderPointer();
  }

  function syncPcPlayer() {
    const film = PC_FILMS[pcFilmIdx];
    pcImg.src = film.img;
    pcImg.alt = film.title;
    pcName.textContent = film.title;
    pcState.textContent = `${pcPlaying ? 'Playing' : 'Paused'} · ${film.dur}`;
    pcPlayBtn.textContent = pcPlaying ? 'Pause' : 'Play';
    pcBarFill.style.width = `${Math.round(pcProgress * 100)}%`;
  }

  function togglePcPlay() {
    pcPlaying = !pcPlaying;
    syncPcPlayer();
  }

  function nextPcFilm() {
    pcFilmIdx = (pcFilmIdx + 1) % PC_FILMS.length;
    pcProgress = 0.14;
    pcPlaying = true;
    syncPcPlayer();
  }

  function matchingTvIndices() {
    const q = tvQuery.trim().toLowerCase();
    if (!q) return TV_ITEMS.map((_, i) => i);
    const out = [];
    TV_ITEMS.forEach((item, i) => {
      if (item.title.toLowerCase().includes(q) || item.tags.includes(q)) out.push(i);
    });
    return out;
  }

  function syncTvView() {
    const q = tvQuery;
    tvQueryEl.textContent = q;
    kbFieldText.textContent = q;
    tvPhEl.hidden = q.length > 0;
    tvSearchBox.classList.toggle('is-focused', tvKeyboard);

    const matches = matchingTvIndices();
    if (matches.length && !matches.includes(tvSelectedIdx)) tvSelectedIdx = matches[0];

    tvTiles.forEach((tile, i) => {
      const ok = matches.includes(i);
      tile.classList.toggle('is-dim', !ok);
      tile.classList.toggle('is-sel', ok && i === tvSelectedIdx);
    });

    tvCountEl.textContent = q
      ? `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`
      : '6 scenes';

    if (tvPlaying) {
      tvNowImg.src = tvPlaying.img;
      tvNowImg.alt = tvPlaying.title;
      tvNowTitle.textContent = tvPlaying.title;
      tvNowSub.textContent = tvPlaying.sub;
      tvNow.classList.add('is-open');
    } else {
      tvNow.classList.remove('is-open');
    }
  }

  function setDevice(next, fromUser = false) {
    device = next;
    if (next === 'tv') {
      tvPlaying = null;
      if (fromUser) {
        doneSteps.tv = true;
        tvKeyboard = true;
      }
    } else if (next === 'pc') {
      tvKeyboard = false;
      if (fromUser) doneSteps.pc = true;
    } else {
      tvKeyboard = false;
    }
    syncViews();
    syncTvView();
    if (fromUser) updateCoach();
  }

  function typeChar(ch) {
    if (device !== 'tv') setDevice('tv', true);
    tvKeyboard = true;
    tvPlaying = null;
    if (ch === 'Backspace') {
      tvQuery = tvQuery.slice(0, -1);
    } else if (ch === 'Enter') {
      const matches = matchingTvIndices();
      if (matches.length) {
        tvPlaying = TV_ITEMS[matches.includes(tvSelectedIdx) ? tvSelectedIdx : matches[0]];
      }
    } else if (ch.length === 1 && tvQuery.length < 18) {
      tvQuery += ch.toLowerCase();
      doneSteps.type = true;
    }
    syncViews();
    syncTvView();
    updateCoach();
  }

  function performClick(fromUser = false) {
    popRipple();
    if (fromUser) doneSteps.click = true;
    if (device === 'mac') {
      const hit = findTargetAtPointer();
      if (hit) hit.act();
      else if (macOpenId) closeMacPhoto();
      else openMacPhoto('nebula');
    } else if (device === 'pc') {
      const hit = findTargetAtPointer();
      if (hit) hit.act();
      else togglePcPlay();
    } else if (device === 'tv') {
      if (tvPlaying) {
        tvPlaying = null;
      } else {
        const matches = matchingTvIndices();
        if (matches.length) {
          tvPlaying = TV_ITEMS[matches.includes(tvSelectedIdx) ? tvSelectedIdx : matches[0]];
        }
      }
      syncTvView();
    }
    if (fromUser) updateCoach();
  }

  function takeControl() {
    if (demoRunning && demoTl) {
      demoTl.pause();
      demoRunning = false;
      demoDone = true;
      touchDot.style.opacity = '0';
      syncPlayBtn();
    }
    userEngaged = true;
  }

  // Build clickable transparent keys on s-composer-tv-light.webp
  function buildPhoneKeyboard() {
    const frag = document.createDocumentFragment();
    for (const row of KB_ROWS) {
      row.keys.forEach((ch, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'try-kb-key';
        b.style.left = `${(row.left + idx * row.step).toFixed(1)}%`;
        b.style.top = `${row.top}%`;
        b.style.width = `${row.w}%`;
        b.style.height = `${row.h}%`;
        b.setAttribute('aria-label', `Type ${ch}`);
        b.addEventListener('click', () => { takeControl(); typeChar(ch); });
        frag.appendChild(b);
      });
    }
    const specials = [
      { label: 'Backspace', left: 85.5, top: 81.3, w: 13, h: 5.5, act: () => typeChar('Backspace') },
      { label: 'Space', left: 26.5, top: 87.6, w: 47, h: 5.5, act: () => typeChar(' ') },
      { label: 'Return', left: 75.5, top: 87.6, w: 23, h: 5.5, act: () => typeChar('Enter') },
      { label: 'Send search', left: 63.5, top: 59.5, w: 12, h: 5.2, act: () => typeChar('Enter') },
      { label: 'Done typing', left: 77.5, top: 59.5, w: 18, h: 5.2, act: () => { tvKeyboard = false; syncViews(); syncTvView(); } }
    ];
    for (const sp of specials) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'try-kb-key';
      b.style.left = `${sp.left}%`;
      b.style.top = `${sp.top}%`;
      b.style.width = `${sp.w}%`;
      b.style.height = `${sp.h}%`;
      b.setAttribute('aria-label', sp.label);
      b.addEventListener('click', () => { takeControl(); sp.act(); });
      frag.appendChild(b);
    }
    kbKeysEl.appendChild(frag);
  }
  buildPhoneKeyboard();

  // Wire device buttons at top of phone
  for (const key of ['mac', 'pc', 'tv']) {
    devBtns[key].addEventListener('click', () => {
      takeControl();
      setDevice(key, true);
    });
  }

  // Wire pad dragging and tapping (relative trackpad motion on Mac/PC, swipe selection on TV)
  let dragId = null;
  let lastX = 0;
  let lastY = 0;
  let totalDist = 0;
  let tvSwipeX = 0;

  padZone.addEventListener('pointerdown', (e) => {
    takeControl();
    dragId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    totalDist = 0;
    tvSwipeX = 0;
    padZone.setPointerCapture(e.pointerId);
    const pr = padZone.parentElement.getBoundingClientRect();
    touchDot.style.left = `${e.clientX - pr.left}px`;
    touchDot.style.top = `${e.clientY - pr.top}px`;
    touchDot.style.opacity = '1';
  });

  padZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dragId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    totalDist += Math.hypot(dx, dy);

    const pr = padZone.parentElement.getBoundingClientRect();
    touchDot.style.left = `${Math.max(18, Math.min(pr.width - 18, e.clientX - pr.left))}px`;
    touchDot.style.top = `${Math.max(18, Math.min(pr.height - 18, e.clientY - pr.top))}px`;

    if (device === 'tv') {
      tvSwipeX += dx;
      if (Math.abs(tvSwipeX) >= 34) {
        const matches = matchingTvIndices();
        if (matches.length) {
          const cur = Math.max(0, matches.indexOf(tvSelectedIdx));
          const step = tvSwipeX > 0 ? 1 : -1;
          tvSelectedIdx = matches[(cur + step + matches.length) % matches.length];
          syncTvView();
        }
        tvSwipeX = 0;
        doneSteps.drag = true;
        updateCoach();
      }
      return;
    }

    const zr = padZone.getBoundingClientRect();
    const scaleX = zr.width ? 1.35 / zr.width : 0.005;
    const scaleY = zr.height ? 1.25 / zr.height : 0.004;
    ptrX = Math.max(0.03, Math.min(0.95, ptrX + dx * scaleX));
    ptrY = Math.max(0.04, Math.min(0.94, ptrY + dy * scaleY));
    renderPointer();
    if (totalDist > 10 && !doneSteps.drag) {
      doneSteps.drag = true;
      updateCoach();
    }
  });

  const endPad = (e) => {
    if (e.pointerId !== dragId) return;
    dragId = null;
    touchDot.style.opacity = '0';
    if (totalDist < 10) performClick(true);
  };
  padZone.addEventListener('pointerup', endPad);
  padZone.addEventListener('pointercancel', endPad);

  // Keyboard accessibility on padZone (Arrow keys move pointer/selection, Enter/Space clicks)
  padZone.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      takeControl();
    }
    if (e.key === 'Enter' || e.key === ' ') {
      performClick(true);
      return;
    }
    if (device === 'tv') {
      const matches = matchingTvIndices();
      if (!matches.length) return;
      const cur = Math.max(0, matches.indexOf(tvSelectedIdx));
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') tvSelectedIdx = matches[(cur + 1) % matches.length];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') tvSelectedIdx = matches[(cur - 1 + matches.length) % matches.length];
      doneSteps.drag = true;
      syncTvView();
      updateCoach();
      return;
    }
    const step = 0.07;
    if (e.key === 'ArrowLeft') ptrX = Math.max(0.04, ptrX - step);
    if (e.key === 'ArrowRight') ptrX = Math.min(0.94, ptrX + step);
    if (e.key === 'ArrowUp') ptrY = Math.max(0.05, ptrY - step);
    if (e.key === 'ArrowDown') ptrY = Math.min(0.93, ptrY + step);
    doneSteps.drag = true;
    renderPointer();
    updateCoach();
  });

  // Wire Click, Type, Search hotspots and direct screen clicks as bonus convenience
  clickBtn.addEventListener('click', () => { takeControl(); performClick(true); });
  typeBtn.addEventListener('click', () => { takeControl(); tvKeyboard = true; syncViews(); syncTvView(); updateCoach(); });
  searchBtn.addEventListener('click', () => { takeControl(); tvKeyboard = true; syncViews(); syncTvView(); updateCoach(); });
  tvTypeToggle.addEventListener('click', () => { takeControl(); tvKeyboard = !tvKeyboard; syncViews(); syncTvView(); });

  macCards.forEach((c) => c.addEventListener('click', () => { takeControl(); doneSteps.click = true; openMacPhoto(c.dataset.photo); updateCoach(); }));
  lightboxClose.addEventListener('click', () => { takeControl(); closeMacPhoto(); });
  pcPlayBtn.addEventListener('click', () => { takeControl(); doneSteps.click = true; togglePcPlay(); updateCoach(); });
  pcNextBtn.addEventListener('click', () => { takeControl(); doneSteps.click = true; nextPcFilm(); updateCoach(); });
  tvTiles.forEach((t, i) => t.addEventListener('click', () => { takeControl(); tvSelectedIdx = i; tvPlaying = TV_ITEMS[i]; syncTvView(); }));
  tvNowBack.addEventListener('click', () => { takeControl(); tvPlaying = null; syncTvView(); });
  tvSearchBox.addEventListener('click', () => { takeControl(); tvKeyboard = true; syncViews(); syncTvView(); });

  // Visitor's own keyboard types straight into TV search whenever TV view is active
  document.addEventListener('keydown', (e) => {
    if (device !== 'tv') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'Backspace' || e.key === 'Enter' || (e.key.length === 1 && /[a-z0-9 ]/i.test(e.key))) {
      const rect = root.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      e.preventDefault();
      takeControl();
      typeChar(e.key);
    }
  });

  // Gentle live progress ticker while PC film is playing
  let lastTick = 0;
  function tickPc(now) {
    if (lastTick && device === 'pc' && pcPlaying && !reduceMQ.matches) {
      pcProgress = (pcProgress + (now - lastTick) / 22000) % 1;
      pcBarFill.style.width = `${(pcProgress * 100).toFixed(1)}%`;
    }
    lastTick = now;
    requestAnimationFrame(tickPc);
  }
  requestAnimationFrame(tickPc);

  // One-shot guided intro preview using timeline.js (plays once when scrolled in, then hands over: "Your turn")
  const WORD = 'mountain';
  function syncPlayBtn() {
    if (demoRunning) {
      playBtn.innerHTML = PAUSE_ICON + '<span>Stop</span>';
    } else {
      playBtn.innerHTML = PLAY_ICON + '<span>Show me</span>';
    }
  }

  function runOneShotDemo() {
    if (demoTl) demoTl.pause();
    demoRunning = true;
    demoDone = false;
    macOpenId = null;
    tvPlaying = null;
    tvQuery = '';
    tvKeyboard = false;
    device = 'mac';
    ptrX = 0.68;
    ptrY = 0.66;
    closeMacPhoto();
    syncViews();
    syncTvView();
    syncPlayBtn();
    updateCoach();

    const faceRect = () => padZone.parentElement.getBoundingClientRect();
    const setTouch = (fx, fy, op = 1) => {
      const r = faceRect();
      touchDot.style.left = `${(fx * r.width).toFixed(1)}px`;
      touchDot.style.top = `${(fy * r.height).toFixed(1)}px`;
      touchDot.style.opacity = String(op);
    };

    demoTl = createTimeline({
      loop: false,
      autoplay: false,
      onUpdate: (s) => {
        const t = s.currentTime;
        // 0..1700 ms: drag on Mac pad toward Carina Nebula
        if (t < 1700) {
          const u = Math.min(1, t / 1550);
          const e = u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2;
          ptrX = 0.68 + (0.31 - 0.68) * e;
          ptrY = 0.66 + (0.48 - 0.66) * e;
          renderPointer();
          setTouch(0.62 - 0.24 * e, 0.52 - 0.14 * e, 1);
        } else if (t < 2600) {
          setTouch(0.38, 0.38, t < 2150 ? 1 : 0);
        } else if (t < 3300) {
          // Move finger up to Living Room TV icon at top-right of phone
          const u = (t - 2600) / 700;
          setTouch(0.38 + (0.89 - 0.38) * u, 0.38 + (0.105 - 0.38) * u, 1);
        } else if (t < 6400) {
          // Typing "mountain" onto TV search
          const idx = Math.floor((t - 3750) / 280);
          const count = Math.max(0, Math.min(WORD.length, idx + 1));
          const want = WORD.slice(0, count);
          if (tvQuery !== want) {
            tvQuery = want;
            syncTvView();
          }
          const keyPts = [
            [0.80, 0.83], [0.85, 0.71], [0.65, 0.71], [0.70, 0.83],
            [0.45, 0.71], [0.11, 0.77], [0.75, 0.71], [0.70, 0.83]
          ];
          const pt = keyPts[Math.min(keyPts.length - 1, Math.max(0, idx))];
          setTouch(pt[0], pt[1], t > 3700 && t < 6150 ? 1 : 0);
        } else {
          touchDot.style.opacity = '0';
        }
      },
      onComplete: () => {
        demoRunning = false;
        demoDone = true;
        touchDot.style.opacity = '0';
        // Return cleanly to Mac ready for visitor's turn
        device = 'mac';
        tvKeyboard = false;
        tvQuery = '';
        macOpenId = null;
        ptrX = 0.52;
        ptrY = 0.46;
        closeMacPhoto();
        syncViews();
        syncTvView();
        syncPlayBtn();
        updateCoach();
      }
    });

    demoTl
      .call(() => { popRipple(); openMacPhoto('nebula'); }, 1750)
      .call(() => {
        device = 'tv';
        tvKeyboard = true;
        tvQuery = '';
        syncViews();
        syncTvView();
      }, 3350)
      .add({}, { duration: 1 }, 6900);

    demoTl.play();
  }

  playBtn.addEventListener('click', () => {
    if (demoRunning) {
      takeControl();
      updateCoach();
    } else {
      userEngaged = false;
      runOneShotDemo();
    }
  });

  // Start once when scrolled into view (never under reduced motion)
  let startedOnScroll = false;
  if (!reduceMQ.matches) {
    const io = new IntersectionObserver((entries) => {
      const e = entries[0];
      if (e && e.isIntersecting && !startedOnScroll && !userEngaged) {
        startedOnScroll = true;
        runOneShotDemo();
      } else if (e && !e.isIntersecting && demoRunning && demoTl) {
        demoTl.pause();
        demoRunning = false;
        touchDot.style.opacity = '0';
        syncPlayBtn();
      }
    }, { threshold: 0.3 });
    io.observe(root);
  }

  darkMQ.addEventListener('change', () => { screenImg.src = phoneAssetFor(); });

  // Initial clean state (also the reduced-motion still state)
  syncPcPlayer();
  syncViews();
  syncTvView();
  syncPlayBtn();
  updateCoach();
}

// ---- ISO/IEC 18004 Version 2-L QR SVG (reused cleanly from earlier home-pieces.js)
function renderQR(slot, text) {
  const bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > 32) return;
  const exp = new Uint8Array(512), log = new Uint8Array(256);
  for (let x = 1, i = 0; i < 255; i++) { exp[i] = x; log[x] = i; x = (x << 1) ^ (x & 128 ? 0x11d : 0); }
  for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
  const mul = (a, b) => (a && b ? exp[log[a] + log[b]] : 0);
  const bits = [];
  const push = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  push(0b0100, 4); push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  push(0, Math.min(4, 34 * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j]; data.push(v);
  }
  for (let p = 0; data.length < 34; p++) data.push(p % 2 ? 0x11 : 0xec);
  let gen = [1];
  for (let i = 0; i < 10; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) { next[j] ^= gen[j]; next[j + 1] ^= mul(gen[j], exp[i]); }
    gen = next;
  }
  const ec = new Uint8Array(10);
  for (const b of data) {
    const f = b ^ ec[0];
    ec.copyWithin(0, 1); ec[9] = 0;
    for (let j = 0; j < 10; j++) ec[j] ^= mul(gen[j + 1], f);
  }
  const cw = [...data, ...ec], N = 25;
  const g = Array.from({ length: N }, () => new Int8Array(N).fill(-1));
  const fn = Array.from({ length: N }, () => new Uint8Array(N));
  const setF = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) { g[r][c] = v; fn[r][c] = 1; } };
  const finder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
      const on = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
      setF(r0 + r, c0 + c, on ? 1 : 0);
    }
  };
  finder(0, 0); finder(0, 18); finder(18, 0);
  for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
    setF(18 + r, 18 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1 ? 1 : 0);
  }
  for (let i = 8; i < N - 8; i++) { setF(6, i, i % 2 === 0 ? 1 : 0); setF(i, 6, i % 2 === 0 ? 1 : 0); }
  setF(17, 8, 1);
  const fmt = 0x77c4;
  const p1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
  const p2 = [[24,8],[23,8],[22,8],[21,8],[20,8],[19,8],[18,8],[8,17],[8,18],[8,19],[8,20],[8,21],[8,22],[8,23],[8,24]];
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
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (g[r][c] === 1) d += `M${c + 2},${r + 2}h1v1h-1z`;
  slot.innerHTML = `<svg viewBox="0 0 29 29" role="img" aria-label="QR code for ${text}"><path fill="currentColor" d="${d}"/></svg>`;
}

function initPageHelpers() {
  if (/Android/i.test(navigator.userAgent)) {
    for (const grp of document.querySelectorAll('[data-os-actions]')) {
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

const workbench = document.querySelector('[data-try-workbench]');
if (workbench) initTryWorkbench(workbench);
initPageHelpers();
