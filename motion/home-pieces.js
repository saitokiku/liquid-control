// Handspan Home & Get interactive module.
// Powers the 5-mode live workbench (TV, Work PC Trackpad, Glance, Keys, Slides),
// the 6-domain Interactive Feature Explorer, dual-view Glance/Full-Screen toggle,
// pressable sideways Game Pad, Home 10-color Stick switcher, OS-aware buttons, and local SVG QR code.

import { createTimeline } from './timeline.js';

const darkMQ = matchMedia('(prefers-color-scheme: dark)');
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const isDark = () => darkMQ.matches;

const PAUSE_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2.5" width="3.5" height="11" rx="1"/><rect x="9.5" y="2.5" width="3.5" height="11" rx="1"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 2.6c0-.6.65-.95 1.15-.65l8.1 5.4c.45.3.45 1 0 1.3l-8.1 5.4c-.5.3-1.15-.05-1.15-.65V2.6z"/></svg>';

const BAR_SLOTS = {
  tv: { keys: { left: 4, width: 13 }, pc: { left: 17.5, width: 12.5 }, tv: { left: 44, width: 52 } },
  pc: { keys: { left: 4, width: 13 }, pc: { left: 18, width: 49 }, tv: { left: 83, width: 13 } },
  glance: { keys: { left: 4, width: 52 }, pc: { left: 68, width: 13 }, tv: { left: 83, width: 13 } },
  keys: { keys: { left: 4, width: 49 }, pc: { left: 56, width: 13 }, tv: { left: 83, width: 13 } },
  slides: { keys: { left: 4, width: 49 }, pc: { left: 56, width: 13 }, tv: { left: 83, width: 13 } }
};

const KB_ROWS = [
  { top: 68.5, h: 5.5, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], left: 1.5, step: 9.7, w: 8.8 },
  { top: 75.0, h: 5.5, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], left: 6.2, step: 9.7, w: 8.8 },
  { top: 81.3, h: 5.5, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'], left: 15.8, step: 9.7, w: 8.8 }
];

const KEYS_BUTTONS = [
  { id: 'copy', label: 'Copy', left: 7, top: 35.8, w: 27, h: 6.2 },
  { id: 'paste', label: 'Paste', left: 36.5, top: 35.8, w: 27, h: 6.2 },
  { id: 'cut', label: 'Cut', left: 66, top: 35.8, w: 27, h: 6.2 },
  { id: 'all', label: 'Select all', left: 7, top: 42.6, w: 27, h: 6.2 },
  { id: 'undo', label: 'Undo', left: 36.5, top: 42.6, w: 27, h: 6.2 },
  { id: 'redo', label: 'Redo', left: 66, top: 42.6, w: 27, h: 6.2 },
  { id: 'save', label: 'Save', left: 7, top: 49.4, w: 27, h: 6.2 },
  { id: 'find', label: 'Find', left: 36.5, top: 49.4, w: 27, h: 6.2 },
  { id: 'switch', label: 'Last app', left: 66, top: 49.4, w: 27, h: 6.2 },
  { id: 'approve', label: 'Approve', left: 7, top: 59.1, w: 27, h: 6.2 },
  { id: 'stop', label: 'Stop', left: 36.5, top: 59.1, w: 27, h: 6.2 },
  { id: 'ctrlc', label: 'Control C', left: 66, top: 59.1, w: 27, h: 6.2 }
];

const SLIDES_BUTTONS = [
  { id: 'start', label: 'Start show', left: 6, top: 14.5, w: 34, h: 5.4 },
  { id: 'timer', label: 'Reset timer', left: 45, top: 14.5, w: 13, h: 5.4 },
  { id: 'end', label: 'End show', left: 62, top: 14.5, w: 32, h: 5.4 },
  { id: 'prev', label: 'Previous slide', left: 4, top: 86.2, w: 27, h: 11 },
  { id: 'black', label: 'Black screen', left: 32, top: 86.2, w: 36, h: 11 },
  { id: 'next', label: 'Next slide', left: 69, top: 86.2, w: 27, h: 11 }
];

const TV_ITEMS = [
  { id: 'ridge', title: 'Mountain Ridge', tags: 'mountain ridge alpine hills', img: 'assets/tile-1.webp', sub: 'Nature, 42 min' },
  { id: 'trail', title: 'Mountain Trail', tags: 'mountain trail ridge walk', img: 'assets/tile-4.webp', sub: 'Outdoors, 38 min' },
  { id: 'nebula', title: 'Cosmic Cliffs', tags: 'cosmic cliffs space nebula stars', img: 'assets/photo-nebula.webp', sub: 'Space, 54 min' },
  { id: 'coast', title: 'Coast Road', tags: 'coast road ocean drive', img: 'assets/photo-coast.webp', sub: 'Travel, 46 min' },
  { id: 'beach', title: 'Golden Beach', tags: 'golden beach ocean surf', img: 'assets/tile-2.webp', sub: 'Travel, 29 min' },
  { id: 'town', title: 'Cliffside Town', tags: 'cliffside town coast evening', img: 'assets/tile-3.webp', sub: 'Travel, 34 min' }
];

const PC_PHOTOS = [
  { id: 'nebula', title: 'Carina Nebula', sub: 'NASA, ESA, CSA, STScI', img: 'assets/photo-nebula.webp', split: false },
  { id: 'coast', title: 'Coast Road', sub: 'Evening light on the ridge', img: 'assets/photo-coast.webp', split: false },
  { id: 'highland', title: 'Highland Ridge', sub: 'Overcast afternoon', img: 'assets/tile-1.webp', split: true }
];

const STICK_COLORS = [
  { id: 'berry', name: 'Berry', img: 'assets/stick-berry.webp' },
  { id: 'rust', name: 'Rust', img: 'assets/stick-rust.webp' },
  { id: 'tangerine', name: 'Tangerine', img: 'assets/stick-tangerine.webp' },
  { id: 'marigold', name: 'Marigold', img: 'assets/stick-marigold.webp' },
  { id: 'stone', name: 'Stone', img: 'assets/stick-stone.webp' },
  { id: 'mint', name: 'Mint', img: 'assets/stick-mint.webp' },
  { id: 'forest', name: 'Forest', img: 'assets/stick-forest.webp' },
  { id: 'sky', name: 'Sky', img: 'assets/stick-sky.webp' },
  { id: 'slate', name: 'Slate', img: 'assets/stick-slate.webp' },
  { id: 'lilac', name: 'Lilac', img: 'assets/stick-lilac.webp' }
];

