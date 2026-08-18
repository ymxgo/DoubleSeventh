/**
 * High-Density 3D Volumetric Stardust Formations (60,000 Particles)
 * Watertight Enclosed 3D Crystal Heart Pendant with Deep Sculpted Top Cleavage & Beating Inner Core
 */
import * as THREE from 'three';

export class Formations {
  /**
   * Calculate Magpie Bridge Arch Height Y at any X coordinate
   */
  static getBridgeArchY(x) {
    const normX = Math.max(-1, Math.min(1, x / 380));
    return (1.0 - normX * normX) * 75 - 35;
  }

  /**
   * Mode 1: 浩如烟海星云
   */
  static generateGalaxy(count) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const arms = 4;
    const maxRadius = 580;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const armIndex = i % arms;

      const distRatio = Math.pow(Math.random(), 2.8);
      const r = distRatio * maxRadius;

      const spiralAngle = armIndex * ((Math.PI * 2) / arms) + distRatio * Math.PI * 3.8;

      const scatterX = (Math.random() + Math.random() - 1) * (10 + distRatio * 130);
      const scatterY = (Math.random() + Math.random() - 1) * (12 + distRatio * 90);
      const scatterZ = (Math.random() + Math.random() - 1) * (15 + distRatio * 150);

      positions[i3] = Math.cos(spiralAngle) * r + scatterX;
      positions[i3 + 1] = scatterY - 10;
      positions[i3 + 2] = Math.sin(spiralAngle) * r + scatterZ;

