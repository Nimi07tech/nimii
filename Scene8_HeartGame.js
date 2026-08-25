import { CONFIG } from '../config.js';
import { sound } from '../audio.js';
import { particles } from '../particles.js';

export class Scene8_HeartGame {
  constructor(manager) {
    this.manager = manager;
    this.container = null;
    this.collectedCount = 0;
    this.targetHearts = CONFIG.scene8.targetHearts || 20;
    this.isPlaying = false;
    this.spawnTimer = null;
    this.gameBox = null;
    this.heartSymbols = ['❤️', '💖', '💗', '💓', '✨', '💝', '💕', '❣️'];
    this.sparkleTimer = null;
  }

  /* ══════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════ */
  render() {
    this._injectStyles();

    const s = CONFIG.scene8;
    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-8';

    wrapper.innerHTML = `
      <div class="hg-root" id="hg-root">
        <!-- ✦ BACKGROUND SPARKLES & PARTICLES ✦ -->
        <div class="hg-bg-particles" id="hg-bg-particles"></div>

        <!-- ✦ TOP HEADER ✦ -->
        <div class="hg-header">
          <h2 class="hg-title">${s.title}</h2>
          <div class="hg-counter-wrap">
            <span class="hg-counter-val" id="hg-counter-val">0 / ${this.targetHearts}</span>
            <span class="hg-counter-label">hearts collected</span>
          </div>
        </div>

        <!-- ✦ START / RESET BUTTON ✦ -->
        <div class="hg-btn-container">
          <button class="hg-start-btn" id="hg-start-btn">
            ${s.startButtonText}
          </button>
        </div>

        <!-- ✦ GAME BOX / ARENA ✦ -->
        <div class="hg-box" id="hg-box">

          <!-- Idle overlay before game starts -->
          <div class="hg-overlay" id="hg-overlay">
            <div class="hg-overlay-content">
              <div class="hg-overlay-icon">💗</div>
              <p class="hg-overlay-hint">Tap "Start Game" and catch the falling hearts!</p>
            </div>
          </div>

          <!-- Falling Hearts Container -->
          <div class="hg-stage" id="hg-stage"></div>

          <!-- Secret Celebration Reveal Card (Hidden initially) -->
          <div class="hg-secret-card" id="hg-secret-card">
            <div class="hg-secret-glow"></div>
            <div class="hg-secret-icon">💖</div>
            <h3 class="hg-secret-title">${s.secretTitle}</h3>
            <div class="hg-secret-divider"></div>
            <p class="hg-secret-msg">${s.secretMessage.replace(/\n/g, '<br>')}</p>
            <p class="hg-secret-hint">${s.nextHint}</p>
            
            <div class="hg-secret-actions">
              <button class="hg-unlock-btn" id="hg-unlock-btn">
                ${s.unlockButtonText}
              </button>
              <button class="hg-replay-btn" id="hg-replay-btn">
                Play Again ↺
              </button>
            </div>
          </div>

        </div><!-- /hg-box -->

        <!-- ✦ SCROLL TO CONTINUE HINT ✦ -->
        <div class="hg-next-hint" id="hg-next-hint">
          <p>scroll to continue ✨</p>
          <button id="go-to-cake-btn" class="hg-next-arrow" aria-label="Next scene">↓</button>
        </div>

      </div><!-- /hg-root -->
    `;

    this.container = wrapper;
    this._spawnBgParticles(wrapper.querySelector('#hg-bg-particles'));
    this._setupInteractions(wrapper);
    return wrapper;
  }

