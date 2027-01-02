// Open Controller Home & Get interactive physics module (Anime.js v4.5.0).
// Powers all signature set-pieces with calm Dieter Rams / Braun monochrome physics:
// 1. Hero Kinetic Workbench (#try): single monochrome Flow Bar, 1.5px progress rail, looping 5-beat Live Convenience Flow + instant human takeover.
// 2. TBWA Six Remotes Collapse (#collapse): centered viewport 950ms hold -> smooth collapse into Phone + 49mm Apple Watch + hover previews.
// 3. 6-Plate Parallel Hardware Showcase (#everything): 2x3 real hardware plinths with 3D tilt & instant chassis morph.
// 4. 50/50 Obsidian Dual Studio (#screen + #play): Glance/Full/Sign left + Clip-on Razer Kishi Monochrome Info Deck & Touch Pad right.
// 5. Handspan Stick Studio (#stick): 10-color matte studio plinth, All 10 finishes toggle, 3D tilt, Flash infrared wave + TV awake LED + 3-piece nested plug.
// 6. Local-Only Privacy Signal Shield (#private): monochrome drafting conduits, barrier deflection ring, Pause/Play.
// Plus: payoff deep-jump demo triggers, .nav scroll-spy, OS-aware CTAs, and local ISO/IEC 18004 QR renderer.

import {
  animate,
  createTimeline,
  createAnimatable,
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
  initStickPlugAnatomy,
  initPageHelpers,
  renderQR
} from './physics.js';

const PAUSE_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2.5" width="3.5" height="11" rx="1"/><rect x="9.5" y="2.5" width="3.5" height="11" rx="1"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 2.6c0-.6.65-.95 1.15-.65l8.1 5.4c.45.3.45 1 0 1.3l-8.1 5.4c-.5.3-1.15-.05-1.15-.65V2.6z"/></svg>';

const BAR_SLOTS = {
  tv: { keys: { left: 4, width: 13 }, pc: { left: 17.5, width: 12.5 }, tv: { left: 44, width: 52 } },
  pc: { keys: { left: 4, width: 13 }, pc: { left: 18, width: 49 }, tv: { left: 83, width: 13 } },
  sonos: { keys: { left: 4, width: 13 }, pc: { left: 17.5, width: 12.5 }, tv: { left: 44, width: 52 } },
  keys: { keys: { left: 4, width: 49 }, pc: { left: 56, width: 13 }, tv: { left: 83, width: 13 } },
  game: { keys: { left: 4, width: 49 }, pc: { left: 56, width: 13 }, tv: { left: 83, width: 13 } },
  slides: { keys: { left: 4, width: 49 }, pc: { left: 56, width: 13 }, tv: { left: 83, width: 13 } }
};

const MODE_META = {
  tv: { dev: 'Living Room TV', via: 'Home Wi-Fi' },
  pc: { dev: 'Mac / Work PC', via: 'Bluetooth + Glance' },
  sonos: { dev: 'Living Room + Kitchen', via: 'Sonos · Wi-Fi' },
  keys: { dev: 'Claude Code', via: 'iPhone + Watch' },
  game: { dev: 'PC Game Pad', via: 'Bluetooth HID' },
  slides: { dev: 'Room screen', via: 'Bluetooth' }
};

const FLOW_BEATS = [
  { mode: 'tv', duration: 3300, cue: 'Type TV searches in two seconds instead of pecking arrow keys.' },
  { mode: 'pc', duration: 4600, cue: 'Drag the trackpad for Glance 2.2x, tap Reply, and type straight into Mail.' },
  { mode: 'sonos', duration: 3100, cue: 'Group Sonos rooms, adjust volume, or skip tracks over home Wi-Fi.' },
  { mode: 'keys', duration: 3900, cue: 'Hold Approve on iPhone or Apple Watch — Claude Code runs the moment you confirm.' },
  { mode: 'game', duration: 3300, cue: 'Flip sideways into a Bluetooth game controller — steer, throttle, and shift live.' },
  { mode: 'slides', duration: 3300, cue: 'Shine a live pointer on slides, or tap Black screen to bring eyes back to you.' }
];

const HOLD_MS = 380;

const CLAUDE_SCENARIOS = {
  migration: {
    userPrompt: 'Run pending schema migration and verify zero rows lost',
    step1Html: 'Read(<code>db/migrations/20261230_device_keys.sql</code>)',
    step2Html: 'Bash(<code>psql --dry-run -f 20261230_device_keys.sql</code>)',
    diffDel: '−  DROP TABLE legacy_session_tokens;',
    diffAdd: '+  ALTER TABLE paired_devices ADD COLUMN key_fp TEXT NOT NULL;',
    ask: 'Run destructive migration on prod_primary?',
    opts: [
      '1. Yes',
      '2. Yes, allow all edits during this session (shift+tab)',
      '3. No, abort and tell Claude what to change (esc)'
    ],
    runningOut: '● Executing 20261230_device_keys.sql on prod_primary…\n● Verifying row count and foreign keys…',
    passedOut: '● Applied 20261230_device_keys.sql on prod_primary\n● Verified 0 rows lost · 14,820 paired devices intact\n✓ Migration committed cleanly in 1.1s',
    stopOut: '✕ Migration aborted (Esc). prod_primary left untouched.'
  },
  diff: {
    userPrompt: 'Fix Glance lens offset on trackpad and run checks',
    step1Html: 'Read(<code>Phone/GlanceLens.swift</code>)',
    step2Html: 'Edit(<code>Phone/GlanceLens.swift</code>)',
    diffDel: '−  let origin = CGPoint(x: cursor.x, y: cursor.y)',
    diffAdd: '+  let origin = CGPoint(x: cursor.x - size.width * 0.5, y: cursor.y - size.height * 0.5)',
    ask: 'Do you want to make this edit to GlanceLens.swift?',
    opts: [
      '1. Yes',
      '2. Yes, allow all edits during this session (shift+tab)',
      '3. No, and tell Claude what to do differently (esc)'
    ],
    runningOut: '● Applied edit to Phone/GlanceLens.swift\n● Bash(swift test)…',
    passedOut: '● Applied edit to Phone/GlanceLens.swift\n● Bash(swift test)\n✓ 56 tests passed in 2.4s',
    stopOut: '✕ Edit cancelled (Esc). Waiting for your next instruction.'
  }
};

// Mapped directly onto real assets/s-watch-agent.webp buttons
const WATCH_AGENT_BUTTONS = [
  { id: 'stop', label: 'Hold Stop on Apple Watch', left: 5.5, top: 27, w: 34.5, h: 24, hold: true },
  { id: 'approve', label: 'Hold Approve on Apple Watch', left: 42.5, top: 27, w: 51.5, h: 24, hold: true },
  { id: '1', label: 'Choice 1 on Apple Watch', left: 5.5, top: 53, w: 28, h: 19 },
  { id: '2', label: 'Choice 2 on Apple Watch', left: 36, top: 53, w: 28, h: 19 },
  { id: '3', label: 'Choice 3 on Apple Watch', left: 66.5, top: 53, w: 28, h: 19 },
  { id: 'ctrlc', label: 'Control C on Apple Watch', left: 5.5, top: 74, w: 43, h: 19.5 },
  { id: 'mode', label: 'Mode on Apple Watch', left: 51.5, top: 74, w: 43, h: 19.5 }
];

const SONOS_TRACKS = [
  { title: 'Midnight Horizon', artist: 'North Coast Quartet · Studio Sessions', img: 'assets/photo-nebula.webp' },
  { title: 'Pacific Drift', artist: 'Harbor Acoustic Trio · Live Tape', img: 'assets/photo-coast.webp' },
  { title: 'Evening Lanterns', artist: 'Alder & Stone · Room One', img: 'assets/tile-3.webp' }
];

const KB_ROWS = [
  { top: 68.5, h: 5.5, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], left: 1.5, step: 9.7, w: 8.8 },
  { top: 75.0, h: 5.5, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], left: 6.2, step: 9.7, w: 8.8 },
  { top: 81.3, h: 5.5, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'], left: 15.8, step: 9.7, w: 8.8 }
];

// Mapped directly onto real assets/s-keys-agent-{light,dark}.webp buttons
const KEYS_BUTTONS = [
  { id: '1', label: 'Choice 1', left: 6.5, top: 36.2, w: 27, h: 7.4 },
  { id: '2', label: 'Choice 2', left: 36.5, top: 36.2, w: 27, h: 7.4 },
  { id: '3', label: 'Choice 3', left: 66.5, top: 36.2, w: 27, h: 7.4 },
  { id: 'ctrlc', label: 'Control C', left: 6.5, top: 44.5, w: 42.5, h: 6.8 },
  { id: 'mode', label: 'Mode', left: 51, top: 44.5, w: 42.5, h: 6.8 },
  { id: 'send', label: 'Send', left: 6.5, top: 52.0, w: 42.5, h: 6.8 },
  { id: 'yes', label: 'Yes', left: 51, top: 52.0, w: 42.5, h: 6.8 },
  { id: 'stop', label: 'Hold Stop', left: 6.5, top: 59.5, w: 42.5, h: 12.6, hold: true },
  { id: 'approve', label: 'Hold Approve', left: 51, top: 59.5, w: 42.5, h: 12.6, hold: true }
];

const CLAUDE_MODES = ['Ask before edits', 'Auto-accept edits', 'Plan mode'];

const SLIDES_BUTTONS = [
  { id: 'start', label: 'Start show', left: 6, top: 14.5, w: 34, h: 5.4 },
  { id: 'timer', label: 'Reset timer', left: 45, top: 14.5, w: 13, h: 5.4 },
  { id: 'end', label: 'End show', left: 62, top: 14.5, w: 32, h: 5.4 },
  { id: 'prev', label: 'Previous slide', left: 4, top: 86.2, w: 27, h: 11 },
  { id: 'black', label: 'Black screen', left: 32, top: 86.2, w: 36, h: 11 },
  { id: 'next', label: 'Next slide', left: 69, top: 86.2, w: 27, h: 11 }
];

const TV_ITEMS = [
  {
    id: 'ridge', title: 'Mountain Ridge', tags: 'mountain ridge alpine hills nature', genre: 'nature', mood: 'alpine', saved: true,
    img: 'assets/tile-1.webp', sub: 'Nature · 2026 · 4K HDR · 5.1 Surround', quality: '4K HDR',
    desc: 'High-altitude granite ridges filmed at first light across three seasons.',
    cc: '“At first light, the northern granite wall clears above the valley cloud deck.”',
    elapsedSec: 608, totalSec: 2520
  },
  {
    id: 'trail', title: 'Mountain Trail', tags: 'mountain trail ridge walk outdoors nature', genre: 'nature', mood: 'alpine', saved: false,
    img: 'assets/tile-4.webp', sub: 'Outdoors · 2025 · HDR · Feature', quality: 'HDR',
    desc: 'A quiet single-take walk across coastal highlands from dawn to dusk.',
    cc: '“Wind drops along the upper saddle just before the ridge path turns west.”',
    elapsedSec: 245, totalSec: 2280
  },
  {
    id: 'nebula', title: 'Cosmic Cliffs', tags: 'cosmic cliffs space nebula stars', genre: 'space', mood: 'cosmos', saved: true,
    img: 'assets/photo-nebula.webp', sub: 'Space · 2026 · 4K HDR · S1 · E3', quality: '4K HDR',
    desc: 'Deep-sky infrared starfields rendered in native 4K from orbital archives.',
    cc: '“Seven light-years tall, this dust ridge glows from newborn stars just beyond the rim.”',
    elapsedSec: 2074, totalSec: 3240
  },
  {
    id: 'coast', title: 'Coast Road', tags: 'coast road ocean drive travel', genre: 'travel', mood: 'coastal', saved: true,
    img: 'assets/photo-coast.webp', sub: 'Travel · 2025 · 4K · Feature', quality: '4K',
    desc: 'Two hundred miles of cliffside coastal highway after a winter storm.',
    cc: '“After the squall passes, the headland road stays empty for forty miles.”',
    elapsedSec: 412, totalSec: 2760
  },
  {
    id: 'beach', title: 'Golden Beach', tags: 'golden beach ocean surf travel', genre: 'travel', mood: 'sunset', saved: false,
    img: 'assets/tile-2.webp', sub: 'Travel · 2024 · HD · Short film', quality: 'HD',
    desc: 'Low-tide swells and amber light along the southern shore.',
    cc: '“Low tide uncovers mirror-flat sand across the entire southern cove.”',
    elapsedSec: 180, totalSec: 1740
  },
  {
    id: 'town', title: 'Cliffside Town', tags: 'cliffside town coast evening travel', genre: 'travel', mood: 'sunset', saved: false,
    img: 'assets/tile-3.webp', sub: 'Travel · 2026 · HDR · Feature', quality: 'HDR',
    desc: 'Stone terraces, harbor lanterns, and evening bells above the bay.',
    cc: '“Lanterns light up terrace by terrace as the last ferry clears the breakwater.”',
    elapsedSec: 310, totalSec: 2040
  }
];

const TV_INPUTS = ['Living Room TV', 'Input 1', 'Input 2'];

const KISHI_ROUTES = [
  {
    sector: 'Harbor Ave',
    d: 'M 258 64 L 176 64 L 176 113 L 84 113 L 84 146',
    baseSpeed: 54,
    gear: '3rd',
    heading: 'SW 214°',
    restPt: [176, 113]
  },
  {
    sector: 'Coastal Hwy',
    d: 'M 46 144 L 84 113 L 176 113 L 176 64 L 258 64 L 274 106',
    baseSpeed: 64,
    gear: '4th',
    heading: 'NE 052°',
    restPt: [132, 113]
  },
  {
    sector: 'Civic Center',
    d: 'M 46 144 L 84 113 L 84 64 L 176 64 L 176 28',
    baseSpeed: 58,
    gear: '4th',
    heading: 'N 008°',
    restPt: [84, 88]
  }
];

const GLANCE_THREADS = [
  {
    sender: 'Print shop',
    initials: 'PS',
    meta: 'To: You · Today, 8:45 AM',
    tag: 'Proof',
    subject: 'Your proof is ready',
    greeting: 'Hello,',
    body: 'Your matte poster proof is on the front table. Stop by before five if the color looks right.',
    question: 'Ready to print the full run?',
    cardTitle: 'poster-proof-v3.pdf',
    cardSub: '4.2 MB · Matte 24×36 in · Front counter',
    cardBadge: 'PDF proof',
    prev: 'You wrote yesterday: “Please run one matte test sheet first.”',
    cta: 'Approve proof'
  },
  {
    sender: 'Travel desk',
    initials: 'TD',
    meta: 'To: You · Today, 9:18 AM',
    tag: 'Trip',
    subject: 'Train times for Monday',
    greeting: 'Hello,',
    body: 'The 8:12 is full. The 8:42 still has seats together and gets in at 11:05, in time for your 11:30.',
    question: 'Shall I book the 8:42?',
    cardTitle: '08:42 → 11:05 Express',
    cardSub: 'Car 4, Seats 12A–12B · 25 min before 11:30',
    cardBadge: '2 seats held',
    prev: 'You wrote at 8:52 AM: “Can we aim to arrive before the 11:30 review?”',
    cta: 'Reply'
  },
  {
    sender: 'Library',
    initials: 'LB',
    meta: 'To: You · Yesterday, 4:10 PM',
    tag: 'Library',
    subject: 'Two books due soon',
    greeting: 'Hello,',
    body: 'Your hold shelf has one waiting pickup and two books due Thursday afternoon.',
    question: 'Renew both for another week?',
    cardTitle: '2 books due Thursday',
    cardSub: '1 hold ready at Desk B · Free 7-day renew',
    cardBadge: 'Due Thu',
    prev: 'Automated notice · Account ending 4108',
    cta: 'Renew'
  },
  {
    sender: 'Hardware store',
    initials: 'HS',
    meta: 'To: You · Saturday, 11:20 AM',
    tag: 'Delivery',
    subject: 'Order on its way',
    greeting: 'Hello,',
    body: 'Your parcel left the local depot this morning and is set to arrive between two and four.',
    question: 'Leave it inside the porch?',
    cardTitle: 'Parcel out for delivery',
    cardSub: 'Local depot · Est. 2:00 – 4:00 PM today',
    cardBadge: 'In transit',
    prev: 'Order #4812 · Aluminum standoffs & matte enclosure screws',
    cta: 'Confirm'
  }
];

const SAMPLE_SIGNATURE_PATH = 'M 38 66 C 54 22, 66 20, 62 66 C 72 44, 88 38, 94 58 C 102 44, 114 40, 120 58 C 132 24, 144 26, 140 62 C 154 44, 174 42, 184 56 C 198 40, 218 44, 232 58 C 248 52, 266 48, 284 52';

