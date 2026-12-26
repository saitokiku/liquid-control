// Handspan Home motion pieces (6 pieces built on motion/kit.js).
// Local assets only (assets/*.webp). Zero external requests.

import {
  mountStage, phoneShell, screenImg, stagger, spring,
  clamp, inout, part, bez, TINT
} from './kit.js';

const A = 'assets/';

// ---- 1. Opening: Beats 1-3 of the approved motion piece (~11 s loop)
function initOpening(el) {
  const LEN = 11000;
  const voice = (t) => 0.5 + 0.28 * Math.sin(t / 61) + 0.22 * Math.sin(t / 143 + 1);
  const slide = (t) => inout(part(t, 720, 2360));
  const F = (u) => [bez(u, 90, 120, 236, 208), bez(u, 200, 330, 250, 352)];
  const P = (u) => [bez(u, 600, 690, 130, 160), bez(u, 78, 330, 170, 356)];

  mountStage(el, {
    label: 'A phone slides the pointer on a computer to click Reply, types by voice, then switches to the Living Room TV and opens a video.',
    stillAt: 2200,
    widePhone: [1115, 86],
    tallW: 820,
    tallH: 1188,
    tallPhone: [233.5, 434],
    wideTarget: [506, 444],
    tallTarget: [410, 240],
    html: `
      <div class="m-dev m-pc" style="--t:#17A5B4">
        <div class="m-abs m-neck"></div><div class="m-abs m-foot"></div>
        <div class="m-abs m-glass"><div class="m-pic">
          <div class="m-abs m-win">
            <div class="m-who"><i>S</i>Sam Patel</div>
            <h3>Dinner on Thursday</h3>
            <p>I booked the corner table for seven. Does that still work for you?</p>
            <div class="m-abs m-field"><b>Seven</b><b>is</b><b>perfect.</b><b>See</b><b>you</b><b>there.</b><i class="m-abs m-caret"></i></div>
            <div class="m-abs m-btn">Reply</div>
          </div>
          <svg class="m-abs m-arrow" viewBox="0 0 30 42"><path d="M3 2v31l7.6-7 5 12.4 5.6-2.3-5-12.1H27z" fill="#0B0B0C" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>
        </div></div>
        <div class="m-abs m-hit"></div>
      </div>

      <div class="m-dev m-tv" style="--t:#7C4DFF;opacity:0">
        <i class="m-abs m-leg" style="left:150px"></i><i class="m-abs m-leg" style="right:150px"></i>
        <div class="m-abs m-glass"><div class="m-pic">
          <div class="m-abs m-tvname">Holiday videos</div>
          <div class="m-abs m-row">
            <div class="m-tile" style="background-image:url(${A}tile-1.webp)"></div>
            <div class="m-tile" style="background-image:url(${A}tile-2.webp)"></div>
            <div class="m-tile" style="background-image:url(${A}tile-3.webp)"></div>
            <div class="m-tile" style="background-image:url(${A}tile-4.webp)"></div>
          </div>
          <div class="m-abs m-row m-row2">
            <div class="m-tile2" style="background-image:url(${A}tile-4.webp)"></div>
            <div class="m-tile2" style="background-image:url(${A}tile-1.webp)"></div>
            <div class="m-tile2" style="background-image:url(${A}tile-3.webp)"></div>
            <div class="m-tile2" style="background-image:url(${A}tile-2.webp)"></div>
          </div>
          <div class="m-abs m-ring"></div>
          <div class="m-abs m-full" style="background-image:url(${A}tile-3.webp)"></div>
          <div class="m-abs m-bar"><i></i></div>
        </div></div>
        <div class="m-abs m-hit" style="border-radius:15px"></div>
      </div>

      ${phoneShell(`
        <div class="m-s" data-sc="1">${screenImg(A, 'pc', { dark: true, eager: true })}</div>
        <div class="m-s" data-sc="2" style="clip-path:circle(0px at 294px 70px)">${screenImg(A, 'tv', { dark: true, eager: true })}</div>
      `, { pulse: true })}

      <div class="m-cap" data-cap="1"><span>Slide</span> <span>to</span> <span>point.</span></div>
      <div class="m-cap" data-cap="2"><span>Talk</span> <span>to</span> <span>type.</span></div>
      <div class="m-cap" data-cap="3"><span>Tap</span> <span>a</span> <span>name</span> <span>to</span> <span>switch.</span></div>
    `,
    build({ $, $$, tl, cap, tap, glow, go, addWave, port, targetXY }) {
      const f1 = $('[data-f="1"]');
      const pulse = $('.m-pulse');
      const arrow = $('.m-arrow');
      const caret = $('.m-caret');
      const words = $$('.m-field b');
      const tiles = $$('.m-tile');

      tl.set(f1, { x: 103, y: 213, scale: 1, opacity: 1 }, 0);
      tl.set(tiles[0], { scale: 1.05 }, 0);

      // Beat 1: Slide to point & click Reply (caption already settled at t=0 so never half-clipped)
      tl.set('[data-cap="1"] span', { y: '0%' }, 0)
        .add('[data-cap="1"] span', { y: ['0%', '-115%'], delay: stagger(28), duration: 420, ease: 'in(3)' }, 3400);
      tap(f1, 2760);
      glow('.m-pc', 2900);
      tl.add('.m-btn', { scale: [1, 0.93], duration: 110 }, 2900)
        .add('.m-btn', { scale: 1, opacity: 0, duration: 260 }, 3010)
        .add('.m-field', { opacity: [0, 1], scaleX: [0.24, 1], duration: 620 }, 3010)
        .add('.m-win p', { opacity: [1, 0.55], duration: 400 }, 3010)
        .add(arrow, { opacity: [1, 0], duration: 300 }, 3300);

      // Beat 2: Talk to type
      cap('[data-cap="2"]', 3760, 6560);
      go(f1, 163, 668, 3440, 480);
      tl.add(f1, { scale: [1, 0.8], duration: 160 }, 3980)
        .add(f1, { scale: 1, duration: 420, ease: spring({ bounce: 0.35, duration: 380 }) }, 6000)
        .add(pulse, { opacity: [0, 1], duration: 160 }, 3980)
        .add(pulse, { opacity: 0, duration: 380 }, 6000)
        .add(words, { opacity: [0, 1], y: [9, 0], duration: 380, delay: stagger(240) }, 4350);

      // Beat 3: Tap TV icon to switch, swipe tiles, open video
      cap('[data-cap="3"]', 6920, 10520);
      go(f1, 293.5, 72, 6520, 520);
      tap(f1, 7220);
      tl.add('[data-sc="2"]', { clipPath: ['circle(0px at 294px 70px)', 'circle(760px at 294px 70px)'], duration: 820, ease: 'inOut(3)' }, 7250)
        .add('.m-pc', { x: [0, -70], scale: [1, 0.93], opacity: [1, 0], duration: 460, ease: 'in(3)' }, 7250)
        .add('.m-tv', { x: [90, 0], scale: [0.94, 1], opacity: [0, 1], duration: 760 }, 7540);
      glow('.m-tv', 7660);

      const swipe = (at, n) => {
        go(f1, 215, 309, at, 280);
        tl.add('.m-ring', { x: 244 * n, duration: 400, ease: spring({ bounce: 0.15, duration: 340 }) }, at + 80)
          .add(tiles[n], { scale: 1.05, duration: 360 }, at + 80)
          .add(tiles[n - 1], { scale: 1, duration: 360 }, at + 80);
      };
      go(f1, 112, 309, 7800, 400);
      swipe(8320, 1);
      go(f1, 112, 309, 8640, 220);
      swipe(8940, 2);
      go(f1, 163.5, 309, 9260, 260);
      tap(f1, 9640);
      glow('.m-tv', 9720);
      tl.add('.m-ring', { opacity: [1, 0], duration: 180 }, 9730)
        .add('.m-full', { opacity: [0, 1], duration: 110, ease: 'linear' }, 9730)
        .add('.m-full', { clipPath: ['inset(127px 6.8% 196px 65.8% round 12px)', 'inset(0px 0% 0px 0% round 0px)'], duration: 720, ease: 'inOut(4)' }, 9730)
        .add('.m-bar', { opacity: [0, 1], duration: 280 }, 10220)
        .add('.m-bar i', { scaleX: [0.02, 0.14], duration: 760, ease: 'linear' }, 10220)
        .add({}, { duration: 1 }, LEN - 1);

      // Waves matching exact finger positions
      for (let t = 800; t < 2330; t += 170) {
        const pt = F(slide(t));
        addWave(t, () => port(pt[0], pt[1]), 0.52, TINT.pc, () => targetXY());
      }
      addWave(2760, () => port(...F(1)), 1.0, TINT.pc, () => targetXY());
      for (let t = 4040; t < 5960; t += 160) {
        addWave(t, () => port(163, 659), 0.35 + 0.55 * voice(t), TINT.pc, () => targetXY());
      }
      addWave(7220, () => port(293, 70), 1.0, TINT.tv, () => targetXY());
      addWave(8380, () => port(150, 309), 0.8, TINT.tv, () => targetXY());
      addWave(9000, () => port(150, 309), 0.8, TINT.tv, () => targetXY());
      addWave(9640, () => port(163, 309), 1.0, TINT.tv, () => targetXY());

      return {
        onDraw(t) {
          if (t < 3440) {
            const u = slide(t), f = F(u), p = P(u);
            f1.style.translate = `${f[0] - 90}px ${f[1] - 200}px`;
            arrow.style.translate = `${p[0]}px ${p[1]}px`;
          } else if (t < 3920) {
            const k = 1 - inout(part(t, 3440, 3920)), f = F(1);
            f1.style.translate = `${(f[0] - 90) * k}px ${(f[1] - 200) * k}px`;
          } else {
            f1.style.translate = 'none';
          }
          if (t > 3900 && t < 6400) pulse.style.scale = String(1 + 0.16 * voice(t));
          else pulse.style.scale = '1';

          const shown = words.filter((_, i) => t > 4370 + i * 240);
          caret.style.opacity = (t < 5950 || ((t / 530) | 0) % 2) ? '1' : '0';
          const last = shown.at(-1);
          caret.style.translate = `${last ? last.offsetLeft + last.offsetWidth + 5 - 22 : 0}px 0`;
        }
      };
    }
  });
}

