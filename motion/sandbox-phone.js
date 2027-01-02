// Open Controller mobile local-Wi-Fi WebRTC touchpad client (/try/#<token>).
// Connects peer-to-peer with iceServers: [] so pointer & click events stay strictly on local Wi-Fi.

const TOKEN_RE = /^[a-f0-9]{24,48}$/;

function initPhoneSandbox() {
  const statusEl = document.querySelector('[data-sp-status]');
  const padEl = document.querySelector('[data-sp-pad]');
  const hintEl = document.querySelector('[data-sp-hint]');
  const dotEl = document.querySelector('[data-sp-dot]');
  const clickBtn = document.querySelector('[data-sp-click]');
  const scrollBtns = [...document.querySelectorAll('[data-sp-scroll]')];

  if (!padEl) return;

  const setStatus = (text, live = false) => {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.toggle('is-live', live);
  };

  const token = (location.hash || '').replace(/^#/, '').trim();
  if (!TOKEN_RE.test(token)) {
    setStatus('Open opencontroller.app on your computer and tap "Try on your phone" to scan a live QR code.');
    return;
  }

  if (typeof RTCPeerConnection !== 'function') {
    setStatus('This browser does not support local WebRTC pairing.');
    return;
  }

  let dc = null;
  const send = (payload) => {
    if (dc && dc.readyState === 'open') {
      try { dc.send(JSON.stringify(payload)); } catch { /* noop */ }
    }
  };

  const gatherComplete = (pc, maxMs = 2400) => new Promise((resolve) => {
    if (pc.iceGatheringState === 'complete') { resolve(); return; }
    const done = () => { clearTimeout(t); pc.removeEventListener('icegatheringstatechange', onState); resolve(); };
    const onState = () => { if (pc.iceGatheringState === 'complete') done(); };
    const t = setTimeout(done, maxMs);
    pc.addEventListener('icegatheringstatechange', onState);
  });

  async function pair() {
    setStatus('Fetching local pairing offer…');
    try {
      const res = await fetch(`/api/sandbox/?token=${token}&role=offer`, { cache: 'no-store' });
      if (res.status !== 200) {
        setStatus('QR code expired or already used. Tap "New QR code" on your computer.');
        return;
      }
      const data = await res.json();
      if (!data?.sdp) {
        setStatus('Pairing offer unavailable. Refresh the QR code on your computer.');
        return;
      }

      const pc = new RTCPeerConnection({ iceServers: [] });
      let iceTimer = null;
      pc.addEventListener('datachannel', (ev) => {
        dc = ev.channel;
        dc.addEventListener('open', () => {
          clearTimeout(iceTimer);
          setStatus('Connected over local Wi-Fi — drag below to move cursor.', true);
          if (hintEl) hintEl.textContent = 'Connected · Drag to steer · Tap to click';
        });
        dc.addEventListener('close', () => {
          setStatus('Desktop tab closed. Scan a new QR code to reconnect.');
        });
      });

      await pc.setRemoteDescription({ type: 'offer', sdp: data.sdp });
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await gatherComplete(pc);

      const postRes = await fetch('/api/sandbox/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, role: 'answer', sdp: pc.localDescription?.sdp || '' })
      });
      if (!postRes.ok) {
        setStatus('Could not finish pairing. Refresh the QR code on your computer.');
        return;
      }
      setStatus('Linking directly over local Wi-Fi…');
      iceTimer = setTimeout(() => {
        if (!dc || dc.readyState !== 'open') {
          setStatus('Your Wi-Fi router blocks peer-to-peer packets between devices. Install the beta app for direct Bluetooth instead.');
        }
      }, 6000);
    } catch {
      setStatus('Could not connect. Make sure both devices are on the same Wi-Fi.');
    }
  }

  let activeId = null;
  let lastX = 0;
  let lastY = 0;
  let moved = 0;

  padEl.addEventListener('pointerdown', (e) => {
    activeId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    moved = 0;
    try { padEl.setPointerCapture(e.pointerId); } catch { /* noop */ }
    if (dotEl) {
      const r = padEl.getBoundingClientRect();
      dotEl.style.transform = `translate3d(${(e.clientX - r.left).toFixed(1)}px, ${(e.clientY - r.top).toFixed(1)}px, 0)`;
      dotEl.style.opacity = '1';
    }
  });

  padEl.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activeId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    moved += Math.hypot(dx, dy);
    send({ t: 'm', dx: Math.round(dx * 10) / 10, dy: Math.round(dy * 10) / 10 });
    if (dotEl) {
      const r = padEl.getBoundingClientRect();
      dotEl.style.transform = `translate3d(${(e.clientX - r.left).toFixed(1)}px, ${(e.clientY - r.top).toFixed(1)}px, 0)`;
    }
  });

  const endTouch = (e) => {
    if (e.pointerId !== activeId) return;
    activeId = null;
    if (dotEl) dotEl.style.opacity = '0';
    if (moved < 9) send({ t: 'c' });
  };
  padEl.addEventListener('pointerup', endTouch);
  padEl.addEventListener('pointercancel', endTouch);

  clickBtn?.addEventListener('click', () => send({ t: 'c' }));
  scrollBtns.forEach((b) => b.addEventListener('click', () => send({ t: 's', dy: Number(b.dataset.spScroll || 0) })));

  pair();
}

initPhoneSandbox();
