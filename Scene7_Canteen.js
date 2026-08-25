import { CONFIG } from '../config.js';

export class Scene7_Canteen {
  constructor(manager) {
    this.manager   = manager;
    this.container = null;
    this._openIdx  = null; // tracks which card is expanded
  }

  /* ══════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════ */
  render() {
    this._injectStyles();

    const s = CONFIG.scene7;
    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-7';

    wrapper.innerHTML = `
      <div class="tl-root" id="tl-root">

        <!-- ✦ PETAL PARTICLES ✦ -->
        <div class="tl-petals" id="tl-petals" aria-hidden="true"></div>

        <!-- ✦ HEADER ✦ -->
        <header class="tl-header">
          <h1 class="tl-heading">${s.title}</h1>
          <p class="tl-sub">${s.subtitle}</p>
        </header>

        <!-- ✦ TIMELINE ✦ -->
        <div class="tl-track" id="tl-track">
          <div class="tl-line" aria-hidden="true"></div>
          ${s.milestones.map((m, i) => `
            <div class="tl-item" data-idx="${i}">
              <!-- marker dot -->
              <div class="tl-marker" aria-hidden="true">
                <div class="tl-marker-ring"></div>
                <div class="tl-marker-dot"></div>
              </div>

              <!-- card -->
              <div class="tl-card" id="tl-card-${i}" tabindex="0" role="button"
                   aria-expanded="false" aria-label="Expand: ${m.label}">
                <div class="tl-card-top">
                  <div class="tl-card-title-row">
                    <span class="tl-emoji" aria-hidden="true">${m.emoji}</span>
                    <span class="tl-card-label">${m.label}</span>
                    <span class="tl-chevron" aria-hidden="true">▾</span>
                  </div>
                  <p class="tl-card-subtitle">${m.subtitle}</p>
                </div>

                <div class="tl-card-body" id="tl-body-${i}">
                  <div class="tl-divider" aria-hidden="true"></div>
                  <p class="tl-card-story">${m.story}</p>
                </div>
              </div>
            </div>
          `).join('')}
        </div><!-- /tl-track -->

        <!-- ✦ NEXT SCENE ✦ -->
        <div class="tl-next-hint">
          <p>scroll to continue ✨</p>
          <button id="go-to-game-btn" class="tl-next-arrow" aria-label="Next scene">↓</button>
        </div>

      </div><!-- /tl-root -->
    `;

    this.container = wrapper;
    this._spawnPetals(wrapper.querySelector('#tl-petals'));
    this._setupInteractions(wrapper);
    return wrapper;
  }

  /* ══════════════════════════════════════════
     FLOATING PETAL PARTICLES
  ══════════════════════════════════════════ */
  _spawnPetals(container) {
    const chars = ['🌸', '✿', '❀', '🌺', '💮'];
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('span');
      p.className = 'tl-petal';
      p.textContent = chars[i % chars.length];
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        animation-delay: ${Math.random() * 12}s;
        animation-duration: ${10 + Math.random() * 8}s;
        font-size: ${10 + Math.random() * 10}px;
        opacity: ${0.12 + Math.random() * 0.2};
      `;
      container.appendChild(p);
    }
  }

  /* ══════════════════════════════════════════
     INTERACTIONS
  ══════════════════════════════════════════ */
  _setupInteractions(wrapper) {
    const cards = wrapper.querySelectorAll('.tl-card');

    cards.forEach((card) => {
      const idx  = parseInt(card.closest('.tl-item').getAttribute('data-idx'), 10);
      const body = wrapper.querySelector(`#tl-body-${idx}`);

      const toggle = () => {
        const isOpen = card.getAttribute('aria-expanded') === 'true';

        // Close any previously open card
        if (this._openIdx !== null && this._openIdx !== idx) {
          const prevCard = wrapper.querySelector(`#tl-card-${this._openIdx}`);
          const prevBody = wrapper.querySelector(`#tl-body-${this._openIdx}`);
          if (prevCard) {
            prevCard.setAttribute('aria-expanded', 'false');
            prevCard.classList.remove('tl-card-open');
          }
          if (prevBody) {
            prevBody.style.maxHeight = '0';
            prevBody.style.opacity  = '0';
          }
        }

        if (isOpen) {
          // Collapse this card
          card.setAttribute('aria-expanded', 'false');
          card.classList.remove('tl-card-open');
          body.style.maxHeight = '0';
          body.style.opacity   = '0';
          this._openIdx = null;
        } else {
          // Expand this card
          card.setAttribute('aria-expanded', 'true');
          card.classList.add('tl-card-open');
          body.style.maxHeight = body.scrollHeight + 40 + 'px';
          body.style.opacity   = '1';
          this._openIdx = idx;

          // Smooth scroll the card into view
          setTimeout(() => {
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 100);
        }
      };

      card.addEventListener('click', toggle);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });

