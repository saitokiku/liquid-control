// Handspan Home & Get interactive physics module (Anime.js v4.5.0).
// Powers all 7 signature set-pieces:
// 1. Hero Kinetic Workbench (#try): spring mode rail, optical link pulse, live 2.2x Glance mirror, Keys, Slides, 1-shot demo.
// 2. TBWA Six Remotes Collapse Into One Glass (#collapse): normal-flow onScroll + svg.createDrawable convergence.
// 3. 6-Domain Feature Studio (#everything): GPU FLIP portrait/landscape morph + optical platform bus (rooms default).
// 4. Interactive Glance & Full-Screen Studio (#screen): live 2.2x spring optical magnifier + 90deg flip.
// 5. Tactile Liquid-Glass Game Pad (#play): dual draggable spring thumbsticks, live sentence-case HUD, 6 layouts.
// 6. Handspan Stick Studio (#stick): 10-color spring studio plinth + Flash infrared wave.
// 7. Local-Only Privacy Signal Shield (#private): looped encrypted room pulses + 0-byte barrier.

import {
  animate,
  createTimeline,
  createAnimatable,
  onScroll,
  stagger,
  svg,
  createScope,
  utils,
  DARK_MQ,
  REDUCE_MQ,
  isDark,
  isReduced,
  SPRING,
  observeInView,
  wireTablistKeys,
  createImageCrossfader,
  fireOpticalPulse,
  pulseTap,
  attachStudioTilt,
  fireIrWave,
  initStickColorStudio,
  initPageHelpers
} from './physics.js';

const PAUSE_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2.5" width="3.5" height="11" rx="1"/><rect x="9.5" y="2.5" width="3.5" height="11" rx="1"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 2.6c0-.6.65-.95 1.15-.65l8.1 5.4c.45.3.45 1 0 1.3l-8.1 5.4c-.5.3-1.15-.05-1.15-.65V2.6z"/></svg>';

const BAR_SLOTS = {
  tv: { keys: { left: 4, width: 13 }, pc: { left: 17.5, width: 12.5 }, tv: { left: 44, width: 52 } },
  pc: { keys: { left: 4, width: 13 }, pc: { left: 18, width: 49 }, tv: { left: 83, width: 13 } },
  glance: { keys: { left: 4, width: 52 }, pc: { left: 68, width: 13 }, tv: { left: 83, width: 13 } },
  keys: { keys: { left: 4, width: 49 }, pc: { left: 56, width: 13 }, tv: { left: 83, width: 13 } },
  slides: { keys: { left: 4, width: 49 }, pc: { left: 56, width: 13 }, tv: { left: 83, width: 13 } }
};