  /* ══════════════════════════════════════════
     BACKGROUND SPARKLES
  ══════════════════════════════════════════ */
  _spawnBgParticles(bg) {
    if (!bg) return;
    const count = 40;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('div');
      s.className = 'hg-bg-sparkle';
      s.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        width: ${1.5 + Math.random() * 3}px;
        height: ${1.5 + Math.random() * 3}px;
        animation-delay: ${Math.random() * 5}s;
        animation-duration: ${2.5 + Math.random() * 3.5}s;
      `;
      bg.appendChild(s);
    }
  }

  /* ══════════════════════════════════════════
     INTERACTIONS & GAMEPLAY MECHANICS
  ══════════════════════════════════════════ */
  _setupInteractions(wrapper) {
    const startBtn = wrapper.querySelector('#hg-start-btn');
    const overlay = wrapper.querySelector('#hg-overlay');
    const counterVal = wrapper.querySelector('#hg-counter-val');
    const stage = wrapper.querySelector('#hg-stage');
    const secretCard = wrapper.querySelector('#hg-secret-card');
    const unlockBtn = wrapper.querySelector('#hg-unlock-btn');
    const replayBtn = wrapper.querySelector('#hg-replay-btn');
    const nextBtn = wrapper.querySelector('#go-to-cake-btn');
    this.gameBox = wrapper.querySelector('#hg-box');

    startBtn.addEventListener('click', () => {
      if (this.isPlaying) return;
      overlay.style.opacity = '0';
      setTimeout(() => { overlay.style.display = 'none'; }, 300);
      startBtn.style.display = 'none';
      this.startGame(counterVal, stage, secretCard, startBtn);
    });

    if (unlockBtn) {
      unlockBtn.addEventListener('click', () => {
        this.manager.triggerLightSweep(() => {
          this.manager.goToScene(9);
        });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.manager.triggerLightSweep(() => {
          this.manager.goToScene(9);
        });
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        this.resetGame(counterVal, stage, secretCard, startBtn, overlay);
      });
    }
  }

  startGame(counterVal, stage, secretCard, startBtn) {
    this.isPlaying = true;
    this.collectedCount = 0;
    this._updateScore(counterVal);

    // Hide secret card if resetting
    secretCard.classList.remove('hg-secret-active');
    stage.innerHTML = '';

    // Spawn falling hearts continuously (~750ms interval)
    this.spawnTimer = setInterval(() => {
      if (this.collectedCount >= this.targetHearts) return;
      this._spawnFallingHeart(stage, counterVal, secretCard, startBtn);
    }, 750);
  }

  resetGame(counterVal, stage, secretCard, startBtn, overlay) {
    this.isPlaying = false;
    if (this.spawnTimer) clearInterval(this.spawnTimer);
    stage.innerHTML = '';
    secretCard.classList.remove('hg-secret-active');

    this.collectedCount = 0;
    this._updateScore(counterVal);

    overlay.style.display = 'flex';
    setTimeout(() => { overlay.style.opacity = '1'; }, 10);
    startBtn.style.display = 'inline-block';
    startBtn.textContent = CONFIG.scene8.startButtonText;
  }

  _spawnFallingHeart(stage, counterVal, secretCard, startBtn) {
    if (!this.isPlaying || !stage) return;

    const heart = document.createElement('div');
    heart.className = 'hg-falling-heart';
    heart.textContent = this.heartSymbols[Math.floor(Math.random() * this.heartSymbols.length)];

    const size = Math.floor(Math.random() * 20 + 32); // 32px to 52px
    heart.style.fontSize = `${size}px`;

    const stageRect = stage.getBoundingClientRect();
    const startX = Math.random() * Math.max(100, stageRect.width - 60) + 10;
    heart.style.left = `${startX}px`;
    heart.style.top = `-60px`;

    // Drift trajectory
    const driftX = (Math.random() - 0.5) * 80;
    const fallDuration = Math.random() * 1800 + 2600; // 2.6s - 4.4s

    const anim = heart.animate([
      { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: 1 },
      { transform: `translateY(${stageRect.height + 70}px) translateX(${driftX}px) rotate(${Math.random() * 180 - 90}deg)`, opacity: 0.9 }
    ], {
      duration: fallDuration,
      easing: 'linear'
    });

    const catchHeart = (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (!this.isPlaying || heart.dataset.caught) return;
      heart.dataset.caught = 'true';

      // Sound & burst particles
      sound.playHeartCollectSound(this.collectedCount);
      const hRect = heart.getBoundingClientRect();
      particles.triggerBurst(hRect.left + hRect.width / 2, hRect.top + hRect.height / 2, 28, [
        '#FF6B9D', '#FFB347', '#D4AF37', '#FFFDF9', '#C53050'
      ]);

      // Pop "+1 💗" text animation
      const floatText = document.createElement('div');
      floatText.className = 'hg-float-one';
      floatText.textContent = '+1 💗';
      floatText.style.left = `${hRect.left - stageRect.left}px`;
      floatText.style.top = `${hRect.top - stageRect.top}px`;
      stage.appendChild(floatText);
      setTimeout(() => floatText.remove(), 750);

      // Increment score
      this.collectedCount = Math.min(this.targetHearts, this.collectedCount + 1);
      this._updateScore(counterVal);

      // Pulse counter value
      counterVal.classList.add('hg-counter-pulse');
      setTimeout(() => counterVal.classList.remove('hg-counter-pulse'), 300);

      heart.remove();

      // Check win condition
      if (this.collectedCount >= this.targetHearts) {
        this._finishGame(stage, secretCard, startBtn);
      }
    };

    heart.addEventListener('mousedown', catchHeart);
    heart.addEventListener('touchstart', catchHeart, { passive: false });

    anim.onfinish = () => {
      if (heart.parentNode) heart.remove();
    };

    stage.appendChild(heart);
  }

  _updateScore(counterVal) {
    if (counterVal) {
      counterVal.textContent = `${this.collectedCount} / ${this.targetHearts}`;
    }
  }

  _finishGame(stage, secretCard, startBtn) {
    this.isPlaying = false;
    if (this.spawnTimer) clearInterval(this.spawnTimer);

    // Clear falling hearts
    const hearts = stage.querySelectorAll('.hg-falling-heart');
    hearts.forEach((h) => h.remove());

    // Show Secret Card with golden glow
    secretCard.classList.add('hg-secret-active');

    // Confetti burst
    const rect = secretCard.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 || window.innerWidth / 2;
    const cy = rect.top + rect.height / 2 || window.innerHeight / 2;

    particles.triggerBurst(cx, cy, 80, [
      '#D4AF37', '#FFFDF9', '#FF6B9D', '#FFB347', '#E8A598', '#9B111E'
    ]);
  }

  destroy() {
    this.isPlaying = false;
    if (this.spawnTimer) clearInterval(this.spawnTimer);
  }

  /* ══════════════════════════════════════════
     SCOPED STYLES
  ══════════════════════════════════════════ */
  _injectStyles() {
    if (document.getElementById('hg-styles')) return;
    const style = document.createElement('style');
    style.id = 'hg-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Quicksand:wght@500;600;700&family=Cormorant+Garamond:ital,wght@1,600&display=swap');

      .hg-root {
        position: relative;
        min-height: 100vh;
        width: 100%;
        max-width: 900px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 2.5rem 1rem 3rem;
        box-sizing: border-box;
        font-family: 'Quicksand', sans-serif;
      }

      /* ─── BACKGROUND PARTICLES ─── */
      .hg-bg-particles {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        overflow: hidden;
      }
      .hg-bg-sparkle {
        position: absolute;
        border-radius: 50%;
        background: #f6e6b4;
        opacity: 0.3;
        animation: hgSparkle var(--dur, 3s) ease-in-out var(--dly, 0s) infinite;
      }
      @keyframes hgSparkle {
        0%, 100% { opacity: 0.1; transform: scale(0.8); }
        50%      { opacity: 0.8; transform: scale(1.5); }
      }

      /* ─── TOP HEADER ─── */
      .hg-header {
        text-align: center;
        margin-bottom: 1.2rem;
        position: relative;
        z-index: 2;
      }
      .hg-title {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(2.2rem, 5.5vw, 3.6rem);
        color: #f6e6b4;
        margin: 0 0 0.4rem;
        text-shadow: 0 2px 14px rgba(246, 230, 180, 0.4);
        line-height: 1.15;
      }
      .hg-counter-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.1rem;
      }
      .hg-counter-val {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(2rem, 4.5vw, 2.8rem);
        font-weight: 700;
        color: #d4af37;
        text-shadow: 0 0 12px rgba(212, 175, 55, 0.6);
        transition: transform 0.2s ease;
      }
      .hg-counter-pulse {
        transform: scale(1.25);
        color: #fff;
      }
      .hg-counter-label {
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 0.15em;
        color: #e8a598;
        font-weight: 600;
      }

      /* ─── START BUTTON ─── */
      .hg-btn-container {
        margin-bottom: 1.4rem;
        position: relative;
        z-index: 3;
      }
      .hg-start-btn {
        background: linear-gradient(135deg, #f6e6b4 0%, #d4af37 50%, #b8860b 100%);
        color: #3a0010;
        font-family: 'Quicksand', sans-serif;
        font-weight: 700;
        font-size: clamp(1.05rem, 2.5vw, 1.25rem);
        padding: 0.85rem 2.4rem;
        border-radius: 50px;
        border: none;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4), 0 0 0 3px rgba(246, 230, 180, 0.25);
        transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
        animation: hgBtnGlow 2.5s ease-in-out infinite;
      }
      .hg-start-btn:hover {
        transform: translateY(-2px) scale(1.04);
        box-shadow: 0 8px 28px rgba(212, 175, 55, 0.65), 0 0 0 4px rgba(246, 230, 180, 0.4);
      }
      .hg-start-btn:active {
        transform: translateY(1px) scale(0.98);
      }
      @keyframes hgBtnGlow {
        0%, 100% { box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4), 0 0 0 3px rgba(246, 230, 180, 0.25); }
        50%      { box-shadow: 0 6px 28px rgba(212, 175, 55, 0.75), 0 0 0 6px rgba(246, 230, 180, 0.45); }
      }

      /* ─── GAME BOX / ARENA ─── */
      .hg-box {
        position: relative;
        z-index: 2;
        width: 100%;
        height: clamp(380px, 52vh, 480px);
        background: rgba(40, 8, 18, 0.65);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1.5px solid rgba(212, 175, 55, 0.4);
        border-radius: 24px;
        box-shadow: 
          0 0 0 1px rgba(255, 107, 157, 0.1),
          0 10px 36px rgba(0, 0, 0, 0.6),
          inset 0 0 20px rgba(107, 26, 46, 0.3);
        overflow: hidden;
      }

      /* Overlay */
      .hg-overlay {
        position: absolute;
        inset: 0;
        z-index: 5;
        background: rgba(30, 5, 12, 0.85);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: opacity 0.3s ease;
      }
      .hg-overlay-content {
        text-align: center;
        padding: 1.5rem;
      }
      .hg-overlay-icon {
        font-size: 3.5rem;
        margin-bottom: 0.6rem;
        animation: hgPulse 1.8s ease-in-out infinite;
      }
      .hg-overlay-hint {
        font-size: 1.05rem;
        color: #f6e6b4;
        font-style: italic;
        margin: 0;
      }

      /* Falling hearts stage */
      .hg-stage {
        position: absolute;
        inset: 0;
        z-index: 2;
        overflow: hidden;
      }
      .hg-falling-heart {
        position: absolute;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.4));
        transition: transform 0.1s ease;
      }
      .hg-falling-heart:hover {
        transform: scale(1.25) !important;
      }

      /* Floating "+1 💗" */
      .hg-float-one {
        position: absolute;
        font-family: 'Dancing Script', cursive;
        font-size: 1.5rem;
        font-weight: 700;
        color: #fff;
        text-shadow: 0 0 8px #ff6b9d;
        pointer-events: none;
        z-index: 10;
        animation: hgFloatUp 0.75s ease-out forwards;
      }
      @keyframes hgFloatUp {
        0%   { opacity: 1; transform: translateY(0) scale(0.8); }
        100% { opacity: 0; transform: translateY(-40px) scale(1.3); }
      }

      /* ─── SECRET CELEBRATION CARD ─── */
      .hg-secret-card {
        position: absolute;
        inset: 1.2rem;
        z-index: 10;
        background: rgba(45, 10, 20, 0.95);
        border-radius: 20px;
        border: 2px solid #d4af37;
        padding: 1.8rem 1.6rem;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        box-shadow: 0 0 35px rgba(212, 175, 55, 0.4);
        opacity: 0;
        pointer-events: none;
        transform: scale(0.9) translateY(20px);
        transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        overflow-y: auto;
      }
      .hg-secret-active {
        opacity: 1;
        pointer-events: auto;
        transform: scale(1) translateY(0);
      }
      .hg-secret-glow {
        position: absolute;
        inset: -2px;
        border-radius: 22px;
        background: radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.3) 0%, transparent 70%);
        pointer-events: none;
        animation: hgGlowPulse 3s ease-in-out infinite;
      }
      @keyframes hgGlowPulse {
        0%, 100% { opacity: 0.4; }
        50%      { opacity: 0.9; }
      }
      .hg-secret-icon {
        font-size: 3rem;
        margin-bottom: 0.4rem;
        animation: hgPulse 1.5s infinite;
      }
      @keyframes hgPulse {
        0%, 100% { transform: scale(1); }
        50%      { transform: scale(1.18); }
      }
      .hg-secret-title {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(1.8rem, 4vw, 2.4rem);
        color: #f6e6b4;
        margin: 0 0 0.4rem;
        text-shadow: 0 0 10px rgba(246, 230, 180, 0.5);
      }
      .hg-secret-divider {
        width: 60px;
        height: 2px;
        background: linear-gradient(90deg, transparent, #d4af37, transparent);
        margin: 0.4rem 0 0.8rem;
      }
      .hg-secret-msg {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        font-size: clamp(1.05rem, 2.4vw, 1.2rem);
        color: #fff;
        line-height: 1.6;
        margin: 0 0 0.8rem;
        max-width: 600px;
      }
      .hg-secret-hint {
        font-size: 0.88rem;
        color: #e8a598;
        font-style: italic;
        margin: 0 0 1.2rem;
      }
      .hg-secret-actions {
        display: flex;
        gap: 0.8rem;
        flex-wrap: wrap;
        justify-content: center;
      }
      .hg-unlock-btn {
        background: linear-gradient(135deg, #f6e6b4 0%, #d4af37 50%, #b8860b 100%);
        color: #3a0010;
        font-family: 'Quicksand', sans-serif;
        font-weight: 700;
        font-size: 0.95rem;
        padding: 0.7rem 1.6rem;
        border-radius: 30px;
        border: none;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(212, 175, 55, 0.4);
        transition: transform 0.2s, box-shadow 0.2s;
      }
      .hg-unlock-btn:hover {
        transform: scale(1.05);
        box-shadow: 0 6px 22px rgba(212, 175, 55, 0.7);
      }
      .hg-replay-btn {
        background: rgba(255, 255, 255, 0.12);
        color: #f6e6b4;
        font-family: 'Quicksand', sans-serif;
        font-weight: 600;
        font-size: 0.95rem;
        padding: 0.7rem 1.4rem;
        border-radius: 30px;
        border: 1px solid rgba(246, 230, 180, 0.3);
        cursor: pointer;
        transition: background 0.2s, transform 0.2s;
      }
      .hg-replay-btn:hover {
        background: rgba(255, 255, 255, 0.22);
        transform: scale(1.04);
      }

      /* ─── NEXT HINT ─── */
      .hg-next-hint {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.3rem;
        margin-top: 1.5rem;
        position: relative;
        z-index: 2;
      }
      .hg-next-hint p {
        font-style: italic;
        color: rgba(246, 230, 180, 0.5);
        font-size: 0.85rem;
        margin: 0;
      }
      .hg-next-arrow {
        background: none;
        border: none;
        cursor: pointer;
        font-size: 1.6rem;
        color: #d4af37;
        animation: hgBounceDown 1.8s ease-in-out infinite;
        filter: drop-shadow(0 0 6px rgba(212, 175, 55, 0.6));
      }
      @keyframes hgBounceDown {
        0%, 100% { transform: translateY(0); }
        50%      { transform: translateY(6px); }
      }

      @media (max-width: 520px) {
        .hg-root { padding: 1.8rem 0.8rem 2.5rem; }
        .hg-box  { height: 380px; border-radius: 18px; }
        .hg-secret-card { inset: 0.8rem; padding: 1.2rem 1rem; }
      }
    `;
    document.head.appendChild(style);
  }
}