const COLLAPSE_SURFACES = [
  {
    id: 'tv',
    asset: (t) => `assets/s-tv-${t}.webp`,
    caption: 'TV clicker: swipe pad or arrow buttons, phone keyboard search, power, input, and volume over home Wi-Fi.'
  },
  {
    id: 'trackpad',
    asset: (t) => `assets/s-trackpad-${t}.webp`,
    caption: 'Trackpad: one-finger pointing, tap to click, two-finger scroll, joystick, and air mouse over Bluetooth.'
  },
  {
    id: 'codewords',
    asset: (t) => `assets/s-codewords-${t}.webp`,
    caption: 'Code words: say "pineapple" to type a Face ID secret or run a shortcut strictly on your phone.'
  },
  {
    id: 'slides',
    asset: (t) => `assets/s-slides-${t}.webp`,
    caption: 'Slide pointer: tap anywhere for the next slide, hold to shine a live pointer, or blank the screen.'
  },
  {
    id: 'gamepad',
    asset: (t) => `assets/s-controller-card-${t}.webp`,
    caption: 'Game pad: six customizable glass layouts over Bluetooth, or pass through a physical controller.'
  },
  {
    id: 'keys',
    asset: (t) => `assets/s-keys-agent-${t}.webp`,
    caption: 'Shortcut deck: hold-to-press coding agent keys, eight ready shortcut sets, and shareable custom keys.'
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

// =============================================================================
// SET-PIECE 1: Hero Kinetic Workbench (#try)
// =============================================================================
function initTryWorkbench(root) {
  const benchEl = root.querySelector('.try-bench');
  const phoneEl = root.querySelector('[data-try-phone], .try-phone');
  const hwSwitchEl = root.querySelector('[data-try-hw-switch]');
  const hwBtns = [...root.querySelectorAll('[data-try-hw]')];
  const viewport = root.querySelector('.try-viewport');
  const screenGlint = root.querySelector('[data-try-glint], .try-screen-glint');
  const screenImgA = root.querySelector('[data-try-screen-a], .try-screen-img');
  const screenImgB = root.querySelector('[data-try-screen-b]');
  const padZone = root.querySelector('[data-try-pad], .try-pad-zone');
  const clickBtn = root.querySelector('.try-click-btn');
  const rclickBtn = root.querySelector('[data-try-rclick]');
  const micBtn = root.querySelector('[data-try-mic], .try-mic-btn');
  const tvPowerBtn = root.querySelector('[data-try-tv-power]');
  const tvInputBtn = root.querySelector('[data-try-tv-input]');
  const tvMuteBtn = root.querySelector('[data-try-tv-mute]');
  const tvSegBtns = [...root.querySelectorAll('[data-try-tv-seg]')];
  const tvDpadBtns = [...root.querySelectorAll('[data-try-dpad]')];
  const tvPlayBtn = root.querySelector('[data-try-tv-play]');
  const tvBackBtn = root.querySelector('[data-try-tv-back]');
  const tvHomeBtn = root.querySelector('[data-try-tv-home]');
  const tvVolBtns = [...root.querySelectorAll('[data-try-tv-vol]')];
  const escBtn = root.querySelector('[data-try-esc]');
  const pcTypeBtn = root.querySelector('[data-try-pc-type]');
  const typeBtn = root.querySelector('.try-type-btn');
  const searchBtn = root.querySelector('.try-search-btn');
  const tabBtns = [...root.querySelectorAll('.try-tab-btn')];
  const kbLayer = root.querySelector('.try-kb-layer');
  const kbFieldText = root.querySelector('.try-kb-field-text');
  const kbKeysEl = root.querySelector('[data-try-tv-keys], .try-kb-keys');
  const keysLayer = root.querySelector('[data-try-keys-grid], .try-keys-layer');
  const watchLayer = root.querySelector('[data-try-watch-grid]');
  const hgameLayer = root.querySelector('[data-try-hgame-grid]');
  const slidesLayer = root.querySelector('[data-try-slides-grid], .try-slides-layer');
  const touchDot = root.querySelector('[data-try-touch-dot], .try-touch-dot');
  const pointerEl = root.querySelector('[data-try-pointer], .try-pointer');
  const rippleEl = root.querySelector('[data-try-ripple], .try-ripple');
  const voiceToast = root.querySelector('[data-try-voice], .try-voice-toast');
  const voiceText = voiceToast?.querySelector('[data-try-voice-text], .try-voice-text');
  const voiceBars = voiceToast ? [...voiceToast.querySelectorAll('.try-voice-bars i')] : [];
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

  if (!viewport || !screenImgA || !padZone) return null;

  const swapPhoneScreen = createImageCrossfader(screenImgA, screenImgB);
  const modeOfBtn = (b) => b.dataset.tryMode || b.dataset.mode;
  const modeOfView = (v) => v.dataset.tryView || v.dataset.view;
  const progBarsByMode = new Map();
  for (const btn of modeBtns) {
    const bar = btn.querySelector('[data-try-prog]');
    if (bar) {
      bar.style.transformOrigin = 'left center';
      bar.style.transform = 'scaleX(0)';
      progBarsByMode.set(modeOfBtn(btn), bar);
    }
  }

  // TV refs
  const tvViewEl = root.querySelector('[data-try-view="tv"]');
  const tvSearchBox = root.querySelector('.try-tv-search, [data-tv-search]');
  const tvQueryEl = root.querySelector('.try-tv-query, [data-tv-query]');
  const tvPhEl = root.querySelector('.try-tv-ph, [data-tv-ph]');
  const tvCountEl = root.querySelector('.try-tv-count, [data-tv-count]');
  const tvStateEl = root.querySelector('[data-tv-state]');
  const tvStandbyEl = root.querySelector('[data-tv-standby]');
  const tvNavBtns = [...root.querySelectorAll('[data-tv-nav]')];
  const tvGenreBtns = [...root.querySelectorAll('[data-tv-genre]')];
  const tvHintEl = root.querySelector('[data-tv-hint]');
  const tvWatchSelBtn = root.querySelector('[data-tv-watch-sel]');
  const tvInputBadge = root.querySelector('[data-tv-input-badge]');
  const tvVolNum = root.querySelector('[data-tv-vol-num]');
  const tvOsdEl = root.querySelector('[data-tv-osd]');
  const tvOsdLabel = root.querySelector('[data-tv-osd-label]');
  const tvOsdFill = root.querySelector('[data-tv-osd-fill]');
  const tvTiles = [...root.querySelectorAll('.try-tv-tile, [data-tv-idx]')];
  const tvNow = root.querySelector('.try-tv-now, [data-tv-now]');
  const tvNowImg = tvNow?.querySelector('img');
  const tvNowTitle = tvNow?.querySelector('[data-tv-now-title], strong');
  const tvNowMeta = tvNow?.querySelector('[data-tv-now-meta]');
  const tvNowDesc = tvNow?.querySelector('[data-tv-now-desc]');
  const tvCcLine = tvNow?.querySelector('[data-tv-cc-line]');
  const tvNowBadge = tvNow?.querySelector('[data-tv-now-badge]');
  const tvNowElapsed = tvNow?.querySelector('[data-tv-now-elapsed]');
  const tvNowTotal = tvNow?.querySelector('[data-tv-now-total]');
  const tvNowFill = tvNow?.querySelector('[data-tv-now-fill]');
  const tvScrubBar = tvNow?.querySelector('[data-tv-scrub-bar]');
  const tvNowToggle = tvNow?.querySelector('[data-tv-now-toggle]');
  const tvNowSeekBtns = tvNow ? [...tvNow.querySelectorAll('[data-tv-now-seek]')] : [];
  const tvNowCcBtn = tvNow?.querySelector('[data-tv-now-cc]');
  const tvNowBack = tvNow?.querySelector('[data-tv-back]');

  // Work PC Mail + Dynamic Glance + Email Keyboard refs
  const pcDesk = root.querySelector('[data-pc-desk]');
  const pcMailWin = root.querySelector('[data-pc-mail-win]');
  const pcMailRows = [...root.querySelectorAll('[data-pc-mail]')];
  const pcAvatarEl = root.querySelector('[data-pc-avatar]');
  const pcSenderEl = root.querySelector('[data-pc-sender]');
  const pcMetaEl = root.querySelector('[data-pc-meta]');
  const pcTagEl = root.querySelector('[data-pc-tag]');
  const pcSubjectEl = root.querySelector('[data-pc-subject]');
  const pcBodyEl = root.querySelector('[data-pc-body]');
  const pcCardEl = root.querySelector('[data-pc-card]');
  const pcCardTitle = root.querySelector('[data-pc-card-title]');
  const pcCardSub = root.querySelector('[data-pc-card-sub]');
  const pcCardBadge = root.querySelector('[data-pc-card-badge]');
  const pcPrevEl = root.querySelector('[data-pc-prev]');
  const pcPrevText = root.querySelector('[data-pc-prev-text]');
  const pcActionsEl = root.querySelector('[data-pc-actions]');
  const pcReplyBtn = root.querySelector('[data-pc-action="reply"]');
  const pcArchiveBtn = root.querySelector('[data-pc-action="archive"]');
  const pcAttachBtn = root.querySelector('[data-pc-action="attach"]');
  const pcReplyBox = root.querySelector('[data-pc-reply-box]');
  const pcReplyField = root.querySelector('[data-pc-reply-field]');
  const pcReplyTo = root.querySelector('[data-pc-reply-to]');
  const pcReplyPh = root.querySelector('[data-pc-reply-ph]');
  const pcReplyText = root.querySelector('[data-pc-reply-text]');
  const pcSentPill = root.querySelector('[data-pc-sent]');
  const pcSendBtn = root.querySelector('[data-pc-send]');
  const pcCancelBtn = root.querySelector('[data-pc-cancel]');
  const pcReticle = root.querySelector('[data-pc-reticle]');
  const tryGlanceEl = root.querySelector('[data-try-glance]');
  const tryGlanceMirror = root.querySelector('[data-try-glance-mirror]');
  const tryGlanceCrosshair = tryGlanceEl?.querySelector('.try-glance-crosshair');
  const pcKbEl = root.querySelector('[data-try-pc-kb]');
  const pcKbTextEl = root.querySelector('[data-pc-kb-text]');
  const pcKbKeysEl = root.querySelector('[data-try-pc-keys]');
  const pcKbSendBtn = root.querySelector('[data-pc-kb-send]');
  const pcKbDoneBtn = root.querySelector('[data-pc-kb-done]');

  // Claude Code + Coding Agent keys refs
  const claudeScenBtns = [...root.querySelectorAll('[data-claude-scen]')];
  const claudeStep1El = root.querySelector('[data-claude-step-1]');
  const claudeStep2El = root.querySelector('[data-claude-step-2]');
  const claudeDiffDelEl = root.querySelector('[data-claude-diff-del]');
  const claudeDiffAddEl = root.querySelector('[data-claude-diff-add]');
  const claudeModeEl = root.querySelector('[data-claude-mode]');
  const claudePromptBox = root.querySelector('[data-claude-prompt]');
  const claudeOpts = [...root.querySelectorAll('[data-claude-opt]')];
  const claudeOutEl = root.querySelector('[data-claude-out]');
  const claudeUserPromptEl = root.querySelector('[data-claude-user-prompt]');
  const agentPill = root.querySelector('[data-agent-pill]');
  const agentMsg = root.querySelector('[data-agent-msg]');
  const keysToast = root.querySelector('[data-keys-toast]');

  // Sonos multi-room speaker refs
  const sonosRoomsLabel = root.querySelector('[data-sonos-rooms-label]');
  const sonosStatusEl = root.querySelector('[data-sonos-status]');
  const sonosArtImg = root.querySelector('[data-sonos-art]');
  const sonosEqEl = root.querySelector('[data-sonos-eq]');
  const sonosTitleEl = root.querySelector('[data-sonos-title]');
  const sonosArtistEl = root.querySelector('[data-sonos-artist]');
  const sonosPrevBtn = root.querySelector('[data-sonos-prev]');
  const sonosPlayBtn = root.querySelector('[data-sonos-play]');
  const sonosNextBtn = root.querySelector('[data-sonos-next]');
  const sonosRoomBtns = [...root.querySelectorAll('[data-sonos-room]')];
  const sonosVolBar = root.querySelector('[data-sonos-vol-bar]');
  const sonosVolFill = root.querySelector('[data-sonos-vol-fill]');
  const sonosVolVal = root.querySelector('[data-sonos-vol-val]');

  // Hero Landscape Game Controller refs
  const hgameBgEl = root.querySelector('[data-hgame-bg]');
  const hgameLastEl = root.querySelector('[data-hgame-last]');
  const hgameSpeedEl = root.querySelector('[data-hgame-speed]');
  const hgameSteerEl = root.querySelector('[data-hgame-steer]');
  const hgameGearEl = root.querySelector('[data-hgame-gear]');
  const hgameThrEl = root.querySelector('[data-hgame-thr]');

  // Slides refs
  const slideCards = [...root.querySelectorAll('.try-slide-card, [data-slide]')];
  const slideNum = root.querySelector('[data-slide-num]');
  const slideTimerEl = root.querySelector('[data-slide-timer]');
  const slideBlackEl = root.querySelector('[data-slide-black]');
  const laserEl = root.querySelector('[data-slide-laser]');

  if (pointerEl) { pointerEl.style.left = '0px'; pointerEl.style.top = '0px'; }
  if (touchDot) { touchDot.style.left = '0px'; touchDot.style.top = '0px'; }
  if (laserEl) { laserEl.style.left = '0px'; laserEl.style.top = '0px'; }
  if (pcReticle) { pcReticle.style.left = '0px'; pcReticle.style.top = '0px'; }

  const pointerAnim = pointerEl ? createAnimatable(pointerEl, { x: 48, y: 48, ease: 'out(3)' }) : null;
  const laserAnim = laserEl ? createAnimatable(laserEl, { x: 85, y: 85, ease: 'out(3)' }) : null;
  const pcReticleAnim = pcReticle ? createAnimatable(pcReticle, { x: 70, y: 70, ease: 'out(3)' }) : null;
  const pcMirrorAnim = tryGlanceMirror ? createAnimatable(tryGlanceMirror, { x: 70, y: 70, ease: 'out(3)' }) : null;

  // State
  let mode = 'tv';
  let hwMode = 'phone';
  let tvKeyboard = true;
  let tvPadStyle = 'swipe';
  let tvQuery = 'mountain';
  let tvNav = 'search';
  let tvGenre = 'all';
  let tvSelectedIdx = 0;
  let tvPlaying = null;
  let tvPlaySec = 608;
  let tvCcOn = true;
  let tvStandby = false;
  let tvMuted = false;
  let tvVolume = 42;
  let tvInputIdx = 0;
  let tvPaused = false;
  let tvStateTimer = null;
  let tvOsdTimer = null;
  let tvPlayTick = null;

  let pcThreadIdx = 1;
  let pcGlanceVisible = false;
  let pcKeyboardOpen = false;
  let pcReplyOpen = false;
  let pcReplyDraft = '';
  let pcReplySent = false;
  let ptrX = 0.50;
  let ptrY = 0.56;

  let sonosTrackIdx = 0;
  let sonosPlaying = true;
  let sonosMuted = false;
  let sonosVolume = 54;
  const sonosRooms = new Set(['Living Room', 'Kitchen']);

  let claudeScenario = 'migration';
  let claudeModeIdx = 0;
  let claudeSelOpt = 1;
  let claudeFollowupSent = false;

  let hgameSteer = 0;
  let hgameThrottle = 0.68;
  let hgameSpeed = 68;
  let hgameGear = 4;

  let slideIdx = 0;
  let slideBlack = false;
  let slideSeconds = 0;
  let slideRunning = false;
  let slideTick = null;

  const isWatchActive = () => hwMode === 'watch' && (mode === 'tv' || mode === 'pc' || mode === 'keys');

  let userEngaged = false;
  let flowRunning = false;
  let flowInView = false;
  let flowPausedOffscreen = false;
  let flowBeatIdx = 0;
  let flowTl = null;
  let flowSession = 0;
  let lastPhoneSrc = '';

  function pulseLink() {
    fireOpticalPulse(linkPulse, 300);
    if (screenGlint && !isReduced()) {
      screenGlint.style.removeProperty('--glint-color');
      utils.remove(screenGlint);
      animate(screenGlint, { opacity: [0, 0.24, 0], duration: 320, ease: 'out(3)' });
    }
  }

  function showTvState(text, { osd = false, level = null } = {}) {
    if (tvStateEl) {
      clearTimeout(tvStateTimer);
      tvStateEl.textContent = text;
      tvStateEl.hidden = false;
      if (!isReduced()) {
        utils.remove(tvStateEl);
        animate(tvStateEl, { opacity: [0, 1], y: [-4, 0], duration: 200, ease: 'out(3)' });
      }
      tvStateTimer = setTimeout(() => {
        tvStateEl.hidden = true;
      }, 2400);
    }
    if (osd && tvOsdEl) {
      clearTimeout(tvOsdTimer);
      if (tvOsdLabel) tvOsdLabel.textContent = text;
      if (tvOsdFill) tvOsdFill.style.width = `${utils.clamp(level ?? (tvMuted ? 0 : tvVolume), 0, 100)}%`;
      tvOsdEl.hidden = false;
      if (!isReduced()) {
        utils.remove(tvOsdEl);
        animate(tvOsdEl, { opacity: [0, 1], y: [-6, 0], duration: 200, ease: 'out(3)' });
      }
      tvOsdTimer = setTimeout(() => {
        tvOsdEl.hidden = true;
      }, 2200);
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
    if (flowRunning || !userEngaged) {
      const beat = FLOW_BEATS.find((b) => b.mode === mode) || FLOW_BEATS[0];
      return beat.cue;
    }
    if (mode === 'tv') {
      if (isWatchActive()) return 'Swipe the Apple Watch face to browse titles, tap for OK, or tap the mic.';
      if (tvKeyboard) return 'Type on your keyboard or tap keys on the phone to search the TV.';
      return tvPadStyle === 'buttons'
        ? 'Tap the D-pad arrows and OK, or switch back to Swipe pad right on the phone.'
        : 'Drag the swipe pad, tap Buttons for D-pad, or use Power, Input, Volume, and Mic.';
    }
    if (mode === 'pc') {
      if (isWatchActive()) return 'Slide on the Apple Watch face to steer the Mac cursor and tap to click.';
      return pcKeyboardOpen
        ? 'Type on the phone or your keyboard, then tap Send.'
        : 'Drag the trackpad to reveal Glance 2.2x, then tap Reply.';
    }
    if (mode === 'sonos') return 'Toggle Sonos rooms, drag the volume bar, or use Vol +/- and Play on the phone.';
    if (mode === 'keys') {
      return isWatchActive()
        ? 'Hold Approve or Stop on Apple Watch (0.4s), or tap 1, 2, 3, ^C, or Mode.'
        : 'Hold Approve or Stop on iPhone (0.4s), or switch to Apple Watch right above the phone.';
    }
    if (mode === 'game') return 'Drag the left stick to steer, pull Trigger or A/B to accelerate and brake.';
    return 'Tap the pad for the next slide. Press and hold the pad to point.';
  }

  function updateCoach() {
    if (coachEl) coachEl.textContent = coachForMode();
  }

  function phoneAssetFor() {
    const theme = isDark() ? 'dark' : 'light';
    if (isWatchActive()) {
      if (mode === 'keys') return 'assets/s-watch-agent.webp';
      if (mode === 'pc') return 'assets/s-watch-mac.webp';
      return 'assets/s-watch-tv.webp';
    }
    if (mode === 'game') return `assets/s-play-${theme}.webp`;
    if (mode === 'sonos') return `assets/s-tv-${theme}.webp`;
    if (mode === 'tv') {
      if (tvKeyboard) return `assets/s-composer-tv-${theme}.webp`;
      return tvPadStyle === 'buttons' ? `assets/s-tv-buttons-${theme}.webp` : `assets/s-tv-${theme}.webp`;
    }
    if (mode === 'pc') return `assets/s-trackpad-${theme}.webp`;
    if (mode === 'keys') return `assets/s-keys-agent-${theme}.webp`;
    return `assets/s-slides-${theme}.webp`;
  }

  function syncHotspots() {
    const watchOn = isWatchActive();
    const isGame = mode === 'game';
    const isSonos = mode === 'sonos';

    benchEl?.classList.toggle('is-landscape', isGame);
    phoneEl?.classList.toggle('is-landscape', isGame);
    phoneEl?.classList.toggle('is-watch', watchOn);

    const canWatch = mode === 'tv' || mode === 'pc' || mode === 'keys';
    if (hwSwitchEl) {
      hwSwitchEl.classList.toggle('is-off', !canWatch);
      hwSwitchEl.setAttribute('aria-hidden', String(!canWatch));
    }
    hwBtns.forEach((b) => {
      const on = b.dataset.tryHw === (watchOn ? 'watch' : 'phone');
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = canWatch ? 0 : -1;
    });

    const slots = BAR_SLOTS[mode] || BAR_SLOTS.tv;
    for (const key of ['keys', 'pc', 'tv']) {
      const btn = devBtns[key];
      if (!btn) continue;
      btn.hidden = watchOn || isGame;
      btn.style.left = `${slots[key].left}%`;
      btn.style.width = `${slots[key].width}%`;
      btn.setAttribute('aria-pressed', String(mode === key || (mode === 'slides' && key === 'keys')));
    }

    const isTvKb = mode === 'tv' && tvKeyboard && !watchOn;
    const isTvPad = mode === 'tv' && !tvKeyboard && !watchOn;
    const isTvDpad = isTvPad && tvPadStyle === 'buttons';
    const isPcPad = mode === 'pc' && !pcKeyboardOpen && !watchOn;
    const isCompFooter = ((mode === 'pc' && !pcKeyboardOpen) || mode === 'keys') && !watchOn;

    kbLayer?.classList.toggle('is-open', isTvKb);
    if (pcKbEl) pcKbEl.hidden = !(mode === 'pc' && pcKeyboardOpen && !watchOn);
    if (keysLayer) keysLayer.hidden = !(mode === 'keys' && !watchOn);
    if (watchLayer) {
      watchLayer.hidden = !watchOn;
      if (watchOn) buildWatchOverlay();
    }
    if (hgameLayer) hgameLayer.hidden = !isGame;
    if (slidesLayer) slidesLayer.hidden = mode !== 'slides';

    padZone.hidden = isGame || isTvKb || isTvDpad || mode === 'keys' || (mode === 'pc' && pcKeyboardOpen && !watchOn);
    padZone.classList.toggle('is-slides', mode === 'slides');

    if (clickBtn) clickBtn.hidden = !isCompFooter;
    if (rclickBtn) rclickBtn.hidden = !isCompFooter;
    if (micBtn) micBtn.hidden = watchOn || isGame || isTvKb || mode === 'slides' || (mode === 'pc' && pcKeyboardOpen);
    if (escBtn) escBtn.hidden = !isCompFooter;
    if (pcTypeBtn) pcTypeBtn.hidden = watchOn || (!isPcPad && mode !== 'keys');

    if (tvPowerBtn) tvPowerBtn.hidden = !isTvPad;
    if (tvInputBtn) tvInputBtn.hidden = !isTvPad;
    if (tvMuteBtn) tvMuteBtn.hidden = !(isTvPad || isSonos);
    if (tvPlayBtn) tvPlayBtn.hidden = !(isTvPad || isSonos);
    if (tvBackBtn) tvBackBtn.hidden = !(isTvPad || isSonos);
    if (tvHomeBtn) tvHomeBtn.hidden = !(isTvPad || isSonos);
    for (const vb of tvVolBtns) vb.hidden = !(isTvPad || isSonos);
    for (const sb of tvSegBtns) sb.hidden = !isTvPad;
    for (const db of tvDpadBtns) db.hidden = !isTvDpad;
    if (typeBtn) typeBtn.hidden = !isTvPad;
    if (searchBtn) searchBtn.hidden = !isTvPad;

    for (const t of tabBtns) t.hidden = watchOn || isGame || mode === 'tv' || isSonos || (mode === 'pc' && pcKeyboardOpen);

    if (tvTypeToggle) {
      if (mode === 'tv' && !watchOn) {
        tvTypeToggle.hidden = false;
        tvTypeToggle.textContent = isTvKb ? 'Show swipe pad' : 'Open TV keyboard';
      } else if (mode === 'pc' && !watchOn) {
        tvTypeToggle.hidden = false;
        tvTypeToggle.textContent = pcKeyboardOpen ? 'Back to trackpad' : 'Type email reply';
      } else {
        tvTypeToggle.hidden = true;
      }
    }
    padZone.setAttribute(
      'aria-label',
      mode === 'tv'
        ? 'TV swipe pad: drag to pick a tile, tap to open'
        : mode === 'sonos'
          ? 'Sonos swipe pad: drag left or right to skip track, tap to pause or play'
          : mode === 'slides'
            ? 'Slides pad: tap for next slide, press and hold to point'
            : 'Phone trackpad: drag to reveal Glance and steer pointer, tap to click'
    );
  }

  function setHeroGlanceVisible(on) {
    pcGlanceVisible = !!on && mode === 'pc';
    if (tryGlanceEl) {
      tryGlanceEl.classList.toggle('is-visible', pcGlanceVisible);
      tryGlanceEl.classList.toggle('is-compact', pcGlanceVisible && pcKeyboardOpen);
    }
    if (pcReticle) {
      pcReticle.classList.toggle('is-visible', pcGlanceVisible && !pcKeyboardOpen);
    }
  }

  function syncHeroGlanceMirror() {
    if (!tryGlanceMirror || !pcDesk) return;
    const clone = pcDesk.cloneNode(true);
    clone.inert = true;
    clone.setAttribute('aria-hidden', 'true');
    clone.classList.add('is-active');
    clone.style.position = 'absolute';
    clone.style.left = '0';
    clone.style.top = '0';
    clone.style.width = '100%';
    clone.style.height = '100%';
    clone.style.margin = '0';
    clone.style.opacity = '1';
    clone.style.transform = 'none';
    clone.querySelectorAll('[data-pc-reticle]').forEach((el) => el.remove());
    for (const el of clone.querySelectorAll('[id], [data-pc-action], [data-pc-mail], [data-pc-send], [data-pc-cancel], button, a')) {
      el.removeAttribute('id');
      el.removeAttribute('data-pc-action');
      el.removeAttribute('data-pc-mail');
      el.setAttribute('tabindex', '-1');
      el.setAttribute('aria-hidden', 'true');
      if (el.tagName === 'BUTTON') el.disabled = true;
    }
    tryGlanceMirror.innerHTML = '';
    const scaler = document.createElement('div');
    scaler.className = 'try-glance-scale';
    scaler.inert = true;
    scaler.appendChild(clone);
    tryGlanceMirror.appendChild(scaler);
    renderPointer(true);
  }

  function syncPcReplyUI() {
    const t = GLANCE_THREADS[pcThreadIdx] || GLANCE_THREADS[1];
    if (pcReplyTo) pcReplyTo.textContent = t.sender;
    if (pcReplyBox) pcReplyBox.hidden = !pcReplyOpen;
    if (pcActionsEl) pcActionsEl.hidden = pcReplyOpen;
    if (pcCardEl) pcCardEl.hidden = pcReplyOpen;
    if (pcPrevEl) pcPrevEl.hidden = pcReplyOpen;
    if (pcReplyText) pcReplyText.textContent = pcReplyDraft;
    if (pcKbTextEl) pcKbTextEl.textContent = pcReplyDraft;
    if (pcReplyPh) pcReplyPh.hidden = pcReplyDraft.length > 0;
    if (pcSentPill) pcSentPill.hidden = !pcReplySent;
    syncHeroGlanceMirror();
  }

  function openPcReply({ openKeyboard = true } = {}) {
    pcReplyOpen = true;
    pcReplySent = false;
    pcKeyboardOpen = openKeyboard;
    setHeroGlanceVisible(true);
    syncHotspots();
    syncPcReplyUI();
    requestAnimationFrame(() => { aimHeroPointerAt(pcReplyField || pcReplyBox, 0.34, 0.48); renderPointer(true); });
    updateCoach();
  }

  function closePcReply() {
    pcReplyOpen = false;
    pcKeyboardOpen = false;
    pcReplySent = false;
    pcReplyDraft = '';
    syncHotspots();
    syncPcReplyUI();
    updateCoach();
  }

  function sendPcReply() {
    if (!pcReplyDraft.trim()) pcReplyDraft = 'Yes, book the 8:42 please.';
    pcReplySent = true;
    pulseLink();
    syncPcReplyUI();
    if (coachEl) coachEl.textContent = `Sent "${pcReplyDraft}" straight into Mail from your phone keyboard.`;
  }

  function typePcChar(ch) {
    if (mode !== 'pc') setMode('pc', true);
    if (!pcReplyOpen) openPcReply({ openKeyboard: true });
    pcReplySent = false;
    if (ch === 'Backspace') {
      pcReplyDraft = pcReplyDraft.slice(0, -1);
    } else if (ch === 'Enter') {
      sendPcReply();
      return;
    } else if (ch.length === 1 && pcReplyDraft.length < 36) {
      pcReplyDraft += ch;
    }
    pulseLink();
    syncPcReplyUI();
  }

  function selectPcThread(idx) {
    pcThreadIdx = idx;
    pcReplyOpen = false;
    pcKeyboardOpen = false;
    pcReplySent = false;
    pcReplyDraft = '';
    const t = GLANCE_THREADS[idx] || GLANCE_THREADS[1];
    pcMailRows.forEach((r, i) => r.classList.toggle('is-sel', i === idx));
    if (pcAvatarEl) pcAvatarEl.textContent = t.initials;
    if (pcSenderEl) pcSenderEl.textContent = t.sender;
    if (pcMetaEl) pcMetaEl.textContent = t.meta;
    if (pcTagEl) pcTagEl.textContent = t.tag;
    if (pcSubjectEl) pcSubjectEl.textContent = t.subject;
    if (pcBodyEl) {
      const ps = pcBodyEl.querySelectorAll('p');
      if (ps[0]) ps[0].textContent = t.greeting;
      if (ps[1]) ps[1].textContent = t.body;
      if (ps[2]) ps[2].textContent = t.question;
    }
    if (pcCardTitle) pcCardTitle.textContent = t.cardTitle;
    if (pcCardSub) pcCardSub.textContent = t.cardSub;
    if (pcCardBadge) pcCardBadge.textContent = t.cardBadge;
    if (pcPrevText) pcPrevText.textContent = t.prev;
    if (pcReplyBtn) pcReplyBtn.textContent = t.cta;
    syncHotspots();
    syncPcReplyUI();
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
    if (pointerEl) pointerEl.hidden = mode !== 'pc';
    if (mode !== 'slides' && laserEl) laserEl.classList.remove('is-on');
    if (mode !== 'pc') setHeroGlanceVisible(false);
    else setHeroGlanceVisible(pcGlanceVisible);
    syncHotspots();
    syncLinkLabel();
    syncModePill(!animateSwap);
    renderPointer(!animateSwap);
  }

  function getPointerTargets() {
    if (mode !== 'pc') return [];
    const targets = [];
    if (pcReplyOpen) {
      if (pcSendBtn) targets.push({ el: pcSendBtn, act: () => sendPcReply() });
      if (pcCancelBtn) targets.push({ el: pcCancelBtn, act: () => closePcReply() });
    } else {
      if (pcReplyBtn) targets.push({ el: pcReplyBtn, act: () => openPcReply({ openKeyboard: true }) });
      if (pcArchiveBtn) targets.push({ el: pcArchiveBtn, act: () => { pulseTap(pcArchiveBtn); if (coachEl) coachEl.textContent = 'Archived thread via 2.2x Glance lens.'; } });
      if (pcAttachBtn) targets.push({ el: pcAttachBtn, act: () => { pulseTap(pcAttachBtn); if (coachEl) coachEl.textContent = 'Opened attach picker via 2.2x Glance lens.'; } });
    }
    pcMailRows.forEach((row, idx) => targets.push({ el: row, act: () => selectPcThread(idx) }));
    return targets;
  }

  function findTargetAtPointer() {
    if (mode !== 'pc') return null;
    const vr = viewport.getBoundingClientRect();
    if (!vr.width || !vr.height) return null;
    const px = vr.left + ptrX * vr.width;
    const py = vr.top + ptrY * vr.height;
    for (const t of getPointerTargets()) {
      const r = t.el.getBoundingClientRect();
      if (r.width && r.height && px >= r.left - 10 && px <= r.right + 10 && py >= r.top - 10 && py <= r.bottom + 10) return t;
    }
    return null;
  }

  function aimHeroPointerAt(el, xFrac = 0.5, yFrac = 0.5) {
    if (!el) return;
    const vr = viewport.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    if (vr.width && vr.height && er.width && er.height) {
      ptrX = utils.clamp((er.left + er.width * xFrac - vr.left) / vr.width, 0.14, 0.88);
      ptrY = utils.clamp((er.top + er.height * yFrac - vr.top) / vr.height, 0.16, 0.88);
    }
  }

  function renderPointer(immediate = false) {
    if (mode !== 'pc') return;
    const vr = viewport.getBoundingClientRect();
    if (!vr.width || !vr.height) return;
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

    let cropX = px - vr.width * 0.12;
    let cropY = py - vr.height * 0.15;
    let cropW = vr.width * 0.24;
    let cropH = vr.height * 0.31;

    if (tryGlanceEl && tryGlanceMirror && tryGlanceMirror.firstElementChild && pcDesk) {
      const ar = tryGlanceEl.getBoundingClientRect();
      const dr = pcDesk.getBoundingClientRect();
      const scaler = tryGlanceMirror.firstElementChild;
      const clone = scaler.firstElementChild;
      if (ar.width && ar.height && dr.width && dr.height && clone) {
        const mirrorScale = utils.clamp((ar.width / dr.width) * 4.5, 1.55, 2.25);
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
        clone.style.width = `${dr.width}px`;
        clone.style.height = `${dr.height}px`;
        clone.style.margin = '0';

        const mx = utils.clamp((vr.left + px) - dr.left, 0, dr.width);
        const my = utils.clamp((vr.top + py) - dr.top, 0, dr.height);
        const minTx = Math.min(0, ar.width - dr.width * mirrorScale);
        const minTy = Math.min(0, ar.height - dr.height * mirrorScale);
        const tx = utils.clamp(ar.width * 0.5 - mx * mirrorScale, minTx, 0);
        const ty = utils.clamp(ar.height * 0.5 - my * mirrorScale, minTy, 0);

        if (immediate || isReduced() || !pcMirrorAnim) {
          if (pcMirrorAnim) { pcMirrorAnim.x(tx, 0); pcMirrorAnim.y(ty, 0); }
          else tryGlanceMirror.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        } else {
          pcMirrorAnim.x(tx);
          pcMirrorAnim.y(ty);
        }

        // Exact optical lock: crosshair sits on the exact magnified pixel under the desktop pointer
        if (tryGlanceCrosshair) {
          const cx = utils.clamp(tx + mx * mirrorScale, 6, ar.width - 10);
          const cy = utils.clamp(ty + my * mirrorScale, 6, ar.height - 10);
          tryGlanceCrosshair.style.left = `${cx.toFixed(1)}px`;
          tryGlanceCrosshair.style.top = `${cy.toFixed(1)}px`;
        }

        // Desktop reticle matches the exact 1:1 rectangle currently magnified in Glance
        cropW = ar.width / mirrorScale;
        cropH = ar.height / mirrorScale;
        cropX = -tx / mirrorScale;
        cropY = -ty / mirrorScale;
      }
    }

    if (pcReticle && pcDesk) {
      pcReticle.style.width = `${cropW.toFixed(1)}px`;
      pcReticle.style.height = `${cropH.toFixed(1)}px`;
      if (immediate || isReduced() || !pcReticleAnim) {
        if (pcReticleAnim) { pcReticleAnim.x(cropX, 0); pcReticleAnim.y(cropY, 0); }
        else pcReticle.style.transform = `translate3d(${cropX.toFixed(1)}px, ${cropY.toFixed(1)}px, 0)`;
      } else {
        pcReticleAnim.x(cropX);
        pcReticleAnim.y(cropY);
      }
    }

    const hit = findTargetAtPointer();
    const hoverables = [pcReplyBtn, pcArchiveBtn, pcAttachBtn, pcSendBtn, pcCancelBtn].filter(Boolean);
    for (const el of hoverables) {
      el.classList.toggle('is-hover', !!(hit && hit.el === el));
    }
  }

  function popRipple() {
    if (!rippleEl || mode !== 'pc') return;
    const vr = viewport.getBoundingClientRect();
    rippleEl.style.left = `${(ptrX * vr.width).toFixed(1)}px`;
    rippleEl.style.top = `${(ptrY * vr.height).toFixed(1)}px`;
    if (isReduced()) return;
    utils.remove(rippleEl);
    animate(rippleEl, { scale: [0.35, 1.75], opacity: [0.92, 0], duration: 360, ease: 'out(3)' });
  }

  function matchingTvIndices() {
    const q = tvQuery.trim().toLowerCase();
    const out = [];
    TV_ITEMS.forEach((item, i) => {
      if (tvNav === 'cinema' && item.genre === 'travel') return;
      if (tvNav === 'library' && !item.saved) return;
      if (tvGenre !== 'all' && item.genre !== tvGenre) return;
      if (q && !(item.title.toLowerCase().includes(q) || item.tags.includes(q))) return;
      out.push(i);
    });
    return out;
  }

  function formatTvClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const r = String(s % 60).padStart(2, '0');
    return `${m}:${r}`;
  }

  function openTvItem(item) {
    tvStandby = false;
    tvPlaying = item;
    tvPlaySec = item.elapsedSec || 420;
    tvPaused = false;
    if (tvPlayTick) clearInterval(tvPlayTick);
    tvPlayTick = setInterval(() => {
      if (mode === 'tv' && tvPlaying && !tvPaused && !tvStandby) {
        tvPlaySec = (tvPlaySec + 1) % tvPlaying.totalSec;
        syncTvNowBar();
      }
    }, 1000);
    syncTvView();
  }

  function closeTvItem() {
    tvPlaying = null;
    if (tvPlayTick) { clearInterval(tvPlayTick); tvPlayTick = null; }
    syncTvView();
  }

  function syncTvNowBar() {
    if (!tvPlaying) return;
    const pct = utils.clamp((tvPlaySec / tvPlaying.totalSec) * 100, 0, 100);
    if (tvNowElapsed) tvNowElapsed.textContent = formatTvClock(tvPlaySec);
    if (tvNowTotal) tvNowTotal.textContent = formatTvClock(tvPlaying.totalSec);
    if (tvNowFill) tvNowFill.style.width = `${pct.toFixed(1)}%`;
  }

  let prevTvSel = 0;

  function syncTvView(animateTile = false) {
    const q = tvQuery;
    if (tvQueryEl) tvQueryEl.textContent = q;
    if (kbFieldText) kbFieldText.textContent = q;
    if (tvPhEl) tvPhEl.hidden = q.length > 0;
    tvSearchBox?.classList.toggle('is-focused', tvKeyboard);
    if (tvStandbyEl) tvStandbyEl.hidden = !tvStandby;
    if (tvInputBadge) tvInputBadge.textContent = TV_INPUTS[tvInputIdx];
    if (tvVolNum) tvVolNum.textContent = tvMuted ? 'Muted' : String(tvVolume);
    tvNavBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.tvNav === tvNav));
    tvGenreBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.tvGenre === tvGenre));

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
      tvCountEl.textContent = q || tvGenre !== 'all' || tvNav === 'cinema' || tvNav === 'library'
        ? `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`
        : '6 titles';
    }
    const selItem = matches.length ? TV_ITEMS[tvSelectedIdx] : null;
    if (tvViewEl && selItem?.mood) tvViewEl.dataset.tvMood = selItem.mood;
    if (tvHintEl) {
      tvHintEl.textContent = selItem
        ? `${selItem.title} · ${selItem.quality} · ${Math.round(selItem.totalSec / 60)}m`
        : 'No matches — press Backspace to broaden';
    }
    if (tvWatchSelBtn) tvWatchSelBtn.hidden = !selItem;

    if (tvNow) {
      if (tvPlaying && !tvStandby) {
        if (tvNowImg) { tvNowImg.src = tvPlaying.img; tvNowImg.alt = tvPlaying.title; }
        if (tvNowTitle) tvNowTitle.textContent = tvPlaying.title;
        if (tvNowDesc) tvNowDesc.textContent = tvPlaying.desc;
        if (tvCcLine) { tvCcLine.textContent = tvPlaying.cc || ''; tvCcLine.hidden = !tvCcOn; }
        if (tvNowMeta) tvNowMeta.textContent = `${tvPlaying.sub} · ${tvCcOn ? 'Subtitles On' : 'Subtitles Off'}`;
        if (tvNowBadge) tvNowBadge.textContent = tvPaused ? `Paused · ${TV_INPUTS[tvInputIdx]}` : `${tvPlaying.quality} · ${TV_INPUTS[tvInputIdx]}`;
        if (tvNowToggle) tvNowToggle.textContent = tvPaused ? 'Resume' : 'Pause';
        if (tvNowCcBtn) {
          tvNowCcBtn.textContent = tvCcOn ? 'CC On' : 'CC Off';
          tvNowCcBtn.setAttribute('aria-pressed', String(tvCcOn));
        }
        syncTvNowBar();
        tvNow.classList.add('is-open');
      } else {
        tvNow.classList.remove('is-open');
      }
    }
  }

  function renderKeysDoc() {
    if (claudeModeEl) claudeModeEl.textContent = CLAUDE_MODES[claudeModeIdx];
    claudeOpts.forEach((li) => {
      const n = Number(li.dataset.claudeOpt);
      const sel = n === claudeSelOpt;
      li.classList.toggle('is-sel', sel);
      const lead = li.querySelector('span');
      if (lead) lead.textContent = sel ? '❯' : '\u00a0';
    });
  }

  let approveTimers = [];
  function clearApproveCascade() {
    for (const id of approveTimers) clearTimeout(id);
    approveTimers = [];
  }

  function resetClaudePrompt() {
    clearApproveCascade();
    const sc = CLAUDE_SCENARIOS[claudeScenario] || CLAUDE_SCENARIOS.migration;
    claudeSelOpt = 1;
    claudeFollowupSent = false;
    claudeScenBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.claudeScen === claudeScenario));
    if (claudePromptBox) claudePromptBox.hidden = false;
    if (claudeOutEl) { claudeOutEl.hidden = true; claudeOutEl.textContent = ''; }
    if (agentPill) { agentPill.textContent = 'Waiting'; agentPill.className = 'try-agent-pill'; }
    if (agentMsg) agentMsg.textContent = sc.ask;
    if (claudeUserPromptEl) claudeUserPromptEl.textContent = sc.userPrompt;
    if (claudeStep1El) claudeStep1El.innerHTML = sc.step1Html;
    if (claudeStep2El) claudeStep2El.innerHTML = sc.step2Html;
    if (claudeDiffDelEl) claudeDiffDelEl.textContent = sc.diffDel;
    if (claudeDiffAddEl) claudeDiffAddEl.textContent = sc.diffAdd;
    claudeOpts.forEach((li, i) => {
      const lead = li.querySelector('span');
      const txt = sc.opts[i];
      if (txt && lead) {
        li.textContent = '';
        li.append(lead, ' ' + txt);
      }
    });
    renderKeysDoc();
  }

  function runClaudeApprove({ autoAccept = false } = {}) {
    const sc = CLAUDE_SCENARIOS[claudeScenario] || CLAUDE_SCENARIOS.migration;
    if (autoAccept) claudeModeIdx = 1;
    claudeSelOpt = autoAccept ? 2 : 1;
    renderKeysDoc();
    if (claudePromptBox) claudePromptBox.hidden = true;
    if (claudeOutEl) claudeOutEl.hidden = false;
    if (isReduced()) {
      if (agentPill) { agentPill.textContent = 'Passed'; agentPill.className = 'try-agent-pill is-ok'; }
      if (claudeOutEl) claudeOutEl.textContent = sc.passedOut;
      return;
    }
    if (agentPill) { agentPill.textContent = 'Running'; agentPill.className = 'try-agent-pill'; pulseTap(agentPill); }
    if (claudeOutEl) claudeOutEl.textContent = sc.runningOut;
    approveTimers.push(setTimeout(() => {
      if (agentPill) { agentPill.textContent = 'Passed'; agentPill.className = 'try-agent-pill is-ok'; pulseTap(agentPill); }
      if (claudeOutEl) claudeOutEl.textContent = sc.passedOut;
    }, 340));
  }

  function triggerKeyAction(id) {
    const sc = CLAUDE_SCENARIOS[claudeScenario] || CLAUDE_SCENARIOS.migration;
    const src = isWatchActive() ? 'Apple Watch' : 'iPhone';
    pulseLink();
    clearApproveCascade();
    if (id === '1' || id === 'yes' || id === 'approve') {
      runClaudeApprove({ autoAccept: false });
      if (keysToast) keysToast.textContent = id === 'approve' ? `Hold Approve (Return) sent from ${src} to Claude Code.` : `${id === '1' ? '1' : 'Yes'} sent from ${src} to Claude Code.`;
    } else if (id === '2') {
      runClaudeApprove({ autoAccept: true });
      if (keysToast) keysToast.textContent = `2 sent from ${src}: approved and switched Claude Code to Auto-accept edits.`;
    } else if (id === '3' || id === 'stop') {
      claudeSelOpt = 3;
      renderKeysDoc();
      if (claudePromptBox) claudePromptBox.hidden = true;
      if (claudeOutEl) {
        claudeOutEl.hidden = false;
        claudeOutEl.textContent = sc.stopOut;
      }
      if (agentPill) { agentPill.textContent = 'Stopped'; agentPill.className = 'try-agent-pill is-stop'; pulseTap(agentPill); }
      if (keysToast) keysToast.textContent = id === 'stop' ? `Stop (Esc) sent from ${src} to Claude Code.` : `3 sent from ${src}: declined cleanly.`;
    } else if (id === 'mode') {
      claudeModeIdx = (claudeModeIdx + 1) % CLAUDE_MODES.length;
      renderKeysDoc();
      if (claudeModeEl) pulseTap(claudeModeEl);
      if (keysToast) keysToast.textContent = `Mode (⇧Tab) from ${src}: switched Claude Code to ${CLAUDE_MODES[claudeModeIdx]}.`;
    } else if (id === 'send') {
      claudeFollowupSent = !claudeFollowupSent;
      if (claudePromptBox) claudePromptBox.hidden = true;
      if (claudeOutEl) {
        claudeOutEl.hidden = false;
        claudeOutEl.textContent = '❯ Run release checks and summarize diff\n● Checking build and release checks…\n✓ All checks green';
      }
      if (agentPill) { agentPill.textContent = 'Sent'; agentPill.className = 'try-agent-pill is-ok'; pulseTap(agentPill); }
      if (keysToast) keysToast.textContent = `Send (⌘Return) submitted prompt from ${src}.`;
    } else if (id === 'ctrlc') {
      resetClaudePrompt();
      if (keysToast) keysToast.textContent = `Control C from ${src}: interrupted cleanly and reset prompt.`;
    }
  }

  function syncSonosView() {
    const tr = SONOS_TRACKS[sonosTrackIdx % SONOS_TRACKS.length];
    const roomNames = [...sonosRooms];
    const groupText = roomNames.length ? roomNames.join(' + ') : 'Select a room';
    if (sonosRoomsLabel) sonosRoomsLabel.textContent = groupText;
    if (sonosArtImg) { sonosArtImg.src = tr.img; sonosArtImg.alt = tr.title; }
    if (sonosTitleEl) sonosTitleEl.textContent = tr.title;
    if (sonosArtistEl) sonosArtistEl.textContent = tr.artist;
    if (sonosPlayBtn) sonosPlayBtn.textContent = sonosPlaying ? 'Pause' : 'Play';
    if (sonosEqEl) sonosEqEl.classList.toggle('is-paused', !sonosPlaying || sonosMuted);
    if (sonosStatusEl) {
      sonosStatusEl.textContent = sonosMuted
        ? 'Muted · Home Wi-Fi'
        : sonosPlaying ? 'Playing · Home Wi-Fi' : 'Paused · Home Wi-Fi';
    }
    const lvl = sonosMuted ? 0 : sonosVolume;
    if (sonosVolFill) sonosVolFill.style.width = `${lvl}%`;
    if (sonosVolVal) sonosVolVal.textContent = sonosMuted ? 'Muted' : `${sonosVolume}%`;
    if (sonosVolBar) sonosVolBar.setAttribute('aria-valuenow', String(lvl));
    sonosRoomBtns.forEach((b) => {
      const on = sonosRooms.has(b.dataset.sonosRoom);
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    MODE_META.sonos.dev = groupText;
    if (mode === 'sonos') syncLinkLabel();
  }

  function stepSonosTrack(dir) {
    sonosTrackIdx = (sonosTrackIdx + dir + SONOS_TRACKS.length) % SONOS_TRACKS.length;
    sonosPlaying = true;
    pulseLink();
    syncSonosView();
  }

  function syncHeroGame(lastText) {
    const steerClamped = utils.clamp(hgameSteer, -1, 1);
    const thrClamped = utils.clamp(hgameThrottle, 0.12, 1);
    const gearLabels = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
    if (hgameSpeedEl) hgameSpeedEl.textContent = `${Math.round(hgameSpeed)} mph`;
    if (hgameSteerEl) hgameSteerEl.textContent = `${steerClamped >= 0 ? '+' : ''}${steerClamped.toFixed(2)}`;
    if (hgameGearEl) hgameGearEl.textContent = gearLabels[utils.clamp(hgameGear - 1, 0, 5)];
    if (hgameThrEl) hgameThrEl.style.width = `${Math.round(thrClamped * 100)}%`;
    if (hgameLastEl && lastText) hgameLastEl.textContent = lastText;
    if (hgameBgEl && !isReduced()) {
      const shiftX = -steerClamped * 22;
      const tilt = -steerClamped * 1.4;
      const zoom = 1.05 + thrClamped * 0.04;
      hgameBgEl.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0) scale(${zoom.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;
    }
  }

  function triggerHeroGameButton(id, label) {
    pulseLink();
    if (id === 'rt' || id === 'a') {
      hgameThrottle = utils.clamp(hgameThrottle + 0.18, 0.18, 1);
      hgameSpeed = utils.clamp(hgameSpeed + 14, 24, 128);
      if (hgameSpeed > 88 && hgameGear < 5) hgameGear = 5;
      if (hgameSpeed > 110) hgameGear = 6;
    } else if (id === 'lt' || id === 'b') {
      hgameThrottle = utils.clamp(hgameThrottle - 0.24, 0.14, 1);
      hgameSpeed = utils.clamp(hgameSpeed - 18, 22, 128);
      if (hgameSpeed < 54 && hgameGear > 3) hgameGear = 3;
    } else if (id === 'rb' || id === 'y') {
      hgameGear = utils.clamp(hgameGear + 1, 1, 6);
    } else if (id === 'lb' || id === 'x') {
      hgameGear = utils.clamp(hgameGear - 1, 1, 6);
    } else if (id === 'dpad') {
      hgameSteer = hgameSteer >= 0.25 ? -0.45 : 0.45;
    }
    syncHeroGame(`${label} · sent over Bluetooth HID`);
  }

  function attachHoldButton(btn, id, onTrigger) {
    btn.classList.add('is-hold-btn');
    btn.dataset.holdId = id;
    const fill = document.createElement('span');
    fill.className = 'try-hold-fill';
    fill.setAttribute('aria-hidden', 'true');
    btn.appendChild(fill);

    let rafId = 0;
    let startAt = 0;
    let holding = false;
    let completed = false;
    let suppressClick = false;

    const resetFill = () => {
      cancelAnimationFrame(rafId);
      holding = false;
      fill.style.transform = 'scaleX(0)';
    };

    const tick = (now) => {
      if (!holding) return;
      const p = utils.clamp((now - startAt) / HOLD_MS, 0, 1);
      fill.style.transform = `scaleX(${p.toFixed(4)})`;
      if (p >= 1) {
        holding = false;
        completed = true;
        suppressClick = true;
        btn.classList.add('is-hit');
        pulseTap(btn);
        onTrigger();
        setTimeout(() => {
          btn.classList.remove('is-hit');
          fill.style.transform = 'scaleX(0)';
        }, 200);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    btn.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      takeControl();
      if (isReduced()) return;
      completed = false;
      suppressClick = false;
      holding = true;
      startAt = performance.now();
      try { btn.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
      rafId = requestAnimationFrame(tick);
    });

    const abortHold = () => {
      if (!holding) return;
      resetFill();
      if (!completed) {
        suppressClick = true;
        if (keysToast) {
          keysToast.textContent = id === 'approve'
            ? 'Hold Approve briefly (0.4s) to confirm — prevents accidental pocket taps.'
            : 'Hold Stop briefly (0.4s) to abort safely.';
        }
      }
    };
    btn.addEventListener('pointerup', abortHold);
    btn.addEventListener('pointercancel', abortHold);
    btn.addEventListener('lostpointercapture', abortHold);

    btn.addEventListener('click', (e) => {
      if (suppressClick && e.detail > 0) {
        suppressClick = false;
        return;
      }
      suppressClick = false;
      takeControl();
      btn.classList.add('is-hit');
      setTimeout(() => btn.classList.remove('is-hit'), 180);
      pulseTap(btn);
      onTrigger();
    });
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
    if (id === 'next') { slideBlack = false; slideIdx = (slideIdx + 1) % slideCards.length; dir = 1; }
    else if (id === 'prev') { slideBlack = false; slideIdx = (slideIdx - 1 + slideCards.length) % slideCards.length; dir = -1; }
    else if (id === 'black') { slideBlack = !slideBlack; }
    else if (id === 'start') { slideBlack = false; slideIdx = 0; slideSeconds = 0; startSlideTimer(); }
    else if (id === 'timer') { slideSeconds = 0; startSlideTimer(); }
    else if (id === 'end') { slideRunning = false; slideBlack = false; slideIdx = 0; }
    syncSlides(dir);
  }

  // On-device Voice Dictation via live phone Mic across TV / Trackpad / Agent keys
  let voiceToken = 0;
  let voiceListenTimer = null;
  let voiceHideTimer = null;
  let voiceTvStep = 0;
  let voicePcStep = 0;

  function stopVoiceBars(bars, restScale = 0.42) {
    if (!bars.length) return;
    utils.remove(bars);
    for (const bar of bars) bar.style.transform = `scaleY(${restScale})`;
  }

  function cancelVoiceDictation() {
    voiceToken++;
    clearTimeout(voiceListenTimer);
    clearTimeout(voiceHideTimer);
    stopVoiceBars(voiceBars, 0.42);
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
    if (mode === 'slides' || (mode === 'tv' && tvKeyboard) || (mode === 'pc' && pcKeyboardOpen)) return;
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
      stopVoiceBars(voiceBars, 0.42);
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
        tvStandby = false;
        tvQuery = phrase;
        tvPlaying = null;
        const matches = matchingTvIndices();
        if (matches.length) tvSelectedIdx = matches[0];
        syncTvView(true);
        toastCopy = `On-device voice: "${phrase}"`;
        if (coachEl) coachEl.textContent = `Spoke "${phrase}" on device to search the TV.`;
      } else if (activeMode === 'pc') {
        const replies = ['Yes, book the 8:42 please.', 'Sounds good, see you Monday.'];
        const text = replies[voicePcStep % replies.length];
        voicePcStep++;
        openPcReply({ openKeyboard: false });
        pcReplyDraft = text;
        syncPcReplyUI();
        toastCopy = `On-device voice: "${text}"`;
        if (coachEl) coachEl.textContent = `Dictated "${text}" straight into Mail on device.`;
      } else if (activeMode === 'keys') {
        triggerKeyAction('approve');
        toastCopy = 'Spoken code word: "Approve checks"';
        if (coachEl) coachEl.textContent = 'Triggered Approve in Claude Code with a spoken code word.';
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

    if (isReduced()) completeVoice();
    else voiceListenTimer = setTimeout(completeVoice, 520);
  }

  function setMode(next, fromUser = false) {
    if (!MODE_META[next]) return;
    cancelVoiceDictation();
    const changed = next !== mode;
    mode = next;
    if (next === 'sonos' || next === 'game' || next === 'slides') {
      hwMode = 'phone';
    }
    if (next === 'tv') {
      tvPlaying = null;
    } else if (next === 'pc') {
      pcKeyboardOpen = false;
      pcReplyOpen = false;
      pcReplySent = false;
      pcReplyDraft = '';
      setHeroGlanceVisible(false);
    } else if (next === 'keys') {
      resetClaudePrompt();
    } else if (next === 'game') {
      hgameSteer = 0;
      syncHeroGame('Drag sticks or press A / B / X / Y');
    } else if (next === 'slides' && !slideRunning && fromUser) {
      startSlideTimer();
    }
    syncViews(changed);
    syncTvView();
    syncSonosView();
    if (next === 'pc') {
      syncPcReplyUI();
      requestAnimationFrame(() => { aimHeroPointerAt(pcReplyBtn); renderPointer(true); });
    }
    renderKeysDoc();
    syncSlides();
    if (fromUser) {
      if (changed) pulseLink(next);
      updateCoach();
    }
  }

  function typeChar(ch) {
    if (mode !== 'tv') setMode('tv', true);
    tvStandby = false;
    tvKeyboard = true;
    tvPlaying = null;
    if (ch === 'Backspace') {
      tvQuery = tvQuery.slice(0, -1);
    } else if (ch === 'Enter') {
      const matches = matchingTvIndices();
      if (matches.length) openTvItem(TV_ITEMS[matches.includes(tvSelectedIdx) ? tvSelectedIdx : matches[0]]);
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
      setHeroGlanceVisible(true);
      const hit = findTargetAtPointer();
      if (hit) hit.act();
      else if (!pcReplyOpen) openPcReply({ openKeyboard: true });
      else sendPcReply();
    } else if (mode === 'tv') {
      if (tvStandby) { tvStandby = false; showTvState('Living Room TV awake', { osd: true, level: tvVolume }); }
      else if (tvPlaying) closeTvItem();
      else {
        const matches = matchingTvIndices();
        if (matches.length) openTvItem(TV_ITEMS[matches.includes(tvSelectedIdx) ? tvSelectedIdx : matches[0]]);
      }
      syncTvView();
    } else if (mode === 'sonos') {
      sonosPlaying = !sonosPlaying;
      syncSonosView();
    } else if (mode === 'slides') {
      triggerSlideAction('next');
    }
  }

  function setTouchDot(xPx, yPx, opacity = 1, scale = 1) {
    if (!touchDot) return;
    touchDot.style.transform = `translate3d(${xPx.toFixed(1)}px, ${yPx.toFixed(1)}px, 0) scale(${scale})`;
    touchDot.style.opacity = String(opacity);
  }

  function resetProgressBars() {
    for (const bar of progBarsByMode.values()) {
      bar.style.transform = 'scaleX(0)';
    }
  }

  function stopFlow() {
    flowSession++;
    if (flowTl) {
      flowTl.pause();
      flowTl = null;
    }
    flowRunning = false;
    flowPausedOffscreen = false;
    if (touchDot) touchDot.style.opacity = '0';
    if (laserEl) laserEl.classList.remove('is-on');
    resetProgressBars();
    syncPlayBtn();
  }

  function takeControl() {
    if (flowRunning || flowTl) stopFlow();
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
        b.tabIndex = -1;
        b.setAttribute('aria-hidden', 'true');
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
      b.tabIndex = -1;
      b.setAttribute('aria-hidden', 'true');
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

  function buildPcKeyboard() {
    if (!pcKbKeysEl) return;
    pcKbKeysEl.innerHTML = '';
    const rows = [
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
      ['z', 'x', 'c', 'v', 'b', 'n', 'm', '⌫']
    ];
    for (const r of rows) {
      const rowEl = document.createElement('div');
      rowEl.className = 'try-pc-kb-row';
      for (const ch of r) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = ch === '⌫' ? 'try-pc-key is-fn' : 'try-pc-key';
        b.textContent = ch;
        b.setAttribute('aria-label', ch === '⌫' ? 'Backspace' : `Type ${ch}`);
        b.addEventListener('click', () => {
          takeControl();
          pulseTap(b);
          typePcChar(ch === '⌫' ? 'Backspace' : ch);
        });
        rowEl.appendChild(b);
      }
      pcKbKeysEl.appendChild(rowEl);
    }
    const bottom = document.createElement('div');
    bottom.className = 'try-pc-kb-row';
    const numBtn = document.createElement('button');
    numBtn.type = 'button';
    numBtn.className = 'try-pc-key is-fn';
    numBtn.textContent = '8:42';
    numBtn.setAttribute('aria-label', 'Insert 8:42');
    numBtn.addEventListener('click', () => { takeControl(); pulseTap(numBtn); for (const c of '8:42') typePcChar(c); });
    const spBtn = document.createElement('button');
    spBtn.type = 'button';
    spBtn.className = 'try-pc-key is-space';
    spBtn.textContent = 'space';
    spBtn.setAttribute('aria-label', 'Space');
    spBtn.addEventListener('click', () => { takeControl(); pulseTap(spBtn); typePcChar(' '); });
    const retBtn = document.createElement('button');
    retBtn.type = 'button';
    retBtn.className = 'try-pc-key is-return';
    retBtn.textContent = 'Send';
    retBtn.setAttribute('aria-label', 'Send email reply');
    retBtn.addEventListener('click', () => { takeControl(); pulseTap(retBtn); sendPcReply(); });
    bottom.append(numBtn, spBtn, retBtn);
    pcKbKeysEl.appendChild(bottom);
  }
  buildPcKeyboard();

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
      if (k.hold) {
        attachHoldButton(b, k.id, () => triggerKeyAction(k.id));
      } else {
        b.addEventListener('click', () => {
          takeControl();
          b.classList.add('is-hit');
          setTimeout(() => b.classList.remove('is-hit'), 180);
          pulseTap(b);
          triggerKeyAction(k.id);
        });
      }
      frag.appendChild(b);
    }
    keysLayer.appendChild(frag);
  }
  buildKeysOverlay();

  let builtWatchMode = '';
  function buildWatchOverlay() {
    if (!watchLayer || builtWatchMode === mode) return;
    builtWatchMode = mode;
    watchLayer.innerHTML = '';
    const frag = document.createDocumentFragment();
    if (mode === 'keys') {
      for (const k of WATCH_AGENT_BUTTONS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'try-hot-btn';
        b.style.left = `${k.left}%`;
        b.style.top = `${k.top}%`;
        b.style.width = `${k.w}%`;
        b.style.height = `${k.h}%`;
        b.style.borderRadius = '999px';
        b.setAttribute('aria-label', k.label);
        if (k.hold) {
          attachHoldButton(b, k.id, () => triggerKeyAction(k.id));
        } else {
          b.addEventListener('click', () => {
            takeControl();
            b.classList.add('is-hit');
            setTimeout(() => b.classList.remove('is-hit'), 180);
            pulseTap(b);
            triggerKeyAction(k.id);
          });
        }
        frag.appendChild(b);
      }
    } else if (mode === 'pc' || mode === 'tv') {
      const footer = mode === 'pc'
        ? [
            { label: 'Switch Apple Watch to Agent keys', left: 9, top: 77.5, w: 20, h: 17, act: () => setMode('keys', true) },
            { label: 'Dictate on Apple Watch', left: 33, top: 77.5, w: 34, h: 17, act: () => triggerVoiceDictation() },
            { label: 'Right-click from Apple Watch', left: 71, top: 77.5, w: 20, h: 17, act: () => { pulseLink(); if (coachEl) coachEl.textContent = 'Right-click sent from Apple Watch.'; } }
          ]
        : [
            { label: 'TV Back on Apple Watch', left: 9, top: 77.5, w: 20, h: 17, act: () => { if (tvPlaying) closeTvItem(); else { tvQuery = ''; syncTvView(); } pulseLink(); } },
            { label: 'Dictate TV search on Apple Watch', left: 33, top: 77.5, w: 34, h: 17, act: () => triggerVoiceDictation() },
            { label: 'TV Play or pause on Apple Watch', left: 71, top: 77.5, w: 20, h: 17, act: () => { tvPlayBtn?.click(); } }
          ];
      for (const f of footer) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'try-hot-btn';
        b.style.left = `${f.left}%`;
        b.style.top = `${f.top}%`;
        b.style.width = `${f.w}%`;
        b.style.height = `${f.h}%`;
        b.style.borderRadius = '999px';
        b.setAttribute('aria-label', f.label);
        b.addEventListener('click', () => { takeControl(); pulseTap(b); f.act(); });
        frag.appendChild(b);
      }
    }
    watchLayer.appendChild(frag);
  }

  function buildHeroGameOverlay() {
    if (!hgameLayer) return;
    hgameLayer.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (const btn of PAD_BUTTONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'try-hot-btn';
      b.style.left = `${btn.left}%`;
      b.style.top = `${btn.top}%`;
      b.style.width = `${btn.w}%`;
      b.style.height = `${btn.h}%`;
      b.style.borderRadius = '999px';
      b.setAttribute('aria-label', btn.label);
      b.addEventListener('click', () => {
        takeControl();
        b.classList.add('is-hit');
        setTimeout(() => b.classList.remove('is-hit'), 180);
        pulseTap(b);
        triggerHeroGameButton(btn.id, btn.label);
      });
      frag.appendChild(b);
    }
    for (const [side, spec] of Object.entries(PAD_STICK_SPECS)) {
      const zone = document.createElement('div');
      zone.className = 'try-hgame-stick';
      zone.style.left = `${spec.left - spec.w * 0.5}%`;
      zone.style.top = `${spec.top - spec.h * 0.5}%`;
      zone.style.width = `${spec.w}%`;
      zone.style.height = `${spec.h}%`;
      zone.setAttribute('role', 'application');
      zone.setAttribute('tabindex', '0');
      zone.setAttribute('aria-label', `${spec.label}: drag to steer or look`);
      const knob = document.createElement('span');
      knob.className = 'try-hgame-knob';
      zone.appendChild(knob);

      let pid = null;
      const updateStick = (e) => {
        const r = zone.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const dx = utils.clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.45), -1, 1);
        const dy = utils.clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 0.45), -1, 1);
        knob.style.transform = `translate3d(${(dx * r.width * 0.28).toFixed(1)}px, ${(dy * r.height * 0.28).toFixed(1)}px, 0)`;
        if (side === 'left') {
          hgameSteer = dx;
          hgameThrottle = utils.clamp(0.68 - dy * 0.32, 0.2, 1);
          hgameSpeed = utils.clamp(68 + (hgameThrottle - 0.5) * 86, 26, 126);
          syncHeroGame(`Left stick (${dx >= 0 ? '+' : ''}${dx.toFixed(2)}) · Bluetooth HID`);
        } else {
          syncHeroGame(`Right stick camera (${dx >= 0 ? '+' : ''}${dx.toFixed(2)})`);
        }
      };
      zone.addEventListener('pointerdown', (e) => {
        takeControl();
        pid = e.pointerId;
        zone.classList.add('is-active');
        try { zone.setPointerCapture(pid); } catch { /* synthetic */ }
        updateStick(e);
        pulseLink();
      });
      zone.addEventListener('pointermove', (e) => { if (e.pointerId === pid) updateStick(e); });
      const releaseStick = (e) => {
        if (e.pointerId !== pid) return;
        pid = null;
        zone.classList.remove('is-active');
        knob.style.transform = 'translate3d(0, 0, 0)';
        if (side === 'left') {
          hgameSteer = 0;
          syncHeroGame('Stick centered · Bluetooth HID');
        }
      };
      zone.addEventListener('pointerup', releaseStick);
      zone.addEventListener('pointercancel', releaseStick);
      frag.appendChild(zone);
    }
    hgameLayer.appendChild(frag);
  }
  buildHeroGameOverlay();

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

  // Wire tabs, hardware switcher, Claude scenarios, TV Swipe/Buttons, Sonos, and ALL phone buttons
  modeBtns.forEach((btn) => btn.addEventListener('click', () => { takeControl(); setMode(modeOfBtn(btn), true); }));
  wireTablistKeys(modeBtns, (btn) => { takeControl(); setMode(modeOfBtn(btn), true); });

  hwBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      pulseTap(btn);
      hwMode = btn.dataset.tryHw === 'watch' ? 'watch' : 'phone';
      builtWatchMode = '';
      if (hwMode === 'watch') {
        tvKeyboard = false;
        pcKeyboardOpen = false;
      }
      syncViews(true);
      updateCoach();
    });
  });

  claudeScenBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      pulseTap(btn);
      claudeScenario = btn.dataset.claudeScen === 'diff' ? 'diff' : 'migration';
      resetClaudePrompt();
      if (keysToast) keysToast.textContent = 'Hold Approve or Stop (0.4s) on iPhone or Apple Watch.';
    });
  });

  tvSegBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      pulseTap(btn);
      tvPadStyle = btn.dataset.tryTvSeg === 'buttons' ? 'buttons' : 'swipe';
      syncViews(true);
      updateCoach();
    });
  });

  tvDpadBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      pulseTap(btn);
      pulseLink('tv');
      const dir = btn.dataset.tryDpad;
      if (dir === 'ok') {
        performClick();
        return;
      }
      const matches = matchingTvIndices();
      if (!matches.length) return;
      const cur = Math.max(0, matches.indexOf(tvSelectedIdx));
      const delta = dir === 'right' ? 1 : dir === 'left' ? -1 : dir === 'down' ? 3 : -3;
      tvSelectedIdx = matches[(cur + delta + matches.length * 4) % matches.length];
      syncTvView(true);
    });
  });

  sonosPrevBtn?.addEventListener('click', () => { takeControl(); pulseTap(sonosPrevBtn); stepSonosTrack(-1); });
  sonosNextBtn?.addEventListener('click', () => { takeControl(); pulseTap(sonosNextBtn); stepSonosTrack(1); });
  sonosPlayBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(sonosPlayBtn);
    pulseLink();
    sonosPlaying = !sonosPlaying;
    syncSonosView();
  });
  sonosRoomBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      pulseTap(btn);
      pulseLink();
      const name = btn.dataset.sonosRoom;
      if (!name) return;
      if (sonosRooms.has(name) && sonosRooms.size > 1) sonosRooms.delete(name);
      else sonosRooms.add(name);
      syncSonosView();
    });
  });
  const setSonosVolFromClientX = (clientX) => {
    if (!sonosVolBar) return;
    const r = sonosVolBar.getBoundingClientRect();
    if (!r.width) return;
    sonosMuted = false;
    sonosVolume = Math.round(utils.clamp((clientX - r.left) / r.width, 0, 1) * 100);
    pulseLink();
    syncSonosView();
  };
  sonosVolBar?.addEventListener('pointerdown', (e) => {
    takeControl();
    setSonosVolFromClientX(e.clientX);
  });
  sonosVolBar?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault(); takeControl(); sonosMuted = false; sonosVolume = utils.clamp(sonosVolume + 6, 0, 100); syncSonosView();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault(); takeControl(); sonosMuted = false; sonosVolume = utils.clamp(sonosVolume - 6, 0, 100); syncSonosView();
    }
  });

  for (const key of ['keys', 'pc', 'tv']) {
    devBtns[key]?.addEventListener('click', () => { takeControl(); setMode(key, true); });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      const target = btn.dataset.tryTab;
      if (target === 'controller') {
        pulseTap(btn);
        setMode('game', true);
        return;
      }
      if (MODE_META[target]) setMode(target, true);
    });
  });

  // Live TV swipe pad hardware buttons (Power, Input, Mute, Vol +/-, Play/Pause, Back, Home)
  tvPowerBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(tvPowerBtn);
    pulseLink('tv');
    tvStandby = !tvStandby;
    if (tvStandby) closeTvItem();
    syncTvView();
    showTvState(tvStandby ? 'TV in standby' : 'Living Room TV awake', { osd: !tvStandby, level: tvVolume });
    if (coachEl) coachEl.textContent = tvStandby ? 'TV placed in standby. Tap Power to wake.' : 'TV awake and ready.';
  });

  tvInputBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(tvInputBtn);
    pulseLink('tv');
    tvStandby = false;
    tvInputIdx = (tvInputIdx + 1) % TV_INPUTS.length;
    const label = TV_INPUTS[tvInputIdx];
    syncTvView();
    showTvState(`Input: ${label}`, { osd: true, level: tvVolume });
    if (coachEl) coachEl.textContent = `Switched TV input to ${label}.`;
  });

  tvMuteBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(tvMuteBtn);
    pulseLink();
    if (mode === 'sonos') {
      sonosMuted = !sonosMuted;
      syncSonosView();
      if (coachEl) coachEl.textContent = sonosMuted ? 'Muted Sonos rooms.' : `Unmuted Sonos (${sonosVolume}%).`;
      return;
    }
    tvMuted = !tvMuted;
    syncTvView();
    showTvState(tvMuted ? 'Volume muted' : `Volume ${tvVolume}`, { osd: true, level: tvMuted ? 0 : tvVolume });
    if (coachEl) coachEl.textContent = tvMuted ? 'Muted TV volume.' : `Unmuted TV volume (${tvVolume}).`;
  });

  tvVolBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      pulseTap(btn);
      pulseLink();
      const delta = btn.dataset.tryTvVol === 'up' ? 8 : -8;
      if (mode === 'sonos') {
        sonosMuted = false;
        sonosVolume = utils.clamp(sonosVolume + delta, 0, 100);
        syncSonosView();
        if (coachEl) coachEl.textContent = `Sonos volume set to ${sonosVolume}%.`;
        return;
      }
      tvMuted = false;
      tvVolume = utils.clamp(tvVolume + delta, 0, 100);
      syncTvView();
      showTvState(`Volume ${tvVolume}`, { osd: true, level: tvVolume });
      if (coachEl) coachEl.textContent = `TV volume set to ${tvVolume}.`;
    });
  });

  tvPlayBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(tvPlayBtn);
    pulseLink();
    if (mode === 'sonos') {
      sonosPlaying = !sonosPlaying;
      syncSonosView();
      return;
    }
    tvStandby = false;
    if (!tvPlaying) {
      const matches = matchingTvIndices();
      if (matches.length) openTvItem(TV_ITEMS[matches.includes(tvSelectedIdx) ? tvSelectedIdx : matches[0]]);
      showTvState('Playing');
    } else {
      tvPaused = !tvPaused;
      showTvState(tvPaused ? 'Paused' : 'Playing');
      syncTvView();
    }
  });

  tvBackBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(tvBackBtn);
    pulseLink();
    if (mode === 'sonos') {
      stepSonosTrack(-1);
      return;
    }
    if (tvPlaying) {
      closeTvItem();
      showTvState('Back to results');
    } else if (tvQuery || tvGenre !== 'all' || tvNav !== 'search') {
      tvQuery = '';
      tvGenre = 'all';
      tvNav = 'search';
      showTvState('Cleared filter');
      syncTvView();
    }
  });

  tvHomeBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(tvHomeBtn);
    pulseLink();
    if (mode === 'sonos') {
      stepSonosTrack(1);
      return;
    }
    tvStandby = false;
    closeTvItem();
    tvQuery = '';
    tvGenre = 'all';
    tvNav = 'home';
    tvSelectedIdx = 0;
    syncTvView(true);
    showTvState('TV home');
  });

  tvNavBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      pulseTap(btn);
      tvNav = btn.dataset.tvNav || 'search';
      if (tvNav !== 'search') tvQuery = '';
      tvGenre = 'all';
      closeTvItem();
      syncTvView(true);
    });
  });

  tvGenreBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      pulseTap(btn);
      tvGenre = btn.dataset.tvGenre || 'all';
      if (tvGenre !== 'all') tvQuery = '';
      syncTvView(true);
    });
  });

  tvNowToggle?.addEventListener('click', () => {
    takeControl();
    pulseTap(tvNowToggle);
    pulseLink('tv');
    tvPaused = !tvPaused;
    syncTvView();
  });

  tvNowSeekBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      takeControl();
      pulseTap(btn);
      if (!tvPlaying) return;
      const delta = Number(btn.dataset.tvNowSeek || 0);
      tvPlaySec = utils.clamp(tvPlaySec + delta, 0, tvPlaying.totalSec - 1);
      syncTvNowBar();
    });
  });

  tvWatchSelBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(tvWatchSelBtn);
    const matches = matchingTvIndices();
    if (matches.length) openTvItem(TV_ITEMS[matches.includes(tvSelectedIdx) ? tvSelectedIdx : matches[0]]);
  });

  tvScrubBar?.addEventListener('pointerdown', (e) => {
    if (!tvPlaying) return;
    takeControl();
    const r = tvScrubBar.getBoundingClientRect();
    if (!r.width) return;
    const frac = utils.clamp((e.clientX - r.left) / r.width, 0, 0.99);
    tvPlaySec = Math.floor(frac * tvPlaying.totalSec);
    syncTvNowBar();
  });

  tvNowCcBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(tvNowCcBtn);
    tvCcOn = !tvCcOn;
    syncTvView();
  });

  // Live computer-mode phone controls (Click, Right-click, Mic, Esc, Type)
  clickBtn?.addEventListener('click', () => { takeControl(); pulseTap(clickBtn); performClick(); });
  micBtn?.addEventListener('click', () => triggerVoiceDictation());

  rclickBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(rclickBtn);
    pulseLink();
    if (mode === 'pc') {
      setHeroGlanceVisible(true);
      if (coachEl) coachEl.textContent = 'Right-click sent at 2.2x Glance crosshair.';
    } else if (mode === 'keys') {
      if (keysToast) keysToast.textContent = 'Right-click sent to Mac.';
    }
  });

  escBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(escBtn);
    pulseLink();
    cancelVoiceDictation();
    if (mode === 'pc') {
      closePcReply();
      setHeroGlanceVisible(false);
      if (coachEl) coachEl.textContent = 'Esc sent. Returned to calm trackpad.';
    } else if (mode === 'keys') {
      triggerKeyAction('stop');
    }
  });

  pcTypeBtn?.addEventListener('click', () => {
    takeControl();
    pulseTap(pcTypeBtn);
    if (mode === 'pc') {
      openPcReply({ openKeyboard: true });
    } else {
      triggerKeyAction('send');
    }
  });

  typeBtn?.addEventListener('click', () => { takeControl(); cancelVoiceDictation(); tvKeyboard = true; syncViews(true); syncTvView(); updateCoach(); });
  searchBtn?.addEventListener('click', () => { takeControl(); cancelVoiceDictation(); tvKeyboard = true; syncViews(true); syncTvView(); updateCoach(); });
  tvTypeToggle?.addEventListener('click', () => {
    takeControl();
    cancelVoiceDictation();
    if (mode === 'tv') {
      tvKeyboard = !tvKeyboard;
      syncViews(true);
      syncTvView();
      updateCoach();
    } else if (mode === 'pc') {
      if (pcKeyboardOpen) {
        pcKeyboardOpen = false;
        syncHotspots();
        setHeroGlanceVisible(false);
        updateCoach();
      } else {
        openPcReply({ openKeyboard: true });
      }
    }
  });

  pcKbSendBtn?.addEventListener('click', () => { takeControl(); pulseTap(pcKbSendBtn); sendPcReply(); });
  pcKbDoneBtn?.addEventListener('click', () => { takeControl(); pulseTap(pcKbDoneBtn); pcKeyboardOpen = false; syncHotspots(); setHeroGlanceVisible(false); updateCoach(); });
  pcSendBtn?.addEventListener('click', () => { takeControl(); pulseTap(pcSendBtn); sendPcReply(); });
  pcCancelBtn?.addEventListener('click', () => { takeControl(); pulseTap(pcCancelBtn); closePcReply(); setHeroGlanceVisible(false); });
  pcReplyBtn?.addEventListener('click', () => { takeControl(); pulseTap(pcReplyBtn); openPcReply({ openKeyboard: true }); });
  pcArchiveBtn?.addEventListener('click', () => { takeControl(); pulseTap(pcArchiveBtn); if (coachEl) coachEl.textContent = 'Archived thread via Glance.'; });
  pcAttachBtn?.addEventListener('click', () => { takeControl(); pulseTap(pcAttachBtn); if (coachEl) coachEl.textContent = 'Opened attach picker via Glance.'; });
  pcMailRows.forEach((row, idx) => row.addEventListener('click', () => { takeControl(); selectPcThread(idx); }));
  if (pcDesk) {
    pcDesk.addEventListener('pointermove', (e) => {
      if (mode !== 'pc' || pcKeyboardOpen) return;
      if (flowRunning) takeControl();
      const vr = viewport.getBoundingClientRect();
      if (!vr.width || !vr.height) return;
      ptrX = utils.clamp((e.clientX - vr.left) / vr.width, 0.08, 0.92);
      ptrY = utils.clamp((e.clientY - vr.top) / vr.height, 0.14, 0.90);
      setHeroGlanceVisible(true);
      renderPointer();
    });
  }

  // Pad drag & Slides laser pointer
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

    if (mode === 'tv' || mode === 'sonos') {
      tvSwipeX += dx;
      if (Math.abs(tvSwipeX) >= 32) {
        if (mode === 'sonos') {
          stepSonosTrack(tvSwipeX > 0 ? 1 : -1);
          tvSwipeX = 0;
          return;
        }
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

    if (mode === 'pc') {
      const zr = padZone.getBoundingClientRect();
      const scaleX = zr.width ? 1.35 / zr.width : 0.005;
      const scaleY = zr.height ? 1.25 / zr.height : 0.004;
      ptrX = utils.clamp(ptrX + dx * scaleX, 0.05, 0.94);
      ptrY = utils.clamp(ptrY + dy * scaleY, 0.12, 0.92);
      setHeroGlanceVisible(true);
      renderPointer();
    }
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
    if (mode === 'pc') {
      const step = 0.07;
      if (e.key === 'ArrowLeft') ptrX = utils.clamp(ptrX - step, 0.05, 0.94);
      if (e.key === 'ArrowRight') ptrX = utils.clamp(ptrX + step, 0.05, 0.94);
      if (e.key === 'ArrowUp') ptrY = utils.clamp(ptrY - step, 0.12, 0.92);
      if (e.key === 'ArrowDown') ptrY = utils.clamp(ptrY + step, 0.12, 0.92);
      setHeroGlanceVisible(true);
      renderPointer();
    }
  });

  tvTiles.forEach((t, i) => t.addEventListener('click', () => { takeControl(); pulseLink('tv'); tvSelectedIdx = i; openTvItem(TV_ITEMS[i]); }));
  tvNowBack?.addEventListener('click', () => { takeControl(); closeTvItem(); });
  tvSearchBox?.addEventListener('click', () => { takeControl(); tvStandby = false; tvNav = 'search'; tvKeyboard = true; syncViews(true); syncTvView(); updateCoach(); });
  tvStandbyEl?.addEventListener('click', () => { takeControl(); tvStandby = false; syncTvView(); showTvState('Living Room TV awake', { osd: true, level: tvVolume }); });

  // Safe global typing listener for TV search & Mail email reply (never hijacks focused controls)
  document.addEventListener('keydown', (e) => {
    const canTypeTv = mode === 'tv';
    const canTypePc = mode === 'pc' && (pcKeyboardOpen || pcReplyOpen);
    if (!canTypeTv && !canTypePc) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const ae = document.activeElement;
    if (ae && ae !== document.body && ae !== document.documentElement) {
      if (ae.matches('a, button, input, textarea, select, summary, [contenteditable], [role="tab"], [role="button"], [role="radio"], [role="link"], [role="application"]')) return;
      if (!root.contains(ae)) return;
    }
    if (e.key === ' ' && !canTypePc && (!ae || !root.contains(ae))) return;
    if (e.key === 'Backspace' || e.key === 'Enter' || (e.key.length === 1 && /[a-z0-9 .,!?:;-]/i.test(e.key))) {
      const rect = root.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      e.preventDefault();
      takeControl();
      if (canTypeTv) typeChar(e.key);
      else typePcChar(e.key);
    }
  });

  const WORD = 'mountain';
  const keyPts = [
    [0.80, 0.83], [0.85, 0.71], [0.65, 0.71], [0.70, 0.83],
    [0.45, 0.71], [0.11, 0.77], [0.75, 0.71], [0.70, 0.83]
  ];

  function syncPlayBtn() {
    if (!playBtn) return;
    const active = flowRunning && !flowPausedOffscreen;
    playBtn.innerHTML = active
      ? PAUSE_ICON + '<span>Pause flow</span>'
      : PLAY_ICON + '<span>Play flow</span>';
    playBtn.setAttribute('aria-pressed', String(active));
    playBtn.setAttribute('aria-label', active ? 'Pause flow — live feature demo' : 'Play flow — live feature demo');
    root.classList.toggle('is-flowing', active);
  }

  // Seamless 5-beat Live Convenience Flow (loops calmly while in view, pauses off-screen, stops on first touch)
  function runFlowBeat(beatIdx) {
    if (!flowRunning || userEngaged) return;
    const mySession = ++flowSession;
    if (flowTl) {
      flowTl.pause();
      flowTl = null;
    }

    flowBeatIdx = ((beatIdx % FLOW_BEATS.length) + FLOW_BEATS.length) % FLOW_BEATS.length;
    const beat = FLOW_BEATS[flowBeatIdx];
    const dur = beat.duration;
    const reduced = isReduced();

    cancelVoiceDictation();
    clearApproveCascade();
    if (touchDot) touchDot.style.opacity = '0';
    if (laserEl) laserEl.classList.remove('is-on');
    resetProgressBars();

    const activeProg = progBarsByMode.get(beat.mode);
    const faceRect = () => padZone.parentElement.getBoundingClientRect();
    const placeFaceTouch = (fx, fy, op = 1, sc = 0.88) => {
      if (reduced) return;
      const r = faceRect();
      if (r.width && r.height) setTouchDot(fx * r.width, fy * r.height, op, sc);
    };
    const updateProg = (t) => {
      if (!activeProg) return;
      const frac = reduced ? 1 : utils.clamp(t / dur, 0, 1);
      activeProg.style.transform = `scaleX(${frac.toFixed(4)})`;
    };

    if (coachEl) coachEl.textContent = beat.cue;

    const state = { t: 0 };
    flowTl = createTimeline({
      loop: false,
      autoplay: false,
      onComplete: () => {
        if (mySession !== flowSession || !flowRunning || userEngaged) return;
        runFlowBeat(flowBeatIdx + 1);
      }
    });

    if (beat.mode === 'tv') {
      mode = 'tv';
      hwMode = 'phone';
      tvKeyboard = true;
      tvPadStyle = 'swipe';
      tvStandby = false;
      tvNav = 'search';
      tvGenre = 'all';
      closeTvItem();
      tvSelectedIdx = 0;
      tvQuery = reduced ? WORD : '';
      syncViews(true);
      syncTvView();

      let lastCount = 0;
      flowTl.add(state, {
        t: [0, dur],
        duration: dur,
        ease: 'linear',
        onUpdate: () => {
          const t = state.t;
          updateProg(t);
          if (reduced) return;
          if (t < 1640) {
            const idx = Math.floor((t - 140) / 170);
            const count = utils.clamp(idx + 1, 0, WORD.length);
            const want = WORD.slice(0, count);
            if (tvQuery !== want) {
              tvQuery = want;
              syncTvView();
              if (count > lastCount) {
                lastCount = count;
                pulseLink('tv');
              }
            }
            const pt = keyPts[utils.clamp(idx, 0, keyPts.length - 1)];
            placeFaceTouch(pt[0], pt[1], t > 110 && t < 1560 ? 1 : 0, 0.85);
          } else {
            if (tvQuery !== WORD) {
              tvQuery = WORD;
              syncTvView();
            }
            if (touchDot) touchDot.style.opacity = '0';
          }
        }
      }, 0);
    } else if (beat.mode === 'pc') {
      mode = 'pc';
      hwMode = 'phone';
      pcKeyboardOpen = false;
      pcReplyOpen = false;
      pcReplySent = false;
      pcReplyDraft = '';
      setHeroGlanceVisible(false);
      ptrX = 0.24;
      ptrY = 0.34;
      syncViews(true);
      syncPcReplyUI();
      renderPointer(true);
      pulseLink('pc');

      let targetX = 0.50;
      let targetY = 0.68;
      const vr = viewport.getBoundingClientRect();
      if (pcReplyBtn && vr.width && vr.height) {
        const rr = pcReplyBtn.getBoundingClientRect();
        if (rr.width && rr.height) {
          targetX = utils.clamp((rr.left + rr.width * 0.5 - vr.left) / vr.width, 0.16, 0.86);
          targetY = utils.clamp((rr.top + rr.height * 0.5 - vr.top) / vr.height, 0.20, 0.86);
        }
      }
      const REPLY_TEXT = 'Yes, book the 8:42 please.';
      if (reduced) {
        ptrX = targetX;
        ptrY = targetY;
        setHeroGlanceVisible(true);
        openPcReply({ openKeyboard: true });
        pcReplyDraft = REPLY_TEXT;
        sendPcReply();
      }

      let showedGlance = reduced;
      let clickedReply = reduced;
      let sentReply = reduced;
      let lastTyped = 0;
      flowTl.add(state, {
        t: [0, dur],
        duration: dur,
        ease: 'linear',
        onUpdate: () => {
          const t = state.t;
          updateProg(t);
          if (reduced) return;
          if (t >= 340 && t <= 1580) {
            if (!showedGlance) {
              showedGlance = true;
              setHeroGlanceVisible(true);
              syncHeroGlanceMirror();
              pulseLink('pc');
            }
            const raw = utils.clamp((t - 340) / 1180, 0, 1);
            const u = 1 - Math.pow(1 - raw, 3);
            ptrX = 0.24 + (targetX - 0.24) * u;
            ptrY = 0.34 + (targetY - 0.34) * u;
            renderPointer(false);
            placeFaceTouch(0.34 + 0.24 * u, 0.36 + 0.14 * u, 1, 0.90);
          } else if (t > 1580 && t < 1880) {
            if (!clickedReply && t >= 1660) {
              clickedReply = true;
              ptrX = targetX;
              ptrY = targetY;
              renderPointer(true);
              popRipple();
              pulseLink('pc');
              openPcReply({ openKeyboard: true });
            }
            placeFaceTouch(0.58, 0.50, 1, t >= 1660 && t < 1800 ? 0.76 : 0.90);
          } else if (t >= 1920 && t < 3750) {
            const frac = utils.clamp((t - 1920) / 1680, 0, 1);
            const count = Math.floor(frac * REPLY_TEXT.length);
            if (count !== lastTyped) {
              lastTyped = count;
              pcReplyDraft = REPLY_TEXT.slice(0, count);
              syncPcReplyUI();
              if (count % 3 === 1) pulseLink('pc');
            }
            const kpt = keyPts[count % keyPts.length];
            placeFaceTouch(kpt[0], 0.68 + (kpt[1] - 0.68) * 0.9, 1, 0.82);
          } else if (t >= 3750) {
            if (!sentReply) {
              sentReply = true;
              pcReplyDraft = REPLY_TEXT;
              sendPcReply();
            }
            if (touchDot) touchDot.style.opacity = '0';
          }
        }
      }, 0);
    } else if (beat.mode === 'sonos') {
      mode = 'sonos';
      hwMode = 'phone';
      sonosMuted = false;
      sonosPlaying = true;
      sonosVolume = 46;
      sonosRooms.clear();
      sonosRooms.add('Living Room');
      sonosRooms.add('Kitchen');
      syncViews(true);
      syncSonosView();
      pulseLink();

      let addedStudio = reduced;
      let skipped = reduced;
      if (reduced) {
        sonosRooms.add('Studio');
        sonosVolume = 66;
        syncSonosView();
      }
      flowTl.add(state, {
        t: [0, dur],
        duration: dur,
        ease: 'linear',
        onUpdate: () => {
          const t = state.t;
          updateProg(t);
          if (reduced) return;
          if (t >= 400 && t < 1300) {
            const u = utils.clamp((t - 400) / 900, 0, 1);
            const v = Math.round(46 + u * 22);
            if (v !== sonosVolume) {
              sonosVolume = v;
              syncSonosView();
            }
            placeFaceTouch(0.77, 0.828, 1, 0.84);
          } else if (t >= 1400 && !addedStudio) {
            addedStudio = true;
            sonosRooms.add('Studio');
            pulseLink();
            syncSonosView();
          } else if (t >= 2050 && !skipped) {
            skipped = true;
            stepSonosTrack(1);
            placeFaceTouch(0.82, 0.915, 1, 0.82);
          } else if (t >= 2350 && touchDot) {
            touchDot.style.opacity = '0';
          }
        }
      }, 0);
    } else if (beat.mode === 'keys') {
      mode = 'keys';
      hwMode = 'watch';
      builtWatchMode = '';
      claudeScenario = 'migration';
      resetClaudePrompt();
      syncViews(true);
      pulseLink('keys');
      if (reduced) triggerKeyAction('approve');

      const watchApproveBtn = watchLayer?.querySelector('[data-hold-id="approve"]');
      const watchFill = watchApproveBtn?.querySelector('.try-hold-fill');
      let approved = reduced;
      flowTl.add(state, {
        t: [0, dur],
        duration: dur,
        ease: 'linear',
        onUpdate: () => {
          const t = state.t;
          updateProg(t);
          if (reduced) return;
          if (t >= 460 && t < 1120) {
            placeFaceTouch(0.68, 0.39, 1, 0.82);
            const fillP = utils.clamp((t - 520) / HOLD_MS, 0, 1);
            if (watchFill) watchFill.style.transform = `scaleX(${fillP.toFixed(4)})`;
            if (!approved && fillP >= 1) {
              approved = true;
              if (watchApproveBtn) {
                watchApproveBtn.classList.add('is-hit');
                pulseTap(watchApproveBtn);
                setTimeout(() => {
                  watchApproveBtn.classList.remove('is-hit');
                  if (watchFill) watchFill.style.transform = 'scaleX(0)';
                }, 220);
              }
              triggerKeyAction('approve');
            }
          } else if (t >= 1120) {
            if (touchDot) touchDot.style.opacity = '0';
            if (watchFill && approved) watchFill.style.transform = 'scaleX(0)';
          }
        }
      }, 0);
    } else if (beat.mode === 'game') {
      mode = 'game';
      hwMode = 'phone';
      hgameSteer = 0;
      hgameThrottle = 0.62;
      hgameSpeed = 64;
      hgameGear = 4;
      syncViews(true);
      syncHeroGame('Flipped sideways · Bluetooth HID');
      pulseLink();

      flowTl.add(state, {
        t: [0, dur],
        duration: dur,
        ease: 'linear',
        onUpdate: () => {
          const t = state.t;
          updateProg(t);
          if (reduced) return;
          if (t >= 340 && t < 2500) {
            const p = utils.clamp((t - 340) / 2160, 0, 1);
            hgameSteer = Math.sin(p * Math.PI * 2) * 0.72;
            hgameThrottle = 0.62 + Math.sin(p * Math.PI) * 0.34;
            hgameSpeed = 64 + Math.sin(p * Math.PI) * 38;
            hgameGear = hgameSpeed > 88 ? 5 : 4;
            syncHeroGame(hgameSpeed > 88 ? 'Right Trigger · 5th gear' : 'Left stick steering · Bluetooth HID');
            placeFaceTouch(0.19 + hgameSteer * 0.05, 0.51, 1, 0.84);
          } else if (t >= 2500) {
            hgameSteer = 0;
            syncHeroGame('Drag sticks or press A / B / X / Y');
            if (touchDot) touchDot.style.opacity = '0';
          }
        }
      }, 0);
    } else {
      mode = 'slides';
      hwMode = 'phone';
      slideIdx = 0;
      slideBlack = false;
      syncSlides();
      syncViews(true);
      pulseLink('slides');
      if (reduced) triggerSlideAction('next');

      let laserStarted = false;
      let advanced = reduced;
      flowTl.add(state, {
        t: [0, dur],
        duration: dur,
        ease: 'linear',
        onUpdate: () => {
          const t = state.t;
          updateProg(t);
          if (reduced) return;
          if (t >= 260 && t < 1760) {
            const p = utils.clamp((t - 260) / 1500, 0, 1);
            const vr = viewport.getBoundingClientRect();
            const fx = 0.22 + 0.54 * p + Math.sin(p * Math.PI * 2) * 0.04;
            const fy = 0.56 - Math.sin(p * Math.PI) * 0.18 + Math.cos(p * Math.PI * 2) * 0.03;
            if (laserEl && vr.width && vr.height) {
              const lx = fx * vr.width;
              const ly = fy * vr.height;
              if (!laserStarted) {
                laserStarted = true;
                if (laserAnim) { laserAnim.x(lx, 0); laserAnim.y(ly, 0); }
                else laserEl.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
                laserEl.classList.add('is-on');
                pulseLink('slides');
              } else if (laserAnim) {
                laserAnim.x(lx);
                laserAnim.y(ly);
              } else {
                laserEl.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
              }
            }
            placeFaceTouch(0.28 + 0.44 * p, 0.52 - Math.sin(p * Math.PI) * 0.12, 1, 0.88);
          } else if (t >= 1760 && t < 2160) {
            if (laserEl) laserEl.classList.remove('is-on');
            placeFaceTouch(0.825, 0.917, 1, t >= 1860 && t < 2040 ? 0.78 : 0.90);
            if (!advanced && t >= 1880) {
              advanced = true;
              triggerSlideAction('next');
            }
          } else if (t >= 2160) {
            if (laserEl) laserEl.classList.remove('is-on');
            if (touchDot) touchDot.style.opacity = '0';
          }
        }
      }, 0);
    }

    if (flowInView && !document.hidden && !flowPausedOffscreen) {
      flowTl.play();
    } else {
      flowPausedOffscreen = true;
    }
    syncPlayBtn();
  }

  function pauseFlowForVisibility() {
    if (!flowRunning || flowPausedOffscreen) return;
    flowPausedOffscreen = true;
    if (flowTl) flowTl.pause();
    if (touchDot) touchDot.style.opacity = '0';
    if (laserEl) laserEl.classList.remove('is-on');
    syncPlayBtn();
  }

  function resumeFlowForVisibility() {
    if (!flowRunning || !flowPausedOffscreen || userEngaged || !flowInView || document.hidden) return;
    flowPausedOffscreen = false;
    if (flowTl) flowTl.play();
    else runFlowBeat(flowBeatIdx);
    syncPlayBtn();
  }

  playBtn?.addEventListener('click', () => {
    pulseTap(playBtn);
    if (flowRunning && !flowPausedOffscreen) {
      takeControl();
      updateCoach();
    } else {
      userEngaged = false;
      flowRunning = true;
      flowPausedOffscreen = false;
      flowInView = true;
      const curIdx = FLOW_BEATS.findIndex((b) => b.mode === mode);
      const nextIdx = curIdx >= 0 ? (curIdx + 1) % FLOW_BEATS.length : 0;
      runFlowBeat(nextIdx);
    }
  });

  let startedOnScroll = false;
  observeInView(root, {
    threshold: 0.2,
    onEnter: () => {
      flowInView = true;
      if (!startedOnScroll && !userEngaged && !isReduced()) {
        startedOnScroll = true;
        flowRunning = true;
        flowPausedOffscreen = false;
        runFlowBeat(0);
      } else {
        resumeFlowForVisibility();
      }
    },
    onLeave: () => {
      flowInView = false;
      pauseFlowForVisibility();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseFlowForVisibility();
    else resumeFlowForVisibility();
  });

  REDUCE_MQ.addEventListener('change', () => {
    if (isReduced() && flowRunning) stopFlow();
  });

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

  const preloadWorkbenchScreens = () => {
    const t = isDark() ? 'dark' : 'light';
    for (const s of [
      `assets/s-tv-${t}.webp`,
      `assets/s-tv-buttons-${t}.webp`,
      `assets/s-trackpad-${t}.webp`,
      `assets/s-keys-agent-${t}.webp`,
      `assets/s-play-${t}.webp`,
      `assets/s-slides-${t}.webp`,
      'assets/s-watch-agent.webp',
      'assets/s-watch-mac.webp',
      'assets/s-watch-tv.webp'
    ]) {
      const im = new Image();
      im.src = s;
    }
  };
  const schedulePreload = () => {
    const go = () => preloadWorkbenchScreens();
    if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 3000 });
    else setTimeout(go, 1800);
  };
  if (document.readyState === 'complete') schedulePreload();
  else addEventListener('load', schedulePreload, { once: true });

  // Optional Real-Device Local-Wi-Fi WebRTC Sandbox modal (lights up only when /api/sandbox/ is configured)
  const sandboxOpenBtn = root.querySelector('[data-try-sandbox-open]');
  const sandboxModal = root.querySelector('[data-sandbox-modal]');
  const sandboxCloseBtn = sandboxModal?.querySelector('[data-sandbox-close]');
  const sandboxRefreshBtn = sandboxModal?.querySelector('[data-sandbox-refresh]');
  const sandboxDesk = sandboxModal?.querySelector('[data-sandbox-desk]');
  const sandboxStatusEl = sandboxModal?.querySelector('[data-sandbox-status]');
  const sandboxCursorEl = sandboxModal?.querySelector('[data-sandbox-cursor]');
  const sandboxQrEl = sandboxModal?.querySelector('[data-sandbox-qr]');
  const sandboxNoteEl = sandboxModal?.querySelector('[data-sandbox-note]');
  const sandboxTargets = sandboxModal ? [...sandboxModal.querySelectorAll('[data-sandbox-target]')] : [];
  const sandboxClicksEl = sandboxModal?.querySelector('[data-sandbox-clicks]');
  const sandboxScrollEl = sandboxModal?.querySelector('[data-sandbox-scroll]');

  if (sandboxOpenBtn && sandboxModal && typeof RTCPeerConnection === 'function') {
    let sbPc = null;
    let sbPollTimer = null;
    let sbIceTimer = null;
    let sbSession = 0;
    let sbX = 140;
    let sbY = 78;
    let sbClicks = 0;

    const setSandboxStatus = (text, live = false) => {
      if (!sandboxStatusEl) return;
      sandboxStatusEl.textContent = text;
      sandboxStatusEl.classList.toggle('is-live', live);
    };

    const placeSandboxCursor = () => {
      if (!sandboxCursorEl || !sandboxDesk) return;
      const dr = sandboxDesk.getBoundingClientRect();
      if (dr.width && dr.height) {
        sbX = utils.clamp(sbX, 12, dr.width - 18);
        sbY = utils.clamp(sbY, 44, dr.height - 18);
      }
      sandboxCursorEl.style.transform = `translate3d(${sbX.toFixed(1)}px, ${sbY.toFixed(1)}px, 0)`;
      if (!dr.width) return;
      const absX = dr.left + sbX;
      const absY = dr.top + sbY;
      for (const el of sandboxTargets) {
        const r = el.getBoundingClientRect();
        el.classList.toggle('is-hover', absX >= r.left && absX <= r.right && absY >= r.top && absY <= r.bottom);
      }
    };

    const triggerSandboxTarget = (el) => {
      if (!el) return;
      pulseTap(el);
      if (el.dataset.sandboxTarget === '1') {
        sbClicks++;
        if (sandboxClicksEl) sandboxClicksEl.textContent = String(sbClicks);
      } else {
        el.classList.toggle('is-alt');
      }
    };
    sandboxTargets.forEach((el) => el.addEventListener('click', () => triggerSandboxTarget(el)));

    const teardownSandbox = () => {
      sbSession++;
      clearInterval(sbPollTimer);
      clearTimeout(sbIceTimer);
      sbPollTimer = null;
      sbIceTimer = null;
      if (sbPc) {
        try { sbPc.close(); } catch { /* noop */ }
        sbPc = null;
      }
    };

    const gatherComplete = (pc, maxMs = 2400) => new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') { resolve(); return; }
      const done = () => { clearTimeout(t); pc.removeEventListener('icegatheringstatechange', onState); resolve(); };
      const onState = () => { if (pc.iceGatheringState === 'complete') done(); };
      const t = setTimeout(done, maxMs);
      pc.addEventListener('icegatheringstatechange', onState);
    });

    const startSandboxSession = async () => {
      teardownSandbox();
      const mySession = ++sbSession;
      setSandboxStatus('Generating QR code…', false);
      if (sandboxNoteEl) sandboxNoteEl.textContent = 'Point your iPhone or Android camera at the code to open the local touch pad.';

      const buf = new Uint8Array(16);
      crypto.getRandomValues(buf);
      const token = [...buf].map((b) => b.toString(16).padStart(2, '0')).join('');
      const url = `${location.origin}/try/#${token}`;
      if (sandboxQrEl) renderQR(sandboxQrEl, url);

      try {
        const pc = new RTCPeerConnection({ iceServers: [] });
        sbPc = pc;
        const dc = pc.createDataChannel('handspan', { ordered: true });
        dc.addEventListener('open', () => {
          if (mySession !== sbSession) return;
          clearTimeout(sbIceTimer);
          setSandboxStatus('Phone connected · Local Wi-Fi', true);
          if (sandboxNoteEl) sandboxNoteEl.textContent = 'Connected peer-to-peer on your Wi-Fi. Drag, tap, or scroll on your phone.';
        });
        dc.addEventListener('close', () => {
          if (mySession !== sbSession) return;
          setSandboxStatus('Phone disconnected', false);
        });
        dc.addEventListener('message', (ev) => {
          if (mySession !== sbSession) return;
          let msg;
          try { msg = JSON.parse(String(ev.data || '')); } catch { return; }
          if (msg.t === 'm') {
            sbX += Number(msg.dx || 0) * 1.45;
            sbY += Number(msg.dy || 0) * 1.45;
            placeSandboxCursor();
          } else if (msg.t === 'c' && sandboxDesk) {
            const dr = sandboxDesk.getBoundingClientRect();
            const absX = dr.left + sbX;
            const absY = dr.top + sbY;
            const hit = sandboxTargets.find((el) => {
              const r = el.getBoundingClientRect();
              return absX >= r.left && absX <= r.right && absY >= r.top && absY <= r.bottom;
            });
            triggerSandboxTarget(hit || sandboxTargets[0]);
          } else if (msg.t === 's' && sandboxScrollEl) {
            sandboxScrollEl.scrollTop += Number(msg.dy || 0) * 2.2;
          }
        });

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await gatherComplete(pc);
        if (mySession !== sbSession) return;

        const res = await fetch('/api/sandbox/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, role: 'offer', sdp: pc.localDescription?.sdp || '' })
        });
        if (!res.ok) {
          setSandboxStatus('Pairing unavailable right now', false);
          return;
        }
        setSandboxStatus('Scan QR on same Wi-Fi…', false);

        const started = Date.now();
        sbPollTimer = setInterval(async () => {
          if (mySession !== sbSession) return;
          if (Date.now() - started > 55000) {
            clearInterval(sbPollTimer);
            setSandboxStatus('QR expired — tap New QR code', false);
            return;
          }
          try {
            const ansRes = await fetch(`/api/sandbox/?token=${token}&role=answer`, { cache: 'no-store' });
            if (ansRes.status !== 200) return;
            const data = await ansRes.json();
            if (!data?.sdp || mySession !== sbSession) return;
            clearInterval(sbPollTimer);
            setSandboxStatus('Connecting over local Wi-Fi…', false);
            await pc.setRemoteDescription({ type: 'answer', sdp: data.sdp });
            sbIceTimer = setTimeout(() => {
              if (mySession !== sbSession || dc.readyState === 'open') return;
              setSandboxStatus('Blocked by Wi-Fi isolation', false);
              if (sandboxNoteEl) {
                sandboxNoteEl.textContent = 'This Wi-Fi router blocks device-to-device packets. Use the interactive workbench above or install the beta app for direct Bluetooth.';
              }
            }, 6000);
          } catch { /* retry next tick */ }
        }, 1200);
      } catch {
        setSandboxStatus('Could not start local pairing', false);
      }
    };

    sandboxOpenBtn.addEventListener('click', () => {
      takeControl();
      sandboxModal.showModal();
      placeSandboxCursor();
      startSandboxSession();
    });
    sandboxCloseBtn?.addEventListener('click', () => sandboxModal.close());
    sandboxRefreshBtn?.addEventListener('click', () => startSandboxSession());
    sandboxModal.addEventListener('close', teardownSandbox);
    sandboxModal.addEventListener('click', (e) => {
      if (e.target === sandboxModal) sandboxModal.close();
    });

    fetch('/api/sandbox/', { cache: 'no-store' })
      .then((r) => {
        if (r.status === 204) sandboxOpenBtn.hidden = false;
      })
      .catch(() => { /* keep hidden when unavailable */ });
  }

  syncViews(false);
  syncTvView();
  syncPcReplyUI();
  syncSonosView();
  syncHeroGame('Drag sticks or press A / B / X / Y');
  renderKeysDoc();
  syncSlides();
  syncPlayBtn();
  updateCoach();

  const reqMode = new URLSearchParams(location.search).get('mode');
  if (reqMode && MODE_META[reqMode]) {
    takeControl();
    setMode(reqMode, true);
  }

  return {
    setMode: (next, fromUser = true) => { takeControl(); setMode(next, fromUser); }
  };
}

