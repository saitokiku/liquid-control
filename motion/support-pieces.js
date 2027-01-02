// Open Controller Support (S1, S2) and Privacy (P1) visual pieces built on motion/kit.js.

import { mountStage, phoneShell, screenImg, TINT } from './kit.js';

const A = '../assets/';

// ---- S1: Support #faq — Pair Mac or Windows fast (4 s loop)
function initSupportPair(el) {
  const LEN = 4400;
  mountStage(el, {
    label: 'Choose Mac or Windows PC in Add a device, pick Open Controller 3F2A in Bluetooth settings, then press Caps Lock on Mac or open Advanced discovery on Windows.',
    stillAt: 1700,
    wideW: 1600,
    wideH: 840,
    tallW: 760,
    tallH: 1210,
    widePhone: [1135, 52],
    tallPhone: [203.5, 442],
    wideTarget: [500, 418],
    tallTarget: [380, 214],
    html: `
      <div class="m-dev m-sup-dev" style="--t:#2563EB">
        <div class="m-abs m-glass"><div class="m-pic m-sup-pic">
          <div class="m-abs m-bt-panel">
            <div class="m-bt-head"><strong>Bluetooth</strong><span>Nearby devices</span></div>
            <div class="m-bt-row is-pick">
              <span class="m-bt-name">Open Controller 3F2A</span>
              <span class="m-bt-btn">Connect</span>
            </div>
            <div class="m-bt-tips">
              <div class="m-bt-tip" data-tip="mac"><strong>Mac</strong><span>Press <kbd>Caps Lock</kbd> once connected</span></div>
              <div class="m-bt-tip" data-tip="win"><strong>Windows 11</strong><span>Bluetooth devices discovery: Advanced</span></div>
            </div>
          </div>
        </div></div>
        <div class="m-abs m-hit"></div>
      </div>

      ${phoneShell(`
        <div class="m-s">${screenImg(A, 'add', { dark: true })}</div>
      `)}
    `,
    build({ $, tl, tap, glow, go, addWave, port, targetXY }) {
      const f1 = $('[data-f="1"]');
      const macTip = $('[data-tip="mac"]');
      const winTip = $('[data-tip="win"]');
      const btRow = $('.m-bt-row');

      tl.set(f1, { x: 155 + 13, y: 224 + 13, scale: 1, opacity: 1 }, 0);

      // Tap Mac row on Add a device
      tap(f1, 700);
      addWave(700, () => port(155, 224), 0.95, TINT.mac, () => targetXY());
      glow('.m-sup-dev', 820);

      // Move to Windows PC row
      go(f1, 155, 300, 2100, 480);
      tap(f1, 2750);
      addWave(2750, () => port(155, 300), 0.95, TINT.pc, () => targetXY());
      glow('.m-sup-dev', 2870);
      tl.add({}, { duration: 1 }, LEN - 1);

      return {
        onDraw(now) {
          const isMac = now >= 780 && now < 2750;
          const isWin = now >= 2750;
          btRow.classList.toggle('is-lit', now >= 780);
          macTip.classList.toggle('is-active', isMac);
          winTip.classList.toggle('is-active', isWin);
        }
      };
    }
  });
}