const PAD_HOTSPOTS = [
  { label: 'Left trigger', left: 8, top: 2, w: 15, h: 13 },
  { label: 'Right trigger', left: 76.5, top: 2, w: 15, h: 13 },
  { label: 'Left bumper', left: 8, top: 19, w: 15, h: 13 },
  { label: 'Right bumper', left: 76.5, top: 19, w: 15, h: 13 },
  { label: 'Left stick', left: 12, top: 38, w: 14, h: 28 },
  { label: 'D-pad', left: 28, top: 59, w: 16, h: 35 },
  { label: 'Right stick', left: 52, top: 57, w: 16, h: 34 },
  { label: 'Select', left: 37, top: 20, w: 8, h: 12 },
  { label: 'Home', left: 46.5, top: 20, w: 7, h: 12 },
  { label: 'Start', left: 54, top: 20, w: 8, h: 12 },
  { label: 'Y button', left: 75, top: 35, w: 7.5, h: 16 },
  { label: 'X button', left: 69, top: 49, w: 7.5, h: 16 },
  { label: 'B button', left: 81.5, top: 49, w: 7.5, h: 16 },
  { label: 'A button', left: 75, top: 62.5, w: 7.5, h: 16 }
];

const PAD_DESCRIPTIONS = {
  standard: 'Standard pad: twin sticks, triggers, bumpers, D-pad, and four face buttons. Tap any button above.',
  racing: 'Racing layout: tilt steering with wide gas and brake paddles (Standard pad preview shown above).',
  retro: 'Retro layout: crisp D-pad and classic face buttons with extra room around every press (Standard pad preview shown above).',
  arcade: 'Arcade layout: large stick and six-button layout (Standard pad preview shown above).',
  motion: 'Motion layout: aim by moving your phone, with a smooth edge slider trigger (Standard pad preview shown above).',
  keyboard: 'Keyboard layout: sends arrow and letter keys over Bluetooth for Mac and iPad (Standard pad preview shown above).'
};