// ---- 2. TV Search: type "mountain" letter by letter on composer-tv-mountain-light.png + TV
function initTVSearch(el) {
  const LEN = 7600;
  // Exact key centers on 327 x 711 composer-tv-mountain-light.png face
  const KEYS = [
    ['m', 261, 591],
    ['o', 277, 504],
    ['u', 212, 504],
    ['n', 228, 591],
    ['t', 147, 504],
    ['a', 34, 548],
    ['i', 244, 504],
    ['n', 228, 591]
  ];
  const RET = [283, 635];
  const LETTERS = KEYS.map(k => k[0]);

  mountStage(el, {
    label: 'The finger types mountain on the phone keyboard; each letter lands in the phone input and the TV search bar, then Return opens Mountain Lake.',
    stillAt: 3650,
    widePhone: [1115, 86],
    tallPhone: [203.5, 476],
    wideTarget: [506, 444],
    tallTarget: [380, 234],
    html: `
      <div class="m-dev m-tv m-tv-search-dev" style="--t:#7C4DFF">
        <i class="m-abs m-leg" style="left:150px"></i><i class="m-abs m-leg" style="right:150px"></i>
        <div class="m-abs m-glass"><div class="m-pic">
          <div class="m-abs m-tvsearch-bar">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
            <span class="m-tvsearch-ph">Search TV</span>
            <span class="m-tvsearch-word">${LETTERS.map(ch => `<b>${ch}</b>`).join('')}</span>
            <i class="m-tvsearch-caret"></i>
          </div>
          <div class="m-abs m-tvsearch-sub">Top results</div>
          <div class="m-abs m-tvsearch-grid">
            <div class="m-sr-card is-match" data-sr="0">
              <div class="m-sr-thumb" style="background-image:url(${A}tile-1.webp)"></div>
              <span>Mountain Lake</span>
            </div>
            <div class="m-sr-card is-match" data-sr="1">
              <div class="m-sr-thumb" style="background-image:url(${A}tile-4.webp)"></div>
              <span>Mountain Ridge</span>
            </div>
            <div class="m-sr-card" data-sr="2">
              <div class="m-sr-thumb" style="background-image:url(${A}tile-2.webp)"></div>
              <span>North Coast</span>
            </div>
          </div>
          <div class="m-abs m-sr-ring"></div>
          <div class="m-abs m-full m-sr-full" style="background-image:url(${A}tile-1.webp)">
            <div class="m-abs m-sr-title">Mountain Lake</div>
          </div>
          <div class="m-abs m-bar"><i></i></div>
        </div></div>
        <div class="m-abs m-hit" style="border-radius:15px"></div>
      </div>

      ${phoneShell(`
        <div class="m-s">${screenImg(A, 'composer-tv', { dark: false })}</div>
        <div class="m-abs m-tv-cover">
          <span class="m-tv-typed">${LETTERS.map(ch => `<b>${ch}</b>`).join('')}</span><i class="m-tv-caret"></i>
        </div>
      `, { extraClass: 'm-light-screen' })}
    `,
    build({ $, $$, tl, tap, glow, go, addWave, port, targetXY }) {
      const f1 = $('[data-f="1"]');
      const phoneChars = $$('.m-tv-typed b');
      const tvChars = $$('.m-tvsearch-word b');
      const ph = $('.m-tvsearch-ph');
      const nonMatch = $('[data-sr="2"]');
      const srRing = $('.m-sr-ring');

      tl.set(f1, { x: KEYS[0][1] + 13, y: KEYS[0][2] + 13, scale: 1, opacity: 1 }, 0);
      tl.set(srRing, { opacity: 0 }, 0);

      let t = 580;
      KEYS.forEach(([, kx, ky], idx) => {
        if (idx > 0) go(f1, kx, ky, t - 190, 170);
        tap(f1, t, 55);
        addWave(t, () => port(kx, ky), 0.72, TINT.tv, () => targetXY());
        t += 410;
      });

      // Highlight top match once word lands
      tl.add(srRing, { opacity: [0, 1], scale: [0.96, 1], duration: 300 }, 3750);
      tl.add(nonMatch, { opacity: [1, 0.28], duration: 380 }, 2400);

      // Tap Return to open first result
      const retAt = 4450;
      go(f1, RET[0], RET[1], 3920, 380);
      tap(f1, retAt, 90);
      addWave(retAt, () => port(RET[0], RET[1]), 1.0, TINT.tv, () => targetXY());
      glow('.m-tv-search-dev', retAt + 100);

      tl.add(srRing, { opacity: 0, duration: 180 }, retAt + 120)
        .add('.m-sr-full', { opacity: [0, 1], duration: 120, ease: 'linear' }, retAt + 120)
        .add('.m-sr-full', { clipPath: ['inset(152px 67% 92px 44px round 12px)', 'inset(0px 0% 0px 0% round 0px)'], duration: 760, ease: 'inOut(4)' }, retAt + 120)
        .add('.m-bar', { opacity: [0, 1], duration: 280 }, retAt + 740)
        .add('.m-bar i', { scaleX: [0.02, 0.22], duration: 1700, ease: 'linear' }, retAt + 740)
        .add({}, { duration: 1 }, LEN - 1);

      return {
        onDraw(now) {
          let count = 0;
          for (let i = 0; i < KEYS.length; i++) {
            const on = now >= 580 + i * 410 + 40;
            phoneChars[i].style.display = on ? 'inline' : 'none';
            tvChars[i].style.display = on ? 'inline' : 'none';
            if (on) count++;
          }
          ph.style.display = count === 0 ? 'inline' : 'none';
        }
      };
    }
  });
}

