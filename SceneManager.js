import { sound } from '../audio.js';
import { CONFIG } from '../config.js';
import { threeEngine } from '../threeEngine.js';
import { Scene1_Pin } from './Scene1_Pin.js';
import { Scene2_Reveal } from './Scene2_Reveal.js';
import { Scene3_Balloons } from './Scene3_Balloons.js';
import { Scene4_Gallery } from './Scene4_Gallery.js';
import { Scene5_Letters } from './Scene5_Letters.js';
import { Scene6_Music } from './Scene6_Music.js';
import { Scene7_Canteen } from './Scene7_Canteen.js';
import { Scene8_HeartGame } from './Scene8_HeartGame.js';
import { Scene9_Cake } from './Scene9_Cake.js';
import { Scene10_Ending } from './Scene10_Ending.js';

export class SceneManager {
  constructor() {
    this.currentSceneIndex = 1;
    this.currentSceneInstance = null;
    this.viewport = document.getElementById('scene-viewport');
    this.lightSweepEl = document.getElementById('light-sweep-overlay');
    this.progressDotsEl = document.getElementById('progress-dots');
    this.hudBackBtn = document.getElementById('hud-back-btn');
    this.hudMusicBtn = document.getElementById('hud-music-btn');

    this.sceneMap = {
      1: Scene1_Pin,
      2: Scene2_Reveal,
      3: Scene3_Balloons,
      4: Scene4_Gallery,
      5: Scene5_Letters,
      6: Scene6_Music,
      7: Scene7_Canteen,
      8: Scene8_HeartGame,
      9: Scene9_Cake,
      10: Scene10_Ending,
    };

    this.setupHUD();
    this.buildProgressDots();
  }

  setupHUD() {
    if (this.hudBackBtn) {
      this.hudBackBtn.addEventListener('click', () => {
        if (this.currentSceneIndex > 1) {
          this.triggerLightSweep(() => {
            this.goToScene(this.currentSceneIndex - 1);
          });
        }
      });
    }

    if (this.hudMusicBtn) {
      this.hudMusicBtn.addEventListener('click', () => {
        sound.togglePlay(CONFIG.scene6.songs);
      });

      sound.onPlayStateChange((isPlaying) => {
        this.hudMusicBtn.innerHTML = isPlaying ? '🎵 Pause Music' : '🎵 Play Music';
      });
    }
  }

  buildProgressDots() {
    if (!this.progressDotsEl) return;
    this.progressDotsEl.innerHTML = '';
    for (let i = 1; i <= 10; i++) {
      const dot = document.createElement('div');
      dot.className = `progress-dot ${i === 1 ? 'active' : ''}`;
      dot.setAttribute('data-scene', i);
      this.progressDotsEl.appendChild(dot);
    }
  }

  updateProgressDots() {
    if (!this.progressDotsEl) return;
    const dots = this.progressDotsEl.querySelectorAll('.progress-dot');
    dots.forEach((dot, idx) => {
      const sceneNum = idx + 1;
      dot.classList.toggle('active', sceneNum === this.currentSceneIndex);
      dot.classList.toggle('completed', sceneNum < this.currentSceneIndex);
    });

    // Hide Back button on Scene 1
    if (this.hudBackBtn) {
      this.hudBackBtn.style.display = this.currentSceneIndex > 1 ? 'inline-flex' : 'none';
    }
  }

  triggerLightSweep(callback) {
    if (!this.lightSweepEl) {
      if (callback) callback();
      return;
    }
    this.lightSweepEl.classList.add('active');
    setTimeout(() => {
      if (callback) callback();
      setTimeout(() => {
        this.lightSweepEl.classList.remove('active');
      }, 350);
    }, 450);
  }

  goToScene(sceneNumber) {
    if (!this.sceneMap[sceneNumber]) return;

    // Destroy previous scene instance cleanly
    if (this.currentSceneInstance && typeof this.currentSceneInstance.destroy === 'function') {
      this.currentSceneInstance.destroy();
    }
    // Remove old scroll listener
    if (this._scrollWrapper && this._scrollHandler) {
      this._scrollWrapper.removeEventListener('wheel', this._scrollHandler);
      this._scrollWrapper.removeEventListener('touchstart', this._touchStartHandler);
      this._scrollWrapper.removeEventListener('touchend', this._touchEndHandler);
    }

    this.viewport.innerHTML = '';
    this.currentSceneIndex = sceneNumber;
    this.updateProgressDots();

    // Notify 3D engine of scene transition
    if (threeEngine && typeof threeEngine.onSceneChange === 'function') {
      threeEngine.onSceneChange(sceneNumber);
    }

    // Instantiate and render new scene
    const SceneClass = this.sceneMap[sceneNumber];
    this.currentSceneInstance = new SceneClass(this);
    const sceneElement = this.currentSceneInstance.render();
    this.viewport.appendChild(sceneElement);

    // Attach scroll-to-next on scenes that have a next scene (1-9), skip scenes
    // that need explicit in-scene interaction before advancing (1 = pin, 8 = game, 9 = cake)
    const noAutoScroll = new Set([1, 8, 9]);
    if (!noAutoScroll.has(sceneNumber) && sceneNumber < 10) {
      this._attachScrollNext(sceneElement, sceneNumber + 1);
    }
  }

  _attachScrollNext(wrapper, nextScene) {
    this._scrollWrapper = wrapper;
    let triggered = false;
    let touchStartY = 0;

    const goNext = () => {
      if (triggered) return;
      // Don't fire if a modal is open
      if (wrapper.querySelector('.modal-overlay.active')) return;
      triggered = true;
      this.triggerLightSweep(() => this.goToScene(nextScene));
    };

    this._scrollHandler = (e) => {
      const atBottom = wrapper.scrollTop + wrapper.clientHeight >= wrapper.scrollHeight - 30;
      // Require a more deliberate scroll gesture (deltaY > 50) rather than any minor scroll
      if (e.deltaY > 50 && atBottom) goNext();
    };

    this._touchStartHandler = (e) => { touchStartY = e.touches[0].clientY; };
    this._touchEndHandler = (e) => {
      const deltaY = touchStartY - e.changedTouches[0].clientY;
      const atBottom = wrapper.scrollTop + wrapper.clientHeight >= wrapper.scrollHeight - 30;
      // Increase swipe threshold from 60 to 120 for a less sensitive, more deliberate swipe
      if (deltaY > 120 && atBottom) goNext();
    };

    wrapper.addEventListener('wheel', this._scrollHandler, { passive: true });
    wrapper.addEventListener('touchstart', this._touchStartHandler, { passive: true });
    wrapper.addEventListener('touchend', this._touchEndHandler, { passive: true });
  }
}
