import { CONFIG } from '../config.js';
import { sound } from '../audio.js';
import { particles } from '../particles.js';

export class Scene9_Cake {
  constructor(manager) {
    this.manager = manager;
    this.container = null;
    this.isSliced = false;
    this.isDragging = false;
    this.dragProgress = 0;
  }

  /* ══════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════ */
  render() {
    this._injectStyles();

    const s = CONFIG.scene9;
    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-9';

    wrapper.innerHTML = `
      <div class="ck-root" id="ck-root">

        <!-- ✦ FLOATING PETALS / SPARKLES ✦ -->
        <div class="ck-bg-sparkles" id="ck-bg-sparkles"></div>

        <!-- ✦ HEADER ✦ -->
        <header class="ck-header">
          <h1 class="ck-heading">${s.title}</h1>
          <p class="ck-subtitle">${s.subtitle}</p>
        </header>

        <!-- ✦ INTERACTIVE CAKE AREA ✦ -->
        <div class="ck-area" id="ck-area">

          <!-- Drag Knife Icon Cursor indicator -->
          <div class="ck-knife" id="ck-knife" aria-hidden="true">🔪</div>

          <!-- Cutting Trail Line SVG Overlay -->
          <svg class="ck-cut-svg" id="ck-cut-svg" viewBox="0 0 400 300" preserveAspectRatio="none">
            <line id="ck-cut-line" x1="0" y1="150" x2="0" y2="150" stroke="#ff6b9d" stroke-width="4" stroke-dasharray="6,4" stroke-linecap="round" />
          </svg>

          <!-- 3D Two-Tier Cake Wrapper (Split into Left & Right halves for slice animation) -->
          <div class="ck-cake" id="ck-cake">

            <!-- CANDLES (Top) -->
            <div class="ck-candles">
              <div class="ck-candle"><div class="ck-flame"></div></div>
              <div class="ck-candle"><div class="ck-flame"></div></div>
              <div class="ck-candle"><div class="ck-flame"></div></div>
            </div>

            <!-- LEFT CAKE HALF -->
            <div class="ck-half ck-half-left" id="ck-half-left">
              <div class="ck-tier ck-tier-top">
                <div class="ck-frosting-top"></div>
                <div class="ck-gold-dots"></div>
              </div>
              <div class="ck-tier ck-tier-bottom">
                <div class="ck-frosting-bottom"></div>
                <div class="ck-gold-dots"></div>
              </div>
              <div class="ck-interior"></div>
            </div>

            <!-- RIGHT CAKE HALF -->
            <div class="ck-half ck-half-right" id="ck-half-right">
              <div class="ck-tier ck-tier-top">
                <div class="ck-frosting-top"></div>
                <div class="ck-gold-dots"></div>
              </div>
              <div class="ck-tier ck-tier-bottom">
                <div class="ck-frosting-bottom"></div>
                <div class="ck-gold-dots"></div>
              </div>
              <div class="ck-interior"></div>
            </div>

            <!-- CAKE PLATE SHADOW -->
            <div class="ck-plate"></div>
          </div><!-- /ck-cake -->

        </div><!-- /ck-area -->

        <!-- ✦ INSTRUCTION & POST-CUT REVEAL MESSAGE ✦ -->
        <div class="ck-info-box">
          <p class="ck-instruction" id="ck-instruction">${s.instructionBefore}</p>

          <div class="ck-reveal-card" id="ck-reveal-card">
            <div class="ck-reveal-icon">🍰✨</div>
            <p class="ck-reveal-text">${s.revealMessage}</p>
            
            <button class="ck-next-btn" id="ck-next-btn">
              ${s.nextButtonText}
            </button>
          </div>
        </div>

      </div><!-- /ck-root -->
    `;

    this.container = wrapper;
    this._spawnBgSparkles(wrapper.querySelector('#ck-bg-sparkles'));
    this._setupInteractions(wrapper);
    return wrapper;
  }