// ---- 3. Switch Bar: finger taps 3 names in the bar; interactive buttons underneath
function initSwitchBar(el) {
  const LEN = 9000;
  // Bar icon tap targets:
  // On Mac (keys-everyday): Work PC icon is at (203, 72)
  // On Work PC (pc): Living Room TV icon is at (294, 72)
  // On Living Room TV (tv): Mac icon is at (33, 72)
  const stageApi = mountStage(el, {
    label: 'The finger taps Mac, Work PC, and Living Room TV in the top bar; the device on the left switches each time.',
    stillAt: 3300,
    widePhone: [1115, 86],
    tallPhone: [203.5, 476],
    wideTarget: [506, 444],
    tallTarget: [380, 234],
    html: `
      <div class="m-dev m-sw-dev m-sw-mac" style="--t:#2563EB">
        <div class="m-abs m-glass m-lap-lid"><div class="m-pic m-mac-pic">
          <div class="m-abs m-win m-note-win">
            <div class="m-note-head"><span class="m-pill-dot" style="background:#2563EB"></span>Mac Notes</div>
            <h3>Weekend trip</h3>
            <p>Pack camera, charger, and trail map before Friday evening.</p>
            <div class="m-note-lines"><i></i><i></i><i style="width:62%"></i></div>
          </div>
        </div></div>
        <div class="m-abs m-lap-base"></div>
        <div class="m-abs m-hit"></div>
      </div>

      <div class="m-dev m-sw-dev m-sw-pc" style="--t:#17A5B4;opacity:0">
        <div class="m-abs m-neck"></div><div class="m-abs m-foot"></div>
        <div class="m-abs m-glass"><div class="m-pic m-pc-pic">
          <div class="m-abs m-win m-sheet-win">
            <div class="m-note-head"><span class="m-pill-dot" style="background:#17A5B4"></span>Work PC Schedule</div>
            <div class="m-sheet-row"><span>Design review</span><strong>10:00</strong></div>
            <div class="m-sheet-row"><span>Prototype check</span><strong>13:30</strong></div>
            <div class="m-sheet-row"><span>Wrap-up call</span><strong>16:15</strong></div>
          </div>
        </div></div>
        <div class="m-abs m-hit"></div>
      </div>

      <div class="m-dev m-tv m-sw-dev m-sw-tv" style="--t:#7C4DFF;opacity:0">
        <i class="m-abs m-leg" style="left:150px"></i><i class="m-abs m-leg" style="right:150px"></i>
        <div class="m-abs m-glass"><div class="m-pic">
          <div class="m-abs m-tvname">Living Room TV</div>
          <div class="m-abs m-row">
            <div class="m-tile" style="background-image:url(${A}tile-1.webp)"></div>
            <div class="m-tile" style="background-image:url(${A}tile-2.webp)"></div>
            <div class="m-tile" style="background-image:url(${A}tile-3.webp)"></div>
          </div>
          <div class="m-abs m-ring" style="left:38px"></div>
        </div></div>
        <div class="m-abs m-hit" style="border-radius:15px"></div>
      </div>

      ${phoneShell(`
        <div class="m-s" data-sw="mac">${screenImg(A, 'keys-everyday', { dark: true })}</div>
        <div class="m-s" data-sw="pc" style="clip-path:circle(0px at 203px 72px)">${screenImg(A, 'pc', { dark: true })}</div>
        <div class="m-s" data-sw="tv" style="clip-path:circle(0px at 294px 72px)">${screenImg(A, 'tv', { dark: true })}</div>
      `)}
    `,
    build({ $, tl, tap, glow, go, addWave, port, targetXY }) {
      const f1 = $('[data-f="1"]');
      tl.set(f1, { x: 94 + 13, y: 72 + 13, scale: 1, opacity: 1 }, 0);
      addWave(240, () => port(94, 72), 0.7, TINT.mac, () => targetXY());

      // Tap Work PC icon (203, 72)
      go(f1, 203, 72, 1850, 480);
      tap(f1, 2500);
      addWave(2500, () => port(203, 72), 1.0, TINT.pc, () => targetXY());
      tl.add('[data-sw="pc"]', { clipPath: ['circle(0px at 203px 72px)', 'circle(760px at 203px 72px)'], duration: 760, ease: 'inOut(3)' }, 2520)
        .add('.m-sw-mac', { x: [0, -64], scale: [1, 0.94], opacity: [1, 0], duration: 420, ease: 'in(3)' }, 2520)
        .add('.m-sw-pc', { x: [76, 0], scale: [0.94, 1], opacity: [0, 1], duration: 700 }, 2760);
      glow('.m-sw-pc', 2860);

      // Tap Living Room TV icon (294, 72)
      go(f1, 294, 72, 4850, 480);
      tap(f1, 5500);
      addWave(5500, () => port(294, 72), 1.0, TINT.tv, () => targetXY());
      tl.add('[data-sw="tv"]', { clipPath: ['circle(0px at 294px 72px)', 'circle(760px at 294px 72px)'], duration: 760, ease: 'inOut(3)' }, 5520)
        .add('.m-sw-pc', { x: [0, -64], scale: [1, 0.94], opacity: [1, 0], duration: 420, ease: 'in(3)' }, 5520)
        .add('.m-sw-tv', { x: [76, 0], scale: [0.94, 1], opacity: [0, 1], duration: 700 }, 5760);
      glow('.m-sw-tv', 5860);

      // Tap Mac icon (33, 72) to loop cleanly back to Mac
      go(f1, 33, 72, 7800, 520);
      tap(f1, 8450);
      addWave(8450, () => port(33, 72), 0.95, TINT.mac, () => targetXY());
      tl.add('[data-sw="tv"]', { opacity: [1, 0], duration: 360 }, 8500)
        .add('[data-sw="pc"]', { opacity: [1, 0], duration: 10 }, 8500)
        .add('.m-sw-tv', { opacity: [1, 0], duration: 360 }, 8500)
        .add('.m-sw-mac', { x: [40, 0], scale: [0.96, 1], opacity: [0, 1], duration: 420 }, 8560)
        .add({}, { duration: 1 }, LEN - 1);

      // Keep device buttons synced with timeline
      const bar = el.parentElement?.querySelector('.switch-bar');
      const btns = bar ? [...bar.querySelectorAll('button[data-pick]')] : [];
      const meta = el.parentElement?.querySelector('.switch-meta');
      const INFO = {
        mac: 'Mac connects over Bluetooth with nothing to install.',
        pc: 'Windows and Linux PCs connect over Bluetooth with nothing to install.',
        tv: 'Living Room TV connects over home Wi-Fi (Google TV, LG, Samsung, and Roku).'
      };
      let lastKey = '';
      return {
        onDraw(now) {
          const key = now < 2520 || now >= 8520 ? 'mac' : now < 5520 ? 'pc' : 'tv';
          if (key !== lastKey && btns.length) {
            lastKey = key;
            btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pick === key)));
            if (meta) meta.textContent = INFO[key];
          }
        }
      };
    }
  });

  // Wire visitor-clickable buttons beneath the stage
  const bar = el.parentElement?.querySelector('.switch-bar');
  if (bar) {
    const SEEK_AT = { mac: 700, pc: 3650, tv: 6650 };
    const ICON_XY = { mac: [94, 72], pc: [203, 72], tv: [294, 72] };
    const COLOR = { mac: TINT.mac, pc: TINT.pc, tv: TINT.tv };
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-pick]');
      if (!btn) return;
      const k = btn.dataset.pick;
      stageApi.seek(SEEK_AT[k]);
      const [ix, iy] = ICON_XY[k];
      stageApi.fireWave(
        (tall) => (tall ? [203.5 + 13 + ix, 476 + 13 + iy] : [1115 + 13 + ix, 86 + 13 + iy]),
        1.0,
        COLOR[k],
        (tall) => (tall ? [380, 234] : [506, 444])
      );
    });
  }
}

