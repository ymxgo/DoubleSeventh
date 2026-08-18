/**
 * Enhanced Math & Noise Utilities for Epic Cosmic Nebula & Silhouette Physics
 */

export function random(min, max) {
  return Math.random() * (max - min) + min;
}

export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function lerp(start, end, amt) {
  return (1 - amt) * start + amt * end;
}

export function distance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

// Simple 2D Simplex/Perlin-like noise generator for cosmic gas turbulence
export function pseudoNoise(x, y, time) {
  return (
    Math.sin(x * 0.01 + time) * Math.cos(y * 0.01 + time) +
    Math.sin(x * 0.02 - time * 0.5) * 0.5 +
    Math.cos(y * 0.02 + time * 0.8) * 0.5
  );
}

export function getQuadraticBezierPoint(p0, p1, p2, t) {
  const oneMinusT = 1 - t;
  return {
    x: oneMinusT * oneMinusT * p0.x + 2 * oneMinusT * t * p1.x + t * t * p2.x,
    y: oneMinusT * oneMinusT * p0.y + 2 * oneMinusT * t * p1.y + t * t * p2.y
  };
}

export function hslaString(h, s, l, a = 1) {
  return `hsla(${h % 360}, ${s}%, ${l}%, ${a})`;
}