const MODE_META = {
  tv: { color: 'var(--tv)', dev: 'Living Room TV', via: 'Home Wi-Fi' },
  pc: { color: 'var(--pc)', dev: 'Work PC', via: 'Bluetooth' },
  glance: { color: 'var(--stick)', dev: 'Windows, Mac, Linux', via: 'Local Wi-Fi' },
  keys: { color: 'var(--mac)', dev: 'Mac', via: 'Bluetooth' },
  slides: { color: 'var(--edge-strong)', dev: 'Room screen', via: 'Bluetooth' }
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

const GLANCE_THREADS = [
  {
    sender: 'Print shop',
    subject: 'Your proof is ready',
    greeting: 'Hello,',
    body: 'Your matte poster proof is on the front table. Stop by before five if the color looks right.',
    question: 'Ready to print the full run?',
    cta: 'Approve proof'
  },
  {
    sender: 'Travel desk',
    subject: 'Train times for Monday',
    greeting: 'Hello,',
    body: 'The 8:12 is full. The 8:42 still has seats together and gets in at 11:05, in time for your 11:30.',
    question: 'Shall I book the 8:42?',
    cta: 'Reply'
  },
  {
    sender: 'Library',
    subject: 'Two books due soon',
    greeting: 'Hello,',
    body: 'Your hold shelf has one waiting pickup and two books due Thursday afternoon.',
    question: 'Renew both for another week?',
    cta: 'Renew'
  },
  {
    sender: 'Hardware store',
    subject: 'Order on its way',
    greeting: 'Hello,',
    body: 'Your parcel left the local depot this morning and is set to arrive between two and four.',
    question: 'Leave it inside the porch?',
    cta: 'Confirm'
  }
];

const PAD_BUTTONS = [
  { id: 'lt', label: 'Left trigger', left: 8, top: 2, w: 15, h: 13 },
  { id: 'rt', label: 'Right trigger', left: 76.5, top: 2, w: 15, h: 13 },
  { id: 'lb', label: 'Left bumper', left: 8, top: 19, w: 15, h: 13 },
  { id: 'rb', label: 'Right bumper', left: 76.5, top: 19, w: 15, h: 13 },
  { id: 'dpad', label: 'D-pad', left: 28, top: 59, w: 16, h: 35 },
  { id: 'select', label: 'Select', left: 37, top: 20, w: 8, h: 12 },
  { id: 'home', label: 'Home', left: 46.5, top: 20, w: 7, h: 12 },
  { id: 'start', label: 'Start', left: 54, top: 20, w: 8, h: 12 },
  { id: 'y', label: 'Y button', left: 75, top: 35, w: 7.5, h: 16 },
  { id: 'x', label: 'X button', left: 69, top: 49, w: 7.5, h: 16 },
  { id: 'b', label: 'B button', left: 81.5, top: 49, w: 7.5, h: 16 },
  { id: 'a', label: 'A button', left: 75, top: 62.5, w: 7.5, h: 16 }
];

const PAD_STICK_SPECS = {
  left: { label: 'Left stick', left: 19.0, top: 51.0, w: 12.8, h: 27.8 },
  right: { label: 'Right stick', left: 59.9, top: 74.6, w: 15.4, h: 33.5 }
};

const PAD_DESCRIPTIONS = {
  standard: 'Standard pad: drag either thumbstick or tap any glass button to feel it spring back.',
  racing: 'Racing layout: tilt steering with wide gas and brake paddles (Standard pad shown above).',
  retro: 'Retro layout: crisp D-pad and classic face buttons with generous spacing (Standard pad shown above).',
  arcade: 'Arcade layout: large stick paired with a six-button row (Standard pad shown above).',
  motion: 'Motion layout: aim by moving your phone, with a smooth edge slider trigger (Standard pad shown above).',
  keyboard: 'Keyboard layout: sends arrow and letter keys over Bluetooth for Mac and iPad (Standard pad shown above).'
};

// 6-Domain Feature Studio catalog (Lock #2: `rooms` default, everyday-first order)
const EXPLORER_DOMAINS = {
  rooms: {
    accent: 'var(--tv)',
    platforms: ['iPhone', 'Android', 'Apple Watch', 'Home Wi-Fi'],
    transport: 'Finds TVs, speakers, and projectors directly on your home Wi-Fi with no cloud account.',
    views: [
      {
        label: 'Swipe pad',
        frame: 'portrait',
        light: 'assets/s-tv-light.webp',
        dark: 'assets/s-tv-dark.webp',
        alt: 'Handspan TV remote with swipe pad, power, input, search, mute, volume, voice, Back, and Home',
        caption: 'Swipe to browse with power, input, search, and mute in the corners, plus full keyboard and voice search.'
      },
      {
        label: 'Arrow buttons',
        frame: 'portrait',
        light: 'assets/s-tv-buttons-light.webp',
        dark: 'assets/s-tv-buttons-dark.webp',
        alt: 'Handspan TV remote switched to classic directional arrow buttons and OK center button',
        caption: 'Prefer classic clicks? Switch the TV pad to tactile directional arrows and an OK center button in one tap.'
      },
      {
        label: 'Living room',
        frame: 'scene',
        light: 'assets/scene-tv-on.webp',
        dark: 'assets/scene-tv-on.webp',
        alt: 'A living room television showing the Carina Nebula',
        caption: 'Controls Google TV, Android TV, LG, Samsung, Roku, Sonos, Google speakers, and Wi-Fi projectors.'
      }
    ]
  },
  input: {
    accent: 'var(--pc)',
    platforms: ['iPhone', 'Android', 'Mac', 'Windows', 'Linux', 'Tablets'],
    transport: 'Direct Bluetooth with nothing installed. Optional desktop helper adds universal Unicode typing.',
    views: [
      {
        label: 'Trackpad',
        frame: 'portrait',
        light: 'assets/s-trackpad-light.webp',
        dark: 'assets/s-trackpad-dark.webp',
        alt: 'Handspan iPhone trackpad connected to Gaming PC with Trackpad, Keys, Controller, Type, voice, Click, and Right-click',
        caption: 'Glide with one finger, tap to click, scroll with two fingers, or hold the mic to dictate on device.'
      },
      {
        label: 'Device switcher',
        frame: 'portrait',
        light: 'assets/s-menu-light.webp',
        dark: 'assets/s-menu-dark.webp',
        alt: 'Handspan device menu listing Mac, Work PC, iPad, and Living Room TV',
        caption: 'Tap any device at the top bar to move your trackpad, keyboard, and voice straight to it.'
      },
      {
        label: 'Saved logins',
        frame: 'portrait',
        light: 'assets/s-password-pc-light.webp',
        dark: 'assets/s-password-pc-dark.webp',
        alt: 'Handspan password sheet typing saved logins straight to Work PC',
        caption: 'Type saved logins from AutoFill directly as key presses into a computer, never sent to TVs.'
      },
      {
        label: 'Slides',
        frame: 'portrait',
        light: 'assets/s-slides-light.webp',
        dark: 'assets/s-slides-dark.webp',
        alt: 'Handspan Slides remote with Start show, timer, touch pad, Previous, Black screen, and Next',
        caption: 'Tap anywhere on the pad for the next slide, hold to shine a pointer, or black out the screen.'
      }
    ]
  },
  screen: {
    accent: 'var(--stick)',
    platforms: ['iPhone', 'Android', 'Mac', 'Windows', 'Linux'],
    transport: 'Encrypted local Wi-Fi via the optional Mac, Windows, or Linux helper (coming with the launch version).',
    views: [
      {
        label: 'Glance',
        frame: 'portrait',
        light: 'assets/s-glance-light.webp',
        dark: 'assets/s-glance-dark.webp',
        alt: 'Glance live magnified view inside the Handspan trackpad showing a Reply button under the pointer',
        caption: 'Glance puts a live magnified window around your pointer inside the trackpad so tiny buttons stay easy to hit.'
      },
      {
        label: 'Full screen',
        frame: 'landscape',
        light: 'assets/s-see-screen.webp',
        dark: 'assets/s-see-screen.webp',
        alt: 'Full computer screen viewed inside Handspan on iPhone with Close, Type, voice, Keys, and Touch controls',
        caption: 'Flip sideways to see the whole desktop, tap, pinch to zoom, type, send files, or sign a page.'
      }
    ]
  },
  keys: {
    accent: 'var(--mac)',
    platforms: ['iPhone', 'Android', 'Apple Watch', 'Mac', 'Windows', 'Linux'],
    transport: 'Runs over Bluetooth, desktop helper, or Stick. Live SSH terminal connects over your own network.',
    views: [
      {
        label: 'Coding agents',
        frame: 'portrait',
        light: 'assets/s-keys-agent-light.webp',
        dark: 'assets/s-keys-agent-dark.webp',
        alt: 'Handspan coding agent key pad with 1, 2, 3, Control C, Mode, Send, Yes, Stop, and Approve',
        caption: 'Large hold-to-press keys built for coding agents: Approve, Stop, Yes, Send, Mode, Control C, and 1 2 3.'
      },
      {
        label: 'Everyday keys',
        frame: 'portrait',
        light: 'assets/s-keys-everyday-light.webp',
        dark: 'assets/s-keys-everyday-dark.webp',
        alt: 'Handspan Everyday shortcut keys with Copy, Paste, Cut, Undo, Redo, Save, Find, and agent row',
        caption: 'Ready sets for Everyday, Browse, Media, Slides, Mac, Windows, and Numbers fold up when you need them.'
      },
      {
        label: 'Customize keys',
        frame: 'portrait',
        light: 'assets/s-keys-customize-light.webp',
        dark: 'assets/s-keys-customize-dark.webp',
        alt: 'Handspan Customize key set sheet to add keys, change key size, and reorder shortcuts',
        caption: 'Build your own keys that type text, press shortcuts, or open apps and websites, and share sets as files.'
      }
    ]
  },
  games: {
    accent: 'var(--mac)',
    platforms: ['iPhone', 'Android', 'Windows', 'Linux', 'Mac', 'Stick'],
    transport: 'Pairs to Windows and Linux PCs as a Bluetooth controller with nothing installed, or through the Stick.',
    views: [
      {
        label: 'Six pad cards',
        frame: 'portrait',
        light: 'assets/s-controller-card-light.webp',
        dark: 'assets/s-controller-card-dark.webp',
        alt: 'Handspan Controller layout picker showing Standard, Racing, Retro, Arcade, Motion, and Keyboard pads',
        caption: 'Choose Standard, Racing, Retro, Arcade, Motion, or Keyboard, then drag or resize any control.'
      },
      {
        label: 'Standard pad',
        frame: 'landscape',
        light: 'assets/s-play-light.webp',
        dark: 'assets/s-play-dark.webp',
        alt: 'Handspan Standard game pad held sideways on iPhone with twin sticks, D-pad, triggers, bumpers, and A B X Y buttons',
        caption: 'Turn sideways for a full-screen glass pad over Bluetooth with custom button sizing and crisp haptics.'
      },
      {
        label: 'Real controller',
        frame: 'portrait',
        light: 'assets/s-pass-through-dark.webp',
        dark: 'assets/s-pass-through-dark.webp',
        alt: 'Handspan hardware game controller passthrough screen showing live sticks and buttons',
        caption: 'Attach or pair your own physical controller and route its sticks and buttons straight through Handspan.'
      }
    ]
  },
  watch: {
    accent: 'var(--pc)',
    platforms: ['iPhone', 'Apple Watch', 'Android', 'Home Assistant'],
    transport: 'Works from your wrist, Lock Screen, Control Center, Siri, and your local Home Assistant.',
    views: [
      {
        label: 'Agent keys',
        frame: 'watch',
        light: 'assets/s-watch-agent.webp',
        dark: 'assets/s-watch-agent.webp',
        alt: 'Handspan Apple Watch coding agent screen with Approve, Stop, Yes, Send, and Talk controls',
        caption: 'Approve or stop coding agents straight from your wrist with hold-to-press Watch buttons and Talk.'
      },
      {
        label: 'TV remote',
        frame: 'watch',
        light: 'assets/s-watch-tv.webp',
        dark: 'assets/s-watch-tv.webp',
        alt: 'Handspan Apple Watch Living Room TV remote with swipe surface, playback, volume, and Talk',
        caption: 'Swipe the watch face, turn the Digital Crown for volume, or tap Talk to search your TV.'
      },
      {
        label: 'Mac pad',
        frame: 'watch',
        light: 'assets/s-watch-mac.webp',
        dark: 'assets/s-watch-mac.webp',
        alt: 'Handspan Apple Watch Mac trackpad screen with Click, Right-click, and voice controls',
        caption: 'Nudge the Mac pointer, click, or dictate text from across the room without reaching for your phone.'
      },
      {
        label: 'Add device',
        frame: 'portrait',
        light: 'assets/s-add-light.webp',
        dark: 'assets/s-add-dark.webp',
        alt: 'Handspan Add a device sheet listing Mac, Windows PC, Linux, iPad, Android tablet, Smart TV, and Apple TV',
        caption: 'Add computers, tablets, TVs, speakers, projectors, and Home Assistant rooms in one guided flow.'
      }
    ]
  }
};

// =============================================================================
// SET-PIECE 1: Hero Kinetic Workbench (#try)
// =============================================================================
function initTryWorkbench(root) {
  const viewport = root.querySelector('.try-viewport');
  const screenGlint = root.querySelector('[data-try-glint], .try-screen-glint');
  const screenImgA = root.querySelector('[data-try-screen-a], .try-screen-img');
  const screenImgB = root.querySelector('[data-try-screen-b]');
  const padZone = root.querySelector('[data-try-pad], .try-pad-zone');
  const clickBtn = root.querySelector('.try-click-btn');
  const micBtn = root.querySelector('[data-try-mic], .try-mic-btn');
  const voiceToast = root.querySelector('[data-try-voice], .try-voice-toast');
  const voiceText = voiceToast?.querySelector('[data-try-voice-text], .try-voice-text');
  const voiceBars = voiceToast ? [...voiceToast.querySelectorAll('.try-voice-bars i')] : [];
  const typeBtn = root.querySelector('.try-type-btn');
  const searchBtn = root.querySelector('.try-search-btn');
  const tabBtns = [...root.querySelectorAll('.try-tab-btn')];
  const kbLayer = root.querySelector('.try-kb-layer');
  const kbFieldText = root.querySelector('.try-kb-field-text');
  const kbKeysEl = root.querySelector('[data-try-tv-keys], .try-kb-keys');
  const keysLayer = root.querySelector('[data-try-keys-grid], .try-keys-layer');
  const slidesLayer = root.querySelector('[data-try-slides-grid], .try-slides-layer');
  const touchDot = root.querySelector('[data-try-touch-dot], .try-touch-dot');
  const pointerEl = root.querySelector('[data-try-pointer], .try-pointer');
  const rippleEl = root.querySelector('[data-try-ripple], .try-ripple');
  const coachEl = root.querySelector('[data-try-coach], .try-coach');
  const playBtn = root.querySelector('[data-try-demo], .round-ctrl');
  const tvTypeToggle = root.querySelector('[data-try-tv-toggle], .try-input-btn');
  const modeList = root.querySelector('.try-modes');
  const modePill = root.querySelector('[data-try-pill], .try-mode-pill');
  const modeBtns = [...root.querySelectorAll('[data-try-mode], .try-mode-btn')];
  const views = [...root.querySelectorAll('[data-try-view], .try-view')];
  const linkPulse = root.querySelector('[data-try-link-pulse]');
  const linkLabel = root.querySelector('[data-try-link-label]');
  const devBtns = {
    keys: root.querySelector('[data-try-dev="keys"]'),
    pc: root.querySelector('[data-try-dev="pc"]'),
    tv: root.querySelector('[data-try-dev="tv"]')
  };

  if (!viewport || !screenImgA || !padZone) return;

  const swapPhoneScreen = createImageCrossfader(screenImgA, screenImgB);
  const modeOfBtn = (b) => b.dataset.tryMode || b.dataset.mode;
  const modeOfView = (v) => v.dataset.tryView || v.dataset.view;

  // Work PC Photos refs
  const pcCards = [...root.querySelectorAll('.try-photo-card')];
  const lightbox = root.querySelector('.try-lightbox, [data-pc-lightbox]');
  const lightboxImg = lightbox?.querySelector('img');
  const lightboxTitle = lightbox?.querySelector('.try-lightbox-title');
  const lightboxSub = lightbox?.querySelector('.try-lightbox-sub');
  const lightboxClose = lightbox?.querySelector('[data-pc-close]');

  // Glance refs (desktop + live 2.2x phone mirror)
  const glanceDesk = root.querySelector('.try-glance-desk, [data-glance-desk]');
  const glanceMailWin = root.querySelector('.try-mail-win');
  const glanceItems = [...root.querySelectorAll('.try-mail-item, [data-glance-mail]')];
  const glanceLoupe = root.querySelector('[data-glance-loupe]');
  const glanceReply = root.querySelector('[data-glance-reply]');
  const glanceStatus = root.querySelector('[data-glance-status]');
  const phoneGlanceBox = root.querySelector('[data-try-phone-glance], .try-phone-glance');
  const phoneGlanceMirror = root.querySelector('[data-try-glance-mirror]');

  // Living Room TV refs
  const tvSearchBox = root.querySelector('.try-tv-search, [data-tv-search]');
  const tvQueryEl = root.querySelector('.try-tv-query, [data-tv-query]');
  const tvPhEl = root.querySelector('.try-tv-ph, [data-tv-ph]');
  const tvCountEl = root.querySelector('.try-tv-count, [data-tv-count]');
  const tvTiles = [...root.querySelectorAll('.try-tv-tile, [data-tv-idx]')];
  const tvNow = root.querySelector('.try-tv-now, [data-tv-now]');
  const tvNowImg = tvNow?.querySelector('img');
  const tvNowTitle = tvNow?.querySelector('strong');
  const tvNowSub = tvNow?.querySelector('span');
  const tvNowBack = tvNow?.querySelector('[data-tv-back]');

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
  const slideCards = [...root.querySelectorAll('.try-slide-card, [data-slide]')];
  const slideNum = root.querySelector('[data-slide-num]');
  const slideTimerEl = root.querySelector('[data-slide-timer]');
  const slideBlackEl = root.querySelector('[data-slide-black]');
  const laserEl = root.querySelector('[data-slide-laser]');

  // GPU animatables for pointer, loupe, phone 2.2x mirror, laser, and touch dot
  if (pointerEl) {
    pointerEl.style.left = '0px';
    pointerEl.style.top = '0px';
  }
  if (touchDot) {
    touchDot.style.left = '0px';
    touchDot.style.top = '0px';
  }
  if (laserEl) {
    laserEl.style.left = '0px';
    laserEl.style.top = '0px';
  }

  const pointerAnim = pointerEl ? createAnimatable(pointerEl, { x: 48, y: 48, ease: 'out(3)' }) : null;
  const loupeAnim = glanceLoupe ? createAnimatable(glanceLoupe, { x: 88, y: 88, ease: 'out(3)' }) : null;
  const mirrorAnim = phoneGlanceMirror ? createAnimatable(phoneGlanceMirror, { x: 88, y: 88, ease: 'out(3)' }) : null;
  const laserAnim = laserEl ? createAnimatable(laserEl, { x: 85, y: 85, ease: 'out(3)' }) : null;

  // State
  let mode = 'tv';
  let tvKeyboard = true;
  let tvQuery = 'mountain';
  let tvSelectedIdx = 0;
  let tvPlaying = null;
  let pcOpenId = null;
  let ptrX = 0.56;
  let ptrY = 0.54;
  let glanceThreadIdx = 1;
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
  let lastPhoneSrc = '';

  function pulseLink(customMode) {
    const info = MODE_META[customMode || mode] || MODE_META.tv;
    fireOpticalPulse(linkPulse, info.color, 300);
    if (screenGlint && !isReduced()) {
      screenGlint.style.setProperty('--glint-color', info.color);
      utils.remove(screenGlint);
      animate(screenGlint, { opacity: [0, 0.78, 0], duration: 360, ease: 'out(3)' });
    }
  }

  function syncModePill(immediate = false) {
    if (!modePill || !modeList) return;
    const activeBtn = modeBtns.find((b) => modeOfBtn(b) === mode);
    if (!activeBtn) return;
    const x = activeBtn.offsetLeft;
    const w = activeBtn.offsetWidth;
    if (!w) return;
    modePill.style.width = `${w}px`;
    modeList.dataset.pillReady = '';
    if (immediate || isReduced()) {
      utils.remove(modePill);
      modePill.style.transform = `translateX(${x}px)`;
    } else {
      utils.remove(modePill);
      animate(modePill, { x, ease: SPRING.tab() });
    }
  }

  function syncLinkLabel() {
    if (!linkLabel) return;
    const info = MODE_META[mode] || MODE_META.tv;
    const spans = linkLabel.querySelectorAll('span');
    if (spans.length >= 2) {
      spans[0].textContent = info.dev;
      spans[1].textContent = info.via;
    } else {
      linkLabel.textContent = `${info.dev}, ${info.via}`;
    }
  }

  function coachForMode() {
    if (demoRunning) return 'Playing once. Touch the phone any time.';
    if (mode === 'tv') {
      return tvKeyboard
        ? 'Type on your keyboard or tap keys on the phone to search the TV.'
        : 'Drag the swipe pad to pick a scene, tap the mic to speak, or tap Type.';
    }
    if (mode === 'pc') return 'Drag the trackpad to move, tap to open a photo, or tap the mic to speak.';
    if (mode === 'glance') return 'Drag on the Glance trackpad to aim the lens, or tap the mic to reply by voice.';
    if (mode === 'keys') return 'Tap Copy, Save, Undo, Approve, or the mic for spoken code words.';
    return 'Tap the pad for the next slide. Press and hold the pad to point.';
  }

  function updateCoach() {
    if (coachEl) coachEl.textContent = coachForMode();
  }

  function phoneAssetFor() {
    const theme = isDark() ? 'dark' : 'light';
    if (mode === 'tv') return tvKeyboard ? `assets/s-composer-tv-${theme}.webp` : `assets/s-tv-${theme}.webp`;
    if (mode === 'pc') return `assets/s-pc-${theme}.webp`;
    if (mode === 'glance') return `assets/s-glance-${theme}.webp`;
    if (mode === 'keys') return `assets/s-keys-everyday-${theme}.webp`;
    return `assets/s-slides-${theme}.webp`;
  }

  function syncGlanceMirrorDOM() {
    if (!phoneGlanceMirror || !glanceMailWin) return;
    const clone = glanceMailWin.cloneNode(true);
    clone.removeAttribute('data-glance-mail');
    clone.style.width = '100%';
    clone.style.height = '100%';
    clone.style.margin = '0';
    for (const el of clone.querySelectorAll('[id], [data-glance-reply], [data-glance-item]')) {
      el.removeAttribute('id');
      el.removeAttribute('data-glance-reply');
      el.removeAttribute('data-glance-item');
      el.setAttribute('tabindex', '-1');
    }
    phoneGlanceMirror.innerHTML = '';
    const scaler = document.createElement('div');
    scaler.className = 'try-glance-scale';
    scaler.appendChild(clone);
    phoneGlanceMirror.appendChild(scaler);
    updateGlanceMirrorTransform(true);
  }

  function updateGlanceMirrorTransform(immediate = false) {
    if (mode !== 'glance' || !phoneGlanceBox || !phoneGlanceMirror || !glanceDesk) return;
    const targetNode = glanceMailWin || glanceDesk;
    const mr = targetNode.getBoundingClientRect();
    const ar = phoneGlanceBox.getBoundingClientRect();
    const vr = viewport.getBoundingClientRect();
    if (!mr.width || !mr.height || !ar.width || !ar.height || !vr.width) return;

    const scaler = phoneGlanceMirror.firstElementChild;
    const clone = scaler?.firstElementChild;
    if (!scaler || !clone) return;
    const mirrorScale = utils.clamp((ar.width / mr.width) * 4.8, 1.38, 2.15);
    // Match outer scaler width to live .try-viewport so every cqw font/padding resolves identically to desktop
    scaler.style.position = 'relative';
    scaler.style.width = `${vr.width}px`;
    scaler.style.height = `${vr.height}px`;
    scaler.style.containerType = 'inline-size';
    scaler.style.color = '#111216';
    scaler.style.background = 'transparent';
    scaler.style.transformOrigin = '0 0';
    scaler.style.transform = `scale(${mirrorScale.toFixed(4)})`;

    clone.style.position = 'absolute';
    clone.style.left = '0';
    clone.style.top = '0';
    clone.style.width = `${mr.width}px`;
    clone.style.height = `${mr.height}px`;
    clone.style.margin = '0';

    const mx = utils.clamp((vr.left + ptrX * vr.width) - mr.left, mr.width * 0.06, mr.width * 0.94);
    const my = utils.clamp((vr.top + ptrY * vr.height) - mr.top, mr.height * 0.06, mr.height * 0.94);

    const minTx = ar.width - mr.width * mirrorScale;
    const minTy = ar.height - mr.height * mirrorScale;
    const rawTx = ar.width * 0.5 - mx * mirrorScale;
    const rawTy = ar.height * 0.5 - my * mirrorScale;
    const tx = minTx < 0 ? utils.clamp(rawTx, minTx, 0) : rawTx;
    const ty = minTy < 0 ? utils.clamp(rawTy, minTy, 0) : rawTy;

    if (immediate || isReduced() || !mirrorAnim) {
      if (mirrorAnim) { mirrorAnim.x(tx, 0); mirrorAnim.y(ty, 0); }
      else phoneGlanceMirror.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
    } else {
      mirrorAnim.x(tx);
      mirrorAnim.y(ty);
    }
  }

  function applyGlanceThread(idx, resetReply = true) {
    glanceThreadIdx = idx;
    if (resetReply) glanceReplied = false;
    const t = GLANCE_THREADS[idx] || GLANCE_THREADS[1];
    glanceItems.forEach((item, i) => item.classList.toggle('is-sel', i === idx));
    const bodyEl = glanceMailWin?.querySelector('.try-mail-body');
    if (bodyEl) {
      const strong = bodyEl.querySelector('strong');
      const ps = bodyEl.querySelectorAll('p');
      if (strong) strong.textContent = t.subject;
      if (ps[0]) ps[0].textContent = t.greeting;
      if (ps[1]) ps[1].textContent = t.body;
      if (ps[2]) ps[2].textContent = t.question;
    }
    if (glanceReply) glanceReply.textContent = glanceReplied ? `${t.cta} sent` : t.cta;
    syncGlanceMirrorDOM();
  }

  function triggerGlanceReply() {
    const t = GLANCE_THREADS[glanceThreadIdx] || GLANCE_THREADS[1];
    glanceReplied = !glanceReplied;
    if (glanceReply) {
      glanceReply.textContent = glanceReplied ? `${t.cta} sent` : t.cta;
      pulseTap(glanceReply);
    }
    if (glanceStatus) {
      glanceStatus.textContent = glanceReplied
        ? `Tapped ${t.cta} right through Glance on your trackpad.`
        : 'Drag on the phone trackpad to aim Glance, then tap Reply.';
    }
    syncGlanceMirrorDOM();
  }

  function syncHotspots() {
    const slots = BAR_SLOTS[mode];
    for (const key of ['keys', 'pc', 'tv']) {
      const btn = devBtns[key];
      if (!btn) continue;
      btn.style.left = `${slots[key].left}%`;
      btn.style.width = `${slots[key].width}%`;
      btn.setAttribute('aria-pressed', String(mode === key || ((mode === 'slides' || mode === 'glance') && key === 'keys')));
    }
    const isTvKb = mode === 'tv' && tvKeyboard;
    kbLayer?.classList.toggle('is-open', isTvKb);
    if (keysLayer) keysLayer.hidden = mode !== 'keys';
    if (slidesLayer) slidesLayer.hidden = mode !== 'slides';
    if (phoneGlanceBox) phoneGlanceBox.hidden = mode !== 'glance';

    padZone.hidden = isTvKb || mode === 'keys';
    padZone.classList.toggle('is-slides', mode === 'slides');
    if (clickBtn) clickBtn.hidden = mode !== 'pc' && mode !== 'glance';
    if (micBtn) micBtn.hidden = isTvKb || mode === 'slides';
    if (typeBtn) typeBtn.hidden = mode !== 'tv' || isTvKb;
    if (searchBtn) searchBtn.hidden = mode !== 'tv' || isTvKb;
    for (const t of tabBtns) t.hidden = mode === 'tv';

    if (tvTypeToggle) {
      tvTypeToggle.hidden = mode !== 'tv';
      tvTypeToggle.textContent = isTvKb ? 'Show swipe pad' : 'Open TV keyboard';
    }
    padZone.setAttribute(
      'aria-label',
      mode === 'tv'
        ? 'TV swipe pad: drag to pick a tile, tap to open'
        : mode === 'slides'
          ? 'Slides pad: tap for next slide, press and hold to point'
          : 'Phone trackpad: drag to move pointer, tap to click'
    );
  }

  function syncViews(animateSwap = false) {
    const nextSrc = phoneAssetFor();
    if (nextSrc !== lastPhoneSrc) {
      const immediate = !lastPhoneSrc || !animateSwap;
      lastPhoneSrc = nextSrc;
      swapPhoneScreen(nextSrc, undefined, { immediate, scaleFrom: 0.992 });
    }
    for (const v of views) {
      const active = modeOfView(v) === mode;
      v.classList.toggle('is-active', active);
      if (active && animateSwap && !isReduced()) {
        utils.remove(v);
        animate(v, { opacity: [0, 1], scale: [0.986, 1], duration: 280, ease: 'out(3)' });
      }
    }
    for (const b of modeBtns) {
      const active = modeOfBtn(b) === mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    }
    if (pointerEl) pointerEl.hidden = mode !== 'pc' && mode !== 'glance';
    if (mode !== 'slides' && laserEl) laserEl.classList.remove('is-on');
    syncHotspots();
    syncLinkLabel();
    syncModePill(!animateSwap);
    if (mode === 'glance') {
      aimTryAtReply();
      syncGlanceMirrorDOM();
    }
    renderPointer(mode === 'glance' || !animateSwap);
  }

  function getPointerTargets() {
    if (mode === 'pc') {
      if (pcOpenId && lightboxClose) return [{ el: lightboxClose, act: () => closePcPhoto() }];
      return pcCards.map((el) => ({ el, act: () => openPcPhoto(el.dataset.photo) }));
    }
    if (mode === 'glance') {
      const list = [];
      if (glanceReply) list.push({ el: glanceReply, act: () => triggerGlanceReply() });
      glanceItems.forEach((el, idx) => list.push({ el, act: () => applyGlanceThread(idx, true) }));
      return list;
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

  function renderPointer(immediate = false) {
    if (mode !== 'pc' && mode !== 'glance') return;
    const vr = viewport.getBoundingClientRect();
    const px = ptrX * vr.width;
    const py = ptrY * vr.height;

    if (pointerEl) {
      if (immediate || isReduced() || !pointerAnim) {
        if (pointerAnim) { pointerAnim.x(px, 0); pointerAnim.y(py, 0); }
        else pointerEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      } else {
        pointerAnim.x(px);
        pointerAnim.y(py);
      }
    }

    if (mode === 'glance' && glanceLoupe && glanceDesk) {
      const dr = glanceDesk.getBoundingClientRect();
      if (dr.width && dr.height) {
        const lx = utils.clamp((vr.left + px - dr.left), dr.width * 0.16, dr.width * 0.84);
        const ly = utils.clamp((vr.top + py - dr.top), dr.height * 0.22, dr.height * 0.80);
        const rx = lx - glanceLoupe.offsetWidth / 2;
        const ry = ly - glanceLoupe.offsetHeight / 2;
        glanceLoupe.style.left = '0px';
        glanceLoupe.style.top = '0px';
        if (immediate || isReduced() || !loupeAnim) {
          if (loupeAnim) { loupeAnim.x(rx, 0); loupeAnim.y(ry, 0); }
          else glanceLoupe.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        } else {
          loupeAnim.x(rx);
          loupeAnim.y(ry);
        }
      }
      updateGlanceMirrorTransform(immediate);
    }

    const hit = findTargetAtPointer();
    const hoverables = [...pcCards, ...glanceItems];
    if (lightboxClose) hoverables.push(lightboxClose);
    if (glanceReply) hoverables.push(glanceReply);
    for (const el of hoverables) {
      el.classList.toggle('is-hover', !!(hit && hit.el === el));
    }
  }

  function popRipple() {
    if (!rippleEl || (mode !== 'pc' && mode !== 'glance')) return;
    const vr = viewport.getBoundingClientRect();
    const rx = ptrX * vr.width;
    const ry = ptrY * vr.height;
    rippleEl.style.left = `${rx.toFixed(1)}px`;
    rippleEl.style.top = `${ry.toFixed(1)}px`;
    if (isReduced()) return;
    utils.remove(rippleEl);
    animate(rippleEl, { scale: [0.35, 1.75], opacity: [0.92, 0], duration: 360, ease: 'out(3)' });
  }

  function openPcPhoto(id) {
    if (!lightbox) return;
    const item = PC_PHOTOS.find((p) => p.id === id) || PC_PHOTOS[0];
    pcOpenId = item.id;
    if (lightboxImg) {
      lightboxImg.src = item.img;
      lightboxImg.alt = item.title;
    }
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxSub) lightboxSub.textContent = item.sub;
    lightbox.classList.toggle('is-split', !!item.split);
    lightbox.classList.add('is-open');
    if (!isReduced()) {
      utils.remove(lightbox);
      animate(lightbox, { opacity: [0, 1], scale: [0.97, 1], duration: 240, ease: 'out(3)' });
    }
    renderPointer();
  }

  function closePcPhoto() {
    if (!lightbox) return;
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

  let prevTvSel = 0;

  function syncTvView(animateTile = false) {
    const q = tvQuery;
    if (tvQueryEl) tvQueryEl.textContent = q;
    if (kbFieldText) kbFieldText.textContent = q;
    if (tvPhEl) tvPhEl.hidden = q.length > 0;
    tvSearchBox?.classList.toggle('is-focused', tvKeyboard);

    const matches = matchingTvIndices();
    if (matches.length && !matches.includes(tvSelectedIdx)) tvSelectedIdx = matches[0];

    tvTiles.forEach((tile, i) => {
      const ok = matches.includes(i);
      const isSel = ok && i === tvSelectedIdx;
      tile.classList.toggle('is-dim', !ok);
      tile.classList.toggle('is-sel', isSel);
      if (animateTile && isSel && tvSelectedIdx !== prevTvSel && !isReduced()) {
        utils.remove(tile);
        animate(tile, { scale: [0.975, 1.018, 1], ease: SPRING.tab() });
      }
    });
    prevTvSel = tvSelectedIdx;

    if (tvCountEl) {
      tvCountEl.textContent = q
        ? `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`
        : '6 scenes';
    }

    if (tvNow) {
      if (tvPlaying) {
        if (tvNowImg) { tvNowImg.src = tvPlaying.img; tvNowImg.alt = tvPlaying.title; }
        if (tvNowTitle) tvNowTitle.textContent = tvPlaying.title;
        if (tvNowSub) tvNowSub.textContent = tvPlaying.sub;
        tvNow.classList.add('is-open');
      } else {
        tvNow.classList.remove('is-open');
      }
    }
  }

  function renderKeysDoc() {
    if (!docLinesEl) return;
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
    if (savePill) {
      savePill.textContent = docSaved ? 'Saved' : 'Unsaved';
      savePill.classList.toggle('is-ok', docSaved);
    }
    if (findBar) findBar.hidden = !docFind;
    docPane?.classList.toggle('is-focused', keysFocus === 'doc');
    agentPane?.classList.toggle('is-focused', keysFocus === 'agent');
  }

  function pushDoc(nextLines) {
    docHistory = docHistory.slice(0, docHistIdx + 1);
    docHistory.push(nextLines);
    docHistIdx = docHistory.length - 1;
    docSaved = false;
    docSelectAll = false;
  }

  let approveTimers = [];
  function clearApproveCascade() {
    for (const id of approveTimers) clearTimeout(id);
    approveTimers = [];
  }

  function triggerKeyAction(id) {
    const cur = docHistory[docHistIdx];
    pulseLink('keys');
    clearApproveCascade();
    if (id === 'copy') {
      docClipboard = cur[Math.min(1, cur.length - 1)] || 'Ship free beta to testers';
      keysFocus = 'doc';
      if (keysToast) keysToast.textContent = 'Copy sent: copied highlighted line.';
    } else if (id === 'paste') {
      const next = [...cur];
      if (next.length < 4) next.push(docClipboard);
      else next[3] = docClipboard;
      pushDoc(next);
      keysFocus = 'doc';
      if (keysToast) keysToast.textContent = 'Paste sent: added line to release-notes.md.';
    } else if (id === 'cut') {
      if (cur.length > 1) {
        docClipboard = cur[1];
        pushDoc(cur.filter((_, i) => i !== 1));
      }
      keysFocus = 'doc';
      if (keysToast) keysToast.textContent = 'Cut sent: moved line to clipboard.';
    } else if (id === 'all') {
      docSelectAll = !docSelectAll;
      keysFocus = 'doc';
      if (keysToast) keysToast.textContent = docSelectAll ? 'Select all sent: whole document selected.' : 'Selection cleared.';
    } else if (id === 'undo') {
      if (docHistIdx > 0) docHistIdx--;
      docSelectAll = false;
      keysFocus = 'doc';
      if (keysToast) keysToast.textContent = 'Undo sent: stepped back one edit.';
    } else if (id === 'redo') {
      if (docHistIdx < docHistory.length - 1) docHistIdx++;
      docSelectAll = false;
      keysFocus = 'doc';
      if (keysToast) keysToast.textContent = 'Redo sent: restored edit.';
    } else if (id === 'save') {
      docSaved = true;
      keysFocus = 'doc';
      if (keysToast) keysToast.textContent = 'Save sent: release-notes.md saved.';
    } else if (id === 'find') {
      docFind = !docFind;
      keysFocus = 'doc';
      if (keysToast) keysToast.textContent = docFind ? 'Find opened: 2 matches for "beta".' : 'Find closed.';
    } else if (id === 'switch') {
      keysFocus = keysFocus === 'doc' ? 'agent' : 'doc';
      if (keysToast) keysToast.textContent = keysFocus === 'agent' ? 'Last app: switched focus to Agent.' : 'Last app: switched focus to release-notes.md.';
    } else if (id === 'approve') {
      keysFocus = 'agent';
      if (keysToast) keysToast.textContent = 'Approve sent to coding agent.';
      if (isReduced()) {
        if (agentPill) {
          agentPill.textContent = 'Passed';
          agentPill.className = 'try-agent-pill is-ok';
        }
        if (agentMsg) agentMsg.textContent = 'Approved. All checks passed.';
      } else {
        if (agentPill) {
          agentPill.textContent = 'Running';
          agentPill.className = 'try-agent-pill';
          pulseTap(agentPill);
        }
        if (agentMsg) agentMsg.textContent = 'Checking Bluetooth... ok';
        approveTimers.push(setTimeout(() => {
          if (agentMsg) agentMsg.textContent = 'Checking Wi-Fi... ok';
        }, 120));
        approveTimers.push(setTimeout(() => {
          if (agentPill) {
            agentPill.textContent = 'Passed';
            agentPill.className = 'try-agent-pill is-ok';
            pulseTap(agentPill);
          }
          if (agentMsg) agentMsg.textContent = 'Approved. All checks passed.';
        }, 250));
      }
    } else if (id === 'stop') {
      keysFocus = 'agent';
      if (agentPill) {
        agentPill.textContent = 'Stopped';
        agentPill.className = 'try-agent-pill is-stop';
        pulseTap(agentPill);
      }
      if (agentMsg) agentMsg.textContent = 'Stopped with Esc. Ready for your next step.';
      if (keysToast) keysToast.textContent = 'Stop sent to coding agent.';
    } else if (id === 'ctrlc') {
      keysFocus = 'agent';
      if (agentPill) {
        agentPill.textContent = 'Waiting';
        agentPill.className = 'try-agent-pill';
        pulseTap(agentPill);
      }
      if (agentMsg) agentMsg.textContent = 'Control C sent. Command stopped cleanly.';
      if (keysToast) keysToast.textContent = 'Control C sent to terminal.';
    }
    renderKeysDoc();
    if (!isReduced() && keysFocus === 'doc' && docPane) {
      animate(docPane, { scale: [0.992, 1], duration: 220, ease: 'out(3)' });
    }
  }

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function syncSlides(dir = 0) {
    slideCards.forEach((c, i) => {
      const on = i === slideIdx;
      c.classList.toggle('is-active', on);
      if (on && dir && !isReduced()) {
        utils.remove(c);
        animate(c, { x: [dir * 18, 0], opacity: [0, 1], duration: 260, ease: 'out(3)' });
      }
    });
    if (slideNum) slideNum.textContent = `Slide ${slideIdx + 1} of ${slideCards.length}`;
    if (slideTimerEl) slideTimerEl.textContent = formatTimer(slideSeconds);
    if (slideBlackEl) slideBlackEl.hidden = !slideBlack;
  }

  function startSlideTimer() {
    slideRunning = true;
    if (slideTick) clearInterval(slideTick);
    slideTick = setInterval(() => {
      if (slideRunning && mode === 'slides') {
        slideSeconds++;
        if (slideTimerEl) slideTimerEl.textContent = formatTimer(slideSeconds);
      }
    }, 1000);
  }

  function triggerSlideAction(id) {
    let dir = 0;
    pulseLink('slides');
    if (id === 'next') {
      slideBlack = false;
      slideIdx = (slideIdx + 1) % slideCards.length;
      dir = 1;
    } else if (id === 'prev') {
      slideBlack = false;
      slideIdx = (slideIdx - 1 + slideCards.length) % slideCards.length;
      dir = -1;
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
    syncSlides(dir);
  }

  function aimTryAtReply() {
    if (!glanceReply) return;
    const vr = viewport.getBoundingClientRect();
    const rr = glanceReply.getBoundingClientRect();
    if (vr.width && vr.height && rr.width && rr.height) {
      ptrX = utils.clamp((rr.left + rr.width * 0.5 - vr.left) / vr.width, 0.14, 0.86);
      ptrY = utils.clamp((rr.top + rr.height * 0.5 - vr.top) / vr.height, 0.18, 0.84);
    }
  }

  let voiceToken = 0;
  let voiceListenTimer = null;
  let voiceHideTimer = null;
  let voiceTvStep = 0;
  let voicePcStep = 0;

  function stopVoiceBars() {
    if (!voiceBars.length) return;
    utils.remove(voiceBars);
    for (const bar of voiceBars) bar.style.transform = 'scaleY(0.42)';
  }

  function cancelVoiceDictation() {
    voiceToken++;
    clearTimeout(voiceListenTimer);
    clearTimeout(voiceHideTimer);
    stopVoiceBars();
    if (micBtn) {
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-pressed', 'false');
    }
    if (voiceToast) {
      utils.remove(voiceToast);
      voiceToast.classList.remove('is-active', 'is-listening');
      voiceToast.hidden = true;
    }
  }

  function triggerVoiceDictation() {
    if (mode === 'slides' || (mode === 'tv' && tvKeyboard)) return;
    takeControl();
    cancelVoiceDictation();
    const myToken = ++voiceToken;
    const activeMode = mode;

    pulseTap(micBtn);
    pulseLink(activeMode);

    if (micBtn) {
      micBtn.classList.add('is-listening');
      micBtn.setAttribute('aria-pressed', 'true');
    }

    if (voiceToast) {
      voiceToast.hidden = false;
      voiceToast.classList.add('is-active', 'is-listening');
      if (voiceText) voiceText.textContent = 'Listening on device...';
      if (!isReduced()) {
        utils.remove(voiceToast);
        animate(voiceToast, { opacity: [0, 1], y: [8, 0], ease: SPRING.tab() });
        if (voiceBars.length) {
          utils.remove(voiceBars);
          animate(voiceBars, {
            scaleY: [0.3, 1, 0.36],
            duration: 320,
            delay: stagger(65),
            loop: true,
            alternate: true,
            ease: 'inOut(2)'
          });
        }
      }
    }

    const completeVoice = () => {
      if (myToken !== voiceToken) return;
      stopVoiceBars();
      if (micBtn) {
        micBtn.classList.remove('is-listening');
        micBtn.setAttribute('aria-pressed', 'false');
      }
      if (voiceToast) voiceToast.classList.remove('is-listening');
      pulseLink(activeMode);

      let toastCopy = '';
      if (activeMode === 'tv') {
        const phrases = ['mountain trail', 'coast road'];
        const phrase = phrases[voiceTvStep % phrases.length];
        voiceTvStep++;
        tvQuery = phrase;
        tvPlaying = null;
        const matches = matchingTvIndices();
        if (matches.length) tvSelectedIdx = matches[0];
        syncTvView(true);
        toastCopy = `On-device voice: "${phrase}"`;
        if (coachEl) coachEl.textContent = `Spoke "${phrase}" on device to search the TV.`;
      } else if (activeMode === 'pc') {
        const order = [PC_PHOTOS[1], PC_PHOTOS[0], PC_PHOTOS[2]];
        const item = order[voicePcStep % order.length];
        voicePcStep++;
        openPcPhoto(item.id);
        toastCopy = `On-device voice: "Open ${item.title}"`;
        if (coachEl) coachEl.textContent = `Spoke "Open ${item.title}" on device.`;
      } else if (activeMode === 'glance') {
        const t = GLANCE_THREADS[glanceThreadIdx] || GLANCE_THREADS[1];
        const spoken = glanceThreadIdx === 1 ? 'Yes, book the 8:42' : 'Looks good, go ahead';
        aimTryAtReply();
        renderPointer();
        popRipple();
        glanceReplied = true;
        if (glanceReply) {
          glanceReply.textContent = `${t.cta} sent`;
          pulseTap(glanceReply);
        }
        if (glanceStatus) glanceStatus.textContent = `Dictated on device: "${spoken}"`;
        syncGlanceMirrorDOM();
        toastCopy = `On-device voice: "${spoken}"`;
        if (coachEl) coachEl.textContent = 'Dictated a reply straight through Glance, processed on your phone.';
      } else if (activeMode === 'keys') {
        triggerKeyAction('approve');
        toastCopy = 'Spoken code word: "Approve checks"';
        if (coachEl) coachEl.textContent = 'Triggered Approve with a custom spoken code word on device.';
      }

      if (voiceText && toastCopy) voiceText.textContent = toastCopy;

      voiceHideTimer = setTimeout(() => {
        if (myToken !== voiceToken || !voiceToast) return;
        if (isReduced()) {
          voiceToast.classList.remove('is-active');
          voiceToast.hidden = true;
        } else {
          utils.remove(voiceToast);
          animate(voiceToast, {
            opacity: [1, 0],
            y: [0, 6],
            duration: 240,
            ease: 'out(2)',
            onComplete: () => {
              if (myToken !== voiceToken) return;
              voiceToast.classList.remove('is-active');
              voiceToast.hidden = true;
            }
          });
        }
      }, 2800);
    };

    if (isReduced()) {
      completeVoice();
    } else {
      voiceListenTimer = setTimeout(completeVoice, 560);
    }
  }

  function setMode(next, fromUser = false) {
    cancelVoiceDictation();
    const changed = next !== mode;
    mode = next;
    if (next === 'tv') {
      tvPlaying = null;
    } else if (next === 'glance') {
      ptrX = 0.48;
      ptrY = 0.52;
    } else if (next === 'slides' && !slideRunning && fromUser) {
      startSlideTimer();
    }
    syncViews(changed);
    syncTvView();
    renderKeysDoc();
    syncSlides();
    if (fromUser) {
      if (changed) pulseLink(next);
      updateCoach();
    }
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
    pulseLink('tv');
    syncViews();
    syncTvView();
    updateCoach();
  }

  function performClick() {
    popRipple();
    pulseLink();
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

  function setTouchDot(xPx, yPx, opacity = 1, scale = 1) {
    if (!touchDot) return;
    touchDot.style.transform = `translate3d(${xPx.toFixed(1)}px, ${yPx.toFixed(1)}px, 0) scale(${scale})`;
    touchDot.style.opacity = String(opacity);
  }

  function takeControl() {
    if (demoRunning && demoTl) {
      demoTl.pause();
      demoRunning = false;
      if (touchDot) touchDot.style.opacity = '0';
      syncPlayBtn();
    }
    userEngaged = true;
  }

  function buildPhoneKeyboard() {
    if (!kbKeysEl) return;
    kbKeysEl.innerHTML = '';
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
        b.addEventListener('click', () => {
          takeControl();
          pulseTap(b);
          typeChar(ch);
        });
        frag.appendChild(b);
      });
    }
    const specials = [
      { label: 'Backspace', left: 85.5, top: 81.3, w: 13, h: 5.5, act: () => typeChar('Backspace') },
      { label: 'Space', left: 26.5, top: 87.6, w: 47, h: 5.5, act: () => typeChar(' ') },
      { label: 'Return', left: 75.5, top: 87.6, w: 23, h: 5.5, act: () => typeChar('Enter') },
      { label: 'Send search', left: 63.5, top: 59.5, w: 12, h: 5.2, act: () => typeChar('Enter') },
      { label: 'Done typing', left: 77.5, top: 59.5, w: 18, h: 5.2, act: () => { tvKeyboard = false; syncViews(true); syncTvView(); updateCoach(); } }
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
      b.addEventListener('click', () => {
        takeControl();
        pulseTap(b);
        sp.act();
      });
      frag.appendChild(b);
    }
    kbKeysEl.appendChild(frag);
  }
  buildPhoneKeyboard();

  function buildKeysOverlay() {
    if (!keysLayer) return;
    keysLayer.innerHTML = '';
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
        pulseTap(b);
        triggerKeyAction(k.id);
      });
      frag.appendChild(b);
    }
    keysLayer.appendChild(frag);
  }
  buildKeysOverlay();

  function buildSlidesOverlay() {
    if (!slidesLayer) return;
    slidesLayer.innerHTML = '';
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
        pulseTap(b);
        triggerSlideAction(s.id);
      });
      frag.appendChild(b);
    }
    slidesLayer.appendChild(frag);
  }
  buildSlidesOverlay();

  modeBtns.forEach((btn) => btn.addEventListener('click', () => { takeControl(); setMode(modeOfBtn(btn), true); }));
  wireTablistKeys(modeBtns, (btn) => { takeControl(); setMode(modeOfBtn(btn), true); });
  for (const key of ['keys', 'pc', 'tv']) {
    devBtns[key]?.addEventListener('click', () => { takeControl(); setMode(key, true); });
  }
  tabBtns.forEach((btn) => btn.addEventListener('click', () => { takeControl(); setMode(btn.dataset.tryTab, true); }));

  let dragId = null;
  let lastX = 0;
  let lastY = 0;
  let totalDist = 0;
  let tvSwipeX = 0;
  let holdTimer = null;
  let laserActive = false;

  function placeLaser(clientX, clientY) {
    if (!laserEl) return;
    const zr = padZone.getBoundingClientRect();
    const vr = viewport.getBoundingClientRect();
    if (!zr.width || !zr.height || !vr.width || !vr.height) return;
    const fx = utils.clamp((clientX - zr.left) / zr.width, 0.06, 0.94);
    const fy = utils.clamp((clientY - zr.top) / zr.height, 0.08, 0.92);
    const lx = fx * vr.width;
    const ly = fy * vr.height;
    if (isReduced() || !laserAnim) {
      laserEl.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
    } else {
      laserAnim.x(lx);
      laserAnim.y(ly);
    }
  }

  padZone.addEventListener('pointerdown', (e) => {
    takeControl();
    dragId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    totalDist = 0;
    tvSwipeX = 0;
    laserActive = false;
    try { padZone.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    const pr = padZone.parentElement.getBoundingClientRect();
    setTouchDot(e.clientX - pr.left, e.clientY - pr.top, 1, 0.88);

    if (mode === 'slides') {
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        if (dragId === e.pointerId) {
          laserActive = true;
          slideBlack = false;
          syncSlides();
          placeLaser(lastX, lastY);
          laserEl?.classList.add('is-on');
          pulseLink('slides');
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
    const stepDist = Math.hypot(dx, dy);
    totalDist += stepDist;

    const pr = padZone.parentElement.getBoundingClientRect();
    const tx = utils.clamp(e.clientX - pr.left, 18, pr.width - 18);
    const ty = utils.clamp(e.clientY - pr.top, 18, pr.height - 18);
    const dynScale = utils.clamp(0.88 + stepDist * 0.008, 0.86, 1.04);
    setTouchDot(tx, ty, 1, dynScale);

    if (mode === 'slides') {
      if (laserActive || totalDist > 12) {
        laserActive = true;
        slideBlack = false;
        syncSlides();
        placeLaser(e.clientX, e.clientY);
        laserEl?.classList.add('is-on');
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
          pulseLink('tv');
          syncTvView(true);
        }
        tvSwipeX = 0;
      }
      return;
    }

    const zr = padZone.getBoundingClientRect();
    const scaleX = zr.width ? 1.35 / zr.width : 0.005;
    const scaleY = zr.height ? 1.25 / zr.height : 0.004;
    ptrX = utils.clamp(ptrX + dx * scaleX, 0.05, 0.94);
    ptrY = utils.clamp(ptrY + dy * scaleY, 0.12, 0.92);
    renderPointer();
  });

  const endPad = (e) => {
    if (e.pointerId !== dragId) return;
    clearTimeout(holdTimer);
    dragId = null;
    if (touchDot) touchDot.style.opacity = '0';
    if (laserActive) {
      laserActive = false;
      laserEl?.classList.remove('is-on');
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
      pulseLink('tv');
      syncTvView(true);
      return;
    }
    const step = 0.07;
    if (e.key === 'ArrowLeft') ptrX = utils.clamp(ptrX - step, 0.05, 0.94);
    if (e.key === 'ArrowRight') ptrX = utils.clamp(ptrX + step, 0.05, 0.94);
    if (e.key === 'ArrowUp') ptrY = utils.clamp(ptrY - step, 0.12, 0.92);
    if (e.key === 'ArrowDown') ptrY = utils.clamp(ptrY + step, 0.12, 0.92);
    renderPointer();
  });

  clickBtn?.addEventListener('click', () => { takeControl(); pulseTap(clickBtn); performClick(); });
  micBtn?.addEventListener('click', () => triggerVoiceDictation());
  typeBtn?.addEventListener('click', () => { takeControl(); cancelVoiceDictation(); tvKeyboard = true; syncViews(true); syncTvView(); updateCoach(); });
  searchBtn?.addEventListener('click', () => { takeControl(); cancelVoiceDictation(); tvKeyboard = true; syncViews(true); syncTvView(); updateCoach(); });
  tvTypeToggle?.addEventListener('click', () => { takeControl(); cancelVoiceDictation(); tvKeyboard = !tvKeyboard; syncViews(true); syncTvView(); updateCoach(); });

  pcCards.forEach((c) => c.addEventListener('click', () => { takeControl(); pulseLink('pc'); openPcPhoto(c.dataset.photo); }));
  lightboxClose?.addEventListener('click', () => { takeControl(); closePcPhoto(); });
  glanceReply?.addEventListener('click', () => { takeControl(); pulseLink('glance'); triggerGlanceReply(); });
  glanceItems.forEach((el, idx) => el.addEventListener('click', () => { takeControl(); pulseLink('glance'); applyGlanceThread(idx, true); }));
  tvTiles.forEach((t, i) => t.addEventListener('click', () => { takeControl(); pulseLink('tv'); tvSelectedIdx = i; tvPlaying = TV_ITEMS[i]; syncTvView(); }));
  tvNowBack?.addEventListener('click', () => { takeControl(); tvPlaying = null; syncTvView(); });
  tvSearchBox?.addEventListener('click', () => { takeControl(); tvKeyboard = true; syncViews(true); syncTvView(); updateCoach(); });

  // Safe global TV typing listener (never hijacks focused controls or Space outside #try)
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
    if (!playBtn) return;
    playBtn.innerHTML = demoRunning
      ? PAUSE_ICON + '<span>Stop</span>'
      : PLAY_ICON + '<span>Show me</span>';
  }

  function runOneShotDemo() {
    cancelVoiceDictation();
    if (demoTl) demoTl.pause();
    demoRunning = true;
    mode = 'tv';
    tvKeyboard = true;
    tvPlaying = null;
    tvQuery = '';
    pcOpenId = null;
    glanceThreadIdx = 1;
    glanceReplied = false;
    applyGlanceThread(1, true);
    ptrX = 0.66;
    ptrY = 0.42;
    if (agentPill) {
      agentPill.textContent = 'Waiting';
      agentPill.className = 'try-agent-pill';
    }
    if (agentMsg) agentMsg.textContent = 'Ready to run checks. Tap Approve or Stop on the phone.';
    closePcPhoto();
    syncViews();
    syncTvView();
    renderKeysDoc();
    syncPlayBtn();
    updateCoach();

    const faceRect = () => padZone.parentElement.getBoundingClientRect();
    const placeDemoTouch = (fx, fy, op = 1, sc = 0.92) => {
      const r = faceRect();
      setTouchDot(fx * r.width, fy * r.height, op, sc);
    };

    const keyPts = [
      [0.80, 0.83], [0.85, 0.71], [0.65, 0.71], [0.70, 0.83],
      [0.45, 0.71], [0.11, 0.77], [0.75, 0.71], [0.70, 0.83]
    ];

    const state = { t: 0 };
    let lastPulseCount = 0;
    let demoTargetX = 0.46;
    let demoTargetY = 0.50;

    demoTl = createTimeline({
      loop: false,
      autoplay: false,
      onComplete: () => {
        demoRunning = false;
        if (touchDot) touchDot.style.opacity = '0';
        mode = 'tv';
        tvKeyboard = true;
        tvQuery = 'mountain';
        syncViews(true);
        syncTvView();
        syncPlayBtn();
        if (coachEl) coachEl.textContent = 'Your turn. Type to search the TV, or switch to Trackpad, Glance, Keys, or Slides.';
      }
    });

    demoTl
      .add(state, {
        t: [0, 7400],
        duration: 7400,
        ease: 'linear',
        onUpdate: () => {
          const t = state.t;
          if (t < 2450) {
            const idx = Math.floor((t - 250) / 240);
            const count = utils.clamp(idx + 1, 0, WORD.length);
            const want = WORD.slice(0, count);
            if (tvQuery !== want) {
              tvQuery = want;
              syncTvView();
              if (count > lastPulseCount) {
                lastPulseCount = count;
                pulseLink('tv');
              }
            }
            const pt = keyPts[utils.clamp(idx, 0, keyPts.length - 1)];
            placeDemoTouch(pt[0], pt[1], t > 200 && t < 2250 ? 1 : 0, 0.86);
          } else if (t < 4750) {
            const u = utils.clamp((t - 2750) / 1450, 0, 1);
            const e = u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2;
            ptrX = 0.66 + (demoTargetX - 0.66) * e;
            ptrY = 0.36 + (demoTargetY - 0.36) * e;
            renderPointer();
            placeDemoTouch(0.58 - 0.14 * e, 0.36 + 0.14 * e, t > 2750 && t < 4450 ? 1 : 0, 0.9);
          } else if (t < 7000) {
            placeDemoTouch(0.20, 0.62, t > 5850 && t < 6450 ? 1 : 0, 0.84);
          } else if (touchDot) {
            touchDot.style.opacity = '0';
          }
        }
      }, 0)
      .call(() => {
        mode = 'glance';
        syncViews(true);
        demoTargetX = ptrX;
        demoTargetY = ptrY;
        ptrX = 0.66;
        ptrY = 0.36;
        renderPointer(true);
        pulseLink('glance');
      }, 2700)
      .call(() => { popRipple(); pulseLink('glance'); triggerGlanceReply(); }, 4350)
      .call(() => { mode = 'keys'; syncViews(true); renderKeysDoc(); pulseLink('keys'); }, 5500)
      .call(() => { triggerKeyAction('approve'); }, 6050);

    demoTl.play();
  }

  playBtn?.addEventListener('click', () => {
    pulseTap(playBtn);
    if (demoRunning) { takeControl(); updateCoach(); }
    else { userEngaged = false; runOneShotDemo(); }
  });

  let startedOnScroll = false;
  if (!isReduced()) {
    observeInView(root, {
      threshold: 0.25,
      onEnter: () => {
        if (!startedOnScroll && !userEngaged) {
          startedOnScroll = true;
          runOneShotDemo();
        }
      },
      onLeave: () => {
        if (demoRunning && demoTl) {
          demoTl.pause();
          demoRunning = false;
          if (touchDot) touchDot.style.opacity = '0';
          syncPlayBtn();
        }
      }
    });
  }

  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => {
      syncModePill(true);
      renderPointer(true);
    });
    if (modeList) ro.observe(modeList);
    ro.observe(viewport);
  }

  DARK_MQ.addEventListener('change', () => {
    lastPhoneSrc = '';
    syncViews(false);
  });

  // Preload workbench phone screens so mode transitions and 1-shot demo never wait on decode
  const preloadWorkbenchScreens = () => {
    const t = isDark() ? 'dark' : 'light';
    for (const s of [`assets/s-tv-${t}.webp`, `assets/s-pc-${t}.webp`, `assets/s-glance-${t}.webp`, `assets/s-keys-everyday-${t}.webp`, `assets/s-slides-${t}.webp`]) {
      const im = new Image();
      im.src = s;
    }
  };
  preloadWorkbenchScreens();

  syncViews(false);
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