// ---- 4. Keys & Slides: Copy + Paste on keys-everyday, then Slides tap next + hold to point
function initKeysSlides(el) {
  const LEN = 10800;
  // Hold-to-point curved path on slides pad (327x711) and matching red laser on laptop (798x439)
  const laserU = (t) => inout(part(t, 7350, 9650));
  const holdF = (u) => [bez(u, 130, 210, 235, 175), bez(u, 330, 260, 340, 285)];
  const laserP = (u) => [bez(u, 230, 445, 565, 495), bez(u, 290, 155, 250, 178)];

  const stageApi = mountStage(el, {
    label: 'The finger taps Copy and Paste on Keys to duplicate a line on the laptop, then switches to Slides to advance a slide and hold to point with a red dot.',
    stillAt: 3300,
    widePhone: [1115, 86],
    tallPhone: [203.5, 476],
    wideTarget: [506, 444],
    tallTarget: [380, 234],
    html: `
      <div class="m-dev m-ks-doc" style="--t:#2563EB">
        <div class="m-abs m-glass m-lap-lid"><div class="m-pic m-mac-pic">
          <div class="m-abs m-win m-doc-win">
            <div class="m-doc-head"><span>Thursday notes</span><em class="m-copied-pill">Copied</em></div>
            <p class="m-doc-line">Book the north room for Friday morning.</p>
            <p class="m-doc-line m-doc-src">Send the final slides before noon.</p>
            <p class="m-doc-line">Check the projector cable on arrival.</p>
            <div class="m-doc-dest"><span class="m-doc-pasted">Send the final slides before noon.</span><i class="m-doc-caret"></i></div>
          </div>
        </div></div>
        <div class="m-abs m-lap-base"></div>
        <div class="m-abs m-hit"></div>
      </div>

      <div class="m-dev m-ks-slides" style="--t:#2563EB;opacity:0">
        <div class="m-abs m-glass m-lap-lid"><div class="m-pic m-slide-pic">
          <div class="m-abs m-slide m-slide-1">
            <span class="m-sl-tag">Slide 1 of 2</span>
            <h3>Autumn plan</h3>
            <p>One remote for every screen in the room.</p>
          </div>
          <div class="m-abs m-slide m-slide-2" style="opacity:0">
            <span class="m-sl-tag">Slide 2 of 2</span>
            <h3>Reach across rooms</h3>
            <div class="m-chart">
              <div class="m-cbar" style="height:44%"><span>Q1</span></div>
              <div class="m-cbar" style="height:64%"><span>Q2</span></div>
              <div class="m-cbar" style="height:82%"><span>Q3</span></div>
              <div class="m-cbar is-hi" style="height:98%"><span>Q4</span></div>
            </div>
          </div>
          <div class="m-abs m-laser"></div>
        </div></div>
        <div class="m-abs m-lap-base"></div>
        <div class="m-abs m-hit"></div>
      </div>

      ${phoneShell(`
        <div class="m-s" data-ks="1">${screenImg(A, 'keys-everyday', { dark: true })}</div>
        <div class="m-s" data-ks="2" style="clip-path:circle(0px at 66px 540px)">${screenImg(A, 'slides', { dark: true })}</div>
      `)}
    `,
    build({ $, tl, tap, glow, go, addWave, port, targetXY }) {
      const f1 = $('[data-f="1"]');
      const docSrc = $('.m-doc-src');
      const laser = $('.m-laser');

      tl.set(f1, { x: 67 + 13, y: 277 + 13, scale: 1, opacity: 1 }, 0);
      tl.set('.m-copied-pill', { opacity: 0, y: 6 }, 0);
      tl.set('.m-doc-pasted', { opacity: 0, y: 8 }, 0);
      tl.set(laser, { opacity: 0, scale: 0.5 }, 0);

      // 1. Tap Copy (67, 277) -> marks line 2 on laptop
      tap(f1, 1050);
      addWave(1050, () => port(67, 277), 0.95, TINT.mac, () => targetXY());
      glow('.m-ks-doc', 1170);
      tl.add('.m-copied-pill', { opacity: [0, 1], y: [6, 0], duration: 280 }, 1180)
        .add('.m-copied-pill', { opacity: [1, 0], duration: 280 }, 2400);

      // 2. Tap Paste (163.5, 277) -> copied line lands lower down
      go(f1, 163.5, 277, 2000, 520);
      tap(f1, 2780);
      addWave(2780, () => port(163.5, 277), 1.0, TINT.mac, () => targetXY());
      glow('.m-ks-doc', 2900);
      tl.add('.m-doc-pasted', { opacity: [0, 1], y: [8, 0], duration: 380 }, 2920);

      // 3. Switch to Slides (tap Trackpad/Slides at 66, 540)
      go(f1, 66, 540, 4250, 520);
      tap(f1, 4950);
      addWave(4950, () => port(66, 540), 0.85, TINT.mac, () => targetXY());
      tl.add('[data-ks="2"]', { clipPath: ['circle(0px at 66px 540px)', 'circle(760px at 66px 540px)'], duration: 760, ease: 'inOut(3)' }, 4980)
        .add('.m-ks-doc', { x: [0, -64], opacity: [1, 0], duration: 420, ease: 'in(3)' }, 4980)
        .add('.m-ks-slides', { x: [70, 0], opacity: [0, 1], duration: 680 }, 5200);

      // 4. Tap center of Slides pad (163.5, 315) -> next slide
      go(f1, 163.5, 315, 5500, 420);
      tap(f1, 6080);
      addWave(6080, () => port(163.5, 315), 1.0, TINT.mac, () => targetXY());
      glow('.m-ks-slides', 6200);
      tl.add('.m-slide-1', { x: [0, -56], opacity: [1, 0], duration: 380, ease: 'in(3)' }, 6180)
        .add('.m-slide-2', { x: [64, 0], opacity: [0, 1], duration: 520 }, 6260);

      // 5. Hold & drag on Slides pad -> red laser dot points at tallest bar
      go(f1, 130, 330, 6780, 380);
      tl.add(f1, { scale: [1, 0.78], duration: 140 }, 7220)
        .add(laser, { opacity: [0, 1], scale: [0.5, 1], duration: 220 }, 7350)
        .add(f1, { scale: 1, duration: 360, ease: spring({ bounce: 0.3, duration: 340 }) }, 9720)
        .add(laser, { opacity: 0, duration: 260 }, 9740)
        .add({}, { duration: 1 }, LEN - 1);

      for (let t = 7400; t <= 9550; t += 240) {
        const pt = holdF(laserU(t));
        addWave(t, () => port(pt[0], pt[1]), 0.52, TINT.mac, () => targetXY());
      }

      const pills = el.closest('.section')?.querySelectorAll('[data-ks-jump]');
      let lastMode = '';
      return {
        onDraw(now) {
          docSrc.classList.toggle('is-marked', now >= 1150 && now < 4980);
          if (now >= 7350 && now <= 9900) {
            const u = laserU(now);
            const f = holdF(u);
            const l = laserP(u);
            f1.style.translate = `${f[0] - 130}px ${f[1] - 330}px`;
            laser.style.translate = `${l[0]}px ${l[1]}px`;
          } else {
            f1.style.translate = 'none';
          }
          const mode = now < 4980 ? 'keys' : 'slides';
          if (mode !== lastMode && pills?.length) {
            lastMode = mode;
            pills.forEach(p => p.setAttribute('aria-pressed', String(p.dataset.ksJump === mode)));
          }
        }
      };
    }
  });

  const pills = el.closest('.section')?.querySelectorAll('[data-ks-jump]');
  if (pills?.length) {
    pills.forEach(p => p.addEventListener('click', () => {
      stageApi.seek(p.dataset.ksJump === 'keys' ? 2850 : 8400);
    }));
  }
}

