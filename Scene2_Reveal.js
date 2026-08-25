import { CONFIG } from '../config.js';
import { particles } from '../particles.js';

export class Scene2_Reveal {
  constructor(manager) {
    this.manager = manager;
    this.container = null;
    this.timers = [];
  }

  render() {
    this._injectStyles();

    const s = CONFIG.scene2;
    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-2';

    wrapper.innerHTML = `
      <div class="rev-root" id="rev-root">

        <!-- ✦ BACKGROUND SPARKLES & FLOATING HEARTS ✦ -->
        <div class="rev-bg-particles" id="rev-bg-particles"></div>

        <!-- ✦ COMPACT CENTERED GLASSMORPHISM CONTAINER ✦ -->
        <div class="rev-card" id="rev-card">

          <!-- Reveal lines sequence (centered in compact box) -->
          <div class="rev-lines-holder" id="rev-lines-holder">
            ${s.lines.map((line, idx) => `
              <div class="rev-line" id="rev-line-${idx}">
                <div class="rev-line-emoji-top">💖 ✨ 🌸</div>
                <span class="rev-line-text">${line}</span>
                <div class="rev-line-emoji-bottom">✨ 💕</div>
              </div>
            `).join('')}
          </div>

          <!-- Grand Birthday Reveal with Photo Frame side-by-side -->
          <div class="rev-grand" id="rev-grand">
            <div class="rev-grand-content">

              <!-- Romantic Photo Frame -->
              <div class="rev-photo-col">
                <div class="rev-photo-frame">
                  <img class="rev-photo-img" src="${s.photo}" alt="Romantic Couple Memory" />
                  <div class="rev-photo-badge">💖 Precious Moment</div>
                  <div class="rev-photo-glow"></div>
                </div>
              </div>

              <!-- Text Info -->
              <div class="rev-text-col">
                <div class="rev-badge">✨ FOR MY SPECIAL ONE ✨</div>
                <h1 class="rev-grand-title">${s.revealTitle}</h1>
                <p class="rev-grand-sub">${s.subReveal}</p>
                
                <div class="rev-next-container">
                  <p class="rev-next-hint">scroll to begin our journey ✨</p>
                  <button id="continue-to-balloons-btn" class="rev-next-btn" aria-label="Next scene">
                    <span>Begin Our Journey</span>
                    <span class="rev-arrow">↓</span>
                  </button>
                </div>
              </div>

            </div><!-- /rev-grand-content -->
          </div><!-- /rev-grand -->

        </div><!-- /rev-card -->

      </div><!-- /rev-root -->
    `;

    this.container = wrapper;
    this._spawnBgParticles(wrapper.querySelector('#rev-bg-particles'));
    this.startSequence(wrapper);
    return wrapper;
  }