// =============================================================================
// SET-PIECE 2: TBWA "Six Remotes Collapse Into One Glass" (#collapse)
// Interactive hover/click silhouettes preview real Open Controller screens + normal-flow onScroll convergence.
// =============================================================================
function initCollapseStage(root) {
  const svgEl = root.querySelector('svg');
  const devices = [...root.querySelectorAll('.collapse-dev, [data-remote-idx]')];
  const core = root.querySelector('[data-collapse-core], .collapse-core');
  const toggleBtn = root.querySelector('[data-collapse-toggle]');
  const captionEl = root.querySelector('[data-collapse-caption], [data-collapse-readout]');
  if (!svgEl || !devices.length || !core) return;

  const coreFill = core.querySelectorAll('.collapse-screen-panel, .c-core-fill, [data-collapse-screen]');
  const coreScreen = root.querySelector('[data-collapse-screen]');
  const coreRing = root.querySelector('.collapse-ring');
  const coreWatch = core.querySelector('[data-collapse-watch], .collapse-watch');
  const guides = [...svgEl.querySelectorAll('.c-guide, .collapse-guide')];

  const defaultCaption = captionEl?.textContent.trim() || 'Your living room collects a TV clicker, trackpad, desk keyboard, slide pointer, game pad, and shortcut deck. Hover or tap any device above to preview its Open Controller surface.';
  let activeSurfaceIdx = 0;
  let userSelectedSurface = false;
  let userInteracted = false;
  let autoCollapseTimer = null;

  function applySurfacePreview(idx, fromInteraction = false) {
    const surface = COLLAPSE_SURFACES[idx] || COLLAPSE_SURFACES[0];
    activeSurfaceIdx = idx;
    if (fromInteraction) {
      userSelectedSurface = true;
      userInteracted = true;
      clearTimeout(autoCollapseTimer);
    }

    const theme = isDark() ? 'dark' : 'light';
    const src = surface.asset(theme);
    if (coreScreen) {
      if (coreScreen.tagName.toLowerCase() === 'image') coreScreen.setAttribute('href', src);
      else coreScreen.src = src;
    }

    devices.forEach((dev, i) => dev.classList.toggle('is-active', fromInteraction && i === idx));
    guides.forEach((g, i) => {
      const lit = fromInteraction && i === idx;
      g.classList.toggle('is-lit', lit);
      if (lit) {
        g.style.strokeDasharray = 'none';
        g.style.strokeDashoffset = '0';
        g.style.opacity = '1';
      } else if (fromInteraction) {
        g.style.strokeDasharray = '';
        g.style.strokeDashoffset = '';
        g.style.opacity = '0.32';
      }
    });

    if (fromInteraction && captionEl) {
      captionEl.textContent = surface.caption;
    }

    if (fromInteraction && coreRing && !isReduced()) {
      utils.remove(coreRing);
      animate(coreRing, {
        scale: [0.96, 1.07],
        opacity: [0.55, 0],
        duration: 360,
        ease: 'out(3)'
      });
    }
  }

  applySurfacePreview(0, false);
  DARK_MQ.addEventListener('change', () => applySurfacePreview(activeSurfaceIdx, userSelectedSurface));

  // Preload all 6 surface thumbnails lazily on intersection
  observeInView(root, {
    threshold: 0.05,
    onEnter: () => {
      const t = isDark() ? 'dark' : 'light';
      for (const s of COLLAPSE_SURFACES) {
        const im = new Image();
        im.src = s.asset(t);
      }
    }
  });

  // Wire hover, focus, click, and Enter/Space on every Braun hardware silhouette
  devices.forEach((dev, idx) => {
    dev.style.cursor = 'pointer';
    dev.addEventListener('pointerenter', () => applySurfacePreview(idx, true));
    dev.addEventListener('focus', () => applySurfacePreview(idx, true));
    dev.addEventListener('click', () => applySurfacePreview(idx, true));
    dev.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        applySurfacePreview(idx, true);
      }
    });
  });

  const origAttrs = devices.map((dev) => dev.getAttribute('transform') || '');

  function parseTranslate(attr, fallbackX, fallbackY) {
    const m = /translate\(\s*([-\d.]+)[\s,]+([-\d.]+)\s*\)/.exec(attr);
    return m ? [parseFloat(m[1]), parseFloat(m[2])] : [fallbackX, fallbackY];
  }

  function computeVectors() {
    let coreX = 480;
    let coreY = 210;
    const phoneOutline = core.querySelector('.collapse-phone-outline');
    try {
      const cb = (phoneOutline || core).getBBox();
      if (cb.width && cb.height) {
        coreX = cb.x + cb.width / 2;
        coreY = cb.y + cb.height / 2;
      }
    } catch { /* fallback to SVG center */ }

    return devices.map((dev, idx) => {
      const [bx, by] = parseTranslate(origAttrs[idx], idx < 3 ? 160 : 800, 88 + (idx % 3) * 122);
      dev.style.transformOrigin = '0 0';
      return { el: dev, bx, by, coreX, coreY, rot: idx < 3 ? 8 : -8 };
    });
  }

  let collapsedState = false;

  function syncToggleUI(progress, keepInteractive = false) {
    const isCollapsed = progress >= 0.65;
    collapsedState = isCollapsed;
    devices.forEach((dev) => {
      dev.style.pointerEvents = (isCollapsed && !keepInteractive) ? 'none' : '';
    });
    if (toggleBtn) {
      toggleBtn.textContent = isCollapsed ? 'Spread all six' : 'Collapse all six';
      toggleBtn.setAttribute('aria-pressed', String(isCollapsed));
    }
    if (captionEl && !userSelectedSurface) {
      captionEl.textContent = isCollapsed
        ? 'One calm instrument on your phone and wrist. Tap Spread all six to inspect every surface again.'
        : defaultCaption;
    }
  }

  createScope({
    root,
    mediaQueries: {
      reduce: '(prefers-reduced-motion: reduce)'
    }
  }).add((scope) => {
    const { reduce } = scope.matches;
    const vecs = computeVectors();

    core.style.transformBox = 'fill-box';
    core.style.transformOrigin = '50% 50%';
    if (coreWatch) {
      coreWatch.style.transformBox = 'fill-box';
      coreWatch.style.transformOrigin = '50% 50%';
    }

    if (reduce) {
      const applyStatic = (isCollapsed) => {
        vecs.forEach(({ el }, i) => {
          if (origAttrs[i]) el.setAttribute('transform', origAttrs[i]);
          el.style.transform = '';
          el.style.opacity = isCollapsed ? '0.28' : '0.94';
        });
        core.style.opacity = isCollapsed ? '1' : '0.92';
        core.style.transform = '';
        syncToggleUI(isCollapsed ? 1 : 0, true);
      };
      applyStatic(false);

      const onClick = () => { userInteracted = true; applyStatic(!collapsedState); };
      toggleBtn?.addEventListener('click', onClick);
      return () => toggleBtn?.removeEventListener('click', onClick);
    }

    vecs.forEach(({ el, bx, by }) => {
      el.removeAttribute('transform');
      el.style.transform = `translate(${bx}px, ${by}px) rotate(0deg) scale(1)`;
      el.style.opacity = '0.94';
    });

    const tl = createTimeline({
      autoplay: false,
      defaults: { ease: 'out(3)' }
    });

    if (guides.length) {
      tl.add(guides, {
        opacity: [0.48, 0.72, 0],
        duration: 460,
        delay: stagger(20)
      }, 40);
    }

    vecs.forEach(({ el, bx, by, coreX, coreY, rot }, idx) => {
      tl.set(el, { x: bx, y: by, scale: 1, rotate: 0, opacity: 0.94 }, 0);
      tl.add(el, {
        x: [bx, coreX],
        y: [by, coreY],
        scale: [1, 0.26],
        rotate: [0, rot],
        opacity: [0.94, 0.94, 0],
        duration: 740,
        ease: 'inOut(3)'
      }, 60 + idx * 32);
    });

    tl.set(core, { scale: 0.96, opacity: 0.94 }, 0);
    tl.add(core, { scale: [0.96, 1], opacity: [0.94, 1], duration: 440, ease: 'out(3)' }, 440);

    if (coreWatch) {
      tl.set(coreWatch, { scale: 0.92, opacity: 0.88 }, 0);
      tl.add(coreWatch, { scale: [0.92, 1], opacity: [0.88, 1], duration: 420, ease: 'out(3)' }, 520);
    }

    if (coreFill.length) {
      tl.set(coreFill, { opacity: 0.82 }, 0);
      tl.add(coreFill, { opacity: [0.82, 1], duration: 360, ease: 'out(2)' }, 540);
    }

    if (coreRing) {
      coreRing.style.transformBox = 'fill-box';
      coreRing.style.transformOrigin = '50% 50%';
      tl.set(coreRing, { scale: 0.94, opacity: 0 }, 0);
      tl.add(coreRing, { scale: [0.94, 1.09], opacity: [0, 0.55, 0], duration: 380, ease: 'out(3)' }, 700);
    }

    // Initial render sits 100% spread out so visitors clearly see all 6 separate devices first
    tl.seek(0);
    syncToggleUI(0);

    let progressAnim = null;
    function animateCollapseTo(targetProgress, duration = 1150) {
      if (progressAnim) progressAnim.pause();
      devices.forEach((dev) => dev.classList.remove('is-active'));
      guides.forEach((g) => {
        g.classList.remove('is-lit');
        g.style.strokeDasharray = '';
        g.style.strokeDashoffset = '';
        g.style.opacity = '';
      });
      const dur = tl.duration || 1000;
      const proxy = { p: dur ? tl.currentTime / dur : 0 };
      progressAnim = animate(proxy, {
        p: targetProgress,
        duration,
        ease: 'out(3)',
        onUpdate: () => {
          tl.seek(proxy.p * dur);
          syncToggleUI(proxy.p);
        },
        onComplete: () => {
          tl.seek(targetProgress * dur);
          syncToggleUI(targetProgress);
        }
      });
    }

    // Wait until #collapse is centered right in front of the viewer, hold 950ms so all 6 register, then collapse cleanly once
    let hasAutoCollapsed = false;
    let inCenteredView = false;
    const viewThresh = Math.min(0.62, Math.max(0.35, (window.innerHeight * 0.56) / Math.max(340, root.offsetHeight || 620)));
    const centerObs = observeInView(root, {
      threshold: viewThresh,
      onEnter: () => {
        inCenteredView = true;
        if (hasAutoCollapsed || userInteracted || collapsedState) return;
        clearTimeout(autoCollapseTimer);
        autoCollapseTimer = setTimeout(() => {
          if (inCenteredView && !hasAutoCollapsed && !userInteracted && !collapsedState) {
            hasAutoCollapsed = true;
            animateCollapseTo(1, 1150);
          }
        }, 950);
      },
      onLeave: () => {
        inCenteredView = false;
        clearTimeout(autoCollapseTimer);
      }
    });

    const onToggle = () => {
      pulseTap(toggleBtn);
      userInteracted = true;
      userSelectedSurface = false;
      clearTimeout(autoCollapseTimer);
      const targetProgress = collapsedState ? 0 : 1;
      animateCollapseTo(targetProgress, 720);
    };
    toggleBtn?.addEventListener('click', onToggle);

    return () => {
      clearTimeout(autoCollapseTimer);
      centerObs.disconnect();
      toggleBtn?.removeEventListener('click', onToggle);
      if (progressAnim) progressAnim.pause();
      vecs.forEach(({ el }, i) => {
        if (origAttrs[i]) el.setAttribute('transform', origAttrs[i]);
        el.style.transform = '';
        el.style.opacity = '';
      });
    };
  });
}