// ---- 5. Game: Beat 4 of approved motion piece, standalone & BIGGER, 6 seconds loop
function initGame(el) {
  const LEN = 6000;
  const roadPath = 'M250 360H590C735 360 762 214 640 196C560 184 562 98 470 86C380 74 370 192 290 187C220 182 232 84 152 92C38 104 48 360 190 360Z';

  mountStage(el, {
    label: 'The phone lies sideways showing the clear game pad; the left thumb steers the stick and the right thumb presses A while the car races around the track.',
    stillAt: 2600,
    wideW: 1600,
    wideH: 820,
    tallW: 760,
    tallH: 940,
    wideTarget: [438, 370],
    tallTarget: [380, 232],
    html: `
      <div class="m-dev m-game-only" style="--t:#2C8FD0">
        <div class="m-abs m-neck"></div><div class="m-abs m-foot"></div>
        <div class="m-abs m-glass"><div class="m-pic" style="background:#1D2B26">
          <svg class="m-abs" style="inset:0" viewBox="0 0 798 439" width="100%" height="100%">
            <g fill="none" stroke-linecap="round" stroke-linejoin="round">
              <path class="m-r-edge" d="${roadPath}" stroke="#EDEFF2" stroke-width="84"/>
              <path class="m-r-kerb" d="${roadPath}" stroke="#E2574C" stroke-width="84" stroke-dasharray="20 20"/>
              <path class="m-r-road" d="${roadPath}" stroke="#3C4048" stroke-width="72"/>
              <path class="m-r-mid" d="${roadPath}" stroke="#8D929C" stroke-width="3" stroke-dasharray="16 20"/>
            </g>
            <g class="m-car">
              <rect x="-25" y="-14" width="50" height="28" rx="9" fill="#2C8FD0"/>
              <rect x="-6" y="-10.5" width="17" height="21" rx="5" fill="#0F2233"/>
              <rect x="-21" y="-9" width="6" height="18" rx="3" fill="#BFE3FA"/>
              <circle cx="21" cy="-8" r="3" fill="#fff"/>
              <circle cx="21" cy="8" r="3" fill="#fff"/>
            </g>
          </svg>
          <div class="m-abs m-clock">0:00.0</div>
        </div></div>
        <div class="m-abs m-hit"></div>
      </div>

      ${phoneShell(`
        <div class="m-s" style="background:#EDEDF2">
          <div class="m-abs m-play" style="background-image:url(${A}s-play-light.webp)">
            <div class="m-abs m-well"></div>
            <div class="m-abs m-knob" style="background-image:url(${A}s-play-light.webp)"></div>
          </div>
        </div>
      `, { secondFinger: true, extraClass: 'm-phone-land m-light-screen' })}
    `,
    build({ $, tl, glow, addWave, targetXY }) {
      const road = $('.m-r-road');
      const RL = road.getTotalLength();
      const at = (p) => road.getPointAtLength(((p % RL) + RL) % RL);
      const head = (p) => {
        const a = at(p - 3), b = at(p + 3);
        return Math.atan2(b.y - a.y, b.x - a.x);
      };
      const dist = (t) => {
        const s = Math.max(0, t - 360) / 1000;
        return s < 0.7 ? (250 * s * s) / 0.7 : 250 * 0.7 + (s - 0.7) * 510;
      };
      const turn = (p) => {
        let d = head(p + 62) - head(p - 8);
        d = Math.atan2(Math.sin(d), Math.cos(d));
        return clamp(d / 0.8, -1, 1);
      };

      const knob = $('.m-knob');
      const f1 = $('[data-f="1"]');
      const f2 = $('[data-f="2"]');
      const car = $('.m-car');
      const clock = $('.m-clock');

      // Fingers immediately visible on left stick and blue A button from t=0
      tl.set(f1, { x: 340 - 167, y: 13 + 135, scale: 1, opacity: 1 }, 0)
        .set(f2, { x: 340 - 231, y: 13 + 561, scale: 0.88, opacity: 1 }, 0)
        .add(f2, { scale: [0.88, 0.82], duration: 160 }, 240)
        .add(f2, { scale: 0.88, duration: 220 }, 5480)
        .add({}, { duration: 1 }, LEN - 1);
      glow('.m-game-only', 320);

      // Left-stick world coordinates in wide vs tall landscape phone placement
      const stickOrigin = (tall) => (tall ? [184, 675] : [1038, 412]);
      for (let t = 420; t < 5600; t += 240) {
        const s = Math.abs(turn(dist(t)));
        addWave(t, stickOrigin, 0.34 + 0.62 * s, TINT.game, () => targetXY());
      }

      return {
        onDraw(t) {
          const p = dist(t);
          const c = at(p);
          const s = t > 360 && t < 5680 ? turn(p) : 0;
          car.setAttribute('transform', `translate(${c.x} ${c.y}) rotate(${(head(p) * 57.2958).toFixed(2)})`);
          knob.style.translate = `${(s * 14).toFixed(1)}px ${(-Math.abs(s) * 2).toFixed(1)}px`;
          f1.style.translate = `0px ${(s * 14).toFixed(1)}px`;
          const q = Math.max(0, Math.min(t, 5680) - 360) / 1000;
          clock.textContent = `0:${String(q | 0).padStart(2, '0')}.${((q * 10) | 0) % 10}`;
        }
      };
    }
  });
}

