import * as THREE from 'three';

class ThreeBackgroundEngine {
  constructor() {
    this.container = null;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.hearts = [];
    this.petals = [];
    this.starPoints = null;
    this.mainHeroHeart = null;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.targetCameraZ = 15;
    this.activeSceneNum = 1;
    this.animId = null;
    this.clock = new THREE.Clock();
  }

  init() {
    // Create container canvas element behind scene viewport
    this.container = document.createElement('div');
    this.container.id = 'three-canvas-container';
    this.container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 1;
      overflow: hidden;
    `;
    document.body.prepend(this.container);

    const width = window.innerWidth;
    const height = window.innerHeight;

    // 1. Scene
    this.scene = new THREE.Scene();

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    this.camera.position.set(0, 0, 15);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // 4. Lighting
    this.setupLighting();

    // 5. 3D Geometries & Objects (Multi-depth Z Layers)
    this.createHeroHeart();
    this.createFloatingHearts(18);
    this.createFallingPetals(30);
    this.createStarfield(150);

    // 6. Events
    window.addEventListener('resize', () => this.onWindowResize());
    window.addEventListener('mousemove', (e) => {
      this.targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      this.targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    // 7. Start render loop
    this.animate();
  }

  /* ══════════════════════════════════════════
     LIGHTING SYSTEM
  ══════════════════════════════════════════ */
  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffb3c6, 0.75);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff5e6, 1.9);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    this.scene.add(dirLight);

    const pointLight = new THREE.PointLight(0xff6b9d, 2.8, 30);
    pointLight.position.set(-4, -2, 5);
    this.scene.add(pointLight);

    const goldLight = new THREE.PointLight(0xd4af37, 2.2, 25);
    goldLight.position.set(4, 3, 4);
    this.scene.add(goldLight);
  }

  /* ══════════════════════════════════════════
     CREATE 3D HEART GEOMETRY
  ══════════════════════════════════════════ */
  createHeartGeometry(scale = 1) {
    const shape = new THREE.Shape();
    const x = 0, y = 0;
    shape.moveTo(x + 0.25, y + 0.25);
    shape.bezierCurveTo(x + 0.25, y + 0.25, x + 0.2, y, x, y);
    shape.bezierCurveTo(x - 0.3, y, x - 0.3, y + 0.35, x - 0.3, y + 0.35);
    shape.bezierCurveTo(x - 0.3, y + 0.55, x - 0.1, y + 0.77, x + 0.25, y + 1.0);
    shape.bezierCurveTo(x + 0.6, y + 0.77, x + 0.8, y + 0.55, x + 0.8, y + 0.35);
    shape.bezierCurveTo(x + 0.8, y + 0.35, x + 0.8, y, x + 0.5, y);
    shape.bezierCurveTo(x + 0.35, y, x + 0.25, y + 0.25, x + 0.25, y + 0.25);

    const extrudeSettings = {
      depth: 0.2,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 2,
      bevelSize: 0.08,
      bevelThickness: 0.08
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.center();
    geometry.scale(scale, scale, scale);
    return geometry;
  }

  /* ══════════════════════════════════════════
     HERO 3D HEART (Main focal point)
  ══════════════════════════════════════════ */
  createHeroHeart() {
    const geo = this.createHeartGeometry(2.4);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xc9184a,
      roughness: 0.18,
      metalness: 0.65,
      emissive: 0x590d22,
      emissiveIntensity: 0.45
    });

    this.mainHeroHeart = new THREE.Mesh(geo, mat);
    this.mainHeroHeart.position.set(0, 0, -2);
    this.scene.add(this.mainHeroHeart);
  }

  /* ══════════════════════════════════════════
     FLOATING 3D HEARTS (Distributed across Z-Depths)
  ══════════════════════════════════════════ */
  createFloatingHearts(count = 18) {
    const colors = [0xff4d6d, 0xc9184a, 0xd4af37, 0xff758f, 0xff8fa3];

    for (let i = 0; i < count; i++) {
      const scale = 0.35 + Math.random() * 0.75;
      const geo = this.createHeartGeometry(scale);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const mat = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.2,
        metalness: 0.5,
        transparent: true,
        opacity: 0.85
      });

      const mesh = new THREE.Mesh(geo, mat);
      
      // Z-Depths: Foreground (Z: 5..8), Midground (Z: -2..3), Background (Z: -12..-5)
      const zDepth = (i % 3 === 0) ? (5 + Math.random() * 3) : (i % 2 === 0) ? (-2 + Math.random() * 5) : (-12 + Math.random() * 7);

      mesh.position.set(
        (Math.random() - 0.5) * 24,
        (Math.random() - 0.5) * 16,
        zDepth
      );

      mesh.userData = {
        baseY: mesh.position.y,
        speedY: 0.004 + Math.random() * 0.012,
        rotSpeedX: (Math.random() - 0.5) * 0.015,
        rotSpeedY: (Math.random() - 0.5) * 0.015,
        floatPhase: Math.random() * Math.PI * 2
      };

      this.scene.add(mesh);
      this.hearts.push(mesh);
    }
  }

  /* ══════════════════════════════════════════
     3D FALLING ROSE PETALS (Foreground to Background)
  ══════════════════════════════════════════ */
  createFallingPetals(count = 30) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.2, 0.4, 0.4, 0);
    shape.quadraticCurveTo(0.2, -0.4, 0, 0);

    const geo = new THREE.ShapeGeometry(shape);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xd90429,
      roughness: 0.35,
      metalness: 0.1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78
    });

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      const scale = 0.45 + Math.random() * 0.75;
      mesh.scale.set(scale, scale, scale);

      const zDepth = (i % 4 === 0) ? (6 + Math.random() * 4) : (-10 + Math.random() * 14);

      mesh.position.set(
        (Math.random() - 0.5) * 26,
        Math.random() * 20 - 5,
        zDepth
      );

      mesh.userData = {
        fallSpeed: 0.01 + Math.random() * 0.02,
        swaySpeed: 0.01 + Math.random() * 0.02,
        swayPhase: Math.random() * Math.PI * 2,
        rotX: (Math.random() - 0.5) * 0.035,
        rotY: (Math.random() - 0.5) * 0.035
      };

      this.scene.add(mesh);
      this.petals.push(mesh);
    }
  }

  /* ══════════════════════════════════════════
     3D GLOWING STARFIELD PARTICLES
  ══════════════════════════════════════════ */
  createStarfield(count = 150) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 25;
      scales[i]            = Math.random() * 1.5 + 0.5;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    const mat = new THREE.PointsMaterial({
      color: 0xfff5e6,
      size: 0.16,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });

    this.starPoints = new THREE.Points(geo, mat);
    this.scene.add(this.starPoints);
  }

  /* ══════════════════════════════════════════
     SCENE ADAPTATION & CINEMATIC CAMERA DOLLY
  ══════════════════════════════════════════ */
  onSceneChange(sceneNum) {
    this.activeSceneNum = sceneNum;

    // Smooth camera dolly depth per scene
    this.targetCameraZ = 13 + (sceneNum % 3) * 1.5;

    if (!this.mainHeroHeart) return;

    if (sceneNum === 1 || sceneNum === 2) {
      // Hero / Reveal: Show main hero 3D heart front and center
      this.mainHeroHeart.visible = true;
      this.mainHeroHeart.scale.set(2.4, 2.4, 2.4);
      this.mainHeroHeart.position.set(0, 0, -2);
    } else if (sceneNum === 10) {
      // Grand Ending: Giant glowing 3D heart
      this.mainHeroHeart.visible = true;
      this.mainHeroHeart.scale.set(3.4, 3.4, 3.4);
      this.mainHeroHeart.position.set(0, 1, -1);
    } else {
      // Background floating mode
      this.mainHeroHeart.visible = false;
    }
  }

  /* ══════════════════════════════════════════
     ANIMATION LOOP
  ══════════════════════════════════════════ */
  animate() {
    this.animId = requestAnimationFrame(() => this.animate());

    const elapsed = this.clock.getElapsedTime();

    // 1. Mouse Parallax & Camera Smooth Dolly
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.04;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.04;

    this.camera.position.x = this.mouseX * 1.6;
    this.camera.position.y = -this.mouseY * 1.6;
    this.camera.position.z += (this.targetCameraZ - this.camera.position.z) * 0.03;
    this.camera.lookAt(0, 0, 0);

    // 2. Animate Hero Heart with subtle heartbeat pulse
    if (this.mainHeroHeart && this.mainHeroHeart.visible) {
      const pulse = 1 + Math.sin(elapsed * 3) * 0.04;
      this.mainHeroHeart.rotation.y = Math.sin(elapsed * 0.8) * 0.25;
      this.mainHeroHeart.rotation.x = Math.cos(elapsed * 0.6) * 0.15;
      this.mainHeroHeart.position.y = Math.sin(elapsed * 1.5) * 0.3;
      this.mainHeroHeart.scale.setScalar(
        (this.activeSceneNum === 10 ? 3.4 : 2.4) * pulse
      );
    }

    // 3. Animate Floating Hearts across depths
    this.hearts.forEach((h) => {
      h.userData.floatPhase += 0.015;
      h.position.y += Math.sin(h.userData.floatPhase) * 0.006;
      h.rotation.x += h.userData.rotSpeedX;
      h.rotation.y += h.userData.rotSpeedY;
    });

    // 4. Animate Falling Rose Petals
    this.petals.forEach((p) => {
      p.userData.swayPhase += p.userData.swaySpeed;
      p.position.y -= p.userData.fallSpeed;
      p.position.x += Math.sin(p.userData.swayPhase) * 0.018;
      p.rotation.x += p.userData.rotX;
      p.rotation.z += p.userData.rotY;

      // Wrap top
      if (p.position.y < -13) {
        p.position.y = 13;
        p.position.x = (Math.random() - 0.5) * 26;
      }
    });

    // 5. Animate Starfield
    if (this.starPoints) {
      this.starPoints.rotation.y = elapsed * 0.02;
    }

    this.renderer.render(this.scene, this.camera);
  }

  onWindowResize() {
    if (!this.renderer || !this.camera) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}

export const threeEngine = new ThreeBackgroundEngine();
