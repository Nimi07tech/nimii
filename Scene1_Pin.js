import { CONFIG } from '../config.js';
import { sound } from '../audio.js';
import { particles } from '../particles.js';

export class Scene1_Pin {
  constructor(manager) {
    this.manager = manager;
    this.container = null;
    this.pinInputs = [];
  }

  render() {
    const s = CONFIG.scene1;
    const wrapper = document.createElement('div');
    wrapper.className = 'scene-wrapper active';
    wrapper.id = 'scene-1';

    wrapper.innerHTML = `
      <div class="scene-pin-container">
        <div class="invitation-card" id="invitation-card">
          <div class="invitation-badge">${s.badge}</div>

          <!-- 3D Metallic Lock -->
          <div class="lock-3d-wrapper" id="lock-icon" tabindex="0" role="button" aria-label="Security Lock">
            <div class="lock-shackle"></div>
            <div class="lock-body">
              <div class="lock-keyhole"></div>
            </div>
          </div>

          <h1 class="invitation-title">${s.title}</h1>
          <p class="invitation-subtitle">${s.subtitle}</p>
          <p class="invitation-instruction">${s.instruction}</p>

          <!-- 6-digit PIN boxes -->
          <div class="pin-boxes-container" id="pin-container">
            ${Array.from({ length: 6 }).map((_, i) => `
              <input 
                type="password" 
                inputmode="numeric" 
                maxlength="1" 
                class="pin-box" 
                data-index="${i}" 
                aria-label="PIN digit ${i + 1}"
                autocomplete="off"
              />
            `).join('')}
          </div>

          <div class="pin-error-text" id="pin-error" role="alert">${s.errorMessage}</div>
        </div>
      </div>
    `;

    this.container = wrapper;
    this.setupInteractions(wrapper);
    return wrapper;
  }

  setupInteractions(wrapper) {
    const inputs = wrapper.querySelectorAll('.pin-box');
    const pinContainer = wrapper.querySelector('#pin-container');
    const lockIcon = wrapper.querySelector('#lock-icon');
    const card = wrapper.querySelector('#invitation-card');
    const errorText = wrapper.querySelector('#pin-error');
    this.pinInputs = Array.from(inputs);

    // Auto-focus first input with slight delay
    setTimeout(() => {
      if (this.pinInputs[0]) this.pinInputs[0].focus();
    }, 600);

    // Interactive 3D lock tilt
    lockIcon.addEventListener('mousemove', (e) => {
      const rect = lockIcon.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      lockIcon.style.transform = `rotateY(${x * 0.4}deg) rotateX(${-y * 0.4}deg) scale(1.08)`;
    });

    lockIcon.addEventListener('mouseleave', () => {
      lockIcon.style.transform = '';
    });

    // Handle typing and auto-advancing
    this.pinInputs.forEach((input, index) => {
      input.addEventListener('input', (e) => {
        errorText.classList.remove('visible');
        pinContainer.classList.remove('error-shake');

        const val = e.target.value;
        if (val) {
          input.classList.add('filled');
          if (index < 5) {
            this.pinInputs[index + 1].focus();
          } else {
            this.validatePin(card, lockIcon, pinContainer, errorText);
          }
        } else {
          input.classList.remove('filled');
        }
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !input.value && index > 0) {
          this.pinInputs[index - 1].focus();
        } else if (e.key === 'Enter') {
          this.validatePin(card, lockIcon, pinContainer, errorText);
        }
      });

      input.addEventListener('paste', (e) => {
        e.preventDefault();
        const pasteData = (e.clipboardData || window.clipboardData).getData('text').trim();
        if (/^\d{6}$/.test(pasteData)) {
          pasteData.split('').forEach((char, idx) => {
            if (this.pinInputs[idx]) {
              this.pinInputs[idx].value = char;
              this.pinInputs[idx].classList.add('filled');
            }
          });
          this.validatePin(card, lockIcon, pinContainer, errorText);
        }
      });
    });
  }

  validatePin(card, lockIcon, pinContainer, errorText) {
    const enteredPin = this.pinInputs.map((input) => input.value).join('');

    if (enteredPin === CONFIG.secretPin) {
      // SUCCESS!
      sound.playLockChime(true);
      lockIcon.classList.add('unlocked');
      
      // Start background romantic music immediately on PIN entry to play from start to end!
      sound.playTrack(0, CONFIG.scene6.songs);

      const rect = lockIcon.getBoundingClientRect();
      particles.triggerBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 45, [
        '#D4AF37', '#FFFDF9', '#E8A598', '#F6E6B4'
      ]);

      setTimeout(() => {
        card.classList.add('card-unfolding');
        this.manager.triggerLightSweep(() => {
          this.manager.goToScene(2);
        });
      }, 700);

    } else if (enteredPin.length === 6) {
      // INCORRECT PIN
      sound.playLockChime(false);
      pinContainer.classList.add('error-shake');
      errorText.classList.add('visible');

      // Clear after shake
      setTimeout(() => {
        this.pinInputs.forEach((inp) => {
          inp.value = '';
          inp.classList.remove('filled');
        });
        if (this.pinInputs[0]) this.pinInputs[0].focus();
      }, 700);
    }
  }

  destroy() {
    this.pinInputs = [];
  }
}
