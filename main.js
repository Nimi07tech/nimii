import './styles/main.css';
import './styles/scenes.css';
import { particles } from './particles.js';
import { threeEngine } from './threeEngine.js';
import { SceneManager } from './scenes/SceneManager.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Three.js 3D Background Engine
  threeEngine.init();

  // Initialize 2D Canvas particles
  const canvas = document.getElementById('particle-canvas');
  if (canvas) {
    particles.init(canvas);
  }

  // Initialize Scene Manager
  const manager = new SceneManager();
  manager.goToScene(1);

  // Global escape key to close active modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activeModal = document.querySelector('.modal-overlay.active');
      if (activeModal) {
        activeModal.classList.remove('active');
      }
    }
  });
});