  /* ══════════════════════════════════════════
     BACKGROUND SPARKLES
  ══════════════════════════════════════════ */
  _spawnBgParticles(bg) {
    if (!bg) return;
    const count = 35;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('div');
      s.className = 'rev-bg-sparkle';
      s.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        width: ${1.5 + Math.random() * 3}px;
        height: ${1.5 + Math.random() * 3}px;
        animation-delay: ${Math.random() * 4}s;
        animation-duration: ${2.5 + Math.random() * 3.5}s;
      `;
      bg.appendChild(s);
    }
  }

  /* ══════════════════════════════════════════
     ANIMATION SEQUENCE
  ══════════════════════════════════════════ */
  startSequence(wrapper) {
    const lines = CONFIG.scene2.lines;
    let delay = 600;
    const lineDuration = 2800;

    lines.forEach((_, idx) => {
      const lineEl = wrapper.querySelector(`#rev-line-${idx}`);
      // Fade in centered line
      const t1 = setTimeout(() => {
        if (lineEl) lineEl.classList.add('rev-line-active');
      }, delay);

      // Fade out line
      const t2 = setTimeout(() => {
        if (lineEl) {
          lineEl.classList.remove('rev-line-active');
          lineEl.classList.add('rev-line-exit');
        }
      }, delay + lineDuration);

      this.timers.push(t1, t2);
      delay += lineDuration + 500;
    });

    // Grand reveal after text sequence completes
    const tGrand = setTimeout(() => {
      const linesHolder = wrapper.querySelector('#rev-lines-holder');
      if (linesHolder) linesHolder.style.display = 'none';

      const grandReveal = wrapper.querySelector('#rev-grand');
      if (grandReveal) {
        grandReveal.classList.add('rev-grand-active');

        // Confetti burst on grand reveal
        const rect = grandReveal.getBoundingClientRect();
        particles.triggerBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 70, [
          '#D4AF37', '#FFFDF9', '#FF6B9D', '#E8A598', '#C53050'
        ]);
      }
    }, delay + 200);
    this.timers.push(tGrand);

    const continueBtn = wrapper.querySelector('#continue-to-balloons-btn');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        this.manager.triggerLightSweep(() => {
          this.manager.goToScene(3);
        });
      });
    }
  }

  destroy() {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
  }

  /* ══════════════════════════════════════════
     SCOPED STYLES FOR SCENE 2
  ══════════════════════════════════════════ */
  _injectStyles() {
    if (document.getElementById('rev-styles')) return;
    const style = document.createElement('style');
    style.id = 'rev-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Quicksand:wght@600;700&display=swap');

      /* Centered screen container */
      .rev-root {
        position: relative;
        min-height: 100vh;
        width: 100%;
        max-width: 950px;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem 1.5rem;
        box-sizing: border-box;
        font-family: 'Quicksand', sans-serif;
      }

      /* Background sparkles */
      .rev-bg-particles {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
      }
      .rev-bg-sparkle {
        position: absolute;
        border-radius: 50%;
        background: #f6e6b4;
        opacity: 0.25;
        animation: revSparkle var(--dur, 3s) ease-in-out var(--dly, 0s) infinite;
      }
      @keyframes revSparkle {
        0%, 100% { opacity: 0.1; transform: scale(0.8); }
        50%      { opacity: 0.8; transform: scale(1.6); }
      }

      /* Glassmorphism Card (WIDER & SPACIOUS) */
      .rev-card {
        position: relative;
        z-index: 2;
        width: 95%;
        max-width: 820px;
        height: auto;
        min-height: auto;
        background: rgba(25, 5, 14, 0.85);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1.5px solid rgba(212, 175, 55, 0.35);
        border-radius: 28px;
        padding: 2.5rem 2.2rem;
        box-shadow: 
          0 10px 40px rgba(0, 0, 0, 0.6),
          0 0 50px rgba(212, 175, 55, 0.15);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        box-sizing: border-box;
      }

      /* Reveal lines wrapper dead-centered */
      .rev-lines-holder {
        position: relative;
        width: 100%;
        height: 160px;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        margin: 0 auto;
        padding: 0;
      }

      /* Single line style centered in wide box */
      .rev-line {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0.9);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        opacity: 0;
        transition: opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1), transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
        pointer-events: none;
        width: 100%;
      }
      .rev-line-emoji-top {
        font-size: clamp(1.6rem, 3.5vw, 2.4rem);
        margin-bottom: 0.5rem;
        filter: drop-shadow(0 0 10px rgba(255, 107, 157, 0.7));
        animation: revEmojiPulse 1.8s ease-in-out infinite;
      }
      @keyframes revEmojiPulse {
        0%, 100% { transform: scale(1); }
        50%      { transform: scale(1.18) rotate(4deg); }
      }
      .rev-line-text {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(1.8rem, 4.2vw, 2.8rem);
        color: #f6e6b4;
        text-align: center;
        text-shadow: 
          0 2px 14px rgba(0, 0, 0, 0.9),
          0 0 25px rgba(246, 230, 180, 0.6),
          0 0 45px rgba(255, 107, 157, 0.4);
        line-height: 1.35;
        padding: 0 1rem;
        margin: 0 auto 0.4rem;
        display: block;
        width: 100%;
        word-wrap: break-word;
      }
      .rev-line-emoji-bottom {
        font-size: clamp(1.3rem, 3vw, 2rem);
        filter: drop-shadow(0 0 8px rgba(212, 175, 55, 0.6));
      }

      .rev-line-active {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
      }
      .rev-line-exit {
        opacity: 0;
        transform: translate(-50%, -60%) scale(1.06);
        filter: blur(6px);
      }

      /* Grand Birthday Reveal */
      .rev-grand {
        opacity: 0;
        transform: scale(0.9) translateY(20px);
        transition: opacity 1s cubic-bezier(0.22, 1, 0.36, 1), transform 1s cubic-bezier(0.22, 1, 0.36, 1);
        width: 100%;
        pointer-events: none;
      }
      .rev-grand-active {
        opacity: 1;
        transform: scale(1) translateY(0);
        pointer-events: auto;
      }

      /* Side-by-side content layout */
      .rev-grand-content {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 2.8rem;
        width: 100%;
      }

      /* Photo Frame Column */
      .rev-photo-col {
        flex-shrink: 0;
        perspective: 800px;
      }
      .rev-photo-frame {
        position: relative;
        width: clamp(170px, 24vw, 220px);
        height: clamp(210px, 30vw, 270px);
        border-radius: 20px;
        border: 2.5px solid #d4af37;
        box-shadow: 
          0 10px 30px rgba(0, 0, 0, 0.6),
          0 0 25px rgba(212, 175, 55, 0.4);
        transform: rotate(-3deg);
        transition: transform 0.4s ease, box-shadow 0.4s ease;
        overflow: hidden;
        background: #1a040b;
      }
      .rev-photo-frame:hover {
        transform: rotate(0deg) scale(1.04);
        box-shadow: 
          0 14px 35px rgba(0, 0, 0, 0.7),
          0 0 35px rgba(212, 175, 55, 0.6);
      }
      .rev-photo-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .rev-photo-badge {
        position: absolute;
        bottom: 6px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(35, 6, 16, 0.85);
        backdrop-filter: blur(8px);
        border: 1px solid rgba(212, 175, 55, 0.5);
        color: #f6e6b4;
        font-size: 0.68rem;
        font-weight: 700;
        padding: 3px 10px;
        border-radius: 12px;
        white-space: nowrap;
        box-shadow: 0 4px 10px rgba(0,0,0,0.4);
      }

      /* Text Column */
      .rev-text-col {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        min-width: 0;
      }

      .rev-badge {
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.16em;
        color: #d4af37;
        background: rgba(212, 175, 55, 0.15);
        border: 1px solid rgba(212, 175, 55, 0.35);
        padding: 4px 14px;
        border-radius: 20px;
        margin-bottom: 0.6rem;
      }
      .rev-grand-title {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(1.8rem, 4.2vw, 3.2rem);
        color: #fff;
        margin: 0 0 0.4rem;
        line-height: 1.15;
        text-shadow: 
          0 0 25px rgba(255, 107, 157, 0.6),
          0 0 45px rgba(212, 175, 55, 0.4);
      }
      .rev-grand-sub {
        font-family: 'Playfair Display', serif;
        font-style: italic;
        font-size: clamp(0.92rem, 2vw, 1.15rem);
        color: #e8a598;
        margin: 0 0 1.2rem;
        line-height: 1.45;
      }

      /* Next button */
      .rev-next-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.3rem;
      }
      .rev-next-hint {
        font-style: italic;
        color: rgba(246, 230, 180, 0.5);
        font-size: 0.78rem;
        margin: 0;
      }
      .rev-next-btn {
        background: linear-gradient(135deg, #f6e6b4 0%, #d4af37 50%, #b8860b 100%);
        color: #3a0010;
        font-family: 'Quicksand', sans-serif;
        font-weight: 700;
        font-size: 0.95rem;
        padding: 0.65rem 1.8rem;
        border-radius: 35px;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.4rem;
        box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
        transition: transform 0.2s, box-shadow 0.2s;
      }
      .rev-next-btn:hover {
        transform: translateY(-2px) scale(1.04);
        box-shadow: 0 8px 28px rgba(212, 175, 55, 0.65);
      }
      .rev-arrow {
        font-size: 1.1rem;
        animation: revBounce 1.5s infinite;
      }
      @keyframes revBounce {
        0%, 100% { transform: translateY(0); }
        50%      { transform: translateY(4px); }
      }

      /* Mobile responsiveness */
      @media (max-width: 650px) {
        .rev-grand-content { flex-direction: column; gap: 1.2rem; }
        .rev-photo-frame { transform: rotate(0deg); }
        .rev-card { padding: 1.6rem 1rem; width: 92%; }
      }
    `;
    document.head.appendChild(style);
  }
}
