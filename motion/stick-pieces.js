// Handspan Stick page interactive module (Anime.js v4.5.0).
// 1. 10-color studio gallery plinth with spring-damped dual-buffer crossfade & radiogroup navigation.
// 2. Obsidian optical infrared TV wake stage with 4-arc radiating IR wave & smooth TV bloom.

import {
  animate,
  isReduced,
  utils,
  pulseTap,
  fireIrWave,
  initStickColorStudio,
  initStickPlugAnatomy,
  initPageHelpers
} from './physics.js';

function initStickPage() {
  initStickColorStudio(document, { assetPrefix: '../assets/' });
  initStickPlugAnatomy(document);

  const irStage = document.querySelector('[data-how="ir"]');
  if (irStage) {
    const btn = irStage.querySelector('[data-ir-power], .how-power');
    const status = irStage.querySelector('[data-ir-status], .how-status');
    const svgEl = irStage.querySelector('[data-ir-svg], .ir-wave-svg');
    const tvOnImg = irStage.querySelector('.how-tv-on');

    let isOn = irStage.classList.contains('is-on');

    if (btn) {
      btn.addEventListener('click', () => {
        pulseTap(btn);
        isOn = !isOn;
        btn.setAttribute('aria-pressed', String(isOn));

        if (isOn) {
          if (status) status.textContent = 'Infrared sent. The TV is on.';
          fireIrWave(svgEl, {
            reverse: false,
            onPeak: () => {
              irStage.classList.add('is-on');
              if (tvOnImg) {
                if (isReduced()) {
                  tvOnImg.style.opacity = '';
                } else {
                  utils.remove(tvOnImg);
                  animate(tvOnImg, { opacity: [0, 1], duration: 540, ease: 'out(3)' });
                }
              }
            }
          });
        } else {
          if (status) status.textContent = 'Press power. The TV is off.';
          fireIrWave(svgEl, {
            reverse: true,
            onPeak: () => {
              irStage.classList.remove('is-on');
              if (tvOnImg) {
                if (isReduced()) {
                  tvOnImg.style.opacity = '';
                } else {
                  utils.remove(tvOnImg);
                  animate(tvOnImg, { opacity: [1, 0], duration: 280, ease: 'in(2)' });
                }
              }
            }
          });
        }
      });
    }
  }

  initPageHelpers();
}

initStickPage();