// =============================================================================
// SET-PIECE 2: TBWA "Six Remotes Collapse Into One Glass" (#collapse)
// Lock #1: Normal-flow drafting band, ZERO 210vh / sticky trap, museum-grade initial frame!
// =============================================================================
function initCollapseStage(root) {
  const svgEl = root.querySelector('svg');
  const devices = [...root.querySelectorAll('.collapse-dev, [data-remote-idx]')];
  const core = root.querySelector('[data-collapse-core], .collapse-core');
  const toggleBtn = root.querySelector('[data-collapse-toggle]');
  const readoutEl = root.querySelector('[data-collapse-readout], [data-collapse-label]');
  if (!svgEl || !devices.length || !core) return;

  const coreFill = core.querySelectorAll('.collapse-screen-panel, .c-core-fill, [data-collapse-screen]');
  const coreScreen = root.querySelector('[data-collapse-screen]');
  const coreRing = root.querySelector('.collapse-ring');
  const coreDots = [...core.querySelectorAll('.collapse-dot, .c-core-dot')];
  const guides = [...svgEl.querySelectorAll('.c-guide, .collapse-guide')];

  function syncCoreScreenTheme() {
    if (!coreScreen) return;
    const src = isDark() ? 'assets/s-tv-dark.webp' : 'assets/s-tv-light.webp';
    if (coreScreen.tagName.toLowerCase() === 'image') coreScreen.setAttribute('href', src);
    else coreScreen.src = src;
  }
  syncCoreScreenTheme();
  DARK_MQ.addEventListener('change', syncCoreScreenTheme);

  // Parse each remote's original SVG translate(tx ty) attribute once so CSS transforms never jump to (0, 0)
  const origAttrs = devices.map((dev) => dev.getAttribute('transform') || '');

  function parseTranslate(attr, fallbackX, fallbackY) {
    const m = /translate\(\s*([-\d.]+)[\s,]+([-\d.]+)\s*\)/.exec(attr);
    return m ? [parseFloat(m[1]), parseFloat(m[2])] : [fallbackX, fallbackY];
  }

  function computeVectors() {
    let coreX = 480;
    let coreY = 210;
    try {
      const cb = core.getBBox();
      if (cb.width && cb.height) {
        coreX = cb.x + cb.width / 2;
        coreY = cb.y + cb.height / 2;
      }
    } catch { /* fallback to SVG center */ }

    return devices.map((dev, idx) => {
      const [bx, by] = parseTranslate(origAttrs[idx], idx < 3 ? 160 : 800, 88 + (idx % 3) * 122);
      dev.style.transformOrigin = '0 0';
      return {
        el: dev,
        bx,
        by,
        coreX,
        coreY,
        rot: idx < 3 ? 8 : -8
      };
    });
  }

  let collapsedManual = false;

  function syncToggleUI(progress) {
    const isCollapsed = progress >= 0.65;
    collapsedManual = isCollapsed;
    if (toggleBtn) {
      toggleBtn.textContent = isCollapsed ? 'See all six remotes' : 'Collapse into one phone';
      toggleBtn.setAttribute('aria-pressed', String(isCollapsed));
    }
    if (readoutEl) {
      readoutEl.textContent = isCollapsed
        ? 'One calm instrument. Tap a device at the top bar and the surface reshapes under your thumb.'
        : 'Six everyday devices on your table. Tap to collapse them into one phone.';
    }
  }

  createScope({
    root,
    mediaQueries: {
      reduce: '(prefers-reduced-motion: reduce)',
      wide: '(min-width: 820px)'
    }
  }).add((scope) => {
    const { reduce, wide } = scope.matches;
    const vecs = computeVectors();

    core.style.transformBox = 'fill-box';
    core.style.transformOrigin = '50% 50%';

    if (reduce) {
      // Static calm equilibrium composition: crisp core + subtle 24% flanking remotes
      const applyStatic = (isCollapsed) => {
        vecs.forEach(({ el }, i) => {
          if (origAttrs[i]) el.setAttribute('transform', origAttrs[i]);
          el.style.transform = '';
          el.style.opacity = isCollapsed ? '0.24' : '0.92';
        });
        core.style.opacity = isCollapsed ? '1' : '0.84';
        core.style.transform = '';
        syncToggleUI(isCollapsed ? 1 : 0);
      };
      applyStatic(true);

      const onClick = () => applyStatic(!collapsedManual);
      toggleBtn?.addEventListener('click', onClick);
      return () => toggleBtn?.removeEventListener('click', onClick);
    }

    // Move base translation cleanly into CSS transform coordinates so x/y animate smoothly from (bx, by) -> (coreX, coreY)
    vecs.forEach(({ el, bx, by }) => {
      el.removeAttribute('transform');
      el.style.transform = `translate(${bx}px, ${by}px) rotate(0deg) scale(1)`;
      el.style.opacity = '0.92';
    });

    const tl = createTimeline({
      autoplay: false,
      defaults: { ease: 'inOut(3)' }
    });

    if (guides.length) {
      const guideDraw = svg.createDrawable(guides, 0, 0);
      tl.add(guideDraw, {
        draw: ['0 0', '0.2 0.9', '1 1'],
        opacity: [0, 0.55, 0],
        duration: 460,
        delay: stagger(20)
      }, 60);
    }

    // Six remotes start crisp at their exact drafted positions (bx, by) at t=0 and converge into center core (coreX, coreY)
    vecs.forEach(({ el, bx, by, coreX, coreY, rot }, idx) => {
      tl.set(el, { x: bx, y: by, scale: 1, rotate: 0, opacity: 0.92 }, 0);
      tl.add(el, {
        x: [bx, coreX],
        y: [by, coreY],
        scale: [1, 0.28],
        rotate: [0, rot],
        opacity: [0.92, 0.92, 0],
        duration: 560,
        ease: 'inOut(3)'
      }, 140 + idx * 24);
    });

    // Keep central titanium phone chassis 100% intact & legible at progress=0 (zero half-drawn outline)
    tl.set(core, { scale: 0.96, opacity: 0.94 }, 0);
    tl.add(core, {
      scale: [0.96, 1],
      opacity: [0.94, 1],
      duration: 420,
      ease: 'out(3)'
    }, 480);

    if (coreFill.length) {
      tl.set(coreFill, { opacity: 0.74 }, 0);
      tl.add(coreFill, {
        opacity: [0.74, 1],
        duration: 360,
        ease: 'out(2)'
      }, 560);
    }

    if (coreRing) {
      coreRing.style.transformBox = 'fill-box';
      coreRing.style.transformOrigin = '50% 50%';
      tl.set(coreRing, { scale: 0.92, opacity: 0 }, 0);
      tl.add(coreRing, {
        scale: [0.92, 1.09],
        opacity: [0, 0.55, 0],
        duration: 340,
        ease: 'out(3)'
      }, 720);
    }

    if (coreDots.length) {
      tl.set(coreDots, { scale: 0.78, opacity: 0.65 }, 0);
      tl.add(coreDots, {
        scale: [0.78, 1],
        opacity: [0.65, 1],
        duration: 240,
        delay: stagger(28),
        ease: 'out(3)'
      }, 680);
    }

    // Initial paint sits cleanly at progress=0: all 6 silhouettes visible at exact drafted positions
    tl.seek(0);
    syncToggleUI(0);

    let manualLocked = false;
    let lastScrollY = window.scrollY;

    const scrollObs = onScroll({
      target: root,
      enter: wide ? 'bottom top' : 'bottom-=10% top',
      leave: wide ? 'center center' : 'top+=10% bottom',
      sync: wide ? 0.45 : 'play none none reverse',
      debug: false,
      onUpdate: (obs) => {
        if (manualLocked) return;
        syncToggleUI(obs.progress);
      }
    });
    scrollObs.link(tl);

    const onWinScroll = () => {
      if (!manualLocked) return;
      if (Math.abs(window.scrollY - lastScrollY) > 24) {
        manualLocked = false;
        scrollObs.link(tl);
      }
    };
    window.addEventListener('scroll', onWinScroll, { passive: true });

    let manualAnim = null;
    const onToggle = () => {
      pulseTap(toggleBtn);
      const targetProgress = collapsedManual ? 0 : 1;
      manualLocked = true;
      lastScrollY = window.scrollY;
      scrollObs.linked = null;
      if (manualAnim) manualAnim.pause();
      const dur = tl.duration || 1000;
      const proxy = { p: dur ? tl.currentTime / dur : 0 };
      manualAnim = animate(proxy, {
        p: targetProgress,
        duration: 620,
        ease: 'inOut(3)',
        onUpdate: () => {
          tl.seek(proxy.p * dur);
          syncToggleUI(proxy.p);
        },
        onComplete: () => {
          tl.seek(targetProgress * dur);
          syncToggleUI(targetProgress);
        }
      });
    };
    toggleBtn?.addEventListener('click', onToggle);

    return () => {
      toggleBtn?.removeEventListener('click', onToggle);
      window.removeEventListener('scroll', onWinScroll);
      if (manualAnim) manualAnim.pause();
      vecs.forEach(({ el }, i) => {
        if (origAttrs[i]) el.setAttribute('transform', origAttrs[i]);
        el.style.transform = '';
        el.style.opacity = '';
      });
    };
  });
}