function wireTablistKeys(items, activate, vertical = false) {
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

// Interactive 6-domain Feature Explorer data (all real unretouched captures)
const EXPLORER_DOMAINS = {
  input: {
    platforms: ['iPhone', 'Android', 'Mac', 'Windows', 'Linux', 'Tablets'],
    transport: 'Direct Bluetooth with zero software installed. Optional helper adds universal Unicode typing.',
    views: [
      {
        label: 'Device switcher',
        frame: 'portrait',
        light: 'assets/s-menu-light.webp',
        dark: 'assets/s-menu-dark.webp',
        alt: 'Handspan device menu listing Mac, Work PC, iPad, and Living Room TV',
        caption: 'Tap any device at the top bar to move your trackpad, keyboard, and voice over to it.'
      },
      {
        label: 'Saved logins',
        frame: 'portrait',
        light: 'assets/s-password-pc-light.webp',
        dark: 'assets/s-password-pc-dark.webp',
        alt: 'Handspan password sheet typing saved logins straight to Work PC',
        caption: 'Type saved logins from AutoFill directly as key presses into a computer, never stored and never sent to TVs.'
      },
      {
        label: 'Slides remote',
        frame: 'portrait',
        light: 'assets/s-slides-light.webp',
        dark: 'assets/s-slides-dark.webp',
        alt: 'Handspan Slides remote with Start show, timer, touch pad, Previous, Black screen, and Next',
        caption: 'Tap anywhere on the pad for the next slide, hold to shine a pointer, or black out the room screen.'
      }
    ]
  },
  keys: {
    platforms: ['iPhone', 'Android', 'Apple Watch', 'Mac', 'Windows', 'Linux'],
    transport: 'Works over Bluetooth, desktop helper, or Stick. Live SSH terminal runs over your own local network.',
    views: [
      {
        label: 'Coding agents',
        frame: 'portrait',
        light: 'assets/s-keys-agent-light.webp',
        dark: 'assets/s-keys-agent-dark.webp',
        alt: 'Handspan coding agent key pad with 1, 2, 3, Control C, Mode, Send, Yes, Stop, and Approve',
        caption: 'Big hold-to-press keys built for coding agents: Approve, Stop, Yes, Send, Mode, Control C, and 1 2 3.'
      },
      {
        label: 'Everyday keys',
        frame: 'portrait',
        light: 'assets/s-keys-everyday-light.webp',
        dark: 'assets/s-keys-everyday-dark.webp',
        alt: 'Handspan Everyday shortcut keys with Copy, Paste, Cut, Undo, Redo, Save, Find, and agent row',
        caption: 'Eleven ready sets including Everyday, Browse, Media, Slides, Mac, Windows, and Numbers.'
      },
      {
        label: 'Customize keys',
        frame: 'portrait',
        light: 'assets/s-keys-customize-light.webp',
        dark: 'assets/s-keys-customize-dark.webp',
        alt: 'Handspan Customize key set sheet to add keys, change key size, and reorder shortcuts',
        caption: 'Build your own key sets that type text, press combos, or open apps and websites, and share them as files.'
      }
    ]
  },
  screen: {
    platforms: ['iPhone', 'Android', 'Mac', 'Windows', 'Linux'],
    transport: 'Encrypted local Wi-Fi through the optional Mac, Windows, or Linux helper. Nothing leaves your network.',
    views: [
      {
        label: 'Glance',
        frame: 'portrait',
        light: 'assets/s-glance-light.webp',
        dark: 'assets/s-glance-light.webp',
        alt: 'Glance live magnified view inside the Handspan trackpad showing a Reply button under the pointer',
        caption: 'Glance shows the live area right around your pointer on the trackpad so small buttons are easy to hit.'
      },
      {
        label: 'Full screen',
        frame: 'landscape',
        light: 'assets/s-see-screen.webp',
        dark: 'assets/s-see-screen.webp',
        alt: 'Full computer screen viewed inside Handspan on iPhone with Close, Type, voice, Keys, and Touch controls',
        caption: 'Turn sideways to see the whole screen, touch, pinch to zoom, type, copy files, or sign documents.'
      }
    ]
  },
  rooms: {
    platforms: ['iPhone', 'Android', 'Apple Watch', 'Home Wi-Fi'],
    transport: 'Finds TVs, speakers, and projectors directly on your home Wi-Fi with zero cloud accounts.',
    views: [
      {
        label: 'Swipe pad',
        frame: 'portrait',
        light: 'assets/s-tv-light.webp',
        dark: 'assets/s-tv-dark.webp',
        alt: 'Handspan TV remote with swipe pad, power, input, search, mute, volume, voice, Back, and Home',
        caption: 'Swipe pad with power, input, search, and mute pinned in the corners, plus full keyboard and voice search.'
      },
      {
        label: 'Arrow buttons',
        frame: 'portrait',
        light: 'assets/s-tv-buttons-light.webp',
        dark: 'assets/s-tv-buttons-dark.webp',
        alt: 'Handspan TV remote switched to classic directional arrow buttons and OK center button',
        caption: 'Prefer classic clicks? Switch the TV pad to tactile directional arrow buttons with one tap.'
      },
      {
        label: 'Living room',
        frame: 'scene',
        light: 'assets/scene-tv-on.webp',
        dark: 'assets/scene-tv-on.webp',
        alt: 'A living room television showing the Carina Nebula',
        caption: 'Works with Google TV, Android TV, LG, Samsung, Roku, Sonos, Google speakers, and Wi-Fi projectors.'
      }
    ]
  },
  games: {
    platforms: ['iPhone', 'Android', 'Windows', 'Linux', 'Mac', 'Stick'],
    transport: 'Pairs to Windows and Linux PCs as a Bluetooth controller with nothing installed, or via Stick.',
    views: [
      {
        label: 'Six pad cards',
        frame: 'portrait',
        light: 'assets/s-controller-card-light.webp',
        dark: 'assets/s-controller-card-dark.webp',
        alt: 'Handspan Controller layout picker showing Standard, Racing, Retro, Arcade, Motion, and Keyboard pads',
        caption: 'Pick from six visual layouts: Standard, Racing, Retro, Arcade, Motion, and Keyboard, then drag or resize any control.'
      },
      {
        label: 'Standard pad',
        frame: 'landscape',
        light: 'assets/s-play-light.webp',
        dark: 'assets/s-play-dark.webp',
        alt: 'Handspan Standard game pad held sideways on iPhone with twin sticks, D-pad, triggers, bumpers, and A B X Y buttons',
        caption: 'Turn sideways for a full-screen game pad over Bluetooth with custom button placement and haptics.'
      },
      {
        label: 'Real controller',
        frame: 'portrait',
        light: 'assets/s-pass-through-dark.webp',
        dark: 'assets/s-pass-through-dark.webp',
        alt: 'Handspan hardware game controller passthrough screen showing live sticks and buttons',
        caption: 'Connect or clip on a physical game controller and pass its sticks and buttons straight through Handspan.'
      }
    ]
  },
  watch: {
    platforms: ['iPhone', 'Apple Watch', 'Android', 'Home Assistant'],
    transport: 'Works from your wrist, Lock Screen, Control Center, Siri, and local Home Assistant.',
    views: [
      {
        label: 'Add any device',
        frame: 'portrait',
        light: 'assets/s-add-light.webp',
        dark: 'assets/s-add-dark.webp',
        alt: 'Handspan Add a device sheet listing Mac, Windows PC, Linux, iPad, Android tablet, Smart TV, and Apple TV',
        caption: 'Add computers, tablets, TVs, speakers, projectors, and smart home rooms in one clean guided flow.'
      },
      {
        label: 'Quick switch',
        frame: 'portrait',
        light: 'assets/s-menu-light.webp',
        dark: 'assets/s-menu-dark.webp',
        alt: 'Handspan device menu showing synced devices across phone and Apple Watch',
        caption: 'Devices sync straight to your Apple Watch and widgets, so volume, playback, Talk, and keys stay one tap away.'
      }
    ]
  }
};

function initTryWorkbench(root) {
  const viewport = root.querySelector('.try-viewport');
  const screenImg = root.querySelector('.try-screen-img');
  const padZone = root.querySelector('.try-pad-zone');
  const clickBtn = root.querySelector('.try-click-btn');
  const typeBtn = root.querySelector('.try-type-btn');
  const searchBtn = root.querySelector('.try-search-btn');
  const tabBtns = [...root.querySelectorAll('.try-tab-btn')];
  const kbLayer = root.querySelector('.try-kb-layer');
  const kbFieldText = root.querySelector('.try-kb-field-text');
  const kbKeysEl = root.querySelector('.try-kb-keys');
  const keysLayer = root.querySelector('.try-keys-layer');
  const slidesLayer = root.querySelector('.try-slides-layer');
  const touchDot = root.querySelector('.try-touch-dot');
  const pointerEl = root.querySelector('.try-pointer');
  const rippleEl = root.querySelector('.try-ripple');
  const coachEl = root.querySelector('.try-coach');
  const playBtn = root.querySelector('.round-ctrl');
  const tvTypeToggle = root.querySelector('.try-input-btn');
  const modeBtns = [...root.querySelectorAll('.try-mode-btn')];
  const devBtns = {
    keys: root.querySelector('[data-try-dev="keys"]'),
    pc: root.querySelector('[data-try-dev="pc"]'),
    tv: root.querySelector('[data-try-dev="tv"]')
  };

  // Work PC Photos refs
  const pcCards = [...root.querySelectorAll('.try-photo-card')];
  const lightbox = root.querySelector('.try-lightbox');
  const lightboxImg = lightbox.querySelector('img');
  const lightboxTitle = lightbox.querySelector('.try-lightbox-title');
  const lightboxSub = lightbox.querySelector('.try-lightbox-sub');
  const lightboxClose = lightbox.querySelector('[data-pc-close]');

  // Glance refs
  const glanceLoupe = root.querySelector('[data-glance-loupe]');
  const glanceReply = root.querySelector('[data-glance-reply]');
  const glanceStatus = root.querySelector('[data-glance-status]');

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

  // Keys workspace refs
  const docPane = root.querySelector('[data-keys-pane="doc"]');
  const agentPane = root.querySelector('[data-keys-pane="agent"]');
  const docLinesEl = root.querySelector('[data-keys-lines]');
  const savePill = root.querySelector('[data-keys-saved]');
  const findBar = root.querySelector('[data-keys-find]');
  const agentPill = root.querySelector('[data-agent-pill]');
  const agentMsg = root.querySelector('[data-agent-msg]');
  const keysToast = root.querySelector('[data-keys-toast]');

  // Slides refs
  const slideCards = [...root.querySelectorAll('.try-slide-card')];
  const slideNum = root.querySelector('[data-slide-num]');
  const slideTimerEl = root.querySelector('[data-slide-timer]');
  const slideBlackEl = root.querySelector('[data-slide-black]');
  const laserEl = root.querySelector('[data-slide-laser]');

  // State
  let mode = 'tv';
  let tvKeyboard = true;
  let tvQuery = 'mountain';
  let tvSelectedIdx = 0;
  let tvPlaying = null;
  let pcOpenId = null;
  let ptrX = 0.54;
  let ptrY = 0.54;
  let glanceReplied = false;

  const baseLines = ['Handspan beta notes', 'Ship free beta to testers', 'Verify Bluetooth and TV Wi-Fi'];
  let docHistory = [[...baseLines]];
  let docHistIdx = 0;
  let docSelectAll = false;
  let docClipboard = 'Ship free beta to testers';
  let docSaved = false;
  let docFind = false;
  let keysFocus = 'doc';

  let slideIdx = 0;
  let slideBlack = false;
  let slideSeconds = 0;
  let slideRunning = false;
  let slideTick = null;

  let userEngaged = false;
  let demoRunning = false;
  let demoTl = null;

  function coachForMode() {
    if (demoRunning) return 'Playing once. Touch the phone any time.';
    if (mode === 'tv') {
      return tvKeyboard
        ? 'Type on your keyboard or tap keys on the phone to search the TV.'
        : 'Drag the swipe pad to pick a scene, or tap Type to search.';
    }
    if (mode === 'pc') return 'Drag on the phone trackpad to move the pointer, then tap to open a photo.';
    if (mode === 'glance') return 'Drag on the Glance trackpad to pan the magnified window around your pointer.';
    if (mode === 'keys') return 'Tap Copy, Save, Undo, or Approve right on the phone.';
    return 'Tap Next or the pad to advance slides. Press and hold the pad to point.';
  }

  function updateCoach() {
    coachEl.textContent = coachForMode();
  }

  function phoneAssetFor() {
    const theme = isDark() ? 'dark' : 'light';
    if (mode === 'tv') return tvKeyboard ? `assets/s-composer-tv-${theme}.webp` : `assets/s-tv-${theme}.webp`;
    if (mode === 'pc') return `assets/s-pc-${theme}.webp`;
    if (mode === 'glance') return 'assets/s-glance-light.webp';
    if (mode === 'keys') return `assets/s-keys-everyday-${theme}.webp`;
    return `assets/s-slides-${theme}.webp`;
  }

  function syncHotspots() {
    const slots = BAR_SLOTS[mode];
    for (const key of ['keys', 'pc', 'tv']) {
      const btn = devBtns[key];
      btn.style.left = `${slots[key].left}%`;
      btn.style.width = `${slots[key].width}%`;
      btn.setAttribute('aria-pressed', String(mode === key || ((mode === 'slides' || mode === 'glance') && key === 'keys')));
    }
    const isTvKb = mode === 'tv' && tvKeyboard;
    kbLayer.classList.toggle('is-open', isTvKb);
    keysLayer.hidden = mode !== 'keys';
    slidesLayer.hidden = mode !== 'slides';

    padZone.hidden = isTvKb || mode === 'keys';
    padZone.classList.toggle('is-slides', mode === 'slides');
    clickBtn.hidden = mode !== 'pc' && mode !== 'glance';
    typeBtn.hidden = mode !== 'tv' || isTvKb;
    searchBtn.hidden = mode !== 'tv' || isTvKb;
    for (const t of tabBtns) t.hidden = mode === 'tv';

    tvTypeToggle.hidden = mode !== 'tv';
    tvTypeToggle.textContent = isTvKb ? 'Show swipe pad' : 'Open TV keyboard';
    padZone.setAttribute(
      'aria-label',
      mode === 'tv'
        ? 'TV swipe pad: drag to pick a tile, tap to open'
        : mode === 'slides'
          ? 'Slides pad: tap for next slide, press and hold to point'
          : 'Phone trackpad: drag to move pointer, tap to click'
    );
  }

  function syncViews() {
    screenImg.src = phoneAssetFor();
    for (const v of root.querySelectorAll('.try-view')) {
      v.classList.toggle('is-active', v.dataset.view === mode);
    }
    for (const b of modeBtns) {
      const active = b.dataset.mode === mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    }
    pointerEl.hidden = mode !== 'pc' && mode !== 'glance';
    if (mode !== 'slides') laserEl.classList.remove('is-on');
    syncHotspots();
    renderPointer();
  }

  function getPointerTargets() {
    if (mode === 'pc') {
      if (pcOpenId) return [{ el: lightboxClose, act: () => closePcPhoto() }];
      return pcCards.map((el) => ({ el, act: () => openPcPhoto(el.dataset.photo) }));
    }
    if (mode === 'glance') {
      return [{ el: glanceReply, act: () => triggerGlanceReply() }];
    }
    return [];
  }

  function findTargetAtPointer() {
    if (mode !== 'pc' && mode !== 'glance') return null;
    const vr = viewport.getBoundingClientRect();
    if (!vr.width || !vr.height) return null;
    const px = vr.left + ptrX * vr.width;
    const py = vr.top + ptrY * vr.height;
    for (const t of getPointerTargets()) {
      const r = t.el.getBoundingClientRect();
      if (px >= r.left - 8 && px <= r.right + 8 && py >= r.top - 8 && py <= r.bottom + 8) return t;
    }
    return null;
  }

  function renderPointer() {
    if (mode !== 'pc' && mode !== 'glance') return;
    pointerEl.style.left = `${(ptrX * 100).toFixed(2)}%`;
    pointerEl.style.top = `${(ptrY * 100).toFixed(2)}%`;
    if (mode === 'glance' && glanceLoupe) {
      const lx = Math.max(20, Math.min(80, ptrX * 100));
      const ly = Math.max(26, Math.min(76, ptrY * 100));
      glanceLoupe.style.left = `${lx.toFixed(1)}%`;
      glanceLoupe.style.top = `${ly.toFixed(1)}%`;
    }
    const hit = findTargetAtPointer();
    for (const el of [...pcCards, lightboxClose, glanceReply]) {
      el.classList.toggle('is-hover', !!(hit && hit.el === el));
    }
  }

  function triggerGlanceReply() {
    glanceReplied = !glanceReplied;
    glanceReply.textContent = glanceReplied ? 'Reply opened' : 'Reply';
    glanceStatus.textContent = glanceReplied
      ? 'Tapped Reply right through Glance on your trackpad.'
      : 'Drag on the phone trackpad to move the Glance window, or tap Reply.';
  }

  function popRipple() {
    if (mode !== 'pc' && mode !== 'glance') return;
    rippleEl.style.left = `${(ptrX * 100).toFixed(2)}%`;
    rippleEl.style.top = `${(ptrY * 100).toFixed(2)}%`;
    rippleEl.classList.remove('is-pop');
    void rippleEl.offsetWidth;
    rippleEl.classList.add('is-pop');
  }

  function openPcPhoto(id) {
    const item = PC_PHOTOS.find((p) => p.id === id) || PC_PHOTOS[0];
    pcOpenId = item.id;
    lightboxImg.src = item.img;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxSub.textContent = item.sub;
    lightbox.classList.toggle('is-split', !!item.split);
    lightbox.classList.add('is-open');
    renderPointer();
  }

  function closePcPhoto() {
    pcOpenId = null;
    lightbox.classList.remove('is-open');
    renderPointer();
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

  function renderKeysDoc() {
    const lines = docHistory[docHistIdx];
    docLinesEl.innerHTML = '';
    lines.forEach((line, idx) => {
      const div = document.createElement('div');
      div.className = 'try-doc-line';
      if (docSelectAll) div.classList.add('is-all');
      else if (idx === Math.min(1, lines.length - 1)) div.classList.add('is-cur');
      div.textContent = line;
      docLinesEl.appendChild(div);
    });
    savePill.textContent = docSaved ? 'Saved' : 'Unsaved';
    savePill.classList.toggle('is-ok', docSaved);
    findBar.hidden = !docFind;
    docPane.classList.toggle('is-focused', keysFocus === 'doc');
    agentPane.classList.toggle('is-focused', keysFocus === 'agent');
  }

  function pushDoc(nextLines) {
    docHistory = docHistory.slice(0, docHistIdx + 1);
    docHistory.push(nextLines);
    docHistIdx = docHistory.length - 1;
    docSaved = false;
    docSelectAll = false;
  }

  function triggerKeyAction(id) {
    const cur = docHistory[docHistIdx];
    if (id === 'copy') {
      docClipboard = cur[Math.min(1, cur.length - 1)] || 'Ship free beta to testers';
      keysFocus = 'doc';
      keysToast.textContent = 'Copy sent: copied highlighted line.';
    } else if (id === 'paste') {
      const next = [...cur];
      if (next.length < 4) next.push(docClipboard);
      else next[3] = docClipboard;
      pushDoc(next);
      keysFocus = 'doc';
      keysToast.textContent = 'Paste sent: added line to release-notes.md.';
    } else if (id === 'cut') {
      if (cur.length > 1) {
        docClipboard = cur[1];
        pushDoc(cur.filter((_, i) => i !== 1));
      }
      keysFocus = 'doc';
      keysToast.textContent = 'Cut sent: moved line to clipboard.';
    } else if (id === 'all') {
      docSelectAll = !docSelectAll;
      keysFocus = 'doc';
      keysToast.textContent = docSelectAll ? 'Select all sent: whole document selected.' : 'Selection cleared.';
    } else if (id === 'undo') {
      if (docHistIdx > 0) docHistIdx--;
      docSelectAll = false;
      keysFocus = 'doc';
      keysToast.textContent = 'Undo sent: stepped back one edit.';
    } else if (id === 'redo') {
      if (docHistIdx < docHistory.length - 1) docHistIdx++;
      docSelectAll = false;
      keysFocus = 'doc';
      keysToast.textContent = 'Redo sent: restored edit.';
    } else if (id === 'save') {
      docSaved = true;
      keysFocus = 'doc';
      keysToast.textContent = 'Save sent: release-notes.md saved.';
    } else if (id === 'find') {
      docFind = !docFind;
      keysFocus = 'doc';
      keysToast.textContent = docFind ? 'Find opened: 2 matches for "beta".' : 'Find closed.';
    } else if (id === 'switch') {
      keysFocus = keysFocus === 'doc' ? 'agent' : 'doc';
      keysToast.textContent = keysFocus === 'agent' ? 'Last app: switched focus to Agent.' : 'Last app: switched focus to release-notes.md.';
    } else if (id === 'approve') {
      keysFocus = 'agent';
      agentPill.textContent = 'Passed';
      agentPill.className = 'try-agent-pill is-ok';
      agentMsg.textContent = 'Approved. 43 checks passed in 0.4s.';
      keysToast.textContent = 'Approve (Return) sent to coding agent.';
    } else if (id === 'stop') {
      keysFocus = 'agent';
      agentPill.textContent = 'Stopped';
      agentPill.className = 'try-agent-pill is-stop';
      agentMsg.textContent = 'Stopped with Esc. Ready for your next step.';
      keysToast.textContent = 'Stop (Esc) sent to coding agent.';
    } else if (id === 'ctrlc') {
      keysFocus = 'agent';
      agentPill.textContent = 'Waiting';
      agentPill.className = 'try-agent-pill';
      agentMsg.textContent = '^C interrupt sent. Command cancelled cleanly.';
      keysToast.textContent = 'Control C sent to terminal.';
    }
    renderKeysDoc();
  }

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function syncSlides() {
    slideCards.forEach((c, i) => c.classList.toggle('is-active', i === slideIdx));
    slideNum.textContent = `Slide ${slideIdx + 1} of ${slideCards.length}`;
    slideTimerEl.textContent = formatTimer(slideSeconds);
    slideBlackEl.hidden = !slideBlack;
  }

  function startSlideTimer() {
    slideRunning = true;
    if (slideTick) clearInterval(slideTick);
    slideTick = setInterval(() => {
      if (slideRunning && mode === 'slides') {
        slideSeconds++;
        slideTimerEl.textContent = formatTimer(slideSeconds);
      }
    }, 1000);
  }

  function triggerSlideAction(id) {
    if (id === 'next') {
      slideBlack = false;
      slideIdx = (slideIdx + 1) % slideCards.length;
    } else if (id === 'prev') {
      slideBlack = false;
      slideIdx = (slideIdx - 1 + slideCards.length) % slideCards.length;
    } else if (id === 'black') {
      slideBlack = !slideBlack;
    } else if (id === 'start') {
      slideBlack = false;
      slideIdx = 0;
      slideSeconds = 0;
      startSlideTimer();
    } else if (id === 'timer') {
      slideSeconds = 0;
      startSlideTimer();
    } else if (id === 'end') {
      slideRunning = false;
      slideBlack = false;
      slideIdx = 0;
    }
    syncSlides();
  }

  function setMode(next, fromUser = false) {
    mode = next;
    if (next === 'tv') {
      tvPlaying = null;
    } else if (next === 'glance') {
      ptrX = 0.56;
      ptrY = 0.48;
    } else if (next === 'slides' && !slideRunning && fromUser) {
      startSlideTimer();
    }
    syncViews();
    syncTvView();
    renderKeysDoc();
    syncSlides();
    if (fromUser) updateCoach();
  }

  function typeChar(ch) {
    if (mode !== 'tv') setMode('tv', true);
    tvKeyboard = true;
    tvPlaying = null;
    if (ch === 'Backspace') {
      tvQuery = tvQuery.slice(0, -1);
    } else if (ch === 'Enter') {
      const matches = matchingTvIndices();
      if (matches.length) tvPlaying = TV_ITEMS[matches.includes(tvSelectedIdx) ? tvSelectedIdx : matches[0]];
    } else if (ch.length === 1 && tvQuery.length < 18) {
      tvQuery += ch.toLowerCase();
    }
    syncViews();
    syncTvView();
    updateCoach();
  }

  function performClick() {
    popRipple();
    if (mode === 'pc') {
      const hit = findTargetAtPointer();
      if (hit) hit.act();
      else if (pcOpenId) closePcPhoto();
      else openPcPhoto('nebula');
    } else if (mode === 'glance') {
      const hit = findTargetAtPointer();
      if (hit) hit.act();
      else triggerGlanceReply();
    } else if (mode === 'tv') {
      if (tvPlaying) tvPlaying = null;
      else {
        const matches = matchingTvIndices();
        if (matches.length) tvPlaying = TV_ITEMS[matches.includes(tvSelectedIdx) ? tvSelectedIdx : matches[0]];
      }
      syncTvView();
    } else if (mode === 'slides') {
      triggerSlideAction('next');
    }
  }

  function takeControl() {
    if (demoRunning && demoTl) {
      demoTl.pause();
      demoRunning = false;
      touchDot.style.opacity = '0';
      syncPlayBtn();
    }
    userEngaged = true;
  }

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
      { label: 'Done typing', left: 77.5, top: 59.5, w: 18, h: 5.2, act: () => { tvKeyboard = false; syncViews(); syncTvView(); updateCoach(); } }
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

  function buildKeysOverlay() {
    const frag = document.createDocumentFragment();
    for (const k of KEYS_BUTTONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'try-hot-btn';
      b.style.left = `${k.left}%`;
      b.style.top = `${k.top}%`;
      b.style.width = `${k.w}%`;
      b.style.height = `${k.h}%`;
      b.setAttribute('aria-label', k.label);
      b.addEventListener('click', () => {
        takeControl();
        b.classList.add('is-hit');
        setTimeout(() => b.classList.remove('is-hit'), 180);
        triggerKeyAction(k.id);
      });
      frag.appendChild(b);
    }
    keysLayer.appendChild(frag);
  }
  buildKeysOverlay();

  function buildSlidesOverlay() {
    const frag = document.createDocumentFragment();
    for (const s of SLIDES_BUTTONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'try-hot-btn';
      b.style.left = `${s.left}%`;
      b.style.top = `${s.top}%`;
      b.style.width = `${s.w}%`;
      b.style.height = `${s.h}%`;
      b.setAttribute('aria-label', s.label);
      b.addEventListener('click', () => {
        takeControl();
        b.classList.add('is-hit');
        setTimeout(() => b.classList.remove('is-hit'), 180);
        triggerSlideAction(s.id);
      });
      frag.appendChild(b);
    }
    slidesLayer.appendChild(frag);
  }
  buildSlidesOverlay();

  modeBtns.forEach((btn) => btn.addEventListener('click', () => { takeControl(); setMode(btn.dataset.mode, true); }));
  wireTablistKeys(modeBtns, (btn) => { takeControl(); setMode(btn.dataset.mode, true); });
  for (const key of ['keys', 'pc', 'tv']) devBtns[key].addEventListener('click', () => { takeControl(); setMode(key, true); });
  tabBtns.forEach((btn) => btn.addEventListener('click', () => { takeControl(); setMode(btn.dataset.tryTab, true); }));

  let dragId = null;
  let lastX = 0;
  let lastY = 0;
  let totalDist = 0;
  let tvSwipeX = 0;
  let holdTimer = null;
  let laserActive = false;

  function placeLaser(clientX, clientY) {
    const zr = padZone.getBoundingClientRect();
    if (!zr.width || !zr.height) return;
    const fx = Math.max(0.06, Math.min(0.94, (clientX - zr.left) / zr.width));
    const fy = Math.max(0.08, Math.min(0.92, (clientY - zr.top) / zr.height));
    laserEl.style.left = `${(fx * 100).toFixed(1)}%`;
    laserEl.style.top = `${(fy * 100).toFixed(1)}%`;
  }

  padZone.addEventListener('pointerdown', (e) => {
    takeControl();
    dragId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    totalDist = 0;
    tvSwipeX = 0;
    laserActive = false;
    padZone.setPointerCapture(e.pointerId);
    const pr = padZone.parentElement.getBoundingClientRect();
    touchDot.style.left = `${e.clientX - pr.left}px`;
    touchDot.style.top = `${e.clientY - pr.top}px`;
    touchDot.style.opacity = '1';

    if (mode === 'slides') {
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        if (dragId === e.pointerId) {
          laserActive = true;
          slideBlack = false;
          syncSlides();
          placeLaser(lastX, lastY);
          laserEl.classList.add('is-on');
        }
      }, 220);
    }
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

    if (mode === 'slides') {
      if (laserActive || totalDist > 12) {
        laserActive = true;
        slideBlack = false;
        syncSlides();
        placeLaser(e.clientX, e.clientY);
        laserEl.classList.add('is-on');
      }
      return;
    }

    if (mode === 'tv') {
      tvSwipeX += dx;
      if (Math.abs(tvSwipeX) >= 32) {
        const matches = matchingTvIndices();
        if (matches.length) {
          const cur = Math.max(0, matches.indexOf(tvSelectedIdx));
          const step = tvSwipeX > 0 ? 1 : -1;
          tvSelectedIdx = matches[(cur + step + matches.length) % matches.length];
          syncTvView();
        }
        tvSwipeX = 0;
      }
      return;
    }

    const zr = padZone.getBoundingClientRect();
    const scaleX = zr.width ? 1.35 / zr.width : 0.005;
    const scaleY = zr.height ? 1.25 / zr.height : 0.004;
    ptrX = Math.max(0.05, Math.min(0.94, ptrX + dx * scaleX));
    ptrY = Math.max(0.12, Math.min(0.92, ptrY + dy * scaleY));
    renderPointer();
  });

  const endPad = (e) => {
    if (e.pointerId !== dragId) return;
    clearTimeout(holdTimer);
    dragId = null;
    touchDot.style.opacity = '0';
    if (laserActive) {
      laserActive = false;
      laserEl.classList.remove('is-on');
      return;
    }
    if (totalDist < 10) performClick();
  };
  padZone.addEventListener('pointerup', endPad);
  padZone.addEventListener('pointercancel', endPad);

  padZone.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      takeControl();
    }
    if (e.key === 'Enter' || e.key === ' ') { performClick(); return; }
    if (mode === 'slides') {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') triggerSlideAction('next');
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') triggerSlideAction('prev');
      return;
    }
    if (mode === 'tv') {
      const matches = matchingTvIndices();
      if (!matches.length) return;
      const cur = Math.max(0, matches.indexOf(tvSelectedIdx));
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') tvSelectedIdx = matches[(cur + 1) % matches.length];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') tvSelectedIdx = matches[(cur - 1 + matches.length) % matches.length];
      syncTvView();
      return;
    }
    const step = 0.07;
    if (e.key === 'ArrowLeft') ptrX = Math.max(0.05, ptrX - step);
    if (e.key === 'ArrowRight') ptrX = Math.min(0.94, ptrX + step);
    if (e.key === 'ArrowUp') ptrY = Math.max(0.12, ptrY - step);
    if (e.key === 'ArrowDown') ptrY = Math.min(0.92, ptrY + step);
    renderPointer();
  });

  clickBtn.addEventListener('click', () => { takeControl(); performClick(); });
  typeBtn.addEventListener('click', () => { takeControl(); tvKeyboard = true; syncViews(); syncTvView(); updateCoach(); });
  searchBtn.addEventListener('click', () => { takeControl(); tvKeyboard = true; syncViews(); syncTvView(); updateCoach(); });
  tvTypeToggle.addEventListener('click', () => { takeControl(); tvKeyboard = !tvKeyboard; syncViews(); syncTvView(); updateCoach(); });

  pcCards.forEach((c) => c.addEventListener('click', () => { takeControl(); openPcPhoto(c.dataset.photo); }));
  lightboxClose.addEventListener('click', () => { takeControl(); closePcPhoto(); });
  glanceReply.addEventListener('click', () => { takeControl(); triggerGlanceReply(); });
  tvTiles.forEach((t, i) => t.addEventListener('click', () => { takeControl(); tvSelectedIdx = i; tvPlaying = TV_ITEMS[i]; syncTvView(); }));
  tvNowBack.addEventListener('click', () => { takeControl(); tvPlaying = null; syncTvView(); });
  tvSearchBox.addEventListener('click', () => { takeControl(); tvKeyboard = true; syncViews(); syncTvView(); updateCoach(); });

  document.addEventListener('keydown', (e) => {
    if (mode !== 'tv') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const ae = document.activeElement;
    if (ae && ae !== document.body && ae !== document.documentElement) {
      if (ae.matches('a, button, input, textarea, select, summary, [contenteditable], [role="tab"], [role="button"], [role="radio"], [role="link"], [role="application"]')) return;
      if (!root.contains(ae)) return;
    }
    if (e.key === ' ' && (!ae || !root.contains(ae))) return;
    if (e.key === 'Backspace' || e.key === 'Enter' || (e.key.length === 1 && /[a-z0-9 ]/i.test(e.key))) {
      const rect = root.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      e.preventDefault();
      takeControl();
      typeChar(e.key);
    }
  });

  const WORD = 'mountain';
  function syncPlayBtn() {
    playBtn.innerHTML = demoRunning
      ? PAUSE_ICON + '<span>Stop</span>'
      : PLAY_ICON + '<span>Show me</span>';
  }

  function runOneShotDemo() {
    if (demoTl) demoTl.pause();
    demoRunning = true;
    mode = 'tv';
    tvKeyboard = true;
    tvPlaying = null;
    tvQuery = '';
    pcOpenId = null;
    glanceReplied = false;
    glanceReply.textContent = 'Reply';
    ptrX = 0.66;
    ptrY = 0.42;
    agentPill.textContent = 'Waiting';
    agentPill.className = 'try-agent-pill';
    agentMsg.textContent = 'Ready to run 43 checks. Tap Approve or Stop on the phone.';
    closePcPhoto();
    syncViews();
    syncTvView();
    renderKeysDoc();
    syncPlayBtn();
    updateCoach();

    const faceRect = () => padZone.parentElement.getBoundingClientRect();
    const setTouch = (fx, fy, op = 1) => {
      const r = faceRect();
      touchDot.style.left = `${(fx * r.width).toFixed(1)}px`;
      touchDot.style.top = `${(fy * r.height).toFixed(1)}px`;
      touchDot.style.opacity = String(op);
    };

    const keyPts = [
      [0.80, 0.83], [0.85, 0.71], [0.65, 0.71], [0.70, 0.83],
      [0.45, 0.71], [0.11, 0.77], [0.75, 0.71], [0.70, 0.83]
    ];

    demoTl = createTimeline({
      loop: false,
      autoplay: false,
      onUpdate: (s) => {
        const t = s.currentTime;
        if (t < 2450) {
          const idx = Math.floor((t - 250) / 240);
          const count = Math.max(0, Math.min(WORD.length, idx + 1));
          const want = WORD.slice(0, count);
          if (tvQuery !== want) { tvQuery = want; syncTvView(); }
          const pt = keyPts[Math.min(keyPts.length - 1, Math.max(0, idx))];
          setTouch(pt[0], pt[1], t > 200 && t < 2250 ? 1 : 0);
        } else if (t < 4750) {
          const u = Math.max(0, Math.min(1, (t - 2750) / 1450));
          const e = u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2;
          ptrX = 0.66 + (0.50 - 0.66) * e;
          ptrY = 0.42 + (0.68 - 0.42) * e;
          renderPointer();
          setTouch(0.58 - 0.14 * e, 0.36 + 0.12 * e, t > 2750 && t < 4450 ? 1 : 0);
        } else if (t < 7000) {
          setTouch(0.20, 0.62, t > 5850 && t < 6450 ? 1 : 0);
        } else {
          touchDot.style.opacity = '0';
        }
      },
      onComplete: () => {
        demoRunning = false;
        touchDot.style.opacity = '0';
        mode = 'tv';
        tvKeyboard = true;
        tvQuery = 'mountain';
        syncViews();
        syncTvView();
        syncPlayBtn();
        coachEl.textContent = 'Your turn. Type a TV search, or try Trackpad, Glance, Keys, or Slides.';
      }
    });

    demoTl
      .call(() => { mode = 'glance'; syncViews(); }, 2700)
      .call(() => { popRipple(); triggerGlanceReply(); }, 4350)
      .call(() => { mode = 'keys'; syncViews(); renderKeysDoc(); }, 5500)
      .call(() => { triggerKeyAction('approve'); }, 6050)
      .add({}, { duration: 1 }, 7400);

    demoTl.play();
  }

  playBtn.addEventListener('click', () => {
    if (demoRunning) { takeControl(); updateCoach(); }
    else { userEngaged = false; runOneShotDemo(); }
  });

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
    }, { threshold: 0.25 });
    io.observe(root);
  }

  darkMQ.addEventListener('change', () => { screenImg.src = phoneAssetFor(); });

  syncViews();
  syncTvView();
  renderKeysDoc();
  syncSlides();
  syncPlayBtn();
  updateCoach();

  const reqMode = new URLSearchParams(location.search).get('mode');
  if (reqMode && ['tv', 'pc', 'glance', 'keys', 'slides'].includes(reqMode)) {
    takeControl();
    setMode(reqMode, true);
  }
}

