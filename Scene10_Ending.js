import { CONFIG } from '../config.js';
import { particles } from '../particles.js';

export class Scene10_Ending {
  constructor(manager) {
    this.manager = manager;
    this.container = null;
    this.particleTimer = null;
  }

  /* ══════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════ */
  render() {
    this._injectStyles();

    const s = CONFIG.scene10;
    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-10';

    wrapper.innerHTML = `
      <div class="ed-root" id="ed-root">

        <!-- ✦ AMBIENT PARTICLES ✦ -->
        <div class="ed-bg-particles" id="ed-bg-particles"></div>

        <!-- ✦ ROMANTIC ENDING CARD ✦ -->
        <div class="ed-card">

          <div class="ed-heart-hero">
            <span class="ed-heart-icon">💖</span>
            <div class="ed-heart-glow"></div>
          </div>

          <h1 class="ed-title">${s.heading}</h1>
          <div class="ed-divider"></div>

          <p class="ed-paragraph">${s.paragraph.replace(/\n/g, '<br><br>')}</p>

          <div class="ed-signature">${s.finalSignature}</div>

          <div class="ed-actions">
            <button class="ed-replay-btn" id="ed-replay-btn">
              ${s.replayButtonText}
            </button>
          </div>

        </div><!-- /ed-card -->

      </div><!-- /ed-root -->
    `;

    this.container = wrapper;
    this._spawnParticles(wrapper.querySelector('#ed-bg-particles'));
    this._setupInteractions(wrapper);

    // Initial grand celebration burst
    setTimeout(() => {
      particles.triggerBurst(window.innerWidth / 2, window.innerHeight / 2, 80, [
        '#D4AF37', '#FFFDF9', '#FF6B9D', '#FFB347', '#E8A598', '#9B111E'
      ]);
    }, 300);

    return wrapper;
  }