// =============================================================================
// SET-PIECE 3: 2-Tier Parallel Hardware Showcase (#everything)
// 3 independent side-by-side plinths (2 phones + 49mm Apple Watch) with 3D tilt & instant chassis morph.
// =============================================================================
function initParallelStudio(root) {
  const plates = [...root.querySelectorAll('[data-plate]')];
  if (!plates.length) return null;

  const plateApis = new Map();

  for (const plate of plates) {
    const key = plate.dataset.plate;
    const pills = [...plate.querySelectorAll('[data-plate-pill]')];
    const stage = plate.querySelector('.plate-stage');
    const device = plate.querySelector('[data-plate-frame]');
    const sheen = device?.querySelector('[data-studio-sheen]');
    const imgA = plate.querySelector('[data-plate-img-a]');
    const imgB = plate.querySelector('[data-plate-img-b]');
    const captionEl = plate.querySelector('[data-plate-caption]');
    if (!pills.length || !device || !imgA) continue;

    const swapImg = createImageCrossfader(imgA, imgB);
    const tilt = attachStudioTilt(stage, device, sheen, { maxDeg: 2.8, perspective: 1100 });
    const preloaded = new Set();

    let activeIdx = Math.max(0, pills.findIndex((p) => p.getAttribute('aria-selected') === 'true'));
    let lastFrame = device.dataset.plateFrame || 'portrait';

    function preloadPlateAssets() {
      const dark = isDark();
      for (const p of pills) {
        const src = dark ? (p.dataset.srcDark || p.dataset.srcLight) : p.dataset.srcLight;
        if (!src || preloaded.has(src)) continue;
        preloaded.add(src);
        const im = new Image();
        im.src = src;
      }
    }

    observeInView(plate, { threshold: 0.05, onEnter: preloadPlateAssets });

    function selectPill(idx, animateSwap = true) {
      const pill = pills[idx] || pills[0];
      if (!pill) return;
      activeIdx = pills.indexOf(pill);

      const src = isDark() ? (pill.dataset.srcDark || pill.dataset.srcLight) : pill.dataset.srcLight;
      const nextFrame = pill.dataset.frame || 'portrait';
      const alt = pill.dataset.alt || '';
      const cap = pill.dataset.caption || '';
      const w = pill.dataset.w;
      const h = pill.dataset.h;
      const frameChanged = nextFrame !== lastFrame;

      pills.forEach((p, i) => {
        const on = i === activeIdx;
        p.classList.toggle('is-active', on);
        p.setAttribute('aria-selected', String(on));
      });

      if (w && h) {
        imgA.width = Number(w);
        imgA.height = Number(h);
        if (imgB) {
          imgB.width = Number(w);
          imgB.height = Number(h);
        }
      }

      // Immediately swap before FLIP when switching Watch <-> Portrait so the wrong UI never flashes inside the bezel
      if (frameChanged) {
        swapImg(src, alt, { immediate: true });
      } else {
        swapImg(src, alt, { immediate: !animateSwap, scaleFrom: 0.985 });
      }

      if (frameChanged && animateSwap && !isReduced()) {
        tilt.setSuspended(true);
        const before = device.getBoundingClientRect();
        utils.remove(device);
        device.style.transform = '';
        device.dataset.plateFrame = nextFrame;
        const after = device.getBoundingClientRect();
        if (before.width && after.width && before.height && after.height) {
          const dx = (before.left + before.width / 2) - (after.left + after.width / 2);
          const dy = (before.top + before.height / 2) - (after.top + after.height / 2);
          let rotFrom = 0;
          let sxFrom = before.width / after.width;
          let syFrom = before.height / after.height;
          if (lastFrame === 'portrait' && nextFrame === 'landscape') {
            rotFrom = 90;
            sxFrom = before.height / after.width;
            syFrom = before.width / after.height;
          } else if (lastFrame === 'landscape' && nextFrame === 'portrait') {
            rotFrom = -90;
            sxFrom = before.height / after.width;
            syFrom = before.width / after.height;
          }
          animate(device, {
            x: [dx, 0],
            y: [dy, 0],
            rotate: [rotFrom, 0],
            scaleX: [sxFrom, 1],
            scaleY: [syFrom, 1],
            ease: SPRING.chassis(),
            onComplete: () => tilt.setSuspended(false)
          });
        } else {
          tilt.setSuspended(false);
        }
      } else {
        device.dataset.plateFrame = nextFrame;
      }

      lastFrame = nextFrame;

      if (captionEl && cap) {
        captionEl.textContent = cap;
        if (animateSwap && !isReduced()) {
          utils.remove(captionEl);
          animate(captionEl, { opacity: [0.45, 1], y: [3, 0], duration: 220, ease: 'out(3)' });
        }
      }
    }

    pills.forEach((pill, i) => {
      pill.addEventListener('pointerenter', preloadPlateAssets, { once: true });
      pill.addEventListener('click', () => {
        pulseTap(pill);
        selectPill(i, true);
      });
    });
    wireTablistKeys(pills, (p) => selectPill(pills.indexOf(p), true));

    DARK_MQ.addEventListener('change', () => selectPill(activeIdx, false));
    selectPill(activeIdx, false);

    if (key) plateApis.set(key, { selectPill });
  }

  return {
    selectPlate(plateKey, idx = 0) {
      plateApis.get(plateKey)?.selectPill(idx, true);
    }
  };
}