// 6-Domain Interactive Feature Explorer
function initFeatureExplorer(root) {
  const tabs = [...root.querySelectorAll('.exp-tab')];
  const subPills = root.querySelector('[data-exp-subpills]');
  const platformsEl = root.querySelector('[data-exp-platforms]');
  const frameEl = root.querySelector('[data-exp-frame]');
  const imgEl = root.querySelector('[data-exp-img]');
  const captionEl = root.querySelector('[data-exp-caption]');
  const transportEl = root.querySelector('[data-exp-transport]');
  if (!tabs.length || !imgEl) return;

  let curKey = 'input';
  let curViewIdx = 0;

  function renderView() {
    const domain = EXPLORER_DOMAINS[curKey] || EXPLORER_DOMAINS.input;
    const view = domain.views[curViewIdx] || domain.views[0];
    frameEl.dataset.expFrame = view.frame;
    imgEl.src = isDark() ? view.dark : view.light;
    imgEl.alt = view.alt;
    captionEl.textContent = view.caption;
    transportEl.textContent = domain.transport;

    for (const btn of subPills.querySelectorAll('.exp-sub-btn')) {
      const active = Number(btn.dataset.idx) === curViewIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  function selectDomain(key) {
    curKey = key;
    curViewIdx = 0;
    const domain = EXPLORER_DOMAINS[key] || EXPLORER_DOMAINS.input;

    tabs.forEach((t) => {
      const on = t.dataset.exp === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });

    subPills.innerHTML = '';
    domain.views.forEach((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'exp-sub-btn';
      b.dataset.idx = String(i);
      b.textContent = v.label;
      b.addEventListener('click', () => {
        curViewIdx = i;
        renderView();
      });
      subPills.appendChild(b);
    });

    platformsEl.innerHTML = '';
    for (const p of domain.platforms) {
      const span = document.createElement('span');
      span.className = 'exp-plat-tag';
      span.textContent = p;
      platformsEl.appendChild(span);
    }

    renderView();
  }

  tabs.forEach((t) => {
    t.addEventListener('click', () => selectDomain(t.dataset.exp));
  });
  wireTablistKeys(tabs, (t) => selectDomain(t.dataset.exp), true);

  darkMQ.addEventListener('change', renderView);
  selectDomain('input');

  const reqExp = new URLSearchParams(location.search).get('exp');
  if (reqExp && EXPLORER_DOMAINS[reqExp]) selectDomain(reqExp);
}

// Glance vs Full Screen showcase toggle
function initScreenToggle(root) {
  const pills = [...root.querySelectorAll('[data-scr]')];
  const panels = [...root.querySelectorAll('[data-scr-panel]')];
  if (!pills.length) return;

  function show(id) {
    pills.forEach((p) => {
      const on = p.dataset.scr === id;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-selected', String(on));
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.scrPanel !== id;
    });
  }

  pills.forEach((p) => p.addEventListener('click', () => show(p.dataset.scr)));
  wireTablistKeys(pills, (p) => show(p.dataset.scr));
  show('glance');
}

// Pressable sideways Game Pad + 6-layout switcher
function initGamePad(root) {
  const layer = root.querySelector('.pad-hotspots');
  const readout = root.querySelector('[data-pad-readout]');
  const chips = [...root.querySelectorAll('.pad-chip')];
  if (!layer || !readout) return;

  let activePad = 'standard';

  const frag = document.createDocumentFragment();
  for (const spot of PAD_HOTSPOTS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pad-hit';
    b.style.left = `${spot.left}%`;
    b.style.top = `${spot.top}%`;
    b.style.width = `${spot.w}%`;
    b.style.height = `${spot.h}%`;
    b.setAttribute('aria-label', spot.label);
    b.addEventListener('click', () => {
      b.classList.add('is-pressed');
      setTimeout(() => b.classList.remove('is-pressed'), 180);
      readout.textContent = `Standard pad: ${spot.label} pressed.`;
    });
    frag.appendChild(b);
  }
  layer.appendChild(frag);

  const selectChip = (chip) => {
    activePad = chip.dataset.pad;
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-selected', String(on));
    });
    readout.textContent = PAD_DESCRIPTIONS[activePad] || PAD_DESCRIPTIONS.standard;
  };
  chips.forEach((chip) => chip.addEventListener('click', () => selectChip(chip)));
  wireTablistKeys(chips, selectChip);
}

