import { CONFIG } from '../config.js';
import { particles } from '../particles.js';

export class Scene5_Letters {
  constructor(manager) {
    this.manager = manager;
    this.container = null;
  }

  render() {
    const s = CONFIG.scene5;
    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-5';

    wrapper.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 850px;">
        <div class="scene-header">
          <h2 class="scene-title">${s.title}</h2>
          <p class="scene-subtitle">${s.subtitle}</p>
        </div>

        <div class="envelopes-grid" id="envelopes-holder">
          ${s.letters.map((letter) => `
            <div class="envelope-item" data-id="${letter.id}">
              <div class="envelope-wrapper" tabindex="0" role="button" aria-label="Open ${letter.title}">
                <div class="envelope-seal">${letter.envelopeIcon}</div>
                <span class="envelope-tag">${letter.tag}</span>
                <h3 class="envelope-title">${letter.title}</h3>
              </div>
            </div>
          `).join('')}
        </div>

        <div style="margin-top: 2.5rem; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
          <p style="font-family: var(--font-serif); font-style: italic; color: var(--text-muted); font-size: 0.95rem;">scroll to continue ✨</p>
          <button id="go-to-music-btn" aria-label="Next page" style="background: none; border: none; cursor: pointer; animation: bounceDown 1.8s ease-in-out infinite;">
            <span style="font-size: 2rem; color: var(--color-gold);">↓</span>
          </button>
        </div>
      </div>

      <!-- Letter Unfold Modal -->
      <div class="modal-overlay" id="letter-modal" role="dialog" aria-modal="true">
        <div class="letter-paper" id="letter-paper">
          <button class="modal-close-btn" id="close-letter-btn" aria-label="Close letter">×</button>
          <h2 class="letter-title" id="modal-letter-title"></h2>
          <div class="letter-content" id="modal-letter-body"></div>
        </div>
      </div>
    `;

    this.container = wrapper;
    this.setupInteractions(wrapper);
    return wrapper;
  }

  setupInteractions(wrapper) {
    const envelopeItems = wrapper.querySelectorAll('.envelope-item');
    const modal = wrapper.querySelector('#letter-modal');
    const closeBtn = wrapper.querySelector('#close-letter-btn');
    const modalTitle = wrapper.querySelector('#modal-letter-title');
    const modalBody = wrapper.querySelector('#modal-letter-body');
    const nextBtn = wrapper.querySelector('#go-to-music-btn');

    const goNext = () => {
      if (modal.classList.contains('active')) return; // don't navigate while letter is open
      this.manager.triggerLightSweep(() => {
        this.manager.goToScene(6);
      });
    };

    envelopeItems.forEach((item) => {
      const id = parseInt(item.getAttribute('data-id'), 10);
      const letterData = CONFIG.scene5.letters.find((l) => l.id === id);

      const openAction = () => {
        modalTitle.textContent = letterData.title;
        modalBody.textContent = letterData.body;
        modal.classList.add('active');

        particles.triggerBurst(window.innerWidth / 2, window.innerHeight / 2, 35, [
          '#D4AF37', '#FFFDF9', '#E8A598'
        ]);
      };

      item.addEventListener('click', openAction);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openAction();
        }
      });
    });

    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });

    // Arrow button click
    if (nextBtn) {
      nextBtn.addEventListener('click', goNext);
    }

    // Scroll wheel — transition when user scrolls to bottom
    this._wheelHandler = (e) => {
      if (modal.classList.contains('active')) return;
      const atBottom = wrapper.scrollTop + wrapper.clientHeight >= wrapper.scrollHeight - 20;
      if (e.deltaY > 0 && atBottom) goNext();
    };
    wrapper.addEventListener('wheel', this._wheelHandler, { passive: true });

    // Touch swipe up
    let touchStartY = 0;
    this._touchStart = (e) => { touchStartY = e.touches[0].clientY; };
    this._touchEnd = (e) => {
      if (modal.classList.contains('active')) return;
      const deltaY = touchStartY - e.changedTouches[0].clientY;
      const atBottom = wrapper.scrollTop + wrapper.clientHeight >= wrapper.scrollHeight - 20;
      if (deltaY > 60 && atBottom) goNext();
    };
    wrapper.addEventListener('touchstart', this._touchStart, { passive: true });
    wrapper.addEventListener('touchend', this._touchEnd, { passive: true });
  }

  destroy() {
    if (this.container) {
      if (this._wheelHandler) this.container.removeEventListener('wheel', this._wheelHandler);
      if (this._touchStart) this.container.removeEventListener('touchstart', this._touchStart);
      if (this._touchEnd) this.container.removeEventListener('touchend', this._touchEnd);
    }
  }
}