// =============================================================================
// SET-PIECE 4: 3-Mode Obsidian Optical Bench (#screen)
// Glance 2.2x lens (inert cloned buttons), Full screen 1.8x zoom pan, Sign & send live SVG ink.
// =============================================================================
function initScreenToggle(root) {
  const pills = [...root.querySelectorAll('[data-screen-mode], [data-scr]')];
  const plinth = root.querySelector('.screen-plinth');
  const desk = root.querySelector('[data-scr-desk], .scr-desk-canvas');
  const reticle = root.querySelector('[data-scr-reticle], .scr-desk-reticle');
  const tetherSvg = root.querySelector('[data-scr-tether], .scr-tether-svg');
  const tetherLine = root.querySelector('[data-scr-tether-line], .scr-tether-line');
  const tetherBead = root.querySelector('[data-scr-tether-bead], .scr-tether-bead');
  const phone = root.querySelector('[data-scr-phone], .scr-morph-phone');
  const phoneFace = phone?.querySelector('.scr-phone-face');
  const aperture = root.querySelector('[data-scr-aperture], .scr-phone-glance');
  const mirror = root.querySelector('[data-scr-mirror]');
  const scrCrosshair = aperture?.querySelector('.try-glance-crosshair');
  const cueEl = root.querySelector('[data-scr-cue], [data-scr-status]');
  const fullImg = root.querySelector('[data-scr-img-full], [data-scr-full-img]');
  const glanceImg = root.querySelector('[data-scr-img-glance], [data-scr-glance-img]');
  const zoomBar = root.querySelector('[data-scr-zoom-bar]');
  const zoomBtns = [...root.querySelectorAll('[data-scr-zoom]')];

  // Sign & send refs
  const signStage = root.querySelector('[data-scr-sign-stage]');
  const signPad = root.querySelector('[data-sign-pad]');
  const signPhonePath = root.querySelector('[data-sign-phone-path]');
  const signDeskPath = root.querySelector('[data-sign-desk-path]');
  const signHint = root.querySelector('[data-sign-hint]');
  const signSampleBtn = root.querySelector('[data-sign-sample]');
  const signClearBtn = root.querySelector('[data-sign-clear]');
  const sendPhotoBtn = root.querySelector('[data-send-photo]');
  const sendClipBtn = root.querySelector('[data-send-clip]');
  const transferFeed = root.querySelector('[data-transfer-feed]');
  const transferText = root.querySelector('[data-transfer-text]');

  if (!pills.length) return null;

  const modeOf = (p) => p.dataset.screenMode || p.dataset.scr;
  const deskMail = desk?.querySelector('.scr-desk-mail, .scr-mail-win') || desk?.firstElementChild;
  const replyBtn = desk?.querySelector('[data-scr-action="reply"], .scr-btn-reply');
  const archiveBtn = desk?.querySelector('[data-scr-action="archive"]');
  const attachBtn = desk?.querySelector('[data-scr-action="attach"]');
  const mailRows = desk ? [...desk.querySelectorAll('[data-scr-mail], .scr-mail-row')] : [];

  if (reticle) { reticle.style.left = '0px'; reticle.style.top = '0px'; }
  const reticleAnim = reticle ? createAnimatable(reticle, { x: 90, y: 90, ease: 'out(3)' }) : null;
  const mirrorAnim = mirror ? createAnimatable(mirror, { x: 90, y: 90, ease: 'out(3)' }) : null;

  let activeMode = 'glance';
  let nx = 0.46;
  let ny = 0.42;
  let threadIdx = 1;
  let replied = false;
  let fullZoom = 1;
  let panX = 0;
  let panY = 0;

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
    if (!mirror || !desk) return;
    const clone = desk.cloneNode(true);
    clone.inert = true;
    clone.hidden = false;
    clone.setAttribute('aria-hidden', 'true');
    clone.style.position = 'absolute';
    clone.style.left = '0';
    clone.style.top = '0';
    clone.style.width = '100%';
    clone.style.height = '100%';
    clone.style.margin = '0';
    clone.querySelectorAll('[data-scr-reticle], .scr-desk-reticle').forEach((el) => el.remove());
    for (const el of clone.querySelectorAll('[id], [data-scr-action], [data-scr-mail], [data-scr-reticle], button, a')) {
      el.removeAttribute('id');
      el.removeAttribute('data-scr-action');
      el.removeAttribute('data-scr-mail');
      el.setAttribute('tabindex', '-1');
      el.setAttribute('aria-hidden', 'true');
      if (el.tagName === 'BUTTON') el.disabled = true;
    }
    mirror.innerHTML = '';
    const scaler = document.createElement('div');
    scaler.className = 'scr-glance-scale';
    scaler.inert = true;
    scaler.appendChild(clone);
    mirror.appendChild(scaler);
    updateLens(true);
  }

  function updateLens(immediate = false) {
    if (activeMode !== 'glance' || !desk) return;
    const dr = desk.getBoundingClientRect();
    if (!dr.width || !dr.height) return;

    const cx = utils.clamp(nx, 0.04, 0.96) * dr.width;
    const cy = utils.clamp(ny, 0.06, 0.94) * dr.height;

    let cropW = dr.width * 0.28;
    let cropH = dr.height * 0.33;
    let cropX = cx - cropW * 0.5;
    let cropY = cy - cropH * 0.5;

    if (tetherLine) {
      const startY = Math.round(utils.clamp(ny, 0.14, 0.86) * 240);
      tetherLine.setAttribute('d', `M 4 ${startY} C 26 ${startY}, 38 120, 60 120`);
    }

    if (aperture && mirror && mirror.firstElementChild) {
      const ar = aperture.getBoundingClientRect();
      const scaler = mirror.firstElementChild;
      const clone = scaler.firstElementChild;
      if (ar.width && ar.height && clone) {
        const mirrorScale = utils.clamp((ar.width / dr.width) * 4.5, 1.55, 2.25);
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
        clone.style.width = `${dr.width}px`;
        clone.style.height = `${dr.height}px`;
        clone.style.margin = '0';

        const minTx = Math.min(0, ar.width - dr.width * mirrorScale);
        const minTy = Math.min(0, ar.height - dr.height * mirrorScale);
        const tx = utils.clamp(ar.width * 0.5 - cx * mirrorScale, minTx, 0);
        const ty = utils.clamp(ar.height * 0.5 - cy * mirrorScale, minTy, 0);

        if (immediate || isReduced() || !mirrorAnim) {
          if (mirrorAnim) { mirrorAnim.x(tx, 0); mirrorAnim.y(ty, 0); }
          else mirror.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        } else {
          mirrorAnim.x(tx);
          mirrorAnim.y(ty);
        }

        if (scrCrosshair) {
          const px = utils.clamp(tx + cx * mirrorScale, 6, ar.width - 10);
          const py = utils.clamp(ty + cy * mirrorScale, 6, ar.height - 10);
          scrCrosshair.style.left = `${px.toFixed(1)}px`;
          scrCrosshair.style.top = `${py.toFixed(1)}px`;
        }

        cropW = ar.width / mirrorScale;
        cropH = ar.height / mirrorScale;
        cropX = -tx / mirrorScale;
        cropY = -ty / mirrorScale;
      }
    }

    if (reticle) {
      reticle.style.width = `${cropW.toFixed(1)}px`;
      reticle.style.height = `${cropH.toFixed(1)}px`;
      if (immediate || isReduced() || !reticleAnim) {
        if (reticleAnim) { reticleAnim.x(cropX, 0); reticleAnim.y(cropY, 0); }
        else reticle.style.transform = `translate3d(${cropX.toFixed(1)}px, ${cropY.toFixed(1)}px, 0)`;
      } else {
        reticleAnim.x(cropX);
        reticleAnim.y(cropY);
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
    animate(tetherBead, { ...mp, opacity: [0, 1, 0], duration: 280, reversed: true, ease: 'out(3)' });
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
    const avatarEl = deskMail?.querySelector('[data-scr-avatar]');
    const senderEl = deskMail?.querySelector('[data-scr-sender]');
    const metaEl = deskMail?.querySelector('[data-scr-meta]');
    const tagEl = deskMail?.querySelector('[data-scr-tag]');
    const subjectEl = deskMail?.querySelector('[data-scr-subject]');
    const bodyEl = deskMail?.querySelector('[data-scr-body], .scr-mail-text');
    const cardTitle = deskMail?.querySelector('[data-scr-card-title]');
    const cardSub = deskMail?.querySelector('[data-scr-card-sub]');
    const cardBadge = deskMail?.querySelector('[data-scr-card-badge]');
    if (avatarEl) avatarEl.textContent = t.initials;
    if (senderEl) senderEl.textContent = t.sender;
    if (metaEl) metaEl.textContent = t.meta;
    if (tagEl) tagEl.textContent = t.tag;
    if (subjectEl) subjectEl.textContent = t.subject;
    if (bodyEl) {
      const ps = bodyEl.querySelectorAll('p');
      if (ps[0]) ps[0].textContent = t.greeting;
      if (ps[1]) ps[1].textContent = t.body;
      if (ps[2]) ps[2].textContent = t.question;
    }
    if (cardTitle) cardTitle.textContent = t.cardTitle;
    if (cardSub) cardSub.textContent = t.cardSub;
    if (cardBadge) cardBadge.textContent = t.cardBadge;
    if (replyBtn) replyBtn.textContent = t.cta;
    syncMirrorContent();
  }

  // Glance interactions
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
    mailRows.forEach((row, idx) => row.addEventListener('click', (e) => { e.stopPropagation(); selectThread(idx); }));
  }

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

  // Mode 2: Full-screen 1x / 1.8x zoom pan
  function applyFullZoom(level, animateZoom = true) {
    fullZoom = Number(level) > 1.2 ? 1.8 : 1;
    if (fullZoom === 1) { panX = 0; panY = 0; }
    zoomBtns.forEach((b) => {
      const on = Number(b.dataset.scrZoom) === fullZoom;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (phoneFace) phoneFace.style.cursor = fullZoom > 1 ? 'grab' : '';
    if (!fullImg) return;
    if (!animateZoom || isReduced()) {
      utils.remove(fullImg);
      fullImg.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${fullZoom})`;
    } else {
      utils.remove(fullImg);
      animate(fullImg, { x: panX, y: panY, scale: fullZoom, ease: SPRING.stage() });
    }
    if (cueEl && activeMode === 'full') {
      cueEl.textContent = fullZoom > 1
        ? 'Zoomed to 1.8x. Drag across the full screen to pan, or tap 1x full view.'
        : 'Turn sideways to tap, pinch to zoom, type, or speak straight into your full desktop.';
    }
  }

  zoomBtns.forEach((btn) => btn.addEventListener('click', () => { pulseTap(btn); applyFullZoom(btn.dataset.scrZoom, true); }));

  if (phoneFace && fullImg) {
    let panId = null;
    let lastPx = 0;
    let lastPy = 0;
    phoneFace.addEventListener('pointerdown', (e) => {
      if (activeMode !== 'full' || fullZoom <= 1) return;
      panId = e.pointerId;
      lastPx = e.clientX;
      lastPy = e.clientY;
      phoneFace.style.cursor = 'grabbing';
      try { phoneFace.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    });
    phoneFace.addEventListener('pointermove', (e) => {
      if (e.pointerId !== panId) return;
      const r = phoneFace.getBoundingClientRect();
      const maxX = r.width * 0.28;
      const maxY = r.height * 0.26;
      panX = utils.clamp(panX + (e.clientX - lastPx), -maxX, maxX);
      panY = utils.clamp(panY + (e.clientY - lastPy), -maxY, maxY);
      lastPx = e.clientX;
      lastPy = e.clientY;
      fullImg.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${fullZoom})`;
    });
    const endPan = (e) => {
      if (e.pointerId !== panId) return;
      panId = null;
      if (phoneFace) phoneFace.style.cursor = fullZoom > 1 ? 'grab' : '';
    };
    phoneFace.addEventListener('pointerup', endPan);
    phoneFace.addEventListener('pointercancel', endPan);
  }

  // Mode 3: Sign & send live SVG finger signature + local Wi-Fi transfer
  const strokes = [];
  let drawingId = null;
  let activePts = null;

  function buildSmoothPath(strokeList) {
    const segs = [];
    for (const pts of strokeList) {
      if (!pts.length) continue;
      if (pts.length === 1) {
        segs.push(`M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} l 0.5 0.5`);
        continue;
      }
      let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2;
        d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      const last = pts[pts.length - 1];
      d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
      segs.push(d);
    }
    return segs.join(' ');
  }

  function setSignPaths(d) {
    if (signPhonePath) signPhonePath.setAttribute('d', d);
    if (signDeskPath) signDeskPath.setAttribute('d', d);
    if (signHint) signHint.hidden = d.length > 0;
  }

  function pulseTransfer(msg) {
    if (transferText) transferText.textContent = msg;
    if (transferFeed) {
      transferFeed.classList.add('is-sent');
      if (!isReduced()) {
        utils.remove(transferFeed);
        animate(transferFeed, { scale: [0.985, 1.015, 1], duration: 300, ease: 'out(3)' });
      }
    }
  }

  function padSvgPoint(e) {
    const r = signPad.getBoundingClientRect();
    const x = utils.clamp(((e.clientX - r.left) / Math.max(1, r.width)) * 320, 4, 316);
    const y = utils.clamp(((e.clientY - r.top) / Math.max(1, r.height)) * 96, 4, 92);
    return [x, y];
  }

  if (signPad) {
    signPad.addEventListener('pointerdown', (e) => {
      if (activeMode !== 'sign') return;
      e.preventDefault();
      drawingId = e.pointerId;
      signPad.classList.add('is-drawing');
      try { signPad.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
      if (signPhonePath) utils.remove(signPhonePath);
      if (signDeskPath) utils.remove(signDeskPath);
      if (signPhonePath) signPhonePath.style.strokeDasharray = '';
      if (signDeskPath) signDeskPath.style.strokeDasharray = '';
      activePts = [padSvgPoint(e)];
      strokes.push(activePts);
      setSignPaths(buildSmoothPath(strokes));
    });
    signPad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== drawingId || !activePts) return;
      const pt = padSvgPoint(e);
      const prev = activePts[activePts.length - 1];
      if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) < 1.8) return;
      activePts.push(pt);
      setSignPaths(buildSmoothPath(strokes));
    });
    const endDraw = (e) => {
      if (e.pointerId !== drawingId) return;
      drawingId = null;
      activePts = null;
      signPad.classList.remove('is-drawing');
      pulseTransfer('Live ink mirrored straight onto equipment-release.pdf.');
    };
    signPad.addEventListener('pointerup', endDraw);
    signPad.addEventListener('pointercancel', endDraw);
    signPad.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        signSampleBtn?.click();
      }
    });
  }

  signSampleBtn?.addEventListener('click', () => {
    pulseTap(signSampleBtn);
    strokes.length = 0;
    setSignPaths(SAMPLE_SIGNATURE_PATH);
    if (!isReduced() && signPhonePath && signDeskPath) {
      utils.remove(signPhonePath);
      utils.remove(signDeskPath);
      const drawables = svg.createDrawable([signPhonePath, signDeskPath], 0, 0);
      animate(drawables, { draw: ['0 0', '0 1'], duration: 540, ease: 'inOut(2)' });
    }
    pulseTransfer('Sample signature placed live onto equipment-release.pdf.');
  });

  signClearBtn?.addEventListener('click', () => {
    pulseTap(signClearBtn);
    strokes.length = 0;
    if (signPhonePath) { utils.remove(signPhonePath); signPhonePath.style.strokeDasharray = ''; }
    if (signDeskPath) { utils.remove(signDeskPath); signDeskPath.style.strokeDasharray = ''; }
    setSignPaths('');
    if (transferFeed) transferFeed.classList.remove('is-sent');
    if (transferText) transferText.textContent = 'Ready for live signature ink, clipboard text, or local photo drop.';
  });

  sendPhotoBtn?.addEventListener('click', () => {
    pulseTap(sendPhotoBtn);
    pulseTransfer('Sent studio-room.webp (1.4 MB) directly to Mac over local Wi-Fi.');
  });

  sendClipBtn?.addEventListener('click', () => {
    pulseTap(sendClipBtn);
    pulseTransfer('Synced clipboard text directly to Mac over local Wi-Fi.');
  });

  function show(id, animateFlip = true) {
    const next = ['glance', 'full', 'sign'].includes(id) ? id : 'glance';
    const prev = activeMode;
    const changed = next !== prev;
    activeMode = next;
    root.dataset.activeScreenMode = next;
    plinth?.classList.toggle('is-full', next === 'full');
    plinth?.classList.toggle('is-sign', next === 'sign');

    pills.forEach((p) => {
      const on = modeOf(p) === next;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-selected', String(on));
    });

    if (zoomBar) zoomBar.hidden = next !== 'full';
    if (signStage) signStage.hidden = next !== 'sign';
    if (tetherSvg) tetherSvg.hidden = next !== 'glance';

    if (next === 'sign') {
      if (desk) desk.hidden = true;
      if (phone) phone.hidden = true;
      if (changed && animateFlip && signStage && !isReduced()) {
        utils.remove(signStage);
        animate(signStage, { opacity: [0, 1], y: [10, 0], duration: 300, ease: 'out(3)' });
      }
    } else if (phone) {
      phone.hidden = false;
      const targetFrame = next === 'full' ? 'landscape' : 'portrait';
      const shouldFlip = changed && animateFlip && prev !== 'sign' && !isReduced();

      if (shouldFlip) {
        const before = phone.getBoundingClientRect();
        utils.remove(phone);
        phone.style.transform = '';
        phone.dataset.frame = targetFrame;
        if (desk) desk.hidden = next === 'full';
        if (aperture) aperture.hidden = next === 'full';
        if (glanceImg) glanceImg.hidden = next === 'full';
        if (fullImg) fullImg.hidden = next !== 'full';

        const after = phone.getBoundingClientRect();
        if (before.width && after.width && before.height && after.height) {
          const dx = (before.left + before.width / 2) - (after.left + after.width / 2);
          const dy = (before.top + before.height / 2) - (after.top + after.height / 2);
          const rotFrom = targetFrame === 'landscape' ? 90 : -90;
          const sxFrom = before.height / after.width;
          const syFrom = before.width / after.height;
          animate(phone, { x: [dx, 0], y: [dy, 0], rotate: [rotFrom, 0], scaleX: [sxFrom, 1], scaleY: [syFrom, 1], ease: SPRING.chassis() });
        }
        if (next === 'glance' && desk) {
          utils.remove(desk);
          animate(desk, { opacity: [0, 1], scale: [0.95, 1], duration: 320, ease: 'out(3)' });
        }
        if (next === 'full' && fullImg) {
          utils.remove(fullImg);
          animate(fullImg, { opacity: [0, 1], duration: 280, ease: 'out(2)' });
        }
      } else {
        phone.dataset.frame = targetFrame;
        if (desk) desk.hidden = next === 'full';
        if (aperture) aperture.hidden = next === 'full';
        if (glanceImg) glanceImg.hidden = next === 'full';
        if (fullImg) fullImg.hidden = next !== 'full';
      }

      if (next === 'full') applyFullZoom(1, false);
    }

    if (cueEl) {
      cueEl.textContent = next === 'sign'
        ? 'Draw your signature on the phone glass to ink the PDF live, or tap Send photo and Sync clipboard.'
        : next === 'full'
          ? 'Turn sideways to tap, pinch to zoom, type, or speak straight into your full desktop.'
          : 'Move across the desktop preview or trackpad to steer the 2.2x Glance lens, then tap Reply.';
    }

    if (next === 'glance') {
      requestAnimationFrame(() => { aimAtReply(); syncMirrorContent(); });
    }
  }

  pills.forEach((p) => p.addEventListener('click', () => show(modeOf(p), true)));
  wireTablistKeys(pills, (p) => show(modeOf(p), true));

  if (typeof ResizeObserver === 'function' && desk) {
    new ResizeObserver(() => updateLens(true)).observe(desk);
  }

  aimAtReply();
  syncMirrorContent();
  setSignPaths(SAMPLE_SIGNATURE_PATH);
  show('sign', false);
  requestAnimationFrame(() => { aimAtReply(); updateLens(true); });

  return { show };
}