// =============================================================================
// SET-PIECE 3: 6-Domain Feature Studio Orientation Morph (#everything)
// Lock #2: `rooms` default active, optical platform bus below phone frame.
// =============================================================================
function initFeatureExplorer(root) {
  const tabs = [...root.querySelectorAll('[data-exp-domain], .exp-tab')];
  const railEl = root.querySelector('[data-exp-rail], .exp-active-rail');
  const navEl = root.querySelector('.studio-index, .explorer-nav');
  const subPills = root.querySelector('[data-exp-views], [data-exp-subpills]');
  const platformsEl = root.querySelector('[data-exp-platforms]');
  const busSvg = root.querySelector('[data-exp-bus-svg], .exp-bus-svg');
  const stageVisual = root.querySelector('.studio-stage, [data-exp-visual]');
  const frameEl = root.querySelector('[data-exp-frame], .exp-phone-frame');
  const sheenEl = frameEl?.querySelector('[data-studio-sheen]');
  const imgA = root.querySelector('[data-exp-img-a], [data-exp-img]');
  const imgB = root.querySelector('[data-exp-img-b]');
  const captionEl = root.querySelector('[data-exp-caption]');
  const transportEl = root.querySelector('[data-exp-transport]');
  if (!tabs.length || !imgA || !frameEl) return;

  const domainKeyOf = (t) => t.dataset.expDomain || t.dataset.exp;
  const swapStageImg = createImageCrossfader(imgA, imgB);
  const studioTilt = attachStudioTilt(stageVisual, frameEl, sheenEl, { maxDeg: 3.0, perspective: 1100 });

  let curKey = 'rooms';
  let curViewIdx = 0;
  let lastFrameKind = frameEl.dataset.expFrame || 'portrait';

  function syncRail(immediate = false) {
    if (!railEl || !navEl) return;
    const activeTab = tabs.find((t) => domainKeyOf(t) === curKey);
    if (!activeTab) return;
    const y = activeTab.offsetTop;
    const h = activeTab.offsetHeight;
    if (!h) return;
    const domain = EXPLORER_DOMAINS[curKey] || EXPLORER_DOMAINS.rooms;
    railEl.style.setProperty('--domain-accent', domain.accent);
    railEl.style.setProperty('--rail-accent', domain.accent);
    railEl.style.height = `${h}px`;
    navEl.dataset.railReady = '';
    if (immediate || isReduced()) {
      utils.remove(railEl);
      railEl.style.transform = `translateY(${y}px)`;
    } else {
      utils.remove(railEl);
      animate(railEl, { y, ease: SPRING.tab() });
    }
  }

  function renderOpticalBus(platforms, accent, animateDraw = true) {
    if (!busSvg) return;
    const count = Math.max(1, platforms.length);
    const vb = busSvg.viewBox?.baseVal;
    const W = vb && vb.width ? vb.width : 360;
    const H = vb && vb.height ? vb.height : 44;
    const originX = W / 2;
    const originY = 4;
    const padX = 28;
    const span = W - padX * 2;

    const paths = [];
    const dots = [];
    for (let i = 0; i < count; i++) {
      const tx = count === 1 ? originX : padX + (span * i) / (count - 1);
      const ty = H - 6;
      const cy1 = originY + (ty - originY) * 0.55;
      const cy2 = originY + (ty - originY) * 0.45;
      const d = `M ${originX} ${originY} C ${originX} ${cy1.toFixed(1)}, ${tx.toFixed(1)} ${cy2.toFixed(1)}, ${tx.toFixed(1)} ${ty}`;
      paths.push(`<path class="exp-bus-trace" d="${d}" fill="none" stroke="${accent}" stroke-width="1.35" stroke-linecap="round" opacity="0.58"/>`);
      dots.push(`<circle class="exp-bus-node" cx="${tx.toFixed(1)}" cy="${ty}" r="2.6" fill="${accent}"/>`);
    }
    const midIdx = Math.floor(count / 2);
    busSvg.innerHTML = `<g class="exp-bus-guides">${paths.join('')}</g>${dots.join('')}<circle class="exp-bus-origin" cx="${originX}" cy="${originY}" r="3" fill="${accent}"/><circle class="exp-bus-bead" r="3" fill="${accent}" opacity="0"/>`;

    if (!animateDraw || isReduced()) return;
    const traceEls = [...busSvg.querySelectorAll('.exp-bus-trace')];
    const nodeEls = [...busSvg.querySelectorAll('.exp-bus-node')];
    const beadEl = busSvg.querySelector('.exp-bus-bead');

    if (traceEls.length) {
      const drawables = svg.createDrawable(traceEls, 0, 0);
      animate(drawables, {
        draw: ['0 0', '0 1'],
        duration: 380,
        delay: stagger(32),
        ease: 'out(3)'
      });
    }
    if (nodeEls.length) {
      animate(nodeEls, {
        scale: [0.4, 1],
        opacity: [0, 1],
        duration: 280,
        delay: stagger(32, { start: 120 }),
        ease: 'out(3)'
      });
    }
    if (beadEl && traceEls[midIdx]) {
      const mp = svg.createMotionPath(traceEls[midIdx]);
      animate(beadEl, {
        ...mp,
        opacity: [0, 1, 0],
        duration: 420,
        delay: 140,
        ease: 'out(3)'
      });
    }
  }

  function renderView(animateMorph = true) {
    const domain = EXPLORER_DOMAINS[curKey] || EXPLORER_DOMAINS.rooms;
    const view = domain.views[curViewIdx] || domain.views[0];
    const nextFrameKind = view.frame;
    const frameChanged = nextFrameKind !== lastFrameKind;

    if (frameChanged && animateMorph && !isReduced()) {
      studioTilt.setSuspended(true);
      const before = frameEl.getBoundingClientRect();
      utils.remove(frameEl);
      frameEl.style.transform = '';
      frameEl.dataset.expFrame = nextFrameKind;
      const after = frameEl.getBoundingClientRect();

      if (before.width && after.width && before.height && after.height) {
        const dx = (before.left + before.width / 2) - (after.left + after.width / 2);
        const dy = (before.top + before.height / 2) - (after.top + after.height / 2);
        let rotFrom = 0;
        let sxFrom = before.width / after.width;
        let syFrom = before.height / after.height;

        if (lastFrameKind === 'portrait' && nextFrameKind === 'landscape') {
          rotFrom = 90;
          sxFrom = before.height / after.width;
          syFrom = before.width / after.height;
        } else if (lastFrameKind === 'landscape' && nextFrameKind === 'portrait') {
          rotFrom = -90;
          sxFrom = before.height / after.width;
          syFrom = before.width / after.height;
        }

        animate(frameEl, {
          x: [dx, 0],
          y: [dy, 0],
          rotate: [rotFrom, 0],
          scaleX: [sxFrom, 1],
          scaleY: [syFrom, 1],
          ease: SPRING.chassis(),
          onComplete: () => studioTilt.setSuspended(false)
        });
      } else {
        studioTilt.setSuspended(false);
      }
    } else {
      frameEl.dataset.expFrame = nextFrameKind;
    }

    lastFrameKind = nextFrameKind;
    const src = isDark() ? view.dark : view.light;
    swapStageImg(src, view.alt, { immediate: !animateMorph, scaleFrom: 0.985, crossDissolve: frameChanged });

    if (captionEl) captionEl.textContent = view.caption;
    if (transportEl) transportEl.textContent = domain.transport;

    if (subPills) {
      for (const btn of subPills.querySelectorAll('.exp-sub-btn')) {
        const active = Number(btn.dataset.idx) === curViewIdx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
    }
  }

  function selectDomain(key, animateChange = true) {
    curKey = EXPLORER_DOMAINS[key] ? key : 'rooms';
    curViewIdx = 0;
    const domain = EXPLORER_DOMAINS[curKey];

    tabs.forEach((t) => {
      const on = domainKeyOf(t) === curKey;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      const details = t.querySelector('.exp-tab-details');
      if (on && animateChange && details && !isReduced()) {
        utils.remove(details);
        animate(details, { opacity: [0, 1], y: [6, 0], duration: 220, ease: 'out(3)' });
      }
    });

    if (subPills) {
      subPills.innerHTML = '';
      domain.views.forEach((v, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'exp-sub-btn';
        b.dataset.idx = String(i);
        b.textContent = v.label;
        b.addEventListener('click', () => {
          curViewIdx = i;
          pulseTap(b);
          renderView(true);
        });
        subPills.appendChild(b);
      });
    }

    if (platformsEl) {
      platformsEl.innerHTML = '';
      for (const p of domain.platforms) {
        const span = document.createElement('span');
        span.className = 'exp-plat-tag';
        span.textContent = p;
        platformsEl.appendChild(span);
      }
    }

    renderOpticalBus(domain.platforms, domain.accent, animateChange);
    renderView(animateChange);
    requestAnimationFrame(() => syncRail(!animateChange));
  }

  tabs.forEach((t) => {
    t.addEventListener('click', () => selectDomain(domainKeyOf(t), true));
  });
  wireTablistKeys(tabs, (t) => selectDomain(domainKeyOf(t), true), true);

  if (typeof ResizeObserver === 'function' && navEl) {
    new ResizeObserver(() => syncRail(true)).observe(navEl);
  }

  DARK_MQ.addEventListener('change', () => renderView(false));
  selectDomain('rooms', false);

  const reqExp = new URLSearchParams(location.search).get('exp');
  if (reqExp && EXPLORER_DOMAINS[reqExp]) selectDomain(reqExp, false);
}

// =============================================================================
// SET-PIECE 4: Interactive Glance & Full-Screen Optical Magnifier (#screen)
// =============================================================================
function initScreenToggle(root) {
  const pills = [...root.querySelectorAll('[data-screen-mode], [data-scr]')];
  const panels = [...root.querySelectorAll('[data-scr-panel]')];
  const plinth = root.querySelector('.screen-plinth');
  const desk = root.querySelector('[data-scr-desk], .scr-desk-canvas');
  const reticle = root.querySelector('[data-scr-reticle], .scr-desk-reticle');
  const tetherSvg = root.querySelector('[data-scr-tether], .scr-tether-svg');
  const tetherLine = root.querySelector('[data-scr-tether-line], .scr-tether-line');
  const tetherBead = root.querySelector('[data-scr-tether-bead], .scr-tether-bead');
  const phone = root.querySelector('[data-scr-phone], .scr-morph-phone');
  const aperture = root.querySelector('[data-scr-aperture], .scr-phone-glance');
  const mirror = root.querySelector('[data-scr-mirror]');
  const cueEl = root.querySelector('[data-scr-cue], [data-scr-status]');
  const fullImg = root.querySelector('[data-scr-img-full], [data-scr-full-img]');
  const glanceImg = root.querySelector('[data-scr-img-glance], [data-scr-glance-img]');
  if (!pills.length) return;

  const modeOf = (p) => p.dataset.screenMode || p.dataset.scr;

  const deskMail = desk?.querySelector('.scr-desk-mail, .scr-mail-win, .try-mail-win') || desk?.firstElementChild;
  const replyBtn = desk?.querySelector('[data-scr-action="reply"], [data-scr-reply], .scr-btn-reply');
  const archiveBtn = desk?.querySelector('[data-scr-action="archive"]');
  const attachBtn = desk?.querySelector('[data-scr-action="attach"]');
  const mailRows = desk ? [...desk.querySelectorAll('[data-scr-mail], .scr-mail-row, [data-scr-mail-item]')] : [];

  if (reticle) {
    reticle.style.left = '0px';
    reticle.style.top = '0px';
  }
  const reticleAnim = reticle ? createAnimatable(reticle, { x: 90, y: 90, ease: 'out(3)' }) : null;
  const mirrorAnim = mirror ? createAnimatable(mirror, { x: 90, y: 90, ease: 'out(3)' }) : null;

  let activeMode = 'glance';
  let nx = 0.46;
  let ny = 0.42;
  let threadIdx = 1;
  let replied = false;

  function aimAtReply() {
    if (!desk || !replyBtn) return;
    const dr = desk.getBoundingClientRect();
    const rr = replyBtn.getBoundingClientRect();
    if (dr.width && dr.height && rr.width && rr.height) {
      nx = utils.clamp((rr.left + rr.width * 0.5 - dr.left) / dr.width, 0.16, 0.84);
      ny = utils.clamp((rr.top + rr.height * 0.5 - dr.top) / dr.height, 0.18, 0.82);
    }
  }

  function syncMirrorContent() {
    if (!mirror || !deskMail) return;
    const clone = deskMail.cloneNode(true);
    clone.style.width = '100%';
    clone.style.height = '100%';
    clone.style.margin = '0';
    for (const el of clone.querySelectorAll('[id], [data-scr-action], [data-scr-mail], [data-scr-reticle]')) {
      el.removeAttribute('id');
      el.removeAttribute('data-scr-action');
      el.removeAttribute('data-scr-mail');
      el.setAttribute('tabindex', '-1');
    }
    mirror.innerHTML = '';
    const scaler = document.createElement('div');
    scaler.className = 'scr-glance-scale';
    scaler.appendChild(clone);
    mirror.appendChild(scaler);
    updateLens(true);
  }

  function updateLens(immediate = false) {
    if (activeMode !== 'glance' || !desk) return;
    const dr = desk.getBoundingClientRect();
    if (!dr.width || !dr.height) return;

    const cx = utils.clamp(nx, 0.12, 0.88) * dr.width;
    const cy = utils.clamp(ny, 0.14, 0.86) * dr.height;

    if (reticle) {
      const rx = cx - reticle.offsetWidth / 2;
      const ry = cy - reticle.offsetHeight / 2;
      if (immediate || isReduced() || !reticleAnim) {
        if (reticleAnim) { reticleAnim.x(rx, 0); reticleAnim.y(ry, 0); }
        else reticle.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      } else {
        reticleAnim.x(rx);
        reticleAnim.y(ry);
      }
    }

    if (tetherLine) {
      const startY = Math.round(utils.clamp(ny, 0.14, 0.86) * 240);
      tetherLine.setAttribute('d', `M 4 ${startY} C 26 ${startY}, 38 120, 60 120`);
    }

    if (aperture && mirror && mirror.firstElementChild) {
      const ar = aperture.getBoundingClientRect();
      const mr = (deskMail || desk).getBoundingClientRect();
      const scaler = mirror.firstElementChild;
      const clone = scaler.firstElementChild;
      if (ar.width && ar.height && mr.width && mr.height && clone) {
        const mirrorScale = utils.clamp((ar.width / mr.width) * 4.8, 1.42, 2.15);
        // Match outer scaler width to live .scr-desk-canvas so every cqw font/padding resolves identically
        scaler.style.position = 'relative';
        scaler.style.display = 'block';
        scaler.style.width = `${dr.width}px`;
        scaler.style.height = `${dr.height}px`;
        scaler.style.containerType = 'inline-size';
        scaler.style.color = '#111216';
        scaler.style.background = 'transparent';
        scaler.style.transformOrigin = '0 0';
        scaler.style.transform = `scale(${mirrorScale.toFixed(4)})`;

        clone.style.position = 'absolute';
        clone.style.left = '0';
        clone.style.top = '0';
        clone.style.width = `${mr.width}px`;
        clone.style.height = `${mr.height}px`;
        clone.style.margin = '0';

        // Map desktop focal point directly into cloned deskMail's exact local coordinates (zero bar Y-offset)
        const mx = utils.clamp((dr.left + cx) - mr.left, mr.width * 0.06, mr.width * 0.94);
        const my = utils.clamp((dr.top + cy) - mr.top, mr.height * 0.06, mr.height * 0.94);
        const minTx = ar.width - mr.width * mirrorScale;
        const minTy = ar.height - mr.height * mirrorScale;
        const rawTx = ar.width * 0.5 - mx * mirrorScale;
        const rawTy = ar.height * 0.5 - my * mirrorScale;
        const tx = minTx < 0 ? utils.clamp(rawTx, minTx, 0) : rawTx;
        const ty = minTy < 0 ? utils.clamp(rawTy, minTy, 0) : rawTy;

        if (immediate || isReduced() || !mirrorAnim) {
          if (mirrorAnim) { mirrorAnim.x(tx, 0); mirrorAnim.y(ty, 0); }
          else mirror.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        } else {
          mirrorAnim.x(tx);
          mirrorAnim.y(ty);
        }
      }
    }

    const absX = dr.left + cx;
    const absY = dr.top + cy;
    for (const btn of [replyBtn, archiveBtn, attachBtn].filter(Boolean)) {
      const rr = btn.getBoundingClientRect();
      const over = absX >= rr.left - 12 && absX <= rr.right + 12 && absY >= rr.top - 12 && absY <= rr.bottom + 12;
      btn.classList.toggle('is-hover', over);
    }
  }

  function fireTetherPhoton() {
    if (!tetherBead || !tetherLine || isReduced()) return;
    tetherBead.setAttribute('cx', '0');
    tetherBead.setAttribute('cy', '0');
    utils.remove(tetherBead);
    const mp = svg.createMotionPath(tetherLine);
    animate(tetherBead, {
      ...mp,
      opacity: [0, 1, 0],
      duration: 280,
      reversed: true,
      ease: 'out(3)'
    });
  }

  function triggerDeskAction(kind) {
    const t = GLANCE_THREADS[threadIdx] || GLANCE_THREADS[1];
    fireTetherPhoton();
    if (kind === 'archive' && archiveBtn) {
      pulseTap(archiveBtn);
      if (cueEl) cueEl.textContent = `Archived "${t.subject}" at 2.2x magnification inside Glance.`;
      syncMirrorContent();
      return;
    }
    if (kind === 'attach' && attachBtn) {
      pulseTap(attachBtn);
      if (cueEl) cueEl.textContent = 'Opened file attach picker directly through Glance.';
      syncMirrorContent();
      return;
    }
    replied = !replied;
    if (replyBtn) {
      replyBtn.textContent = replied ? `${t.cta} opened` : t.cta;
      pulseTap(replyBtn);
    }
    if (cueEl) {
      cueEl.textContent = replied
        ? `Clicked ${t.cta} at 2.2x magnification inside Glance.`
        : 'Move across the desktop preview or trackpad to steer the 2.2x Glance lens, then tap Reply.';
    }
    syncMirrorContent();
  }

  function clickUnderLens() {
    if (desk) {
      const dr = desk.getBoundingClientRect();
      const absX = dr.left + utils.clamp(nx, 0.12, 0.88) * dr.width;
      const absY = dr.top + utils.clamp(ny, 0.14, 0.86) * dr.height;
      for (const [btn, kind] of [[archiveBtn, 'archive'], [attachBtn, 'attach'], [replyBtn, 'reply']]) {
        if (!btn) continue;
        const rr = btn.getBoundingClientRect();
        if (absX >= rr.left - 12 && absX <= rr.right + 12 && absY >= rr.top - 12 && absY <= rr.bottom + 12) {
          triggerDeskAction(kind);
          return;
        }
      }
      for (let i = 0; i < mailRows.length; i++) {
        const rr = mailRows[i].getBoundingClientRect();
        if (absX >= rr.left && absX <= rr.right && absY >= rr.top && absY <= rr.bottom) {
          selectThread(i);
          return;
        }
      }
    }
    triggerDeskAction('reply');
  }

  function selectThread(idx) {
    threadIdx = idx;
    replied = false;
    const t = GLANCE_THREADS[idx] || GLANCE_THREADS[1];
    mailRows.forEach((r, i) => r.classList.toggle('is-sel', i === idx));
    const subjectEl = deskMail?.querySelector('[data-scr-subject]');
    const bodyEl = deskMail?.querySelector('[data-scr-body], .scr-mail-text, .scr-mail-body');
    if (subjectEl) subjectEl.textContent = t.subject;
    if (bodyEl) {
      const ps = bodyEl.querySelectorAll('p');
      if (ps[0]) ps[0].textContent = t.greeting;
      if (ps[1]) ps[1].textContent = t.body;
      if (ps[2]) ps[2].textContent = t.question;
    }
    if (replyBtn) replyBtn.textContent = t.cta;
    syncMirrorContent();
  }

  // Interactive pointer tracking on desktop preview (hover + click, touch-safe)
  if (desk) {
    desk.addEventListener('pointermove', (e) => {
      if (activeMode !== 'glance') return;
      const dr = desk.getBoundingClientRect();
      if (!dr.width || !dr.height) return;
      nx = utils.clamp((e.clientX - dr.left) / dr.width, 0.12, 0.88);
      ny = utils.clamp((e.clientY - dr.top) / dr.height, 0.14, 0.86);
      updateLens();
    });
    replyBtn?.addEventListener('click', (e) => { e.stopPropagation(); triggerDeskAction('reply'); });
    archiveBtn?.addEventListener('click', (e) => { e.stopPropagation(); triggerDeskAction('archive'); });
    attachBtn?.addEventListener('click', (e) => { e.stopPropagation(); triggerDeskAction('attach'); });
    mailRows.forEach((row, idx) => {
      row.addEventListener('click', (e) => {
        e.stopPropagation();
        selectThread(idx);
      });
    });
  }

  // Interactive dragging directly on phone's Glance trackpad aperture
  if (aperture) {
    let dragId = null;
    let lx = 0;
    let ly = 0;
    let moved = 0;
    aperture.addEventListener('pointerdown', (e) => {
      if (activeMode !== 'glance') return;
      dragId = e.pointerId;
      lx = e.clientX;
      ly = e.clientY;
      moved = 0;
      try { aperture.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    });
    aperture.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dragId) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      moved += Math.hypot(dx, dy);
      const ar = aperture.getBoundingClientRect();
      nx = utils.clamp(nx + dx / Math.max(120, ar.width), 0.12, 0.88);
      ny = utils.clamp(ny + dy / Math.max(160, ar.height), 0.14, 0.86);
      updateLens();
    });
    const endAp = (e) => {
      if (e.pointerId !== dragId) return;
      dragId = null;
      if (moved < 10) clickUnderLens();
    };
    aperture.addEventListener('pointerup', endAp);
    aperture.addEventListener('pointercancel', endAp);
    aperture.addEventListener('keydown', (e) => {
      if (activeMode !== 'glance') return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clickUnderLens(); return; }
      const step = 0.08;
      if (e.key === 'ArrowLeft') { e.preventDefault(); nx = utils.clamp(nx - step, 0.12, 0.88); updateLens(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); nx = utils.clamp(nx + step, 0.12, 0.88); updateLens(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); ny = utils.clamp(ny - step, 0.14, 0.86); updateLens(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); ny = utils.clamp(ny + step, 0.14, 0.86); updateLens(); }
    });
  }

  function show(id, animateFlip = true) {
    const changed = id !== activeMode;
    activeMode = id;
    root.dataset.activeScreenMode = id;
    plinth?.classList.toggle('is-full', id === 'full');
    if (tetherSvg) tetherSvg.hidden = id === 'full';

    pills.forEach((p) => {
      const on = modeOf(p) === id;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-selected', String(on));
    });

    panels.forEach((panel) => {
      panel.hidden = panel.dataset.scrPanel !== id;
    });

    if (phone) {
      const targetFrame = id === 'full' ? 'landscape' : 'portrait';
      if (changed && animateFlip && !isReduced()) {
        const before = phone.getBoundingClientRect();
        utils.remove(phone);
        phone.style.transform = '';
        phone.dataset.frame = targetFrame;
        if (desk) desk.hidden = id === 'full';
        if (aperture) aperture.hidden = id === 'full';
        if (glanceImg) glanceImg.hidden = id === 'full';
        if (fullImg) fullImg.hidden = id !== 'full';

        const after = phone.getBoundingClientRect();
        if (before.width && after.width && before.height && after.height) {
          const dx = (before.left + before.width / 2) - (after.left + after.width / 2);
          const dy = (before.top + before.height / 2) - (after.top + after.height / 2);
          const rotFrom = targetFrame === 'landscape' ? 90 : -90;
          const sxFrom = before.height / after.width;
          const syFrom = before.width / after.height;
          animate(phone, {
            x: [dx, 0],
            y: [dy, 0],
            rotate: [rotFrom, 0],
            scaleX: [sxFrom, 1],
            scaleY: [syFrom, 1],
            ease: SPRING.chassis()
          });
        }
        if (id === 'glance' && desk) {
          utils.remove(desk);
          animate(desk, { opacity: [0, 1], scale: [0.95, 1], duration: 320, ease: 'out(3)' });
        }
        if (id === 'full' && fullImg) {
          utils.remove(fullImg);
          animate(fullImg, { opacity: [0, 1], duration: 280, ease: 'out(2)' });
        }
      } else {
        phone.dataset.frame = targetFrame;
        if (desk) desk.hidden = id === 'full';
        if (aperture) aperture.hidden = id === 'full';
        if (glanceImg) glanceImg.hidden = id === 'full';
        if (fullImg) fullImg.hidden = id !== 'full';
      }
    }

    if (cueEl) {
      cueEl.textContent = id === 'full'
        ? 'Turn sideways to tap, pinch to zoom, type, or speak straight into your full desktop.'
        : 'Move across the desktop preview or trackpad to steer the 2.2x Glance lens, then tap Reply.';
    }

    if (id === 'glance') {
      requestAnimationFrame(() => updateLens(true));
    }
  }

  pills.forEach((p) => p.addEventListener('click', () => show(modeOf(p), true)));
  wireTablistKeys(pills, (p) => show(modeOf(p), true));

  if (typeof ResizeObserver === 'function' && desk) {
    new ResizeObserver(() => updateLens(true)).observe(desk);
  }

  aimAtReply();
  syncMirrorContent();
  show('glance', false);
  requestAnimationFrame(() => { aimAtReply(); updateLens(true); });
}