// Home 10-color Stick switcher
function initHomeStick(root) {
  const group = root.querySelector('[data-home-stick-colors]');
  const img = root.querySelector('#home-stick-img');
  const label = root.querySelector('#home-stick-color');
  if (!group || !img) return;

  const radios = [...group.querySelectorAll('[role="radio"]')];
  const preloaded = new Set();

  function preloadAll() {
    for (const c of STICK_COLORS) {
      if (preloaded.has(c.id)) continue;
      preloaded.add(c.id);
      const im = new Image();
      im.src = c.img;
    }
  }

  function select(idx, moveFocus = false) {
    const c = STICK_COLORS[idx];
    if (!c) return;
    img.src = c.img;
    img.alt = `Handspan Stick in ${c.name}, rendered from our design files, showing pairing code 472 913 on its small screen`;
    if (label) label.textContent = c.name;
    radios.forEach((btn, i) => {
      const active = i === idx;
      btn.setAttribute('aria-checked', String(active));
      btn.tabIndex = active ? 0 : -1;
    });
    if (moveFocus) radios[idx].focus();
  }

  radios.forEach((btn, idx) => {
    btn.addEventListener('pointerenter', preloadAll, { once: true });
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
}

// ISO/IEC 18004 Version 2-L QR SVG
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
const explorer = document.querySelector('[data-feature-explorer]');
if (explorer) initFeatureExplorer(explorer);
const screenToggle = document.querySelector('[data-screen-toggle]');
if (screenToggle) initScreenToggle(screenToggle);
const gamePad = document.querySelector('[data-game-pad]');
if (gamePad) initGamePad(gamePad);
const homeStick = document.querySelector('[data-home-stick]');
if (homeStick) initHomeStick(homeStick);
initPageHelpers();