// =============================================================================
// SET-PIECE 5A: Clip-on Razer Kishi Live Secondary Info Deck & City Minimap
// =============================================================================
function initKishiInfoDeck(deckEl) {
  if (!deckEl) return { setActive() {} };

  const tabBtns = [...deckEl.querySelectorAll('[data-kishi-tab]')];
  const views = [...deckEl.querySelectorAll('[data-kishi-view]')];
  const cameraEl = deckEl.querySelector('[data-kishi-camera]');
  const routeEl = deckEl.querySelector('[data-kishi-route]');
  const carEl = deckEl.querySelector('[data-kishi-car]');
  const wpNodes = [...deckEl.querySelectorAll('g[data-kishi-wp]')];
  const wpPills = [...deckEl.querySelectorAll('button[data-kishi-wp]')];
  const sectorEl = deckEl.querySelector('[data-kishi-sector]');
  const speedEl = deckEl.querySelector('[data-kishi-speed]');
  const telSpeedEl = deckEl.querySelector('[data-kishi-tel-speed]');
  const telBarEl = deckEl.querySelector('[data-kishi-tel-bar]');
  const telGearEl = deckEl.querySelector('[data-kishi-tel-gear]');
  const telRouteEl = deckEl.querySelector('[data-kishi-tel-route]');
  const telHeadingEl = deckEl.querySelector('[data-kishi-tel-heading]');
  const stickEl = deckEl.querySelector('[data-kishi-stick]');
  const stickRingEl = deckEl.querySelector('[data-kishi-stick-ring]');
  const cueEl = deckEl.parentElement?.querySelector('[data-kishi-cue]');

  if (telBarEl) {
    telBarEl.style.width = '100%';
    telBarEl.style.transformOrigin = 'left center';
  }
  if (cameraEl) {
    cameraEl.style.transformOrigin = '180px 88px';
  }
  const cameraAnim = cameraEl ? createAnimatable(cameraEl, { x: 140, y: 140, rotate: 140, ease: 'out(3)' }) : null;

  let routeIdx = 1;
  let activeTab = 'minimap';
  let panelActive = true;
  let inView = false;
  let stickBoost = 0;
  let carAnim = null;
  let tickPhase = 0;

  function renderTelemetry(speed) {
    const r = KISHI_ROUTES[routeIdx] || KISHI_ROUTES[1];
    const spd = Math.round(utils.clamp(speed, 28, 96));
    const gear = spd >= 72 ? '5th' : spd >= 54 ? '4th' : '3rd';
    if (speedEl) speedEl.textContent = `${spd} mph`;
    if (telSpeedEl) telSpeedEl.textContent = `${spd} mph`;
    if (telGearEl) telGearEl.textContent = gear;
    if (telBarEl) telBarEl.style.transform = `scaleX(${(spd / 100).toFixed(3)})`;
    if (sectorEl) sectorEl.textContent = r.sector;
    if (telRouteEl) telRouteEl.textContent = r.sector;
    if (telHeadingEl) telHeadingEl.textContent = r.heading;
  }

  function startCarLoop() {
    if (!carEl || !routeEl) return;
    if (carAnim) { carAnim.pause(); carAnim = null; }
    utils.remove(carEl);
    const r = KISHI_ROUTES[routeIdx] || KISHI_ROUTES[1];

    if (isReduced()) {
      carEl.setAttribute('transform', `translate(${r.restPt[0]} ${r.restPt[1]})`);
      carEl.style.transform = '';
      renderTelemetry(r.baseSpeed);
      return;
    }

    carEl.removeAttribute('transform');
    const mp = svg.createMotionPath(routeEl);
    carAnim = animate(carEl, {
      ...mp,
      duration: 6200,
      ease: 'linear',
      loop: true,
      autoplay: inView && panelActive,
      onUpdate: () => {
        tickPhase += 0.04;
        renderTelemetry(r.baseSpeed + Math.sin(tickPhase) * 6 + stickBoost);
      }
    });
  }

  function syncCarPlayback() {
    if (!carAnim) return;
    if (inView && panelActive && !isReduced()) carAnim.play();
    else carAnim.pause();
  }

  function selectWaypoint(idx, animateDraw = true) {
    routeIdx = utils.clamp(Number(idx) || 0, 0, KISHI_ROUTES.length - 1);
    const r = KISHI_ROUTES[routeIdx];

    wpNodes.forEach((n) => n.classList.toggle('is-active', Number(n.dataset.kishiWp) === routeIdx));
    wpPills.forEach((p) => {
      const on = Number(p.dataset.kishiWp) === routeIdx;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', String(on));
    });

    if (routeEl) routeEl.setAttribute('d', r.d);
    renderTelemetry(r.baseSpeed + stickBoost);

    if (animateDraw && !isReduced() && routeEl) {
      utils.remove(routeEl);
      const [drawable] = svg.createDrawable(routeEl, 0, 0);
      animate(drawable, { draw: ['0 0', '0 1'], duration: 360, ease: 'out(3)' });
    }

    startCarLoop();
    if (animateDraw && cueEl) {
      cueEl.textContent = `Rerouted city minimap to ${r.sector}. Drag the left stick to pan.`;
    }
  }

  function setDeckTab(tabName) {
    activeTab = tabName === 'telemetry' ? 'telemetry' : 'minimap';
    tabBtns.forEach((b) => {
      const on = b.dataset.kishiTab === activeTab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    views.forEach((v) => {
      const on = v.dataset.kishiView === activeTab;
      v.hidden = !on;
      if (on && !isReduced()) {
        utils.remove(v);
        animate(v, { opacity: [0.35, 1], duration: 200, ease: 'out(3)' });
      }
    });
  }

  tabBtns.forEach((btn) => btn.addEventListener('click', () => { pulseTap(btn); setDeckTab(btn.dataset.kishiTab); }));
  wireTablistKeys(tabBtns, (btn) => setDeckTab(btn.dataset.kishiTab));

  wpPills.forEach((btn) => btn.addEventListener('click', () => { pulseTap(btn); selectWaypoint(btn.dataset.kishiWp, true); }));
  wpNodes.forEach((node) => {
    node.style.cursor = 'pointer';
    node.addEventListener('click', () => selectWaypoint(node.dataset.kishiWp, true));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectWaypoint(node.dataset.kishiWp, true); }
    });
  });

  // Interactive left thumbstick over real Kishi hardware stick -> pans & tilts minimap camera + revs speed
  if (stickEl) {
    let dragId = null;
    const stickState = { x: 0, y: 0 };
    let keyTimer = null;

    function applyStick(dx, dy) {
      stickState.x = dx;
      stickState.y = dy;
      const rMax = 11;
      const nx = utils.clamp(dx / rMax, -1, 1);
      const ny = utils.clamp(-dy / rMax, -1, 1);
      stickBoost = Math.round(ny * 14);
      if (stickRingEl) stickRingEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      if (cameraAnim && !isReduced()) {
        cameraAnim.x(-nx * 16);
        cameraAnim.y(ny * 10);
        cameraAnim.rotate(nx * 2.2);
      } else if (cameraEl) {
        cameraEl.style.transform = `translate3d(${(-nx * 14).toFixed(1)}px, ${(ny * 8).toFixed(1)}px, 0)`;
      }
      const r = KISHI_ROUTES[routeIdx] || KISHI_ROUTES[1];
      renderTelemetry(r.baseSpeed + stickBoost);
      stickEl.setAttribute('aria-valuetext', Math.hypot(nx, ny) < 0.05 ? 'Centered' : `Pan ${nx.toFixed(2)}, ${ny.toFixed(2)}`);
    }

    function snapStick() {
      stickEl.classList.remove('is-dragging');
      if (isReduced()) { applyStick(0, 0); return; }
      utils.remove(stickState);
      animate(stickState, { x: 0, y: 0, ease: SPRING.stick(), onUpdate: () => applyStick(stickState.x, stickState.y) });
    }

    const moveFromEvent = (e) => {
      const r = stickEl.getBoundingClientRect();
      const vx = e.clientX - (r.left + r.width / 2);
      const vy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(vx, vy);
      const clamped = Math.min(11, dist);
      const ang = Math.atan2(vy, vx);
      applyStick(Math.cos(ang) * clamped, Math.sin(ang) * clamped);
    };

    stickEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragId = e.pointerId;
      stickEl.classList.add('is-dragging');
      utils.remove(stickState);
      try { stickEl.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
      moveFromEvent(e);
    });
    stickEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dragId) return;
      moveFromEvent(e);
    });
    const endStick = (e) => {
      if (e.pointerId !== dragId) return;
      dragId = null;
      snapStick();
    };
    stickEl.addEventListener('pointerup', endStick);
    stickEl.addEventListener('pointercancel', endStick);
    stickEl.addEventListener('keydown', (e) => {
      let dx = 0;
      let dy = 0;
      if (e.key === 'ArrowLeft') dx = -9;
      else if (e.key === 'ArrowRight') dx = 9;
      else if (e.key === 'ArrowUp') dy = -9;
      else if (e.key === 'ArrowDown') dy = 9;
      else return;
      e.preventDefault();
      clearTimeout(keyTimer);
      utils.remove(stickState);
      applyStick(dx, dy);
      keyTimer = setTimeout(snapStick, 260);
    });
  }

  observeInView(deckEl, {
    threshold: 0.1,
    onEnter: () => { inView = true; syncCarPlayback(); },
    onLeave: () => { inView = false; syncCarPlayback(); }
  });

  REDUCE_MQ.addEventListener('change', () => startCarLoop());

  setDeckTab('minimap');
  selectWaypoint(1, false);

  return {
    setActive(flag) {
      panelActive = !!flag;
      syncCarPlayback();
    }
  };
}

