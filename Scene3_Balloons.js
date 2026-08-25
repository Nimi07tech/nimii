import { CONFIG } from '../config.js';
import { sound } from '../audio.js';
import { particles } from '../particles.js';

export class Scene3_Balloons {
  constructor(manager) {
    this.manager = manager;
    this.container = null;
    this.poppedBalloons = new Set();
    this.typewriterInterval = null;
  }

  render() {
    const s = CONFIG.scene3;
    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-3';

    wrapper.innerHTML = `
      <div class="balloons-stage">
        <div class="scene-header">
          <h2 class="scene-title">${s.title}</h2>
          <p class="scene-subtitle">${s.subtitle}</p>
        </div>

        <div class="balloons-container" id="balloons-holder">
          ${s.balloons.map((b) => `
            <div class="balloon-item" data-id="${b.id}" tabindex="0" role="button" aria-label="Pop ${b.symbolName} Balloon">
              <div class="balloon-sphere" style="background: radial-gradient(circle at 35% 35%, #FFF 0%, ${b.color} 50%, #2D0A14 100%);">
                <span class="balloon-symbol">${b.symbol}</span>
              </div>
              <div class="balloon-knot" style="background: ${b.color};"></div>
              <div class="balloon-string"></div>
            </div>
          `).join('')}
        </div>

        <!-- Celebration banner when all popped -->
        <div id="balloon-celebration" style="display: none; text-align: center; margin-top: 2.5rem;">
          <p style="font-family: var(--font-serif); font-size: 1.35rem; color: var(--color-gold-light); font-style: italic; margin-bottom: 1.5rem;">
            ${s.celebrationText}
          </p>
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.4rem; margin-top: 0.5rem;">
            <p style="font-family: var(--font-serif); font-style: italic; color: var(--text-muted); font-size: 0.9rem;">scroll to continue ✨</p>
            <button id="go-to-gallery-btn" aria-label="Next" style="background: none; border: none; cursor: pointer; animation: bounceDown 1.8s ease-in-out infinite;">
              <span style="font-size: 2rem; color: var(--color-gold);">↓</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 3D Polaroid Memory Modal -->
      <div class="modal-overlay" id="polaroid-modal" role="dialog" aria-modal="true">
        <div class="polaroid-card" id="polaroid-card">
          <button class="modal-close-btn" id="close-polaroid-btn" aria-label="Close memory">×</button>
          <div class="polaroid-photo-frame">
            <img class="polaroid-photo" id="polaroid-img" src="" alt="Sweet Memory" />
          </div>
          <p class="polaroid-caption" id="polaroid-caption"></p>
          <span class="polaroid-date" id="polaroid-date"></span>
        </div>
      </div>
    `;

    this.container = wrapper;
    this.setupInteractions(wrapper);
    return wrapper;
  }

  setupInteractions(wrapper) {
    const balloonItems = wrapper.querySelectorAll('.balloon-item');
    const modal = wrapper.querySelector('#polaroid-modal');
    const closeBtn = wrapper.querySelector('#close-polaroid-btn');
    const modalImg = wrapper.querySelector('#polaroid-img');
    const modalCaption = wrapper.querySelector('#polaroid-caption');
    const modalDate = wrapper.querySelector('#polaroid-date');
    const celebrationEl = wrapper.querySelector('#balloon-celebration');
    const nextBtn = wrapper.querySelector('#go-to-gallery-btn');

    balloonItems.forEach((item) => {
      const id = parseInt(item.getAttribute('data-id'), 10);
      const balloonData = CONFIG.scene3.balloons.find((b) => b.id === id);

      const popAction = () => {
        if (this.poppedBalloons.has(id)) return;
        this.poppedBalloons.add(id);

        // Sound & particle burst
        sound.playPopSound();
        const rect = item.getBoundingClientRect();
        particles.triggerBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 40, [
          balloonData.color, '#D4AF37', '#FFFDF9', '#E8A598'
        ]);

        item.classList.add('popped');

        // Show Polaroid card
        setTimeout(() => {
          this.openPolaroidModal(balloonData, modal, modalImg, modalCaption, modalDate);
        }, 300);
      };

      item.addEventListener('click', popAction);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          popAction();
        }
      });
    });

    closeBtn.addEventListener('click', () => {
      this.closeModal(modal);
      this.checkAllPopped(celebrationEl);
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal(modal);
        this.checkAllPopped(celebrationEl);
      }
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.manager.triggerLightSweep(() => {
          this.manager.goToScene(4);
        });
      });
    }
  }

  openPolaroidModal(data, modal, img, captionEl, dateEl) {
    img.src = data.photo;
    dateEl.textContent = data.date;
    captionEl.textContent = '';
    modal.classList.add('active');

    // Typewriter effect
    if (this.typewriterInterval) clearInterval(this.typewriterInterval);
    let i = 0;
    const text = data.caption;
    this.typewriterInterval = setInterval(() => {
      if (i < text.length) {
        captionEl.textContent += text.charAt(i);
        i++;
      } else {
        clearInterval(this.typewriterInterval);
      }
    }, 28);
  }

  closeModal(modal) {
    if (this.typewriterInterval) clearInterval(this.typewriterInterval);
    modal.classList.remove('active');
  }

  checkAllPopped(celebrationEl) {
    if (this.poppedBalloons.size === CONFIG.scene3.balloons.length) {
      celebrationEl.style.display = 'block';
      particles.triggerBurst(window.innerWidth / 2, window.innerHeight / 2, 60, [
        '#D4AF37', '#FFFDF9', '#E8A598', '#C53050'
      ]);
    }
  }

  destroy() {
    if (this.typewriterInterval) clearInterval(this.typewriterInterval);
  }
}