// ---- S2: Support #controller — Reset Bluetooth for game pads (4 s loop)
function initSupportController(el) {
  const LEN = 4400;
  mountStage(el, {
    label: 'Steps 1 to 3 in Controller over Bluetooth: turn on the setting, forget the old pairing on the computer, pair again, or use the Keyboard pad on Mac and iPad.',
    stillAt: 2200,
    wideW: 1600,
    wideH: 840,
    tallW: 760,
    tallH: 1210,
    widePhone: [1135, 52],
    tallPhone: [203.5, 442],
    wideTarget: [500, 418],
    tallTarget: [380, 214],
    html: `
      <div class="m-dev m-sup-dev m-sup-ctrl" style="--t:#17A5B4">
        <div class="m-abs m-glass"><div class="m-pic m-sup-pic">
          <div class="m-abs m-bt-panel">
            <div class="m-bt-head"><strong>Work PC Bluetooth</strong><span>Game pad ready</span></div>
            <div class="m-step-list">
              <div class="m-step-item" data-st="1"><b>1</b><span>Turn on Controller over Bluetooth</span></div>
              <div class="m-step-item" data-st="2"><b>2</b><span>Forget old Open Controller pairing on PC</span></div>
              <div class="m-step-item" data-st="3"><b>3</b><span>Pair again to see game controller</span></div>
            </div>
            <div class="m-kb-inset"><strong>Mac or iPad:</strong> choose the Keyboard pad (WASD and arrows)</div>
          </div>
        </div></div>
        <div class="m-abs m-hit"></div>
      </div>

      ${phoneShell(`
        <div class="m-s">${screenImg(A, 'setup', { dark: true })}</div>
      `)}
    `,
    build({ $, tl, tap, glow, go, addWave, port, targetXY }) {
      const f1 = $('[data-f="1"]');
      const s1 = $('[data-st="1"]');
      const s2 = $('[data-st="2"]');
      const s3 = $('[data-st="3"]');

      tl.set(f1, { x: 163 + 13, y: 275 + 13, scale: 1, opacity: 1 }, 0);
      tap(f1, 650);
      addWave(650, () => port(163, 275), 0.9, TINT.pc, () => targetXY());
      glow('.m-sup-ctrl', 770);

      go(f1, 163, 384, 1550, 420);
      tap(f1, 2100);
      addWave(2100, () => port(163, 384), 0.9, TINT.pc, () => targetXY());

      go(f1, 163, 474, 2900, 420);
      tap(f1, 3450);
      addWave(3450, () => port(163, 474), 0.95, TINT.pc, () => targetXY());
      glow('.m-sup-ctrl', 3560);
      tl.add({}, { duration: 1 }, LEN - 1);

      return {
        onDraw(now) {
          s1.classList.toggle('is-active', now >= 650 && now < 2100);
          s2.classList.toggle('is-active', now >= 2100 && now < 3450);
          s3.classList.toggle('is-active', now >= 3450);
        }
      };
    }
  });
}

// ---- P1: Privacy — Static 3-lane dot-grid diagram right under At a glance
function initPrivacyLanes(el) {
  mountStage(el, {
    label: 'Three local signal paths: encrypted local for Mac, Bluetooth, Google TV, modern LG and Samsung, and Google Cast; plain local Wi-Fi for Roku, Sonos, older TVs, and projectors with saved passwords blocked; and on-phone only for voice typing with the cloud untouched.',
    staticOnly: true,
    stillAt: 0,
    conePow: 8,
    dotClip: (_x, y, tall) => (tall ? y < 580 : y < 390),
    wideW: 1600,
    wideH: 600,
    tallW: 760,
    tallH: 880,
    html: `
      <div class="m-lanes">
        <div class="m-lane">
          <div class="m-lane-node m-lane-src">Phone</div>
          <div class="m-lane-wire is-enc">
            <span class="m-lane-badge">Encrypted local</span>
          </div>
          <div class="m-lane-node m-lane-dst">
            <strong>Mac, Bluetooth, Google TV</strong>
            <span>Modern LG, Samsung, and Cast</span>
          </div>
        </div>

        <div class="m-lane">
          <div class="m-lane-node m-lane-src">Phone</div>
          <div class="m-lane-wire is-plain">
            <span class="m-lane-badge">Plain local Wi-Fi, saved passwords blocked</span>
          </div>
          <div class="m-lane-node m-lane-dst">
            <strong>Roku, Sonos, projectors</strong>
            <span>Older LG and Samsung TVs</span>
          </div>
        </div>

        <div class="m-lane">
          <div class="m-lane-node m-lane-src is-voice">Phone only</div>
          <div class="m-lane-wire is-stop">
            <span class="m-lane-badge">On-phone speech to text</span>
          </div>
          <div class="m-lane-node m-lane-cloud">
            <strong>Cloud servers</strong>
            <span>Untouched</span>
          </div>
        </div>
      </div>
    `,
    build({ drawDots }) {
      // Render subtle static dot grid behind the three lanes
      return {
        onDraw(_t, tall) {
          const sw = tall
            ? [
                { dt: 170, x: 180, y: 155, amp: 0.85, tint: TINT.mac, to: [590, 155] },
                { dt: 230, x: 180, y: 420, amp: 0.72, tint: TINT.tv, to: [590, 420] }
              ]
            : [
                { dt: 240, x: 310, y: 145, amp: 0.85, tint: TINT.mac, to: [1150, 145] },
                { dt: 460, x: 310, y: 300, amp: 0.72, tint: TINT.tv, to: [1150, 300] }
              ];
          drawDots(0, { staticWaves: sw });
        }
      };
    }
  });
}

const MOUNTS = {
  'support-pair': initSupportPair,
  'support-controller': initSupportController,
  'privacy-lanes': initPrivacyLanes
};

for (const el of document.querySelectorAll('[data-motion]')) {
  const fn = MOUNTS[el.dataset.motion];
  if (fn) fn(el);
}