// =============================================================================
// SET-PIECE 5B: Tactile Liquid-Glass Game Pad + Clip-on Mode Switcher (#play)
// =============================================================================
function initGamePad(root) {
  const modeBtns = [...root.querySelectorAll('[data-play-mode]')];
  const modePanels = [...root.querySelectorAll('[data-play-panel]')];
  const kishiDeckEl = root.querySelector('[data-kishi-deck]');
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
  if (!layer || !readout) return null;

  const kishiDeck = initKishiInfoDeck(kishiDeckEl);

  const initialBtn = modeBtns.find((b) => b.getAttribute('aria-selected') === 'true');
  let activePlayMode = initialBtn?.dataset.playMode || 'passthrough';

  function setPlayMode(next, animatePanel = true) {
    const target = next === 'touch' ? 'touch' : 'passthrough';
    const changed = target !== activePlayMode;
    activePlayMode = target;
    root.dataset.activePlayMode = target;

    modeBtns.forEach((btn) => {
      const on = btn.dataset.playMode === target;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });

    modePanels.forEach((panel) => {
      const on = panel.dataset.playPanel === target;
      panel.hidden = !on;
      if (on && changed && animatePanel && !isReduced()) {
        utils.remove(panel);
        animate(panel, { opacity: [0, 1], y: [8, 0], duration: 280, ease: 'out(3)' });
      }
    });

    kishiDeck.setActive(target === 'passthrough');
  }

  if (modeBtns.length) {
    modeBtns.forEach((btn) => btn.addEventListener('click', () => { pulseTap(btn); setPlayMode(btn.dataset.playMode, true); }));
    wireTablistKeys(modeBtns, (btn) => setPlayMode(btn.dataset.playMode, true));
    setPlayMode(activePlayMode, false);
  }

  let activePad = 'standard';

  function fmtAxis(v) {
    const clean = Math.abs(v) < 0.01 ? 0 : v;
    const sign = clean >= 0 ? '+' : '-';
    return `${sign}${Math.abs(clean).toFixed(2)}`;
  }

  function kickChassis(dx, dy) {
    if (!landPhone || isReduced()) return;
    utils.remove(landPhone);
    animate(landPhone, { x: [dx, 0], y: [dy, 0], ease: SPRING.tap() });
  }

  function setTriggerBar(barEl, pressed, pulse = false) {
    if (!barEl) return;
    if (isReduced()) {
      barEl.style.transform = `scaleX(${pressed ? 1 : 0})`;
      return;
    }
    utils.remove(barEl);
    if (pulse) animate(barEl, { scaleX: [0, 1, 0], duration: 320, ease: 'out(3)' });
    else if (pressed) animate(barEl, { scaleX: 1, duration: 140, ease: 'out(2)' });
    else animate(barEl, { scaleX: 0, ease: SPRING.stick() });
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
    rip.style.cssText = 'position:absolute;inset:0;border-radius:inherit;border:1.5px solid rgba(255,255,255,.68);pointer-events:none;';
    targetEl.appendChild(rip);
    animate(rip, { scale: [0.55, 1.5], opacity: [0.78, 0], duration: 320, ease: 'out(3)', onComplete: () => rip.remove() });
  }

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

  function wireStick(side) {
    const spec = PAD_STICK_SPECS[side];
    let gimbal = root.querySelector(`[data-pad-stick="${side}"]`);
    if (!gimbal) {
      gimbal = document.createElement('div');
      gimbal.className = `pad-stick pad-stick-${side}`;
      gimbal.dataset.padStick = side;
      gimbal.setAttribute('role', 'slider');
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
      if (mag > 0.65) kickChassis(-Math.sign(state.x) * 0.9, -Math.sign(state.y) * 0.9);
      if (isReduced()) { applyOffset(0, 0, 1); return; }
      utils.remove(state);
      animate(state, { x: 0, y: 0, ease: SPRING.stick(), onUpdate: () => applyOffset(state.x, state.y, 1) });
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

  return { setPlayMode };
}

// =============================================================================
// SET-PIECE 6 (Home #stick): 10-Color Plinth + All 10 Finishes + IR TV Wake LED
// =============================================================================
function initHomeStick(root) {
  initStickColorStudio(root, { assetPrefix: 'assets/' });

  const irBtn = root.querySelector('[data-ir-trigger]');
  const irSvg = root.querySelector('[data-ir-svg], .ir-wave-svg');
  const irStatus = root.querySelector('[data-ir-status]');
  const irLed = root.querySelector('[data-ir-tv-led]');
  let tvAwake = false;

  if (irBtn) {
    irBtn.addEventListener('click', () => {
      pulseTap(irBtn);
      tvAwake = !tvAwake;
      fireIrWave(irSvg, {
        reverse: !tvAwake,
        onPeak: () => {
          if (irLed) {
            irLed.classList.toggle('is-awake', tvAwake);
            if (!isReduced()) {
              utils.remove(irLed);
              animate(irLed, { scale: [1, 1.38, 1], ease: SPRING.tap() });
            }
          }
          if (irStatus) {
            irStatus.textContent = tvAwake
              ? 'Four infrared lights flashed together. TV awake.'
              : 'Four infrared lights flashed together. TV in standby.';
          }
        }
      });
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

  for (const b of beads) {
    b.setAttribute('cx', '0');
    b.setAttribute('cy', '0');
    b.style.opacity = '0';
  }

  tl = createTimeline({ loop: true, autoplay: false, defaults: { ease: 'inOut(2)' } });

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
      tl.add(drawable, { draw: ['0 0', '0.25 0.9', '0 1'], duration: dur, ease: 'inOut(2)' }, startAt);
    }
    if (bead) {
      const mp = svg.createMotionPath(path);
      tl.add(bead, { ...mp, opacity: [0, 1, 1, 0], duration: dur, reversed, ease: 'inOut(2)' }, startAt);
    }
    if (dotIdx >= 0 && peerDots[dotIdx]) {
      tl.add(peerDots[dotIdx], { scale: [1, 1.55, 1], duration: 320, ease: 'out(3)' }, startAt + dur - 140);
    }
  });

  if (probe) {
    const [probeDraw] = svg.createDrawable(probe, 0, 0);
    tl.add(probeDraw, { draw: ['0 0', '0.28 1', '1 1'], opacity: [0, 0.72, 0], duration: 680, ease: 'out(3)' }, 2680);
  }

  if (deflectRing) {
    deflectRing.style.transformBox = 'fill-box';
    deflectRing.style.transformOrigin = '50% 50%';
    tl.set(deflectRing, { scale: 0.4, opacity: 0 }, 0);
    tl.add(deflectRing, { scale: [0.4, 1.5], opacity: [0.82, 0], duration: 460, ease: 'out(3)' }, 2900);
  }

  if (shieldBar) {
    tl.add(shieldBar, { opacity: [0.65, 1, 0.65], scaleY: [1, 1.03, 1], duration: 520, ease: 'out(2)' }, 2920);
  }

  tl.add({}, { duration: 1 }, 4200);

  observeInView(root, {
    threshold: 0.15,
    onEnter: () => { inView = true; if (!userPaused && !isReduced()) tl.play(); syncBtn(); },
    onLeave: () => { inView = false; tl.pause(); syncBtn(); }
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
// Interactive #benefits Deep-Jump Triggers & .nav Scroll-Spy (Zero .glass Motion)
// =============================================================================
function initBenefitsJumps({ tryApi, studioApi, scrApi, playApi }) {
  const btns = [...document.querySelectorAll('[data-jump-demo]')];
  if (!btns.length) return;

  const smoothScrollTo = (el) => {
    if (!el) return;
    el.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth', block: 'start' });
  };

  for (const btn of btns) {
    btn.addEventListener('click', () => {
      pulseTap(btn);
      const spec = (btn.dataset.jumpDemo || '').split(':');
      const [section, target, sub] = spec;
      if (section === 'try' && tryApi) {
        smoothScrollTo(document.getElementById('try'));
        tryApi.setMode(target || 'tv', true);
      } else if (section === 'plate' && studioApi) {
        smoothScrollTo(document.getElementById('everything'));
        studioApi.selectPlate(target || 'rooms', sub !== undefined ? Number(sub) : 0);
      } else if (section === 'screen' && scrApi) {
        smoothScrollTo(document.getElementById('screen'));
        scrApi.show(target || 'glance', true);
      } else if (section === 'play') {
        smoothScrollTo(document.getElementById('play'));
        if (playApi) playApi.setPlayMode(target || 'passthrough', true);
      } else if (section === 'private') {
        smoothScrollTo(document.getElementById('private'));
      }
    });
  }
}

function initNavScrollSpy() {
  if (typeof IntersectionObserver !== 'function') return;
  const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  if (!links.length) return;

  const map = new Map();
  for (const link of links) {
    const id = link.getAttribute('href')?.slice(1);
    const sec = id ? document.getElementById(id) : null;
    if (sec) map.set(sec, link);
  }
  if (!map.size) return;

  const visible = new Set();
  const sync = () => {
    let activeLink = null;
    for (const [sec, link] of map.entries()) {
      if (visible.has(sec)) { activeLink = link; break; }
    }
    for (const link of links) link.classList.toggle('is-current', link === activeLink);
  };

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    sync();
  }, { rootMargin: '-28% 0px -56% 0px', threshold: 0 });

  for (const sec of map.keys()) io.observe(sec);
}

// =============================================================================
// Mount All Present Set-Pieces & Page Helpers (Home + /get/)
// =============================================================================
const workbench = document.querySelector('[data-try-workbench]');
const tryApi = workbench ? initTryWorkbench(workbench) : null;

const collapseStage = document.querySelector('[data-collapse-stage]');
if (collapseStage) initCollapseStage(collapseStage);

const parallelStudio = document.querySelector('[data-parallel-studio]');
const studioApi = parallelStudio ? initParallelStudio(parallelStudio) : null;

const screenToggle = document.querySelector('[data-screen-toggle]');
const scrApi = screenToggle ? initScreenToggle(screenToggle) : null;

const gamePad = document.querySelector('[data-game-pad]');
const playApi = gamePad ? initGamePad(gamePad) : null;

const homeStick = document.querySelector('[data-home-stick]');
if (homeStick) initHomeStick(homeStick);

initStickPlugAnatomy(document);

const privacyShield = document.querySelector('[data-privacy-shield]');
if (privacyShield) initPrivacyShield(privacyShield);

initBenefitsJumps({ tryApi, studioApi, scrApi, playApi });
initNavScrollSpy();
initPageHelpers();
