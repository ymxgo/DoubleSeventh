/**
 * Particle Class with Cosmic Nebula Cloud & Glowing Silhouette Rendering
 */
import { random, lerp, hslaString, pseudoNoise } from '../utils/math.js';

export class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.tx = x;
    this.ty = y;

    this.vx = random(-0.5, 0.5);
    this.vy = random(-0.5, 0.5);

    this.baseRadius = random(2, 6);
    this.radius = this.baseRadius;
    this.targetRadius = this.baseRadius;

    // Types: 'dot', 'orb', 'star', 'heart', 'ring', 'nebula'
    this.type = 'dot';
    
    // HSL Colors
    this.color = { h: 210, s: 85, l: 65 };
    this.targetColor = { ...this.color };
    this.alpha = random(0.4, 0.95);
    this.targetAlpha = this.alpha;

    // Physics
    this.friction = random(0.86, 0.93);
    this.springEase = random(0.04, 0.09);

    // Pulse & Turbulence
    this.pulseOffset = random(0, Math.PI * 2);
    this.pulseSpeed = random(0.015, 0.05);
    this.time = random(0, 100);
  }

  setTarget(tx, ty, color = null, radius = null, type = null) {
    this.tx = tx;
    this.ty = ty;
    if (color) this.targetColor = { ...color };
    if (radius !== null) this.targetRadius = radius;
    if (type) this.type = type;
  }

  update(mouse, config) {
    this.time += 0.02;

    // 1. Spring force to target coordinate
    const dx = this.tx - this.x;
    const dy = this.ty - this.y;

    this.vx += dx * this.springEase * config.speed;
    this.vy += dy * this.springEase * config.speed;

    // 2. Cosmic Turbulence Noise (adds fluid organic motion to nebula particles)
    if (this.type === 'nebula' || this.type === 'orb') {
      const noiseForce = pseudoNoise(this.x, this.y, this.time);
      this.vx += Math.cos(noiseForce * Math.PI) * 0.4;
      this.vy += Math.sin(noiseForce * Math.PI) * 0.4;
    }

    // 3. Mouse interaction force
    if (mouse.active) {
      const mdx = this.x - mouse.x;
      const mdy = this.y - mouse.y;
      const dist = Math.sqrt(mdx * mdx + mdy * mdy);

      const maxDist = mouse.radius || 150;
      if (dist < maxDist && dist > 0.1) {
        const force = (1 - dist / maxDist) * config.mouseForce;
        const angle = Math.atan2(mdy, mdx);

        if (config.mouseMode === 'repel') {
          this.vx += Math.cos(angle) * force * 5;
          this.vy += Math.sin(angle) * force * 5;
        } else if (config.mouseMode === 'attract') {
          this.vx -= Math.cos(angle) * force * 4;
          this.vy -= Math.sin(angle) * force * 4;
        } else if (config.mouseMode === 'vortex') {
          this.vx += -Math.sin(angle) * force * 5;
          this.vy += Math.cos(angle) * force * 5;
        }
      }
    }

    // Friction & Velocity
    this.vx *= this.friction;
    this.vy *= this.friction;

    this.x += this.vx;
    this.y += this.vy;

    // Interpolations
    this.radius = lerp(this.radius, this.targetRadius, 0.12);
    this.alpha = lerp(this.alpha, this.targetAlpha, 0.1);

    this.color.h += (this.targetColor.h - this.color.h) * 0.08;
    this.color.s += (this.targetColor.s - this.color.s) * 0.08;
    this.color.l += (this.targetColor.l - this.color.l) * 0.08;

    this.pulseOffset += this.pulseSpeed;
    this.currentGlow = Math.sin(this.pulseOffset) * 0.3 + 0.7;
  }

  draw(ctx) {
    if (this.alpha <= 0.01) return;

    ctx.save();
    ctx.translate(this.x, this.y);

    const renderRadius = Math.max(0.5, this.radius * this.currentGlow);
    const alpha = Math.min(1, Math.max(0, this.alpha));
    const mainColor = hslaString(this.color.h, this.color.s, this.color.l, alpha);

    if (this.type === 'nebula') {
      // Soft Volumetric Cosmic Gas Cloud Flare
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, renderRadius * 4);
      grad.addColorStop(0, hslaString(this.color.h, this.color.s, Math.min(95, this.color.l + 15), alpha * 0.8));
      grad.addColorStop(0.3, hslaString(this.color.h, this.color.s, this.color.l, alpha * 0.4));
      grad.addColorStop(1, hslaString(this.color.h, this.color.s, this.color.l, 0));

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, renderRadius * 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'orb') {
      // Radiant Glowing Orb
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, renderRadius * 2.8);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.2, hslaString(this.color.h, this.color.s, Math.min(95, this.color.l + 25), alpha));
      grad.addColorStop(0.6, hslaString(this.color.h, this.color.s, this.color.l, alpha * 0.5));
      grad.addColorStop(1, hslaString(this.color.h, this.color.s, this.color.l, 0));

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, renderRadius * 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'star') {
      // Sparkling Diamond Starburst
      ctx.fillStyle = mainColor;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.lineTo(0, renderRadius * 2.6);
        ctx.lineTo(renderRadius * 0.35, renderRadius * 0.35);
      }
      ctx.fill();
    } else if (this.type === 'heart') {
      // Romantic Glowing Heart
      ctx.fillStyle = mainColor;
      ctx.beginPath();
      const s = renderRadius * 0.9;
      ctx.moveTo(0, -s * 0.5);
      ctx.bezierCurveTo(-s * 1.3, -s * 1.5, -s * 2, 0, 0, s * 1.9);
      ctx.bezierCurveTo(s * 2, 0, s * 1.3, -s * 1.5, 0, -s * 0.5);
      ctx.fill();
    } else {
      // Crisp Stardust Dot
      ctx.fillStyle = mainColor;
      ctx.beginPath();
      ctx.arc(0, 0, renderRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
