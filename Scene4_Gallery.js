import { CONFIG } from '../config.js';
import { particles } from '../particles.js';

export class Scene4_Gallery {
  constructor(manager) {
    this.manager = manager;
    this.container = null;
    this.photos = [...CONFIG.scene4.defaultPhotos];
    this.currentIndex = 0;
    this.isDragging = false;
    this.startX = 0;
    this.currentX = 0;
    this.rotationAngle = 0;
    this.targetRotationAngle = 0;
    this.animId = null;
  }

  render() {
    const s = CONFIG.scene4;
    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-4';

    wrapper.innerHTML = `
      <div class="gallery-stage" style="display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 1000px;">
        <div class="scene-header">
          <h2 class="scene-title">${s.title}</h2>
          <p class="scene-subtitle">${s.subtitle}</p>
        </div>

        <div class="gallery-viewport" id="gallery-viewport">
          <div class="gallery-track" id="gallery-track">
            <!-- Cards will be populated dynamically -->
          </div>
        </div>

        <div class="gallery-controls">
          <button class="btn-ctrl" id="gal-prev" aria-label="Previous Photo">‹</button>
          <button class="btn-ctrl" id="gal-next" aria-label="Next Photo">›</button>
        </div>

        <div style="margin-top: 2rem; display: flex; flex-direction: column; align-items: center; gap: 0.4rem;">
          <p style="font-family: var(--font-serif); font-style: italic; color: var(--text-muted); font-size: 0.9rem;">scroll to continue ✨</p>
          <button id="go-to-letters-btn" aria-label="Next" style="background: none; border: none; cursor: pointer; animation: bounceDown 1.8s ease-in-out infinite;">
            <span style="font-size: 2rem; color: var(--color-gold);">↓</span>
          </button>
        </div>
      </div>
    `;

    this.container = wrapper;
    this.setupGallery(wrapper);
    return wrapper;
  }

  setupGallery(wrapper) {
    const track = wrapper.querySelector('#gallery-track');
    const viewport = wrapper.querySelector('#gallery-viewport');
    const prevBtn = wrapper.querySelector('#gal-prev');
    const nextBtn = wrapper.querySelector('#gal-next');
    const nextSceneBtn = wrapper.querySelector('#go-to-letters-btn');

    this.renderCards(track);

    // Carousel navigation
    prevBtn.addEventListener('click', () => this.rotateTo(this.currentIndex - 1, track));
    nextBtn.addEventListener('click', () => this.rotateTo(this.currentIndex + 1, track));

    // Drag & Swipe support
    viewport.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.startX = e.clientX;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const deltaX = e.clientX - this.startX;
      this.rotationAngle = this.targetRotationAngle + deltaX * 0.3;
      this.updateCardTransforms(track);
    });

    window.addEventListener('mouseup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      const deltaX = e.clientX - this.startX;
      if (Math.abs(deltaX) > 40) {
        const step = deltaX > 0 ? -1 : 1;
        this.rotateTo(this.currentIndex + step, track);
      } else {
        this.rotateTo(this.currentIndex, track);
      }
    });

    // Touch support
    viewport.addEventListener('touchstart', (e) => {
      this.isDragging = true;
      this.startX = e.touches[0].clientX;
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
      if (!this.isDragging) return;
      const deltaX = e.touches[0].clientX - this.startX;
      this.rotationAngle = this.targetRotationAngle + deltaX * 0.3;
      this.updateCardTransforms(track);
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      const deltaX = (e.changedTouches[0]?.clientX || this.startX) - this.startX;
      if (Math.abs(deltaX) > 40) {
        const step = deltaX > 0 ? -1 : 1;
        this.rotateTo(this.currentIndex + step, track);
      } else {
        this.rotateTo(this.currentIndex, track);
      }
    });

    if (nextSceneBtn) {
      nextSceneBtn.addEventListener('click', () => {
        this.manager.triggerLightSweep(() => {
          this.manager.goToScene(5);
        });
      });
    }
  }

  renderCards(track) {
    track.innerHTML = '';
    this.photos.forEach((photo, idx) => {
      const card = document.createElement('div');
      card.className = `gallery-card ${idx === this.currentIndex ? 'active' : ''}`;
      card.setAttribute('data-index', idx);
      card.innerHTML = `
        <div class="gallery-photo-holder">
          <img class="gallery-card-img" src="${photo.url}" alt="Memory ${idx + 1}" />
        </div>
      `;

      card.addEventListener('click', () => {
        this.rotateTo(idx, track);
      });

      track.appendChild(card);
    });

    this.updateCardTransforms(track);
  }

  rotateTo(index, track) {
    const total = this.photos.length;
    this.currentIndex = (index + total) % total;
    const angleStep = 360 / total;
    this.targetRotationAngle = -this.currentIndex * angleStep;
    this.rotationAngle = this.targetRotationAngle;
    this.updateCardTransforms(track);
  }

  updateCardTransforms(track) {
    const cards = track.querySelectorAll('.gallery-card');
    const total = cards.length;
    const radius = Math.min(window.innerWidth * 0.4, 380);
    const angleStep = 360 / total;

    cards.forEach((card, idx) => {
      const angle = (idx * angleStep + this.rotationAngle) * (Math.PI / 180);
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius - radius;
      const rotY = (idx * angleStep + this.rotationAngle);

      const isActive = idx === this.currentIndex;
      card.classList.toggle('active', isActive);

      card.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${rotY}deg) scale(${isActive ? 1.08 : 0.88})`;
      card.style.opacity = `${Math.max(0.3, Math.cos(angle))}`;
      card.style.zIndex = `${Math.round(z + 1000)}`;
    });
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}
