/**
 * ===================================================================
 * BACKGROUND & BURST PARTICLE ENGINE
 * ===================================================================
 * Provides:
 * 1. Warm golden starfield & bokeh particles with parallax
 * 2. Floating glowing hearts & delicate rose petals
 * 3. Burst emitters for Balloon pops, Heart collections, and Cake finale
 */

class ParticleEngine {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.bursts = [];
    this.mouseX = window.innerWidth / 2;
    this.mouseY = window.innerHeight / 2;
    this.targetMouseX = this.mouseX;
    this.targetMouseY = this.mouseY;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.animationId = null;
    this.isRunning = false;
    this.theme = 'gold'; // 'gold', 'burgundy', 'petals', 'stars'
  }

  init(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext('2d');
    this.resize();

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.targetMouseX = e.clientX;
      this.targetMouseY = e.clientY;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stop();
      } else {
        this.start();
      }
    });

    this.createAmbientParticles();
    this.start();
  }

  resize() {
    if (!this.canvas) return;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.scale(dpr, dpr);
  }

  setTheme(theme) {
    this.theme = theme;
  }

  createAmbientParticles() {
    this.particles = [];
    const count = Math.min(Math.floor(window.innerWidth / 18), 70);

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: -Math.random() * 0.5 - 0.2, // Gentle upward drift
        alpha: Math.random() * 0.7 + 0.2,
        pulseSpeed: Math.random() * 0.02 + 0.01,
        pulseVal: Math.random() * Math.PI,
        type: Math.random() > 0.6 ? 'heart' : Math.random() > 0.5 ? 'petal' : 'star',
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
      });
    }
  }

  triggerBurst(x, y, count = 35, colors = ['#D4AF37', '#E8A598', '#C53050', '#FFF']) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      this.bursts.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        gravity: 0.15,
        size: Math.random() * 5 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: Math.random() * 0.02 + 0.015,
        type: Math.random() > 0.5 ? 'heart' : 'sparkle',
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.1,
      });
    }
  }

  drawHeart(ctx, x, y, size, color, alpha, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    // Left curve
    ctx.bezierCurveTo(-size / 2, -topCurveHeight, -size, size / 3, 0, size);
    // Right curve
    ctx.bezierCurveTo(size, size / 3, size / 2, -topCurveHeight, 0, topCurveHeight);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawPetal(ctx, x, y, size, alpha, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = '#E8A598';
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.7));
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 1.5, size * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawStar(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.shadowBlur = 10;
    ctx.shadowColor = color;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  animate() {
    if (!this.isRunning) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // Smooth mouse interpolation
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;
    const parallaxX = (this.mouseX - this.width / 2) * 0.02;
    const parallaxY = (this.mouseY - this.height / 2) * 0.02;

    // Draw ambient particles
    for (let p of this.particles) {
      p.x += p.speedX;
      p.y += p.speedY;
      p.pulseVal += p.pulseSpeed;
      p.rotation += p.rotSpeed;

      const currentAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulseVal));

      // Wrap around screen
      if (p.y < -20) p.y = this.height + 20;
      if (p.x < -20) p.x = this.width + 20;
      if (p.x > this.width + 20) p.x = -20;

      const drawX = p.x + parallaxX;
      const drawY = p.y + parallaxY;

      if (p.type === 'heart') {
        this.drawHeart(this.ctx, drawX, drawY, p.size * 2, '#D4AF37', currentAlpha * 0.8, p.rotation);
      } else if (p.type === 'petal') {
        this.drawPetal(this.ctx, drawX, drawY, p.size * 1.8, currentAlpha, p.rotation);
      } else {
        this.drawStar(this.ctx, drawX, drawY, p.size, '#F5EBE1', currentAlpha);
      }
    }

    // Draw burst particles
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += b.gravity;
      b.alpha -= b.decay;
      b.rotation += b.rotSpeed;

      if (b.alpha <= 0) {
        this.bursts.splice(i, 1);
        continue;
      }

      if (b.type === 'heart') {
        this.drawHeart(this.ctx, b.x, b.y, b.size * 2, b.color, b.alpha, b.rotation);
      } else {
        this.drawStar(this.ctx, b.x, b.y, b.size, b.color, b.alpha);
      }
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  start() {
    if (!this.isRunning) {
      this.isRunning = true;
      this.animate();
    }
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
}

export const particles = new ParticleEngine();