  /* ══════════════════════════════════════════
     BACKGROUND PARTICLES
  ══════════════════════════════════════════ */
  _spawnParticles(bg) {
    if (!bg) return;
    const stars = 35;
    const hearts = 10;

    for (let i = 0; i < stars; i++) {
      const s = document.createElement('div');
      s.className = 'ed-star';
      s.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        width: ${1.5 + Math.random() * 2.5}px;
        height: ${1.5 + Math.random() * 2.5}px;
        animation-delay: ${Math.random() * 4}s;
        animation-duration: ${2.5 + Math.random() * 3}s;
      `;
      bg.appendChild(s);
    }

    const heartChars = ['💗', '💕', '💖', '❤️', '🌸'];
    for (let i = 0; i < hearts; i++) {
      const h = document.createElement('div');
      h.className = 'ed-float-heart';
      h.textContent = heartChars[i % heartChars.length];
      h.style.cssText = `
        left: ${5 + Math.random() * 90}%;
        top: ${10 + Math.random() * 80}%;
        font-size: ${16 + Math.random() * 16}px;
        animation-delay: ${Math.random() * 5}s;
        animation-duration: ${4 + Math.random() * 4}s;
      `;
      bg.appendChild(h);
    }
  }

  /* ══════════════════════════════════════════
     INTERACTIONS
  ══════════════════════════════════════════ */
  _setupInteractions(wrapper) {
    const replayBtn = wrapper.querySelector('#ed-replay-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        this.manager.triggerLightSweep(() => {
          this.manager.goToScene(1);
        });
      });
    }
  }

  destroy() {}

  /* ══════════════════════════════════════════
     SCOPED STYLES
  ══════════════════════════════════════════ */
  _injectStyles() {
    if (document.getElementById('ed-styles')) return;
    const style = document.createElement('style');
    style.id = 'ed-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;1,400;1,600&family=Quicksand:wght@600;700&display=swap');

      .ed-root {
        position: relative;
        min-height: 100vh;
        width: 100%;
        max-width: 850px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 3rem 1.5rem;
        box-sizing: border-box;
        font-family: 'Quicksand', sans-serif;
      }

      .ed-bg-particles {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
      }
      .ed-star {
        position: absolute;
        border-radius: 50%;
        background: #f6e6b4;
        opacity: 0.2;
        animation: edTwinkle var(--dur, 3s) ease-in-out var(--dly, 0s) infinite;
      }
      @keyframes edTwinkle {
        0%, 100% { opacity: 0.1; transform: scale(0.8); }
        50%      { opacity: 0.85; transform: scale(1.5); }
      }
      .ed-float-heart {
        position: absolute;
        animation: edFloat var(--dur, 5s) ease-in-out var(--dly, 0s) infinite;
        pointer-events: none;
        opacity: 0.45;
        filter: drop-shadow(0 0 8px rgba(255, 107, 157, 0.4));
      }
      @keyframes edFloat {
        0%, 100% { transform: translateY(0) rotate(-6deg); }
        50%      { transform: translateY(-20px) rotate(6deg); }
      }

      /* Card */
      .ed-card {
        position: relative;
        z-index: 2;
        width: 100%;
        background: rgba(35, 6, 16, 0.75);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1.5px solid rgba(246, 230, 180, 0.3);
        border-radius: 28px;
        padding: 3rem 2.2rem 2.5rem;
        box-shadow: 
          0 10px 40px rgba(0, 0, 0, 0.6),
          0 0 50px rgba(255, 107, 157, 0.15);
        text-align: center;
        animation: edCardFade 1s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      @keyframes edCardFade {
        from { opacity: 0; transform: translateY(30px) scale(0.95); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }

      .ed-heart-hero {
        position: relative;
        display: inline-block;
        margin-bottom: 1rem;
      }
      .ed-heart-icon {
        font-size: 4rem;
        display: inline-block;
        animation: edPulse 1.8s ease-in-out infinite;
      }
      @keyframes edPulse {
        0%, 100% { transform: scale(1); }
        50%      { transform: scale(1.18); }
      }
      .ed-heart-glow {
        position: absolute;
        top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        width: 90px; height: 90px;
        background: radial-gradient(circle, rgba(255, 107, 157, 0.5) 0%, transparent 70%);
        pointer-events: none;
        animation: edGlow 2.5s ease-in-out infinite;
      }
      @keyframes edGlow {
        0%, 100% { opacity: 0.4; }
        50%      { opacity: 0.9; }
      }

      .ed-title {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(2.4rem, 6vw, 3.8rem);
        color: #f6e6b4;
        margin: 0 0 0.5rem;
        line-height: 1.15;
        text-shadow: 0 0 16px rgba(246, 230, 180, 0.4);
      }
      .ed-divider {
        width: 80px;
        height: 2px;
        background: linear-gradient(90deg, transparent, #d4af37, transparent);
        margin: 0.8rem auto 1.5rem;
      }
      .ed-paragraph {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        font-size: clamp(1.1rem, 2.6vw, 1.35rem);
        color: #fff;
        line-height: 1.8;
        margin: 0 0 1.8rem;
        max-width: 680px;
        margin-left: auto;
        margin-right: auto;
      }
      .ed-signature {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(1.6rem, 4vw, 2.2rem);
        color: #ff6b9d;
        margin-bottom: 2rem;
        text-shadow: 0 0 10px rgba(255, 107, 157, 0.4);
      }

      .ed-actions {
        display: flex;
        justify-content: center;
      }
      .ed-replay-btn {
        background: linear-gradient(135deg, #f6e6b4 0%, #d4af37 50%, #b8860b 100%);
        color: #3a0010;
        font-family: 'Quicksand', sans-serif;
        font-weight: 700;
        font-size: 1.05rem;
        padding: 0.85rem 2.4rem;
        border-radius: 40px;
        border: none;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
        transition: transform 0.2s, box-shadow 0.2s;
      }
      .ed-replay-btn:hover {
        transform: translateY(-2px) scale(1.05);
        box-shadow: 0 8px 28px rgba(212, 175, 55, 0.65);
      }

      @media (max-width: 520px) {
        .ed-root { padding: 2rem 1rem; }
        .ed-card { padding: 2rem 1.2rem; border-radius: 20px; }
      }
    `;
    document.head.appendChild(style);
  }
}