  /* ══════════════════════════════════════════
     BACKGROUND SPARKLES
  ══════════════════════════════════════════ */
  _spawnBgSparkles(bg) {
    if (!bg) return;
    for (let i = 0; i < 20; i++) {
      const s = document.createElement('div');
      s.className = 'ck-sparkle';
      s.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation-delay: ${Math.random() * 4}s;
        animation-duration: ${2.5 + Math.random() * 3}s;
      `;
      bg.appendChild(s);
    }
  }

  /* ══════════════════════════════════════════
     DRAG / CUT CAKE INTERACTION
  ══════════════════════════════════════════ */
  _setupInteractions(wrapper) {
    const area = wrapper.querySelector('#ck-area');
    const knife = wrapper.querySelector('#ck-knife');
    const cutLine = wrapper.querySelector('#ck-cut-line');
    const leftHalf = wrapper.querySelector('#ck-half-left');
    const rightHalf = wrapper.querySelector('#ck-half-right');
    const instruction = wrapper.querySelector('#ck-instruction');
    const revealCard = wrapper.querySelector('#ck-reveal-card');
    const nextBtn = wrapper.querySelector('#ck-next-btn');

    let startX = 0;
    let currentX = 0;

    const getPos = (e) => {
      const rect = area.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
        pctX: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      };
    };

    const updateKnife = (pos) => {
      if (this.isSliced) return;
      knife.style.opacity = '1';
      knife.style.left = `${pos.x}px`;
      knife.style.top = `${pos.y}px`;
    };

    const startDrag = (e) => {
      if (this.isSliced) return;
      this.isDragging = true;
      const pos = getPos(e);
      startX = pos.x;
      updateKnife(pos);
      cutLine.setAttribute('x1', pos.x);
      cutLine.setAttribute('y1', 150);
      cutLine.setAttribute('x2', pos.x);
      cutLine.setAttribute('y2', 150);
    };

    const moveDrag = (e) => {
      if (!this.isDragging || this.isSliced) return;
      const pos = getPos(e);
      currentX = pos.x;
      updateKnife(pos);

      // Update cut line SVG
      const minX = Math.min(startX, currentX);
      const maxX = Math.max(startX, currentX);
      cutLine.setAttribute('x1', minX);
      cutLine.setAttribute('x2', maxX);

      // Trail sparkles
      if (Math.random() < 0.3) {
        particles.triggerBurst(e.touches ? e.touches[0].clientX : e.clientX, e.touches ? e.touches[0].clientY : e.clientY, 4, [
          '#FF6B9D', '#D4AF37', '#FFFDF9'
        ]);
      }

      // Check slice progress (drag distance across cake)
      const dist = Math.abs(currentX - startX);
      const areaWidth = area.clientWidth || 350;
      if (dist > areaWidth * 0.4 || pos.pctX > 0.85) {
        this.performSlice(leftHalf, rightHalf, instruction, revealCard, knife);
      }
    };

    const endDrag = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (!this.isSliced) {
        // If clicked or small drag, still trigger slice gracefully!
        this.performSlice(leftHalf, rightHalf, instruction, revealCard, knife);
      }
    };

    // Events
    area.addEventListener('mousedown', startDrag);
    area.addEventListener('mousemove', moveDrag);
    window.addEventListener('mouseup', endDrag);

    area.addEventListener('touchstart', startDrag, { passive: true });
    area.addEventListener('touchmove', moveDrag, { passive: true });
    window.addEventListener('touchend', endDrag);

    // Also support direct click on cake to cut
    area.addEventListener('click', (e) => {
      if (this.isSliced) return;
      this.performSlice(leftHalf, rightHalf, instruction, revealCard, knife);
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.manager.triggerLightSweep(() => {
          this.manager.goToScene(10);
        });
      });
    }
  }

  performSlice(leftHalf, rightHalf, instruction, revealCard, knife) {
    if (this.isSliced) return;
    this.isSliced = true;
    this.isDragging = false;

    // Sound
    sound.playSliceSound();

    // Hide knife cursor
    knife.style.opacity = '0';

    // Animate cake slice separation
    leftHalf.classList.add('ck-sliced-left');
    rightHalf.classList.add('ck-sliced-right');

    // Confetti & Crumb particles
    const rect = this.container.getBoundingClientRect();
    particles.triggerBurst(rect.left + rect.width / 2, rect.top + 260, 75, [
      '#6b1a2e', '#ff6b9d', '#d4af37', '#fffdf9', '#e8a598'
    ]);

    // Update instruction text
    instruction.textContent = CONFIG.scene9.instructionAfter;
    instruction.classList.add('ck-instruction-celebrate');

    // Fade in romantic reveal card
    setTimeout(() => {
      revealCard.classList.add('ck-reveal-active');
    }, 450);
  }

  destroy() {}

  /* ══════════════════════════════════════════
     SCOPED STYLES
  ══════════════════════════════════════════ */
  _injectStyles() {
    if (document.getElementById('ck-styles')) return;
    const style = document.createElement('style');
    style.id = 'ck-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;1,400;1,600&family=Quicksand:wght@600;700&display=swap');

      .ck-root {
        position: relative;
        min-height: 100vh;
        width: 100%;
        max-width: 820px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 2.5rem 1.5rem 3.5rem;
        box-sizing: border-box;
        font-family: 'Quicksand', sans-serif;
      }

      /* ─── BACKGROUND SPARKLES ─── */
      .ck-bg-sparkles {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
      }
      .ck-sparkle {
        position: absolute;
        width: 4px; height: 4px;
        border-radius: 50%;
        background: #d4af37;
        opacity: 0.25;
        animation: ckSparkle var(--dur, 3s) ease-in-out var(--dly, 0s) infinite;
      }
      @keyframes ckSparkle {
        0%, 100% { opacity: 0.1; transform: scale(0.8); }
        50%      { opacity: 0.7; transform: scale(1.6); }
      }

      /* ─── HEADER ─── */
      .ck-header {
        text-align: center;
        margin-bottom: 2rem;
        position: relative;
        z-index: 2;
      }
      .ck-heading {
        font-family: 'Dancing Script', cursive;
        font-size: clamp(2.8rem, 6.5vw, 4.5rem);
        color: #6b1a2e;
        margin: 0 0 0.3rem;
        line-height: 1.1;
        text-shadow: 0 2px 16px rgba(107, 26, 46, 0.15);
      }
      .ck-subtitle {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        font-size: clamp(1.05rem, 2.5vw, 1.25rem);
        color: #9b4a5a;
        margin: 0;
      }

      /* ─── CAKE AREA & SLICING ─── */
      .ck-area {
        position: relative;
        z-index: 2;
        width: 100%;
        max-width: 480px;
        height: 320px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: grab;
        user-select: none;
        touch-action: none;
      }
      .ck-area:active {
        cursor: grabbing;
      }

      /* Knife Cursor */
      .ck-knife {
        position: absolute;
        font-size: 2.5rem;
        pointer-events: none;
        z-index: 20;
        transform: translate(-50%, -50%) rotate(-30deg);
        opacity: 0;
        transition: opacity 0.2s ease;
        filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
      }

      /* SVG Cutting Line */
      .ck-cut-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 15;
      }

      /* Cake Container */
      .ck-cake {
        position: relative;
        width: 320px;
        height: 240px;
        display: flex;
        justify-content: center;
      }

      /* Candles */
      .ck-candles {
        position: absolute;
        top: -10px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        gap: 22px;
        z-index: 10;
      }
      .ck-candle {
        width: 10px;
        height: 36px;
        background: repeating-linear-gradient(45deg, #fff, #fff 4px, #ff6b9d 4px, #ff6b9d 8px);
        border-radius: 4px;
        position: relative;
        box-shadow: 0 2px 5px rgba(0,0,0,0.15);
      }
      .ck-flame {
        position: absolute;
        top: -14px;
        left: 50%;
        transform: translateX(-50%);
        width: 10px; height: 16px;
        background: radial-gradient(ellipse at 50% 80%, #fff 0%, #ffd700 50%, #ff4500 100%);
        border-radius: 50% 50% 35% 35%;
        box-shadow: 0 0 10px #ffd700, 0 0 20px #ff4500;
        animation: ckFlicker 0.6s ease-in-out infinite alternate;
      }
      @keyframes ckFlicker {
        0%   { transform: translateX(-50%) scale(1) rotate(-2deg); }
        100% { transform: translateX(-50%) scale(1.15) rotate(2deg); }
      }

      /* Cake Halves */
      .ck-half {
        position: absolute;
        width: 160px;
        height: 220px;
        bottom: 10px;
        transition: transform 0.8s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.8s ease;
      }
      .ck-half-left {
        left: 0;
        border-top-left-radius: 18px;
      }
      .ck-half-right {
        right: 0;
        border-top-right-radius: 18px;
      }

      /* Slice Separation Animation Classes */
      .ck-sliced-left {
        transform: translateX(-35px) rotate(-6deg);
      }
      .ck-sliced-right {
        transform: translateX(35px) rotate(6deg);
      }

      /* Tiers */
      .ck-tier {
        position: absolute;
        width: 100%;
        background: linear-gradient(135deg, #6b1a2e 0%, #4a1020 100%);
        box-shadow: inset 0 2px 4px rgba(255,255,255,0.2), 0 6px 15px rgba(107,26,46,0.3);
      }
      .ck-tier-top {
        top: 25px;
        height: 85px;
        width: 80%;
      }
      .ck-half-left .ck-tier-top { right: 0; border-radius: 14px 0 0 0; }
      .ck-half-right .ck-tier-top { left: 0; border-radius: 0 14px 0 0; }

      .ck-tier-bottom {
        bottom: 0;
        height: 110px;
        width: 100%;
      }
      .ck-half-left .ck-tier-bottom { border-radius: 18px 0 0 12px; }
      .ck-half-right .ck-tier-bottom { border-radius: 0 18px 12px 0; }

      /* Frosting drips & gold dots */
      .ck-frosting-top, .ck-frosting-bottom {
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 12px;
        background: #f6e6b4;
        border-radius: 10px 10px 4px 4px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.15);
      }
      .ck-gold-dots {
        position: absolute;
        inset: 0;
        background-image: radial-gradient(#d4af37 2px, transparent 2px);
        background-size: 16px 16px;
        opacity: 0.55;
      }

      /* Soft pink interior layer revealed when sliced */
      .ck-interior {
        position: absolute;
        top: 25px;
        bottom: 0;
        width: 8px;
        background: linear-gradient(to bottom, #ffb3c6, #ff8fa3);
        opacity: 0;
        transition: opacity 0.5s ease;
      }
      .ck-half-left .ck-interior { right: 0; }
      .ck-half-right .ck-interior { left: 0; }

      .ck-sliced-left .ck-interior, .ck-sliced-right .ck-interior {
        opacity: 1;
      }

      /* Plate Shadow */
      .ck-plate {
        position: absolute;
        bottom: -5px;
        left: 50%;
        transform: translateX(-50%);
        width: 340px;
        height: 20px;
        background: radial-gradient(ellipse at 50% 50%, rgba(107,26,46,0.3) 0%, transparent 75%);
        border-radius: 50%;
      }

      /* ─── INSTRUCTION & REVEAL CARD ─── */
      .ck-info-box {
        text-align: center;
        margin-top: 1.5rem;
        position: relative;
        z-index: 2;
        width: 100%;
      }
      .ck-instruction {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        font-size: clamp(1.1rem, 2.8vw, 1.35rem);
        color: #6b1a2e;
        margin: 0 0 1.2rem;
        transition: color 0.4s, transform 0.4s;
      }
      .ck-instruction-celebrate {
        color: #c94b8c;
        font-weight: 600;
        transform: scale(1.08);
      }

      /* Reveal Card */
      .ck-reveal-card {
        background: rgba(255, 250, 244, 0.94);
        border: 1.5px solid rgba(107, 26, 46, 0.2);
        border-radius: 22px;
        padding: 1.8rem 1.6rem;
        max-width: 620px;
        margin: 0 auto;
        box-shadow: 0 10px 32px rgba(107, 26, 46, 0.12);
        opacity: 0;
        transform: translateY(25px) scale(0.95);
        pointer-events: none;
        transition: opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1), transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ck-reveal-active {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }
      .ck-reveal-icon {
        font-size: 2.5rem;
        margin-bottom: 0.5rem;
      }
      .ck-reveal-text {
        font-family: 'Cormorant Garamond', serif;
        font-style: italic;
        font-size: clamp(1.05rem, 2.5vw, 1.25rem);
        color: #6b1a2e;
        line-height: 1.7;
        margin: 0 0 1.4rem;
      }
      .ck-next-btn {
        background: linear-gradient(135deg, #6b1a2e 0%, #9b4a5a 100%);
        color: #fff;
        font-family: 'Quicksand', sans-serif;
        font-weight: 700;
        font-size: 1rem;
        padding: 0.75rem 2rem;
        border-radius: 30px;
        border: none;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(107, 26, 46, 0.3);
        transition: transform 0.2s, box-shadow 0.2s;
      }
      .ck-next-btn:hover {
        transform: translateY(-2px) scale(1.04);
        box-shadow: 0 8px 25px rgba(107, 26, 46, 0.45);
      }

      @media (max-width: 520px) {
        .ck-root { padding: 2rem 1rem 3rem; }
        .ck-area { max-width: 320px; height: 260px; }
        .ck-cake { width: 260px; height: 200px; }
        .ck-half { width: 130px; }
        .ck-reveal-card { padding: 1.4rem 1.1rem; }
      }
    `;
    document.head.appendChild(style);
  }
}