// =============================================================================
// SET-PIECE 5: Tactile Liquid-Glass Game Pad with Draggable Spring Thumbsticks (#play)
// Lock #3: Sentence-case HUD (Left stick, Right stick, Last input: Ready; ZERO IDLE/L2/glyphs)
// =============================================================================
function initGamePad(root) {
  const landPhone = root.querySelector('.land-phone');
  const layer = root.querySelector('.pad-hotspots');
  const readout = root.querySelector('[data-pad-readout]');
  const chips = [...root.querySelectorAll('[data-pad-layout], .pad-chip')];
  const hudLeft = root.querySelector('[data-hud-left]');
  const hudRight = root.querySelector('[data-hud-right]');
  const hudInput = root.querySelector('[data-hud-input]');
  const hudLeftDot = root.querySelector('[data-hud-dot-left], [data-hud-left-dot]');
  const hudRightDot = root.querySelector('[data-hud-dot-right], [data-hud-right-dot]');
  const hudLeftVec = root.querySelector('[data-hud-vec-left]');
  const hudRightVec = root.querySelector('[data-hud-vec-right]');
  const hudLeftRing = root.querySelector('[data-hud-ring-left]');
  const hudRightRing = root.querySelector('[data-hud-ring-right]');
  const hudLt = root.querySelector('[data-hud-lt]');
  const hudRt = root.querySelector('[data-hud-rt]');
  if (!layer || !readout) return;

  let activePad = 'standard';

  function fmtAxis(v) {
    const clean = Math.abs(v) < 0.01 ? 0 : v;
    const sign = clean >= 0 ? '+' : '-';
    return `${sign}${Math.abs(clean).toFixed(2)}`;
  }

  function kickChassis(dx, dy) {
    if (!landPhone || isReduced()) return;
    utils.remove(landPhone);
    animate(landPhone, {
      x: [dx, 0],
      y: [dy, 0],
      ease: SPRING.tap()
    });
  }

  function setTriggerBar(barEl, pressed, pulse = false) {
    if (!barEl) return;
    if (isReduced()) {
      barEl.style.transform = `scaleX(${pressed ? 1 : 0})`;
      return;
    }
    utils.remove(barEl);
    if (pulse) {
      animate(barEl, { scaleX: [0, 1, 0], duration: 320, ease: 'out(3)' });
    } else if (pressed) {
      animate(barEl, { scaleX: 1, duration: 140, ease: 'out(2)' });
    } else {
      animate(barEl, { scaleX: 0, ease: SPRING.stick() });
    }
  }

  function updateHudAxis(side, nx, ny) {
    const text = `${fmtAxis(nx)}, ${fmtAxis(ny)}`;
    const mag = Math.min(1, Math.hypot(nx, ny));
    const px = nx * 7.5;
    const py = -ny * 7.5;
    if (side === 'left') {
      if (hudLeft) hudLeft.textContent = text;
      if (hudLeftDot) hudLeftDot.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      if (hudLeftVec) {
        hudLeftVec.setAttribute('x2', (14 + px).toFixed(1));
        hudLeftVec.setAttribute('y2', (14 + py).toFixed(1));
        hudLeftVec.style.opacity = mag > 0.02 ? '0.9' : '0';
      }
      if (hudLeftRing) hudLeftRing.style.opacity = (0.28 + mag * 0.68).toFixed(2);
    } else {
      if (hudRight) hudRight.textContent = text;
      if (hudRightDot) hudRightDot.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      if (hudRightVec) {
        hudRightVec.setAttribute('x2', (14 + px).toFixed(1));
        hudRightVec.setAttribute('y2', (14 + py).toFixed(1));
        hudRightVec.style.opacity = mag > 0.02 ? '0.9' : '0';
      }
      if (hudRightRing) hudRightRing.style.opacity = (0.28 + mag * 0.68).toFixed(2);
    }
  }

  function setLastInput(name) {
    if (!hudInput) return;
    hudInput.textContent = name;
    if (!isReduced()) {
      utils.remove(hudInput);
      animate(hudInput, { scale: [0.92, 1], ease: SPRING.tap() });
    }
  }

  function spawnRipple(targetEl) {
    if (isReduced() || !targetEl) return;
    const rip = document.createElement('span');
    rip.className = 'pad-ripple';
    rip.setAttribute('aria-hidden', 'true');
    rip.style.cssText = 'position:absolute;inset:0;border-radius:inherit;border:2px solid rgba(79,139,255,.85);pointer-events:none;';
    targetEl.appendChild(rip);
    animate(rip, {
      scale: [0.55, 1.5],
      opacity: [0.78, 0],
      duration: 320,
      ease: 'out(3)',
      onComplete: () => rip.remove()
    });
  }

  // Wire or create the 12 pressable buttons (triggers, bumpers, D-pad, Select, Home, Start, A/B/X/Y)
  let existingBtns = [...root.querySelectorAll('[data-pad-btn]')];
  if (!existingBtns.length) {
    const frag = document.createDocumentFragment();
    for (const spot of PAD_BUTTONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pad-hit';
      b.dataset.padBtn = spot.id;
      b.style.left = `${spot.left}%`;
      b.style.top = `${spot.top}%`;
      b.style.width = `${spot.w}%`;
      b.style.height = `${spot.h}%`;
      b.setAttribute('aria-label', spot.label);
      frag.appendChild(b);
    }
    layer.appendChild(frag);
    existingBtns = [...layer.querySelectorAll('[data-pad-btn]')];
  }

  for (const btn of existingBtns) {
    const baseLabel = btn.getAttribute('aria-label') || btn.dataset.padLabel || btn.dataset.padBtn || 'Button';
    const isLt = /left trigger/i.test(baseLabel) || btn.dataset.padBtn === 'lt';
    const isRt = /right trigger/i.test(baseLabel) || btn.dataset.padBtn === 'rt';
    const isDpad = /d-pad/i.test(baseLabel) || btn.dataset.padBtn === 'dpad';

    btn.addEventListener('pointerdown', (e) => {
      btn.classList.add('is-pressed');
      let label = baseLabel;
      let tiltX = 0;
      let tiltY = 0;
      if (isDpad) {
        const r = btn.getBoundingClientRect();
        const ox = (e.clientX - (r.left + r.width / 2)) / Math.max(1, r.width / 2);
        const oy = (e.clientY - (r.top + r.height / 2)) / Math.max(1, r.height / 2);
        if (Math.abs(ox) > Math.abs(oy)) {
          label = ox < 0 ? 'D-pad left' : 'D-pad right';
          tiltY = ox < 0 ? -7 : 7;
        } else {
          label = oy < 0 ? 'D-pad up' : 'D-pad down';
          tiltX = oy < 0 ? 7 : -7;
        }
      }
      if (isLt) { setTriggerBar(hudLt, true); kickChassis(-0.8, 0.5); }
      if (isRt) { setTriggerBar(hudRt, true); kickChassis(0.8, 0.5); }
      if (!isReduced()) {
        utils.remove(btn);
        animate(btn, { scale: 0.92, rotateX: tiltX, rotateY: tiltY, duration: 90, ease: 'out(2)' });
      }
      spawnRipple(btn);
      setLastInput(label);
      readout.textContent = `Standard pad: ${label} pressed.`;
    });
    const releaseBtn = () => {
      btn.classList.remove('is-pressed');
      if (isLt) setTriggerBar(hudLt, false);
      if (isRt) setTriggerBar(hudRt, false);
      if (!isReduced()) {
        utils.remove(btn);
        animate(btn, { scale: 1, rotateX: 0, rotateY: 0, ease: SPRING.tap() });
      }
    };
    btn.addEventListener('pointerup', releaseBtn);
    btn.addEventListener('pointercancel', releaseBtn);
    btn.addEventListener('pointerleave', releaseBtn);
    btn.addEventListener('click', (e) => {
      if (e.detail === 0) {
        btn.classList.add('is-pressed');
        setTimeout(() => btn.classList.remove('is-pressed'), 180);
        if (isLt) setTriggerBar(hudLt, true, true);
        if (isRt) setTriggerBar(hudRt, true, true);
        pulseTap(btn);
        spawnRipple(btn);
        setLastInput(baseLabel);
        readout.textContent = `Standard pad: ${baseLabel} pressed.`;
      }
    });
  }

  // Wire or create BOTH draggable spring thumbsticks (Left & Right, multi-touch independent!)
  function wireStick(side) {
    const spec = PAD_STICK_SPECS[side];
    let gimbal = root.querySelector(`[data-pad-stick="${side}"]`);
    if (!gimbal) {
      gimbal = document.createElement('div');
      gimbal.className = `pad-stick pad-stick-${side}`;
      gimbal.dataset.padStick = side;
      gimbal.setAttribute('role', 'application');
      gimbal.setAttribute('tabindex', '0');
      gimbal.setAttribute('aria-label', `${spec.label}: drag or use arrow keys`);
      gimbal.style.left = `${(spec.left - spec.w / 2).toFixed(2)}%`;
      gimbal.style.top = `${(spec.top - spec.h / 2).toFixed(2)}%`;
      gimbal.style.width = `${spec.w}%`;
      gimbal.style.height = `${spec.h}%`;
      gimbal.innerHTML = '<span class="pad-stick-ring" aria-hidden="true"></span><span class="pad-stick-knob" data-stick-knob aria-hidden="true"></span>';
      layer.appendChild(gimbal);
    }

    let knob = gimbal.querySelector('[data-stick-knob], .pad-stick-knob');
    if (!knob) {
      knob = document.createElement('span');
      knob.className = 'pad-stick-knob';
      knob.dataset.stickKnob = '';
      knob.setAttribute('aria-hidden', 'true');
      gimbal.appendChild(knob);
    }

    let dragId = null;
    const state = { x: 0, y: 0 };
    let keyResetTimer = null;

    function maxRadius() {
      const r = gimbal.getBoundingClientRect();
      return Math.max(14, Math.min(r.width, r.height) * 0.27);
    }

    function applyOffset(dx, dy, scale = 1) {
      state.x = dx;
      state.y = dy;
      const rMax = maxRadius();
      const nx = utils.clamp(dx / rMax, -1, 1);
      const ny = utils.clamp(-dy / rMax, -1, 1);
      knob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale})`;
      const mag = Math.min(1, Math.hypot(nx, ny));
      gimbal.style.setProperty('--stick-mag', mag.toFixed(3));
      gimbal.setAttribute('aria-valuetext', mag < 0.02 ? 'Centered' : `${fmtAxis(nx)}, ${fmtAxis(ny)}`);
      updateHudAxis(side, nx, ny);
      return { nx, ny };
    }

    function snapCenter() {
      gimbal.classList.remove('is-dragging');
      const rMax = maxRadius();
      const mag = Math.min(1, Math.hypot(state.x, state.y) / rMax);
      if (mag > 0.65) {
        kickChassis(-Math.sign(state.x) * 0.9, -Math.sign(state.y) * 0.9);
      }
      if (isReduced()) {
        applyOffset(0, 0, 1);
        return;
      }
      utils.remove(state);
      animate(state, {
        x: 0,
        y: 0,
        ease: SPRING.stick(),
        onUpdate: () => applyOffset(state.x, state.y, 1)
      });
    }

    gimbal.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragId = e.pointerId;
      try { gimbal.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
      gimbal.classList.add('is-dragging');
      utils.remove(state);
      setLastInput(spec.label);
      const r = gimbal.getBoundingClientRect();
      const rMax = maxRadius();
      const vx = e.clientX - (r.left + r.width / 2);
      const vy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(vx, vy);
      const clamped = dist > rMax ? rMax : dist;
      const ang = Math.atan2(vy, vx);
      const { nx, ny } = applyOffset(Math.cos(ang) * clamped, Math.sin(ang) * clamped, 0.94);
      readout.textContent = `Standard pad: dragging ${spec.label} (${fmtAxis(nx)}, ${fmtAxis(ny)}). Release to feel it center.`;
    });

    gimbal.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dragId) return;
      const r = gimbal.getBoundingClientRect();
      const rMax = maxRadius();
      const vx = e.clientX - (r.left + r.width / 2);
      const vy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(vx, vy);
      const clamped = dist > rMax ? rMax : dist;
      const ang = Math.atan2(vy, vx);
      const { nx, ny } = applyOffset(Math.cos(ang) * clamped, Math.sin(ang) * clamped, 0.95);
      readout.textContent = `Standard pad: dragging ${spec.label} (${fmtAxis(nx)}, ${fmtAxis(ny)}). Release to feel it center.`;
    });

    const releaseStick = (e) => {
      if (e.pointerId !== dragId) return;
      dragId = null;
      snapCenter();
    };
    gimbal.addEventListener('pointerup', releaseStick);
    gimbal.addEventListener('pointercancel', releaseStick);

    gimbal.addEventListener('keydown', (e) => {
      const rMax = maxRadius();
      let dx = 0;
      let dy = 0;
      if (e.key === 'ArrowLeft') dx = -rMax * 0.85;
      else if (e.key === 'ArrowRight') dx = rMax * 0.85;
      else if (e.key === 'ArrowUp') dy = -rMax * 0.85;
      else if (e.key === 'ArrowDown') dy = rMax * 0.85;
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pulseTap(knob);
        setLastInput(`${spec.label} click`);
        readout.textContent = `Standard pad: ${spec.label} clicked in.`;
        return;
      } else {
        return;
      }
      e.preventDefault();
      clearTimeout(keyResetTimer);
      utils.remove(state);
      const { nx, ny } = applyOffset(dx, dy, 0.94);
      setLastInput(spec.label);
      readout.textContent = `Standard pad: ${spec.label} moved (${fmtAxis(nx)}, ${fmtAxis(ny)}).`;
      keyResetTimer = setTimeout(snapCenter, 240);
    });
  }

  wireStick('left');
  wireStick('right');
  updateHudAxis('left', 0, 0);
  updateHudAxis('right', 0, 0);
  if (hudInput && !hudInput.textContent.trim()) hudInput.textContent = 'Ready';

  const layoutOfChip = (c) => c.dataset.padLayout || c.dataset.pad;
  const selectChip = (chip) => {
    activePad = layoutOfChip(chip);
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-selected', String(on));
    });
    pulseTap(chip);
    readout.textContent = PAD_DESCRIPTIONS[activePad] || PAD_DESCRIPTIONS.standard;
  };
  chips.forEach((chip) => chip.addEventListener('click', () => selectChip(chip)));
  wireTablistKeys(chips, selectChip);
}

// =============================================================================
// SET-PIECE 6 (Home #stick): 10-Color Studio Plinth + Flash Infrared Wave
// =============================================================================
function initHomeStick(root) {
  initStickColorStudio(root, { assetPrefix: 'assets/' });

  const irBtn = root.querySelector('[data-ir-trigger]');
  const irSvg = root.querySelector('[data-ir-svg], .ir-wave-svg');
  const irStatus = root.querySelector('[data-ir-status]');

  if (irBtn) {
    irBtn.addEventListener('click', () => {
      pulseTap(irBtn);
      fireIrWave(irSvg, { reverse: false });
      if (irStatus) {
        irStatus.textContent = 'Four infrared lights flashed together to wake a switched-off TV.';
      }
    });
  }
}

// =============================================================================
// SET-PIECE 7: Local-Only Privacy Signal Shield (#private)
// =============================================================================
function initPrivacyShield(root) {
  const toggleBtn = root.querySelector('[data-shield-toggle]');
  const paths = [...root.querySelectorAll('.priv-conduit, [data-priv-path], .priv-path')];
  const beads = [...root.querySelectorAll('[data-priv-bead], .priv-bead')];
  const peerDots = [...root.querySelectorAll('.shield-peer .mode-dot')];
  const probe = root.querySelector('[data-priv-probe], .priv-probe-path, .priv-probe');
  const deflectRing = root.querySelector('[data-priv-deflect], .priv-deflect');
  const shieldBar = root.querySelector('[data-shield-barrier], [data-priv-shield], .shield-barrier');

  if (!paths.length) return;

  let userPaused = false;
  let inView = false;
  let tl = null;

  function syncBtn() {
    if (!toggleBtn) return;
    toggleBtn.textContent = userPaused ? 'Play' : 'Pause';
    toggleBtn.setAttribute('aria-pressed', String(userPaused));
    toggleBtn.setAttribute('aria-label', userPaused ? 'Play local signal animation' : 'Pause local signal animation');
  }

  if (isReduced()) {
    for (const b of beads) b.style.opacity = '0';
    if (probe) probe.style.opacity = '0';
    if (toggleBtn) toggleBtn.hidden = true;
    return;
  }

  const pathById = {
    pc: root.querySelector('#priv-path-pc') || paths[0],
    tv: root.querySelector('#priv-path-tv') || paths[1] || paths[0],
    stick: root.querySelector('#priv-path-stick') || paths[2] || paths[0]
  };

  // Reset bead cx/cy to 0 so svg.createMotionPath translates dead-center along each conduit
  for (const b of beads) {
    b.setAttribute('cx', '0');
    b.setAttribute('cy', '0');
    b.style.opacity = '0';
  }

  tl = createTimeline({
    loop: true,
    autoplay: false,
    defaults: { ease: 'inOut(2)' }
  });

  const pulsePlan = [
    { key: 'pc', path: pathById.pc, dotIdx: 0, startAt: 0, dur: 1050, reversed: false },
    { key: 'tv', path: pathById.tv, dotIdx: 1, startAt: 900, dur: 1050, reversed: false },
    { key: 'ack', path: pathById.pc, dotIdx: -1, startAt: 1250, dur: 960, reversed: true },
    { key: 'stick', path: pathById.stick, dotIdx: 2, startAt: 1850, dur: 1050, reversed: false }
  ];

  pulsePlan.forEach(({ key, path, dotIdx, startAt, dur, reversed }) => {
    if (!path) return;
    const bead = beads.find((b) => b.dataset.privBead === key);
    if (!reversed) {
      const [drawable] = svg.createDrawable(path, 0, 1);
      tl.add(drawable, {
        draw: ['0 0', '0.25 0.9', '0 1'],
        duration: dur,
        ease: 'inOut(2)'
      }, startAt);
    }
    if (bead) {
      const mp = svg.createMotionPath(path);
      tl.add(bead, {
        ...mp,
        opacity: [0, 1, 1, 0],
        duration: dur,
        reversed,
        ease: 'inOut(2)'
      }, startAt);
    }
    if (dotIdx >= 0 && peerDots[dotIdx]) {
      tl.add(peerDots[dotIdx], {
        scale: [1, 1.55, 1],
        duration: 320,
        ease: 'out(3)'
      }, startAt + dur - 140);
    }
  });

  if (probe) {
    const [probeDraw] = svg.createDrawable(probe, 0, 0);
    tl.add(probeDraw, {
      draw: ['0 0', '0.28 1', '1 1'],
      opacity: [0, 0.72, 0],
      duration: 680,
      ease: 'out(3)'
    }, 2680);
  }

  if (deflectRing) {
    deflectRing.style.transformBox = 'fill-box';
    deflectRing.style.transformOrigin = '50% 50%';
    tl.set(deflectRing, { scale: 0.4, opacity: 0 }, 0);
    tl.add(deflectRing, {
      scale: [0.4, 1.5],
      opacity: [0.82, 0],
      duration: 460,
      ease: 'out(3)'
    }, 2900);
  }

  if (shieldBar) {
    tl.add(shieldBar, {
      opacity: [0.65, 1, 0.65],
      scaleY: [1, 1.03, 1],
      duration: 520,
      ease: 'out(2)'
    }, 2920);
  }

  tl.add({}, { duration: 1 }, 4200);

  observeInView(root, {
    threshold: 0.15,
    onEnter: () => {
      inView = true;
      if (!userPaused && !isReduced()) tl.play();
      syncBtn();
    },
    onLeave: () => {
      inView = false;
      tl.pause();
      syncBtn();
    }
  });

  toggleBtn?.addEventListener('click', () => {
    pulseTap(toggleBtn);
    userPaused = !userPaused;
    if (userPaused) tl.pause();
    else if (inView) tl.play();
    syncBtn();
  });

  REDUCE_MQ.addEventListener('change', () => {
    if (isReduced()) {
      tl.pause();
      for (const b of beads) b.style.opacity = '0';
      if (toggleBtn) toggleBtn.hidden = true;
    } else if (toggleBtn) {
      toggleBtn.hidden = false;
      if (inView && !userPaused) tl.play();
      syncBtn();
    }
  });

  syncBtn();
}

// =============================================================================
// Mount All Present Set-Pieces & Page Helpers (Home + /get/)
// =============================================================================
const workbench = document.querySelector('[data-try-workbench]');
if (workbench) initTryWorkbench(workbench);

const collapseStage = document.querySelector('[data-collapse-stage]');
if (collapseStage) initCollapseStage(collapseStage);

const explorer = document.querySelector('[data-feature-explorer]');
if (explorer) initFeatureExplorer(explorer);

const screenToggle = document.querySelector('[data-screen-toggle]');
if (screenToggle) initScreenToggle(screenToggle);

const gamePad = document.querySelector('[data-game-pad]');
if (gamePad) initGamePad(gamePad);

const homeStick = document.querySelector('[data-home-stick]');
if (homeStick) initHomeStick(homeStick);

const privacyShield = document.querySelector('[data-privacy-shield]');
if (privacyShield) initPrivacyShield(privacyShield);

initPageHelpers();
