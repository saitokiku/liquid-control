// Handspan Stick page interactive module.
// 1. Accessible radiogroup color picker (ten colors).
// 2. A TV in a photograph that the power button switches on.

const COLORS = [
  { id: 'berry', name: 'Berry', img: '../assets/stick-berry.webp' },
  { id: 'rust', name: 'Rust', img: '../assets/stick-rust.webp' },
  { id: 'tangerine', name: 'Tangerine', img: '../assets/stick-tangerine.webp' },
  { id: 'marigold', name: 'Marigold', img: '../assets/stick-marigold.webp' },
  { id: 'stone', name: 'Stone', img: '../assets/stick-stone.webp' },
  { id: 'mint', name: 'Mint', img: '../assets/stick-mint.webp' },
  { id: 'forest', name: 'Forest', img: '../assets/stick-forest.webp' },
  { id: 'sky', name: 'Sky', img: '../assets/stick-sky.webp' },
  { id: 'slate', name: 'Slate', img: '../assets/stick-slate.webp' },
  { id: 'lilac', name: 'Lilac', img: '../assets/stick-lilac.webp' }
];

function initColorPicker() {
  const group = document.querySelector('[data-stick-colors]');
  const img = document.getElementById('stick-hero-img');
  const label = document.getElementById('stick-color-name');
  if (!group || !img) return;

  const radios = [...group.querySelectorAll('[role="radio"]')];
  const preloaded = new Set();

  function preloadAll() {
    for (const c of COLORS) {
      if (preloaded.has(c.id)) continue;
      preloaded.add(c.id);
      const im = new Image();
      im.src = c.img;
    }
  }

  function select(idx, moveFocus = false) {
    const c = COLORS[idx];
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

// The TV in the picture: power on, power off.
function initPower() {
  const piece = document.querySelector('[data-how="ir"]');
  if (!piece) return;
  const btn = piece.querySelector('.how-power');
  const status = piece.querySelector('.how-status');
  btn.addEventListener('click', () => {
    const on = piece.classList.toggle('is-on');
    btn.setAttribute('aria-pressed', String(on));
    status.textContent = on ? 'The TV is on.' : 'Press power. The TV is off.';
  });
}

initColorPicker();
initPower();
