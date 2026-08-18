/**
 * High-Density 3D WebGL Engine (60,000 Particles)
 * Subtle Poetic Backlit Translucency on 3D Polaroid Photo Card (Crystal Clear Content + Gentle Non-Bleaching Glow)
 */
import * as THREE from 'three';
import { Formations } from './Formations.js';
import { getStoryForParticle, getRandomStory } from '../data/stories.js';

class RealisticMeteorSystem {
  constructor(scene, glowTexture) {
    this.scene = scene;
    this.glowTexture = glowTexture;
    this.meteors = [];
    this.maxMeteors = 4;
    this.lastSpawnTime = 0;
    this.nextSpawnInterval = 2800;
  }

  spawn() {
    const isFromRight = Math.random() > 0.5;
    
    const startX = isFromRight ? (950 + Math.random() * 900) : (-950 - Math.random() * 900);
    const startY = 650 + Math.random() * 450;
    const startZ = -1600 - Math.random() * 1100;

    const angle = isFromRight
      ? Math.PI * 0.85 + (Math.random() - 0.5) * 0.1
      : Math.PI * 0.15 + (Math.random() - 0.5) * 0.1;

    const speed = 7.5 + Math.random() * 4.0;
    const vx = Math.cos(angle) * speed;
    const vy = -Math.sin(angle) * speed * 0.45;
    const vz = (Math.random() - 0.5) * 2;
    const maxLife = Math.floor(130 + Math.random() * 70);
    const trailSegments = 16;
    const trailLength = 280 + Math.random() * 180;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array((trailSegments + 1) * 3);
    const colors = new Float32Array((trailSegments + 1) * 3);

    const baseHues = [0.12, 0.55, 0.85, 0.15];
    const meteorHue = baseHues[Math.floor(Math.random() * baseHues.length)];

    for (let j = 0; j <= trailSegments; j++) {
      const j3 = j * 3;
      positions[j3] = startX;
      positions[j3 + 1] = startY;
      positions[j3 + 2] = startZ;

      const tRatio = j / trailSegments;
      const col = new THREE.Color();
      if (tRatio < 0.15) {
        col.setRGB(1.0, 1.0, 0.96);
      } else {
        col.setHSL(meteorHue, 0.9, (1.0 - tRatio) * 0.8);
      }
      colors[j3] = col.r;
      colors[j3 + 1] = col.g;
      colors[j3 + 2] = col.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending
    });
    const line = new THREE.Line(geometry, lineMat);
    this.scene.add(line);

    const headMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: 0xffffff,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.0
    });
    const headSprite = new THREE.Sprite(headMat);
    headSprite.scale.set(70, 70, 1);
    headSprite.position.set(startX, startY, startZ);
    this.scene.add(headSprite);

    this.meteors.push({
      line,
      geometry,
      lineMat,
      headSprite,
      headMat,
      x: startX,
      y: startY,
      z: startZ,
      vx,
      vy,
      vz,
      speed,
      trailSegments,
      trailLength,
      meteorHue,
      life: 0,
      maxLife
    });
  }

  update() {
    const now = Date.now();
    if (now - this.lastSpawnTime > this.nextSpawnInterval) {
      if (this.meteors.length < this.maxMeteors) {
        this.spawn();
        if (Math.random() < 0.2) {
          setTimeout(() => this.spawn(), 400);
        }
      }
      this.lastSpawnTime = now;
      this.nextSpawnInterval = 2600 + Math.random() * 3400;
    }

    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.life++;

      m.x += m.vx;
      m.y += m.vy;
      m.z += m.vz;

      const progress = m.life / m.maxLife;
      const intensity = Math.pow(Math.sin(progress * Math.PI), 1.6);

      m.lineMat.opacity = intensity * 0.95;
      m.headMat.opacity = intensity * 0.98;
      const headScale = (45 + intensity * 50);
      m.headSprite.scale.set(headScale, headScale, 1);
      m.headSprite.position.set(m.x, m.y, m.z);

      const speedMag = Math.hypot(m.vx, m.vy, m.vz);
      const dirX = m.vx / speedMag;
      const dirY = m.vy / speedMag;
      const dirZ = m.vz / speedMag;

      const posArray = m.geometry.attributes.position.array;
      const colArray = m.geometry.attributes.color.array;

      for (let j = 0; j <= m.trailSegments; j++) {
        const j3 = j * 3;
        const distRatio = Math.pow(j / m.trailSegments, 1.4);
        const segmentDist = distRatio * m.trailLength * intensity;

        posArray[j3] = m.x - dirX * segmentDist;
        posArray[j3 + 1] = m.y - dirY * segmentDist;
        posArray[j3 + 2] = m.z - dirZ * segmentDist;

        const tRatio = j / m.trailSegments;
        const col = new THREE.Color();
        if (tRatio < 0.12) {
          col.setRGB(1.0, 1.0, 0.98);
        } else {
          const fade = Math.max(0, (1.0 - tRatio) * intensity);
          col.setHSL(m.meteorHue, 0.9, fade * 0.75);
        }
        colArray[j3] = col.r;
        colArray[j3 + 1] = col.g;
        colArray[j3 + 2] = col.b;
      }

      m.geometry.attributes.position.needsUpdate = true;
      m.geometry.attributes.color.needsUpdate = true;

      if (m.life >= m.maxLife) {
        this.scene.remove(m.line);
        this.scene.remove(m.headSprite);
        m.geometry.dispose();
        m.lineMat.dispose();
        m.headMat.dispose();
        this.meteors.splice(i, 1);
      }
    }
  }
}