    // Next scene button
    const nextBtn = wrapper.querySelector('#go-to-game-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.manager.triggerLightSweep(() => this.manager.goToScene(8));
      });
    }
  }

  destroy() {}

  /* ══════════════════════════════════════════
     INJECTED STYLES
  ══════════════════════════════════════════ */
  _injectStyles() {
    if (document.getElementById('tl-styles')) return;
    const style = document.createElement('style');
    style.id = 'tl-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Dancing+Script:wght@600;700&display=swap');

      /* ─── ROOT ─── */
      .tl-root {
        position: relative;
        min-height: 100vh;
        width: 100%;
        max-width: 820px;
        margin: 0 auto;
        padding: 3rem 1.5rem 3.5rem;
        box-sizing: border-box;
        background: transparent;
        overflow: hidden;
      }

      /* ─── PETAL PARTICLES ─── */
      .tl-petals {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        overflow: hidden;
      }
      .tl-petal {
        position: absolute;
        top: -2rem;
        animation: tlPetalFall linear infinite;
        user-select: none;
      }
      @keyframes tlPetalFall {
        0%   { transform: translateY(-40px) rotate(0deg);    opacity: 0; }
        10%  { opacity: 0.18; }
        90%  { opacity: 0.15; }
        100% { transform: translateY(110vh) rotate(540deg);  opacity: 0; }
      }

      /* ─── HEADER ─── */
      .tl-header {
        text-align: center;
        margin-bottom: 3rem;
        position: relative;
        z-index: 2;
      }
      .tl-heading {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(2.8rem, 7vw, 4.8rem);
        color: #6b1a2e;
        margin: 0 0 0.4rem;
        line-height: 1.1;
        text-shadow: 0 2px 18px rgba(107,26,46,0.18);
        letter-spacing: 0.01em;
      }
      .tl-sub {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        font-size: clamp(1rem, 2.5vw, 1.2rem);
        color: #9b4a5a;
        margin: 0;
        letter-spacing: 0.04em;
      }

      /* ─── TRACK ─── */
      .tl-track {
        position: relative;
        z-index: 2;
        padding-left: clamp(2.2rem, 7vw, 3.5rem);
      }

      /* ─── VERTICAL LINE ─── */
      .tl-line {
        position: absolute;
        left: clamp(0.8rem, 2.8vw, 1.15rem);
        top: 0.6rem;
        bottom: 0;
        width: 2px;
        border-left: 2px dashed rgba(107,26,46,0.35);
        z-index: 0;
      }

      /* ─── ITEM ROW ─── */
      .tl-item {
        position: relative;
        display: flex;
        align-items: flex-start;
        gap: 1.1rem;
        margin-bottom: 1.8rem;
      }

      /* ─── MARKER ─── */
      .tl-marker {
        position: absolute;
        left: calc(-1 * clamp(2.2rem, 7vw, 3.5rem) + clamp(0.8rem, 2.8vw, 1.15rem) - 9px);
        top: 1rem;
        width: 20px;
        height: 20px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2;
      }
      .tl-marker-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 2px solid #6b1a2e;
        background: #f5ead9;
        transition: box-shadow 0.3s;
      }
      .tl-marker-dot {
        width: 8px; height: 8px;
        border-radius: 50%;
        background: #6b1a2e;
        position: relative;
        z-index: 1;
        transition: transform 0.3s;
      }
      .tl-item:hover .tl-marker-ring {
        box-shadow: 0 0 0 4px rgba(107,26,46,0.12);
      }
      .tl-item:hover .tl-marker-dot {
        transform: scale(1.3);
      }

      /* ─── CARD ─── */
      .tl-card {
        flex: 1;
        background: rgba(255, 250, 244, 0.92);
        border-radius: 16px;
        border: 1px solid rgba(107,26,46,0.12);
        box-shadow: 0 4px 18px rgba(107,26,46,0.08), 0 1px 4px rgba(0,0,0,0.06);
        cursor: pointer;
        transition: box-shadow 0.28s, transform 0.28s, border-color 0.28s;
        overflow: hidden;
        outline: none;
        -webkit-tap-highlight-color: transparent;
      }
      .tl-card:hover {
        box-shadow: 0 8px 28px rgba(107,26,46,0.14), 0 2px 6px rgba(0,0,0,0.08);
        transform: translateY(-2px);
        border-color: rgba(107,26,46,0.24);
      }
      .tl-card:focus-visible {
        box-shadow: 0 0 0 3px rgba(107,26,46,0.35);
      }
      .tl-card-open {
        border-color: rgba(107,26,46,0.28);
        box-shadow: 0 10px 34px rgba(107,26,46,0.16), 0 2px 6px rgba(0,0,0,0.08);
      }

      /* Card top (always visible) */
      .tl-card-top {
        padding: 1rem 1.2rem 0.85rem;
      }
      .tl-card-title-row {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        margin-bottom: 0.3rem;
      }
      .tl-emoji {
        font-size: 1.35rem;
        line-height: 1;
        flex-shrink: 0;
      }
      .tl-card-label {
        font-family: 'Cormorant Garamond', serif;
        font-weight: 600;
        font-size: clamp(1.05rem, 2.5vw, 1.2rem);
        color: #6b1a2e;
        flex: 1;
        letter-spacing: 0.01em;
      }
      .tl-chevron {
        font-size: 1rem;
        color: #9b4a5a;
        transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1);
        flex-shrink: 0;
        line-height: 1;
      }
      .tl-card-open .tl-chevron {
        transform: rotate(180deg);
      }
      .tl-card-subtitle {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        font-size: 0.88rem;
        color: #b07080;
        margin: 0;
        padding-left: 0.05rem;
      }

      /* Card body (expandable) */
      .tl-card-body {
        max-height: 0;
        opacity: 0;
        overflow: hidden;
        transition: max-height 0.5s cubic-bezier(0.4,0,0.2,1),
                    opacity   0.4s ease;
        padding: 0 1.2rem;
      }
      .tl-card-open .tl-card-body {
        padding-bottom: 1.1rem;
      }

      /* Dotted divider */
      .tl-divider {
        border: none;
        border-top: 1px dotted rgba(107,26,46,0.28);
        margin: 0 0 0.9rem;
      }

      /* Story text */
      .tl-card-story {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        font-size: clamp(0.95rem, 2vw, 1.07rem);
        color: #6b1a2e;
        line-height: 1.82;
        margin: 0;
        letter-spacing: 0.012em;
      }

      /* ─── NEXT HINT ─── */
      .tl-next-hint {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.3rem;
        margin-top: 2.2rem;
        position: relative;
        z-index: 2;
      }
      .tl-next-hint p {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        color: rgba(107,26,46,0.45);
        font-size: 0.88rem;
        margin: 0;
      }
      .tl-next-arrow {
        background: none;
        border: none;
        cursor: pointer;
        font-size: 1.8rem;
        color: #6b1a2e;
        animation: tlBounceDown 1.8s ease-in-out infinite;
        opacity: 0.6;
        filter: drop-shadow(0 2px 6px rgba(107,26,46,0.3));
        transition: opacity 0.2s;
      }
      .tl-next-arrow:hover { opacity: 1; }
      @keyframes tlBounceDown {
        0%,100% { transform: translateY(0); }
        50%      { transform: translateY(7px); }
      }

      /* ─── RESPONSIVE ─── */
      @media (max-width: 520px) {
        .tl-root    { padding: 2rem 1rem 3rem; }
        .tl-track   { padding-left: 2rem; }
        .tl-line    { left: 0.7rem; }
        .tl-marker  { left: calc(-2rem + 0.7rem - 9px); }
        .tl-card-top { padding: 0.85rem 1rem 0.75rem; }
        .tl-card-body { padding: 0 1rem; }
        .tl-card-open .tl-card-body { padding-bottom: 0.9rem; }
      }
    `;
    document.head.appendChild(style);
  }
}