// ---- 6. Private: phone, ONE calm wave straight to the TV, nothing leaves the room; moves once and rests
function initPrivate(el) {
  const LEN = 3400;

  mountStage(el, {
    label: 'A single signal travels straight from your phone to your TV inside your room, while the cloud outside stays untouched.',
    once: true,
    stillAt: 1380,
    conePow: 7,
    dotClip: (_x, y, tall) => (tall ? y >= 100 : y >= 140),
    wideW: 1600,
    wideH: 840,
    tallW: 760,
    tallH: 1260,
    widePhone: [1135, 52],
    tallPhone: [203.5, 494],
    wideTarget: [480, 466],
    tallTarget: [380, 290],
    html: `
      <div class="m-abs m-cloud-out" aria-hidden="true">
        <svg viewBox="0 0 64 42" width="54" height="36"><path d="M18 35h29a11 11 0 0 0 1.4-21.9A15 15 0 0 0 19.6 10 12 12 0 0 0 18 35z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 38L54 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
        <span>No cloud server</span>
      </div>

      <div class="m-abs m-room-box" aria-hidden="true">
        <span class="m-room-lbl">Your room, local only</span>
      </div>

      <div class="m-dev m-tv m-priv-tv" style="--t:#7C4DFF">
        <i class="m-abs m-leg" style="left:140px"></i><i class="m-abs m-leg" style="right:140px"></i>
        <div class="m-abs m-glass"><div class="m-pic">
          <div class="m-abs m-full" style="opacity:1;background-image:url(${A}tile-1.webp)"></div>
          <div class="m-abs m-bar" style="opacity:1"><i class="m-priv-prog"></i></div>
        </div></div>
        <div class="m-abs m-hit" style="border-radius:15px"></div>
      </div>

      ${phoneShell(`
        <div class="m-s">${screenImg(A, 'tv', { dark: true })}</div>
      `)}
    `,
    build({ $, tl, tap, glow, addWave, port, targetXY }) {
      const f1 = $('[data-f="1"]');
      tl.set(f1, { x: 163.5 + 13, y: 309 + 13, scale: 1, opacity: 0 }, 0)
        .add(f1, { opacity: [0, 1], duration: 360 }, 240);

      // Single unhurried tap at 850 ms
      tap(f1, 850, 110);
      addWave(850, () => port(163.5, 309), 1.0, TINT.tv, () => targetXY());
      glow('.m-priv-tv', 1420);

      tl.add('.m-priv-prog', { scaleX: [0.18, 0.34], duration: 1400, ease: 'out(2)' }, 1420)
        .add(f1, { opacity: 0, duration: 420 }, 1850)
        .add({}, { duration: 1 }, LEN - 1);
    }
  });
}

// ---- OS-aware button ordering + ISO/IEC 18004 Version 2-L QR SVG for handspan.io/get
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
  const isAndroid = /Android/i.test(navigator.userAgent);
  if (isAndroid) {
    for (const grp of document.querySelectorAll('[data-os-actions]')) {
      const ios = grp.querySelector('[data-os="iphone"]');
      const and = grp.querySelector('[data-os="android"]');
      if (ios && and) {
        grp.insertBefore(and, ios);
        and.classList.remove('glass');
        and.classList.add('btn-primary');
        ios.classList.remove('btn-primary');
        ios.classList.add('glass');
      }
    }
  }
  for (const slot of document.querySelectorAll('[data-qr-url]')) {
    renderQR(slot, slot.dataset.qrUrl);
  }
}

// Mount every stage present on the page
const MOUNTS = {
  opening: initOpening,
  tv: initTVSearch,
  switch: initSwitchBar,
  keys: initKeysSlides,
  game: initGame,
  private: initPrivate
};

for (const el of document.querySelectorAll('[data-motion]')) {
  const fn = MOUNTS[el.dataset.motion];
  if (fn) fn(el);
}
initPageHelpers();