/**
 * 3D Flying Magpies System
 */
class FlyingMagpieFlockSystem {
  constructor(scene, glowTexture) {
    this.scene = scene;
    this.glowTexture = glowTexture;
    this.magpies = [];
    this.perchedBirds = [];
  }

  spawnMagpie(startX, startY, startZ, targetX, targetY, targetZ) {
    const group = new THREE.Group();
    group.position.set(startX, startY, startZ);

    const bodyMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: 0x67e8f9,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95
    });
    const bodySprite = new THREE.Sprite(bodyMat);
    bodySprite.scale.set(22, 22, 1);
    group.add(bodySprite);

    const wingLeftMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: 0xffd700,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.85
    });
    const wingLeft = new THREE.Sprite(wingLeftMat);
    wingLeft.scale.set(16, 8, 1);
    wingLeft.position.set(-10, 4, 0);
    group.add(wingLeft);

    const wingRightMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: 0xffd700,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.85
    });
    const wingRight = new THREE.Sprite(wingRightMat);
    wingRight.scale.set(16, 8, 1);
    wingRight.position.set(10, 4, 0);
    group.add(wingRight);

    this.scene.add(group);

    const midX = (startX + targetX) * 0.5 + (Math.random() - 0.5) * 60;
    const midY = Math.max(startY, targetY) + 70 + Math.random() * 40;
    const midZ = (startZ + targetZ) * 0.5 + (Math.random() - 0.5) * 60;

    this.magpies.push({
      group,
      wingLeft,
      wingRight,
      p0: { x: startX, y: startY, z: startZ },
      p1: { x: midX, y: midY, z: midZ },
      p2: { x: targetX, y: targetY, z: targetZ },
      progress: 0,
      speed: 0.016 + Math.random() * 0.008,
      wingPhase: Math.random() * Math.PI * 2
    });
  }

  update() {
    for (let i = this.magpies.length - 1; i >= 0; i--) {
      const b = this.magpies[i];
      b.progress += b.speed;
      b.wingPhase += 0.35;

      const flap = Math.sin(b.wingPhase) * 6;
      b.wingLeft.position.y = 4 + flap;
      b.wingRight.position.y = 4 + flap;

      const t = Math.min(1.0, b.progress);
      const omt = 1 - t;
      const x = omt * omt * b.p0.x + 2 * omt * t * b.p1.x + t * t * b.p2.x;
      const y = omt * omt * b.p0.y + 2 * omt * t * b.p1.y + t * t * b.p2.y;
      const z = omt * omt * b.p0.z + 2 * omt * t * b.p1.z + t * t * b.p2.z;

      b.group.position.set(x, y, z);

      if (b.progress >= 1.0) {
        b.wingLeft.position.y = 2;
        b.wingRight.position.y = 2;
        b.group.scale.set(0.8, 0.8, 0.8);
        this.perchedBirds.push(b.group);
        this.magpies.splice(i, 1);
      }
    }
  }

  clear() {
    this.magpies.forEach(b => this.scene.remove(b.group));
    this.perchedBirds.forEach(g => this.scene.remove(g));
    this.magpies = [];
    this.perchedBirds = [];
  }
}

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.count = 60000;

    this.currentMode = 'bridge';
    this.customText = '七夕快乐';

    this.currentPositions = new Float32Array(this.count * 3);
    this.targetPositions = new Float32Array(this.count * 3);
    this.currentColors = new Float32Array(this.count * 3);
    this.targetColors = new Float32Array(this.count * 3);

    // Mouse Drag 3D Orbit Control State
    this.isDragging = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.pointerDownTime = 0;
    this.dragDistance = 0;
    this.previousMousePosition = { x: 0, y: 0 };
    this.rotationVelocity = { x: 0, y: 0.0008 };

    // WASD Keyboard Navigation Keys
    this.keys = {
      w: false,
      s: false,
      a: false,
      d: false,
      arrowup: false,
      arrowdown: false,
      arrowleft: false,
      arrowright: false
    };

    // Camera Navigation Distance & Angle
    this.cameraDistance = 680;
    this.cameraAngleY = 0;

    // Interactive Gameplay States
    this.isAutoTourActive = false;
    this.tourStartTime = 0;
    this.isGameModeActive = false;
    this.magpieCount = 0;

    // 3D Floating Polaroid Mesh Group
    this.polaroidGroup = null;

    // Reunion Walking Animation Progress (0.0 -> 1.0)
    this.reunionProgress = 0.0;
    this.isReunionAnimating = true;

    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.raycaster = new THREE.Raycaster();
    this.raycaster.params.Points.threshold = 7;

    this.config = {
      speed: 0.026,
      damping: 0.95
    };

    this.hoveredParticleIndex = -1;
    this.onSparkCallback = null;
    this.onStoryClickCallback = null;
    this.onGameProgressCallback = null;
    this.onFlightKeyCallback = null;

    this.initThree();
    this.createVolumetricCentralStar();
    this.createMulticolorNebulaMistClouds();
    this.initParticles();
    this.meteorSystem = new RealisticMeteorSystem(this.scene, this.createSeamlessVolumetricGlowTexture());
    this.magpieFlock = new FlyingMagpieFlockSystem(this.scene, this.createSeamlessVolumetricGlowTexture());
    this.bindEvents();
    this.applyFormation(this.currentMode);

    this.render();
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05060b);
    this.scene.fog = new THREE.FogExp2(0x05060b, 0.00045);

    this.camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      1,
      4500
    );
    this.camera.position.set(0, 20, 680);
    this.camera.lookAt(0, 20, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);
  }

  createVolumetricCentralStar() {
    const starGroup = new THREE.Group();
    starGroup.position.set(0, -10, 0);

    const glowTexture = this.createSeamlessVolumetricGlowTexture();

    const coreMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xfffdf0,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      depthTest: false
    });
    this.coreSprite = new THREE.Sprite(coreMat);
    this.coreSprite.scale.set(190, 190, 1);
    this.coreSprite.renderOrder = -1;
    starGroup.add(this.coreSprite);

    const midMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xfff2cc,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      depthTest: false
    });
    this.midSprite = new THREE.Sprite(midMat);
    this.midSprite.scale.set(360, 360, 1);
    this.midSprite.renderOrder = -1;
    starGroup.add(this.midSprite);

    const outerMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffe599,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.30,
      depthWrite: false,
      depthTest: false
    });
    this.outerSprite = new THREE.Sprite(outerMat);
    this.outerSprite.scale.set(600, 600, 1);
    this.outerSprite.renderOrder = -1;
    starGroup.add(this.outerSprite);

    this.centralStarGroup = starGroup;
    this.centralStarGroup.renderOrder = -1;
    this.particleGroup.add(starGroup);
  }

  createMulticolorNebulaMistClouds() {
    this.nebulaMistGroup = new THREE.Group();
    this.nebulaMistGroup.position.set(0, -10, 0);

    const cloudTexture = this.createSeamlessVolumetricGlowTexture();

    const cloudConfigs = [
      { color: 0xe63946, pos: [-120, 30, -50], scale: 480, opacity: 0.28 },
      { color: 0x9b51e0, pos: [0, 10, 0], scale: 600, opacity: 0.32 },
      { color: 0x4fc3f7, pos: [140, -20, -60], scale: 500, opacity: 0.25 },
      { color: 0xffd700, pos: [-60, -30, 40], scale: 450, opacity: 0.22 },
      { color: 0xec407a, pos: [90, 40, 30], scale: 480, opacity: 0.28 }
    ];

    this.mistSprites = [];

    cloudConfigs.forEach((cfg) => {
      const mat = new THREE.SpriteMaterial({
        map: cloudTexture,
        color: cfg.color,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
        depthTest: false
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(...cfg.pos);
      sprite.scale.set(cfg.scale, cfg.scale, 1);
      sprite.renderOrder = -2;

      sprite.userData = {
        baseScale: cfg.scale,
        baseOpacity: cfg.opacity
      };

      this.mistSprites.push(sprite);
      this.nebulaMistGroup.add(sprite);
    });

    this.nebulaMistGroup.renderOrder = -2;
    this.particleGroup.add(this.nebulaMistGroup);
  }

  createSeamlessVolumetricGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    const imgData = ctx.createImageData(128, 128);
    const data = imgData.data;

    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const dx = (x - 64) / 64;
        const dy = (y - 64) / 64;
        const dist = Math.sqrt(dx * dx + dy * dy);

        let alpha = 0;
        if (dist < 1.0) {
          const v = 1.0 - dist;
          alpha = Math.pow(v, 2.6);
        }

        const idx = (y * 128 + x) * 4;
        data[idx] = 255;
        data[idx + 1] = 255;
        data[idx + 2] = 245;
        data[idx + 3] = Math.floor(alpha * 255);
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return new THREE.CanvasTexture(canvas);
  }

  initParticles() {
    this.geometry = new THREE.BufferGeometry();

    for (let i = 0; i < this.count * 3; i++) {
      this.currentPositions[i] = (Math.random() - 0.5) * 800;
      this.targetPositions[i] = this.currentPositions[i];
      this.currentColors[i] = 1.0;
      this.targetColors[i] = 1.0;
    }

    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.currentPositions, 3)
    );
    this.geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(this.currentColors, 3)
    );

    this.material = new THREE.PointsMaterial({
      size: 2.3,
      sizeAttenuation: true,
      map: this.createSeamlessVolumetricGlowTexture(),
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      transparent: true,
      opacity: 0.95
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.renderOrder = 1;
    this.particleGroup.add(this.points);
  }

  /**
   * Set and Render 3D Polaroid with Subtle, Poetic Backlit Translucency (Crystal Clear Photo + Delicate Ambient Glow)
   */
  setPolaroidPhoto(imageUrl, caption = 'Forever Love · 七夕') {
    this.removePolaroidPhoto();

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const fCanvas = document.createElement('canvas');
      fCanvas.width = 1000;
      fCanvas.height = 1230;
      const fCtx = fCanvas.getContext('2d');

      // Crisp warm-white cardstock background
      fCtx.fillStyle = '#faf9f5';
      fCtx.fillRect(0, 0, 1000, 1230);

      // Fine card border groove
      fCtx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
      fCtx.lineWidth = 4;
      fCtx.strokeRect(4, 4, 992, 1222);

      // Photo Window (70, 70, 860, 860)
      const px = 70;
      const py = 70;
      const pw = 860;
      const ph = 860;

      // Dark Photo Emulsion Base
      fCtx.fillStyle = '#0d0d10';
      fCtx.fillRect(px, py, pw, ph);

      // Draw uploaded image with proper cover mode & sharp contrast
      const imgAspect = img.width / img.height;
      const targetAspect = pw / ph;
      let sx, sy, sWidth, sHeight;

      if (imgAspect > targetAspect) {
        sHeight = img.height;
        sWidth = img.height * targetAspect;
        sx = (img.width - sWidth) / 2;
        sy = 0;
      } else {
        sWidth = img.width;
        sHeight = img.width / targetAspect;
        sx = 0;
        sy = (img.height - sHeight) / 2;
      }

      fCtx.drawImage(img, sx, sy, sWidth, sHeight, px, py, pw, ph);

      // Subtle photographic glass sheen in top corner
      const glossGrad = fCtx.createLinearGradient(px, py, px + pw, py + ph);
      glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
      glossGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.01)');
      glossGrad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
      fCtx.fillStyle = glossGrad;
      fCtx.fillRect(px, py, pw, ph);

      // Inset Bevel Shadow
      fCtx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
      fCtx.lineWidth = 6;
      fCtx.strokeRect(px, py, pw, ph);

      // Wide Polaroid Bottom Chin with High-Contrast Deep Ink Script
      fCtx.fillStyle = '#0f172a';
      fCtx.textAlign = 'center';
      fCtx.textBaseline = 'middle';
      fCtx.font = '900 48px "Ma Shan Zheng", "Noto Serif SC", cursive, sans-serif';
      fCtx.fillText(caption, 500, 1040);

      fCtx.font = '700 24px "SF Pro Text", system-ui, sans-serif';
      fCtx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      const today = new Date();
      const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')} · 七夕留影`;
      fCtx.fillText(dateStr, 500, 1120);

      // Red Heart Stamp
      fCtx.font = '32px system-ui';
      fCtx.fillStyle = '#ff3366';
      fCtx.fillText('❤️', 500, 1175);

      const frontTexture = new THREE.CanvasTexture(fCanvas);
      frontTexture.anisotropy = 16;
      frontTexture.generateMipmaps = true;

      // Back Face Canvas (Vintage Cardstock)
      const bCanvas = document.createElement('canvas');
      bCanvas.width = 1000;
      bCanvas.height = 1230;
      const bCtx = bCanvas.getContext('2d');

      bCtx.fillStyle = '#f3f2ec';
      bCtx.fillRect(0, 0, 1000, 1230);

      bCtx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
      bCtx.lineWidth = 4;
      bCtx.strokeRect(4, 4, 992, 1222);

      bCtx.save();
      bCtx.translate(500, 615);
      bCtx.rotate(-Math.PI / 14);
      bCtx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      bCtx.textAlign = 'center';
      bCtx.font = '800 42px "SF Pro Display", system-ui, sans-serif';
      bCtx.fillText('POLAROID ORIGINAL FILM', 0, -25);
      bCtx.font = '600 24px "SF Pro Text", system-ui, sans-serif';
      bCtx.fillText('✦ 星汉 · 烟海 ✦', 0, 25);
      bCtx.restore();

      const backTexture = new THREE.CanvasTexture(bCanvas);
      backTexture.anisotropy = 16;

      // 3D Physical Polaroid Mesh (BoxGeometry)
      const group = new THREE.Group();
      group.position.set(0, 30, 135);

      const width = 160;
      const height = 197;
      const thickness = 3.6;

      const cardGeo = new THREE.BoxGeometry(width, height, thickness);

      const edgeMat = new THREE.MeshBasicMaterial({
        color: 0xeeece8,
        depthWrite: true,
        depthTest: true
      });

      // Subtle delicate translucency: 92% solid opacity ensures photo is crystal clear, 8% gentle light permeates naturally
      const frontMat = new THREE.MeshBasicMaterial({
        map: frontTexture,
        depthWrite: true,
        depthTest: true,
        transparent: true,
        opacity: 0.93
      });

      const backMat = new THREE.MeshBasicMaterial({
        map: backTexture,
        depthWrite: true,
        depthTest: true,
        transparent: true,
        opacity: 0.94
      });

      const materials = [
        edgeMat, // Right
        edgeMat, // Left
        edgeMat, // Top
        edgeMat, // Bottom
        frontMat, // Front Face (Photo)
        backMat  // Back Face
      ];

      const cardMesh = new THREE.Mesh(cardGeo, materials);
      cardMesh.renderOrder = 50;
      group.add(cardMesh);

      this.polaroidGroup = group;
      this.particleGroup.add(group);

      // Adjust behind star core to gentle warm backlight so it never overwhelms or bleaches the photo
      if (this.currentMode === 'reunion') {
        this.updateStarCoreLighting('reunion');
      }
    };
    img.src = imageUrl;
  }

  removePolaroidPhoto() {
    if (this.polaroidGroup) {
      this.particleGroup.remove(this.polaroidGroup);
      this.polaroidGroup = null;
      if (this.currentMode === 'reunion') {
        this.updateStarCoreLighting('reunion');
      }
    }
  }

  updateStarCoreLighting(mode) {
    if (!this.centralStarGroup || !this.coreSprite || !this.midSprite || !this.outerSprite) return;

    if (mode === 'text') {
      this.centralStarGroup.position.set(0, 0, -60);
      this.coreSprite.material.opacity = 0.26;
      this.midSprite.material.opacity = 0.20;
      this.outerSprite.material.opacity = 0.14;
    } else if (mode === 'reunion') {
      this.centralStarGroup.position.set(0, 30, 0);
      // If 3D Polaroid is active, modulate star core to soft gentle backlight (avoiding large bleaching hotspot)
      if (this.polaroidGroup) {
        this.coreSprite.material.opacity = 0.38;
        this.midSprite.material.opacity = 0.28;
        this.outerSprite.material.opacity = 0.22;
      } else {
        this.coreSprite.material.opacity = 0.85;
        this.midSprite.material.opacity = 0.55;
        this.outerSprite.material.opacity = 0.32;
      }
    } else {
      this.centralStarGroup.position.set(0, -10, 0);
      this.coreSprite.material.opacity = 0.95;
      this.midSprite.material.opacity = 0.55;
      this.outerSprite.material.opacity = 0.30;
    }
  }

  applyFormation(mode, text = null) {
    this.currentMode = mode;
    if (text) this.customText = text;

    let formationData = null;

    if (mode === 'bridge') {
      this.reunionProgress = 0.0;
      this.isReunionAnimating = true;
      formationData = Formations.generateMagpieBridge(this.count, this.reunionProgress);
    } else {
      this.isReunionAnimating = false;
      switch (mode) {
        case 'galaxy':
          formationData = Formations.generateGalaxy(this.count);
          break;
        case 'reunion':
          formationData = Formations.generateHeartReunion(this.count);
          break;
        case 'text':
          formationData = Formations.generateTextShape(this.customText, this.count);
          break;
        default:
          formationData = Formations.generateMagpieBridge(this.count, 1.0);
      }
    }

    this.updateStarCoreLighting(mode);

    if (this.nebulaMistGroup) {
      this.nebulaMistGroup.position.set(0, -10, 0);
      this.nebulaMistGroup.visible = true;
    }

    if (formationData && formationData.positions && formationData.colors) {
      this.targetPositions.set(formationData.positions);
      this.targetColors.set(formationData.colors);
    }
  }

  toggleAutoTour() {
    this.isAutoTourActive = !this.isAutoTourActive;
    if (this.isAutoTourActive) {
      this.tourStartTime = Date.now();
    } else {
      this.cameraDistance = 680;
      this.cameraAngleY = 0;
      this.camera.position.set(0, 20, 680);
      this.camera.lookAt(0, 20, 0);
    }
    return this.isAutoTourActive;
  }

  toggleGameMode() {
    this.isGameModeActive = !this.isGameModeActive;
    if (this.isGameModeActive) {
      this.magpieCount = 0;
      this.applyFormation('bridge');
      if (this.magpieFlock) this.magpieFlock.clear();
    }
    return this.isGameModeActive;
  }

  spawnMagpieBridgeParticle(clickX, clickY) {
    this.magpieCount += 1;

    const mouseX3D = ((clickX / window.innerWidth) * 2 - 1) * 380;
    const mouseY3D = (-(clickY / window.innerHeight) * 2 + 1) * 240;
    const mouseZ3D = (Math.random() - 0.5) * 60;

    const targetBx = (Math.random() - 0.5) * 600;
    const targetBy = Formations.getBridgeArchY(targetBx) - Math.random() * 15;
    const targetBz = (Math.random() - 0.5) * 50;

    if (this.magpieFlock) {
      this.magpieFlock.spawnMagpie(mouseX3D, mouseY3D, mouseZ3D, targetBx, targetBy, targetBz);
    }

    for (let i = 0; i < 120; i++) {
      const idx = Math.floor(Math.random() * this.count) * 3;
      this.currentPositions[idx] = mouseX3D + (Math.random() - 0.5) * 20;
      this.currentPositions[idx + 1] = mouseY3D + (Math.random() - 0.5) * 20;
      this.currentPositions[idx + 2] = mouseZ3D;

      this.targetPositions[idx] = targetBx + (Math.random() - 0.5) * 15;
      this.targetPositions[idx + 1] = targetBy + (Math.random() - 0.5) * 10;
      this.targetPositions[idx + 2] = targetBz + (Math.random() - 0.5) * 25;

      this.targetColors[idx] = 0.3;
      this.targetColors[idx + 1] = 0.95;
      this.targetColors[idx + 2] = 1.0;
    }

    if (this.onGameProgressCallback) {
      this.onGameProgressCallback(this.magpieCount, 20);
    }
  }

  triggerExplosion(clickX, clickY) {
    const mouseX3D = ((clickX / window.innerWidth) * 2 - 1) * 380;
    const mouseY3D = (-(clickY / window.innerHeight) * 2 + 1) * 240;

    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;
      const dx = this.currentPositions[i3] - mouseX3D;
      const dy = this.currentPositions[i3 + 1] - mouseY3D;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 180 && dist > 1) {
        const force = (1 - dist / 180) * 95;
        this.currentPositions[i3] += (dx / dist) * force;
        this.currentPositions[i3 + 1] += (dy / dist) * force;
        this.currentPositions[i3 + 2] += (Math.random() - 0.5) * force;
      }
    }
  }

  addWishParticle(wishText) {
    for (let i = 0; i < 350; i++) {
      const idx = Math.floor(Math.random() * this.count) * 3;
      this.currentPositions[idx] = (Math.random() - 0.5) * 120;
      this.currentPositions[idx + 1] = -280;
      this.currentPositions[idx + 2] = (Math.random() - 0.5) * 120;

      this.targetPositions[idx] = (Math.random() - 0.5) * 550;
      this.targetPositions[idx + 1] = 340;
      this.targetPositions[idx + 2] = (Math.random() - 0.5) * 450;

      this.targetColors[idx] = 1.0;
      this.targetColors[idx + 1] = 0.85;
      this.targetColors[idx + 2] = 0.3;
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        this.keys[key] = true;
        if (this.onFlightKeyCallback && this.currentMode === 'galaxy' && this.isAutoTourActive) {
          this.onFlightKeyCallback();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        this.keys[key] = false;
      }
    });

    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    const onPointerDown = (e) => {
      if (e.target.closest('.ui-container') || e.target.closest('.modal') || e.target.closest('.game-hud') || e.target.closest('.polaroid-badge')) return;
      this.isDragging = true;
      const clientX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const clientY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);

      this.pointerDownPos = { x: clientX, y: clientY };
      this.pointerDownTime = Date.now();
      this.dragDistance = 0;
      this.previousMousePosition = { x: clientX, y: clientY };
    };

    const onPointerMove = (e) => {
      const clientX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const clientY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);

      if (this.isDragging) {
        const deltaMove = {
          x: clientX - this.previousMousePosition.x,
          y: clientY - this.previousMousePosition.y
        };

        this.dragDistance += Math.hypot(deltaMove.x, deltaMove.y);

        this.rotationVelocity.y = deltaMove.x * 0.005;
        this.rotationVelocity.x = deltaMove.y * 0.005;

        this.particleGroup.rotation.y += this.rotationVelocity.y;
        this.particleGroup.rotation.x += this.rotationVelocity.x;

        this.previousMousePosition = { x: clientX, y: clientY };
      } else {
        this.mouse.targetX = (clientX / window.innerWidth) * 2 - 1;
        this.mouse.targetY = -(clientY / window.innerHeight) * 2 + 1;

        this.checkParticleRaycastHover(clientX, clientY);
      }
    };

    const handleTapOrClick = (clientX, clientY) => {
      const clickDuration = Date.now() - this.pointerDownTime;
      const maxDrag = isTouchDevice ? 26 : 8;
      const maxDuration = isTouchDevice ? 550 : 260;

      if (this.dragDistance > maxDrag || clickDuration > maxDuration) {
        return;
      }

      if (this.isGameModeActive) {
        this.spawnMagpieBridgeParticle(clientX, clientY);
        return;
      }

      const clickedStory = this.checkParticleRaycastClick(clientX, clientY);
      if (clickedStory) {
        if (this.onStoryClickCallback) {
          this.onStoryClickCallback(clickedStory);
        }
      } else {
        this.triggerExplosion(clientX, clientY);
        if (this.onSparkCallback) {
          this.onSparkCallback(clientX / window.innerWidth);
        }
      }
    };

    let touchHandled = false;

    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', () => { this.isDragging = false; });

    window.addEventListener('touchstart', (e) => {
      touchHandled = false;
      onPointerDown(e);
    }, { passive: true });

    window.addEventListener('touchmove', onPointerMove, { passive: true });

    window.addEventListener('touchend', (e) => {
      this.isDragging = false;
      if (e.target.closest('.ui-container') || e.target.closest('.modal') || e.target.closest('.game-hud') || e.target.closest('.polaroid-badge')) return;
      
      const touch = e.changedTouches && e.changedTouches[0];
      const clientX = touch ? touch.clientX : (this.pointerDownPos ? this.pointerDownPos.x : 0);
      const clientY = touch ? touch.clientY : (this.pointerDownPos ? this.pointerDownPos.y : 0);
      
      handleTapOrClick(clientX, clientY);
      touchHandled = true;
    });

    window.addEventListener('click', (e) => {
      if (touchHandled) {
        touchHandled = false;
        return;
      }
      if (e.target.closest('.ui-container') || e.target.closest('.modal') || e.target.closest('.game-hud') || e.target.closest('.polaroid-badge')) return;
      handleTapOrClick(e.clientX, e.clientY);
    });
  }

  addWishParticle(content) {
    if (this.meteorSystem) {
      for (let i = 0; i < 3; i++) {
        setTimeout(() => this.meteorSystem.spawn(), i * 140);
      }
    }
  }

  checkParticleRaycastHover(clientX, clientY) {
    const mouseVec = new THREE.Vector2(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );

    const isMobileOrTablet = window.innerWidth < 1024 || ('ontouchstart' in window);
    this.raycaster.params.Points.threshold = isMobileOrTablet ? 35 : 16;

    this.raycaster.setFromCamera(mouseVec, this.camera);
    const intersects = this.raycaster.intersectObject(this.points);

    const tooltipEl = document.getElementById('story-tooltip');

    if (intersects.length > 0) {
      const pIdx = intersects[0].index;
      this.hoveredParticleIndex = pIdx;
      const story = getStoryForParticle(pIdx);

      this.canvas.style.cursor = 'pointer';

      if (tooltipEl) {
        tooltipEl.innerHTML = `✨ 点击解锁 ${story.title}`;
        tooltipEl.style.left = `${clientX + 15}px`;
        tooltipEl.style.top = `${clientY + 15}px`;
        tooltipEl.classList.add('active');
      }
      return;
    }

    this.hoveredParticleIndex = -1;
    this.canvas.style.cursor = this.isDragging ? 'grabbing' : 'grab';
    if (tooltipEl) tooltipEl.classList.remove('active');
  }

  checkParticleRaycastClick(clientX, clientY) {
    const mouseVec = new THREE.Vector2(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );

    const isMobileOrTablet = window.innerWidth < 1024 || ('ontouchstart' in window);
    this.raycaster.params.Points.threshold = isMobileOrTablet ? 38 : 16;

    this.raycaster.setFromCamera(mouseVec, this.camera);
    const intersects = this.raycaster.intersectObject(this.points);

    if (intersects.length > 0) {
      const pIdx = intersects[0].index;
      return getStoryForParticle(pIdx);
    }
    return null;
  }

  render() {
    try {
      if (this.meteorSystem) {
        this.meteorSystem.update();
      }

      if (this.magpieFlock) {
        this.magpieFlock.update();
      }

      if (this.isReunionAnimating && this.reunionProgress < 1.0) {
        this.reunionProgress += 0.005;
        if (this.reunionProgress >= 1.0) {
          this.reunionProgress = 1.0;
          this.isReunionAnimating = false;
        }
        const formationData = Formations.generateMagpieBridge(this.count, this.reunionProgress);
        this.targetPositions.set(formationData.positions);
        this.targetColors.set(formationData.colors);
      }

      // Realistic Human "Lub-Dub" Physiological Dual-Pulse Heartbeat Rhythm
      if (this.currentMode === 'reunion') {
        const beatPeriod = 1140;
        const phase = (Date.now() % beatPeriod) / beatPeriod;

        let pulseScale = 1.0;
        let pulseZ = 1.0;

        if (phase < 0.15) {
          const p = phase / 0.15;
          const beatStrength = Math.sin(p * Math.PI);
          pulseScale = 1.0 + beatStrength * 0.13;
          pulseZ = 1.0 + beatStrength * 0.18;
        } else if (phase >= 0.18 && phase < 0.35) {
          const p = (phase - 0.18) / 0.17;
          const beatStrength = Math.sin(p * Math.PI);
          pulseScale = 1.0 + beatStrength * 0.07;
          pulseZ = 1.0 + beatStrength * 0.10;
        } else {
          pulseScale = 1.0;
          pulseZ = 1.0;
        }

        this.particleGroup.scale.set(pulseScale, pulseScale, pulseZ);

        // Twinkle Inner Luminous Star Core inside the Crystal Pendant
        if (this.centralStarGroup) {
          const twinkle = Math.sin(Date.now() * 0.005) * 0.18 + 1.0;
          this.centralStarGroup.scale.set(twinkle * pulseScale, twinkle * pulseScale, twinkle * pulseZ);
        }
      } else {
        this.particleGroup.scale.set(1, 1, 1);
      }

      // Floating 3D Polaroid Micro-Levitation Dynamics
      if (this.polaroidGroup) {
        const pElapsed = Date.now() * 0.0015;
        this.polaroidGroup.position.y = 30 + Math.sin(pElapsed) * 4.5;
        this.polaroidGroup.rotation.z = Math.sin(pElapsed * 0.8) * 0.035 - 0.02;
        this.polaroidGroup.rotation.y = Math.sin(pElapsed * 0.9) * 0.055;
      }

      if (this.currentMode === 'galaxy' && this.isAutoTourActive) {
        if (this.keys.w || this.keys.arrowup) {
          this.cameraDistance = Math.max(160, this.cameraDistance - 4.5);
        }
        if (this.keys.s || this.keys.arrowdown) {
          this.cameraDistance = Math.min(1100, this.cameraDistance + 4.5);
        }
        if (this.keys.a || this.keys.arrowleft) {
          this.cameraAngleY -= 0.025;
        }
        if (this.keys.d || this.keys.arrowright) {
          this.cameraAngleY += 0.025;
        }

        this.camera.position.x = Math.sin(this.cameraAngleY) * this.cameraDistance;
        this.camera.position.z = Math.cos(this.cameraAngleY) * this.cameraDistance;
        this.camera.position.y = 20;
        this.camera.lookAt(0, 20, 0);
      } else if (this.currentMode === 'text') {
        if (this.isAutoTourActive) {
          const textTourAngle = (Date.now() - this.tourStartTime) * 0.001 * 0.45;
          this.camera.position.x = Math.sin(textTourAngle) * 680;
          this.camera.position.z = Math.cos(textTourAngle) * 680;
          this.camera.position.y = 20;
          this.camera.lookAt(0, 20, 0);
        } else {
          this.camera.position.set(0, 20, 680);
          this.camera.lookAt(0, 20, 0);
        }
      } else if (this.isAutoTourActive) {
        const elapsed = (Date.now() - this.tourStartTime) * 0.001;
        const tourAngle = elapsed * 0.45;
        const radius = 680 + Math.sin(elapsed * 0.8) * 60;

        this.camera.position.x = Math.sin(tourAngle) * radius;
        this.camera.position.z = Math.cos(tourAngle) * radius;
        this.camera.position.y = Math.sin(elapsed * 0.9) * 110 + 20;
        this.camera.lookAt(0, 20, 0);
      } else {
        this.camera.position.set(0, 20, 680);
        this.camera.lookAt(0, 20, 0);
      }

      if (!this.isDragging) {
        this.rotationVelocity.y *= this.config.damping;
        this.rotationVelocity.x *= this.config.damping;

        const selfRotationSpeed = (this.currentMode === 'text' && !this.isAutoTourActive) ? 0.0004 : 0.0008;

        this.particleGroup.rotation.y += this.rotationVelocity.y + selfRotationSpeed;
        this.particleGroup.rotation.x += this.rotationVelocity.x;

        if (!this.isAutoTourActive && this.currentMode !== 'text') {
          this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.03;
          this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.03;
          this.particleGroup.rotation.x = THREE.MathUtils.lerp(this.particleGroup.rotation.x, this.mouse.y * 0.16, 0.02);
        }
      }

      const posAttr = this.geometry.attributes.position;
      const colAttr = this.geometry.attributes.color;

      const mouseX3D = this.mouse.targetX * 380;
      const mouseY3D = this.mouse.targetY * 240;

      const camX = this.camera.position.x;
      const camY = this.camera.position.y;
      const camZ = this.camera.position.z;

      const baseLerpSpeed = this.config.speed;
      const isGalaxy = this.currentMode === 'galaxy';

      for (let i = 0; i < this.count; i++) {
        const i3 = i * 3;
        const currX = this.currentPositions[i3];
        const currY = this.currentPositions[i3 + 1];
        const currZ = this.currentPositions[i3 + 2];

        let lerpSpeed = baseLerpSpeed;

        if (isGalaxy) {
          const distToCam = Math.hypot(currX - camX, currY - camY, currZ - camZ);
          if (distToCam < 480) {
            const nearFactor = Math.max(0.18, (distToCam - 180) / 300);
            lerpSpeed *= nearFactor;
          }
        }

        const dx = currX - mouseX3D;
        const dy = currY - mouseY3D;
        const distToMouse = Math.sqrt(dx * dx + dy * dy);

        if (distToMouse < 160) {
          const slowFactor = 0.22 + (distToMouse / 160) * 0.78;
          lerpSpeed *= slowFactor;
        }

        this.currentPositions[i3] += (this.targetPositions[i3] - currX) * lerpSpeed;
        this.currentPositions[i3 + 1] += (this.targetPositions[i3 + 1] - currY) * lerpSpeed;
        this.currentPositions[i3 + 2] += (this.targetPositions[i3 + 2] - currZ) * lerpSpeed;

        this.currentColors[i3] += (this.targetColors[i3] - this.currentColors[i3]) * lerpSpeed;
        this.currentColors[i3 + 1] += (this.targetColors[i3 + 1] - this.currentColors[i3 + 1]) * lerpSpeed;
        this.currentColors[i3 + 2] += (this.targetColors[i3 + 2] - this.currentColors[i3 + 2]) * lerpSpeed;
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      if (this.centralStarGroup && this.currentMode !== 'reunion') {
        const pulse = Math.sin(Date.now() * 0.002) * 0.1 + 1.0;
        this.centralStarGroup.scale.set(pulse, pulse, pulse);
      }

      if (this.mistSprites) {
        this.mistSprites.forEach((sprite) => {
          const breath = Math.sin(Date.now() * 0.0015 + sprite.position.x) * 0.08 + 1.0;
          sprite.scale.set(sprite.userData.baseScale * breath, sprite.userData.baseScale * breath, 1);
        });
      }

      this.renderer.render(this.scene, this.camera);
    } catch (err) {
      console.error('Render error:', err);
    }

    requestAnimationFrame(() => this.render());
  }
}