      const color = new THREE.Color();
      if (distRatio < 0.12) {
        color.setHSL(0.12, 0.9, 0.88 + Math.random() * 0.12);
      } else {
        const hue = (i * 0.0003 + Math.random() * 0.3) % 1;
        color.setHSL(hue, 0.95, 0.55 + Math.random() * 0.35);
      }

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    return { positions, colors };
  }

  /**
   * Mode 2: 鹊桥双人相会
   */
  static generateMagpieBridge(count, reunionProgress = 1.0) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const silhouetteCount = Math.floor(count * 0.46);
    const bridgeCount = Math.floor(count * 0.44);

    const niulangX = -240 + reunionProgress * 210;
    const niulangBaseY = Formations.getBridgeArchY(niulangX);

    const zhiniuX = 240 - reunionProgress * 210;
    const zhiniuBaseY = Formations.getBridgeArchY(zhiniuX);

    const stepPhase = reunionProgress * Math.PI * 14;
    const stepLiftNiulang = Math.abs(Math.sin(stepPhase)) * 5 * (1 - reunionProgress);
    const stepLiftZhiniu = Math.abs(Math.cos(stepPhase)) * 5 * (1 - reunionProgress);

    const niulangCount = Math.floor(silhouetteCount * 0.48);
    const zhiniuCount = silhouetteCount - niulangCount;

    // 1. Niulang Figure
    for (let i = 0; i < niulangCount; i++) {
      const i3 = i * 3;
      const part = Math.random();
      let dx = 0, dy = 0, dz = 0;

      if (part < 0.16) {
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const r = Math.cbrt(Math.random()) * 13;

        dx = r * Math.sin(phi) * Math.cos(theta) - 4;
        dy = 92 + r * Math.sin(phi) * Math.sin(theta);
        dz = r * Math.cos(phi);
      } else if (part < 0.52) {
        const ty = Math.random() * 92;
        const widthAtY = (1 - ty / 92) * 26 + 8;
        dx = (Math.random() + Math.random() - 1) * widthAtY * 0.5;
        dy = ty;
        dz = (Math.random() + Math.random() - 1) * widthAtY * 0.4;

        if (ty < 20) {
          dy += (i % 2 === 0 ? stepLiftNiulang : 0);
        }
      } else if (part < 0.82) {
        const t = Math.random();
        dx = t * 45 * (0.6 + reunionProgress * 0.4) + (Math.random() - 0.5) * 5;
        dy = 65 - t * 10 + (Math.random() - 0.5) * 5;
        dz = (Math.random() - 0.5) * 8;
      } else {
        const t = Math.random();
        dx = -t * 22 + (Math.random() - 0.5) * 6;
        dy = 75 - t * 35 + (Math.random() - 0.5) * 6;
        dz = (Math.random() - 0.5) * 10;
      }

      positions[i3] = niulangX + dx;
      positions[i3 + 1] = niulangBaseY + dy;
      positions[i3 + 2] = dz;

      const color = new THREE.Color();
      if (Math.random() > 0.25) {
        color.setHSL(0.12 + Math.random() * 0.04, 0.95, 0.72 + Math.random() * 0.25);
      } else {
        color.setHSL(0.55 + Math.random() * 0.08, 0.9, 0.65 + Math.random() * 0.3);
      }

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    // 2. Zhiniu Figure
    for (let i = niulangCount; i < silhouetteCount; i++) {
      const i3 = i * 3;
      const part = Math.random();
      let dx = 0, dy = 0, dz = 0;

      if (part < 0.16) {
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const r = Math.cbrt(Math.random()) * 13;

        dx = r * Math.sin(phi) * Math.cos(theta) + 4;
        dy = 94 + r * Math.sin(phi) * Math.sin(theta);
        dz = r * Math.cos(phi);
      } else if (part < 0.52) {
        const ty = Math.random() * 94;
        const widthAtY = (1 - ty / 94) * 36 + 6;
        dx = (Math.random() + Math.random() - 1) * widthAtY * 0.5;
        dy = ty;
        dz = (Math.random() + Math.random() - 1) * widthAtY * 0.4;

        if (ty < 20) {
          dy += (i % 2 === 0 ? stepLiftZhiniu : 0);
        }
      } else if (part < 0.78) {
        const t = Math.random();
        dx = -t * 45 * (0.6 + reunionProgress * 0.4) + (Math.random() - 0.5) * 5;
        dy = 66 - t * 10 + (Math.random() - 0.5) * 5;
        dz = (Math.random() - 0.5) * 8;
      } else {
        const t = Math.random();
        const angle = t * Math.PI * 2.2;
        dx = Math.sin(angle) * 45 + 10;
        dy = 45 - Math.cos(angle) * 50;
        dz = Math.sin(angle * 2) * 35;
      }

      positions[i3] = zhiniuX + dx;
      positions[i3 + 1] = zhiniuBaseY + dy;
      positions[i3 + 2] = dz;

      const color = new THREE.Color();
      if (Math.random() > 0.25) {
        color.setHSL(0.88 + Math.random() * 0.08, 0.95, 0.72 + Math.random() * 0.25);
      } else {
        color.setHSL(0.12 + Math.random() * 0.05, 0.95, 0.7 + Math.random() * 0.25);
      }

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    // 3. Dense Majestic Magpie Bridge
    const bridgeStart = silhouetteCount;
    const bridgeEnd = silhouetteCount + bridgeCount;

    for (let i = bridgeStart; i < bridgeEnd; i++) {
      const i3 = i * 3;
      const t = (i - bridgeStart) / bridgeCount;

      const bx = (t - 0.5) * 760;
      const topY = Formations.getBridgeArchY(bx);

      const depthRatio = Math.pow(Math.random(), 2.0);
      const by = topY - depthRatio * 22;
      const bz = (Math.random() - 0.5) * 70;

      const isMagpieFlock = Math.random() < 0.35;
      let magpieDx = 0, magpieDy = 0, magpieDz = 0;

      if (isMagpieFlock) {
        const wingT = Math.random() * Math.PI * 2;
        magpieDx = Math.sin(wingT) * 12;
        magpieDy = -10 - Math.random() * 18;
        magpieDz = Math.cos(wingT) * 15;
      }

      positions[i3] = bx + (Math.random() - 0.5) * 6 + magpieDx;
      positions[i3 + 1] = by + magpieDy;
      positions[i3 + 2] = bz + magpieDz;

      const color = new THREE.Color();
      if (depthRatio < 0.25) {
        color.setHSL(0.12, 0.95, 0.88 + Math.random() * 0.1);
      } else if (isMagpieFlock) {
        color.setHSL(0.55 + Math.random() * 0.1, 0.95, 0.7 + Math.random() * 0.25);
      } else {
        const hue = (t * 0.75 + 0.12) % 1;
        color.setHSL(hue, 0.95, 0.65 + Math.random() * 0.3);
      }

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    // 4. Ambient Distant Cosmic Starfield
    for (let i = bridgeEnd; i < count; i++) {
      const i3 = i * 3;
      const u = Math.random();

      if (u < 0.45 * reunionProgress) {
        const a1 = Math.random() * Math.PI * 2;
        const a2 = Math.random() * Math.PI;
        const r = Math.pow(Math.random(), 2.2) * 90;

        positions[i3] = Math.sin(a2) * Math.cos(a1) * r;
        positions[i3 + 1] = 40 + Math.sin(a2) * Math.sin(a1) * r;
        positions[i3 + 2] = Math.cos(a2) * r;

        const color = new THREE.Color();
        color.setHSL(0.12, 1.0, 0.88);

        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
      } else {
        const rx = (Math.random() - 0.5) * 1100;
        const ry = (Math.random() - 0.5) * 800;
        const rz = (Math.random() - 0.5) * 800;

        positions[i3] = rx;
        positions[i3 + 1] = ry;
        positions[i3 + 2] = rz;

        const color = new THREE.Color();
        color.setHSL(Math.random(), 0.9, 0.55 + Math.random() * 0.35);

        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
      }
    }

    return { positions, colors };
  }

  /**
   * Mode 3: 雕琢深邃顶部心凹、轮廓紧致圆润的 3D 水晶心形吊坠 (Deep Sculpted Top Cleavage 3D Pendant)
   */
  static generateHeartReunion(count) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    // 78% Enclosed Watertight Outer 3D Crystal Shell
    // 14% Inner Glowing Core Particles
    // 8% Ambient Star Sparkles
    const shellCount = Math.floor(count * 0.78);
    const innerCoreCount = Math.floor(count * 0.14);
    const ambientCount = count - shellCount - innerCoreCount;

    const scaleX = 180;
    const scaleY = 168;
    const scaleZ = 92;
    const centerY = 30;

    // 1. Watertight 3D Enclosed Heart Shell with Deep Sculpted Top Cleavage
    for (let i = 0; i < shellCount; i++) {
      const i3 = i * 3;

      const u = Math.asin((Math.random() - 0.5) * 1.99); // latitude [-pi/2, pi/2]
      const v = Math.random() * Math.PI * 2;              // longitude [0, 2pi]

      const cosU = Math.cos(u);
      const sinU = Math.sin(u);
      const cosV = Math.cos(v);
      const sinV = Math.sin(v);

      const sx = cosU * cosV;
      const sy = sinU;
      const sz = cosU * sinV;

      const absX = Math.abs(sx);

      // Deep, elegant top cleavage V-groove + nicely arched, rounded top lobes (上面收紧深入)
      const heartX = sx * (0.92 + 0.22 * (1.0 - sy) * Math.sqrt(absX));
      const heartY = sy + 0.88 * Math.sqrt(absX) - 0.38 * absX * absX;
      const heartZ = sz * (0.72 + 0.28 * (1.0 - sy)) * (1.0 - 0.18 * absX);

      const rRatio = 0.95 + Math.random() * 0.05;

      const px = heartX * scaleX * rRatio + (Math.random() - 0.5) * 1.5;
      const py = centerY + heartY * scaleY * rRatio + (Math.random() - 0.5) * 1.5;
      const pz = heartZ * scaleZ * rRatio + (Math.random() - 0.5) * 1.5;

      positions[i3] = px;
      positions[i3 + 1] = py;
      positions[i3 + 2] = pz;

      // Vibrant Dreamy Amethyst Violet & Rose Crystal
      const color = new THREE.Color();
      const hue = 0.83 + Math.random() * 0.05; // 300° ~ 318°
      const lightness = 0.75 + Math.random() * 0.22;
      color.setHSL(hue, 0.95, lightness);

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    // 2. Inner Glowing Core Particles
    const innerStart = shellCount;
    const innerEnd = shellCount + innerCoreCount;

    for (let i = innerStart; i < innerEnd; i++) {
      const i3 = i * 3;

      const u = Math.asin((Math.random() - 0.5) * 1.95);
      const v = Math.random() * Math.PI * 2;

      const cosU = Math.cos(u);
      const sinU = Math.sin(u);
      const cosV = Math.cos(v);
      const sinV = Math.sin(v);

      const sx = cosU * cosV;
      const sy = sinU;
      const sz = cosU * sinV;

      const absX = Math.abs(sx);
      const heartX = sx * (0.92 + 0.22 * (1.0 - sy) * Math.sqrt(absX));
      const heartY = sy + 0.88 * Math.sqrt(absX) - 0.38 * absX * absX;
      const heartZ = sz * (0.72 + 0.28 * (1.0 - sy)) * (1.0 - 0.18 * absX);

      const rRatio = Math.pow(Math.random(), 1.8) * 0.70;

      const px = heartX * scaleX * rRatio + (Math.random() - 0.5) * 2;
      const py = centerY + heartY * scaleY * rRatio + (Math.random() - 0.5) * 2;
      const pz = heartZ * scaleZ * rRatio + (Math.random() - 0.5) * 2;

      positions[i3] = px;
      positions[i3 + 1] = py;
      positions[i3 + 2] = pz;

      const color = new THREE.Color();
      if (Math.random() < 0.6) {
        color.setRGB(1.0, 0.98, 0.88);
      } else {
        color.setHSL(0.12, 1.0, 0.85);
      }

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    // 3. Ambient Star Sparkles
    const ambientStart = innerEnd;
    const ambientEnd = count;

    for (let i = ambientStart; i < ambientEnd; i++) {
      const i3 = i * 3;
      const angle = Math.random() * Math.PI * 2;
      const radius = 210 + Math.random() * 80;

      const px = Math.cos(angle) * radius;
      const py = centerY + (Math.random() - 0.5) * 240;
      const pz = Math.sin(angle) * (radius * 0.5);

      positions[i3] = px;
      positions[i3 + 1] = py;
      positions[i3 + 2] = pz;

      const color = new THREE.Color();
      color.setHSL(0.84 + Math.random() * 0.08, 0.95, 0.65 + Math.random() * 0.3);

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }

    return { positions, colors };
  }

  /**
   * Mode 4: 上下均匀自然、既清晰又散漫飘逸的 3D 星尘书法
   */
  static generateTextShape(text, count) {
    const offscreen = document.createElement('canvas');
    const ctx = offscreen.getContext('2d');

    const w = (offscreen.width = 1600);
    const h = (offscreen.height = 700);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let fontSize = 210;
    if (text.length > 5) fontSize = 130;
    if (text.length > 10) fontSize = 85;

    ctx.font = `900 ${fontSize}px "Ma Shan Zheng", "Noto Serif SC", serif`;
    ctx.fillText(text, w / 2, h / 2);

    const imgData = ctx.getImageData(0, 0, w, h);
    const pixels = imgData.data;

    const validPositions = [];
    const step = 2;

    // Responsive Aspect Ratio Calibration (Perfect for 9:16 Phones & 4:3 iPads / Desktops)
    const aspect = typeof window !== 'undefined' ? (window.innerWidth / window.innerHeight) : 1.77;
    let scale = 0.62;
    if (aspect < 0.85) {
      const mobileRatio = Math.max(0.52, aspect / 0.85);
      scale = 0.62 * mobileRatio;
      if (text.length >= 4) {
        scale *= 0.88;
      }
    }

    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const index = (y * w + x) * 4;
        if (pixels[index + 3] > 60) {
          validPositions.push({
            x: (x - w / 2) * scale,
            y: -(y - h / 2) * scale - 8,
            alpha: pixels[index + 3] / 255
          });
        }
      }
    }

    for (let j = validPositions.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      const temp = validPositions[j];
      validPositions[j] = validPositions[k];
      validPositions[k] = temp;
    }

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const coreCount = Math.floor(count * 0.68);
    const volumeCount = Math.floor(count * 0.22);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      if (validPositions.length > 0) {
        const pos = validPositions[i % validPositions.length];
        const color = new THREE.Color();

        if (i < coreCount) {
          const scatter = (Math.random() + Math.random() - 1) * 2.2;
          positions[i3] = pos.x + scatter;
          positions[i3 + 1] = pos.y + scatter;
          positions[i3 + 2] = (Math.random() - 0.5) * 16;

          if (Math.random() < 0.65) {
            color.setHSL(0.12, 1.0, 0.80 + Math.random() * 0.20);
          } else {
            color.setHSL(0.88 + Math.random() * 0.08, 0.95, 0.75 + Math.random() * 0.25);
          }
        } else if (i < coreCount + volumeCount) {
          const angle = Math.random() * Math.PI * 2;
          const zDepth = Math.sin(angle) * 30;
          const xDrift = Math.cos(angle) * 4.0;
          const yDrift = Math.sin(angle) * 4.0;

          positions[i3] = pos.x + xDrift + (Math.random() - 0.5) * 2;
          positions[i3 + 1] = pos.y + yDrift + (Math.random() - 0.5) * 2;
          positions[i3 + 2] = zDepth;

          const hue = (pos.x * 0.0008 + 0.12 + Math.random() * 0.08) % 1;
          color.setHSL(hue, 0.92, 0.70 + Math.random() * 0.25);
        } else {
          const angle = Math.random() * Math.PI * 2;
          const dist = 5 + Math.random() * 18;
          const zHalo = (Math.random() - 0.5) * 60;

          positions[i3] = pos.x + Math.cos(angle) * dist;
          positions[i3 + 1] = pos.y + Math.sin(angle) * dist;
          positions[i3 + 2] = zHalo;

          const hue = (Math.random() * 0.4 + 0.85) % 1;
          color.setHSL(hue, 0.95, 0.65 + Math.random() * 0.3);
        }

        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
      } else {
        positions[i3] = (Math.random() - 0.5) * 1000;
        positions[i3 + 1] = (Math.random() - 0.5) * 700;
        positions[i3 + 2] = (Math.random() - 0.5) * 700;

        const color = new THREE.Color();
        color.setHSL(Math.random(), 0.8, 0.6);
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
      }
    }

    return { positions, colors };
  }
}
