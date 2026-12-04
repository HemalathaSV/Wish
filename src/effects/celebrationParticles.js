import * as THREE from 'three';

function createPetalTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(-0.25);

  const grad = ctx.createRadialGradient(0, -4, 2, 0, 0, 26);
  grad.addColorStop(0, 'rgba(225, 36, 56, 0.96)');
  grad.addColorStop(0.55, 'rgba(244, 102, 72, 0.82)');
  grad.addColorStop(1, 'rgba(220, 80, 66, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Reusable flower petals system (falling for celebration, rising for blessing).
 */
export function createPetalStream({
  count = 70,
  direction = -1,
  spreadX = 24,
  spreadY = 18,
  colorPalette = [0xffd8b8, 0xf7b28b, 0xf4cf7c, 0xffe8d6],
  reducedMotion = false
} = {}) {
  const texture = createPetalTexture();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const seeds = [];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * spreadX;
    positions[i3 + 1] = (Math.random() - 0.5) * spreadY;
    positions[i3 + 2] = (Math.random() - 0.5) * 10 - 2;

    const c = new THREE.Color(colorPalette[i % colorPalette.length]);
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;

    seeds.push({
      speedY: (0.8 + Math.random() * 1.1) * direction,
      swayAmp: 0.35 + Math.random() * 0.6,
      swayFreq: 0.7 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2
    });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.78,
    map: texture,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const points = new THREE.Points(geo, mat);

  function update(dt, elapsed, opacity = 1) {
    mat.opacity = Math.max(0, Math.min(0.88, opacity));
    if (mat.opacity <= 0.01 || reducedMotion) return;

    const attr = geo.getAttribute('position');
    const halfY = spreadY * 0.5;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      let x = attr.getX(i) + Math.sin(elapsed * s.swayFreq + s.phase) * s.swayAmp * dt;
      let y = attr.getY(i) + s.speedY * dt;

      if (direction < 0 && y < -halfY) y = halfY;
      if (direction > 0 && y > halfY) y = -halfY;
      if (x > spreadX * 0.5) x = -spreadX * 0.5;
      if (x < -spreadX * 0.5) x = spreadX * 0.5;

      attr.setXY(i, x, y);
    }
    attr.needsUpdate = true;
  }

  return {
    points,
    update,
    dispose() {
      geo.dispose();
      mat.dispose();
      texture.dispose();
    }
  };
}

/**
 * Scroll-synced celebratory golden fireworks burst pool.
 */
export function createFireworksCluster({
  starTexture,
  burstCount = 3,
  sparksPerBurst = 36,
  reducedMotion = false
} = {}) {
  const total = burstCount * sparksPerBurst;
  const positions = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);

  const bursts = [];
  const palette = [0xd9162b, 0xff5a26, 0xe89024, 0xb80e22];

  for (let b = 0; b < burstCount; b++) {
    const center = new THREE.Vector3(
      (b - (burstCount - 1) / 2) * 5.2,
      3.4 + (b % 2) * 1.4,
      -2 - (b % 2) * 1.5
    );
    const dirs = [];
    for (let i = 0; i < sparksPerBurst; i++) {
      const idx = b * sparksPerBurst + i;
      const i3 = idx * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 1.6 + Math.random() * 2.4;
      dirs.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.sin(phi) * Math.sin(theta) * speed,
          Math.cos(phi) * speed * 0.65
        )
      );
      const c = new THREE.Color(palette[(b + i) % palette.length]);
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }
    bursts.push({ center, dirs, phaseOffset: b * 0.31 });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.64,
    map: starTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const points = new THREE.Points(geo, mat);

  function update(elapsed, intensity = 1, spreadScale = 1) {
    if (intensity <= 0.01) {
      mat.opacity = 0;
      return;
    }

    const attr = geo.getAttribute('position');
    let avgAlpha = 0;

    for (let b = 0; b < burstCount; b++) {
      const burst = bursts[b];
      const cycle = reducedMotion ? 0.45 : ((elapsed * 0.42 + burst.phaseOffset) % 1);
      const radius = Math.pow(cycle, 0.58);
      const gravityDrop = cycle * cycle * 1.45;
      const alpha = cycle < 0.15 ? cycle / 0.15 : 1 - (cycle - 0.15) / 0.85;
      avgAlpha += Math.max(0, alpha);

      for (let i = 0; i < sparksPerBurst; i++) {
        const idx = b * sparksPerBurst + i;
        const d = burst.dirs[i];
        attr.setXYZ(
          idx,
          burst.center.x * spreadScale + d.x * radius * spreadScale,
          burst.center.y + d.y * radius - gravityDrop,
          burst.center.z + d.z * radius
        );
      }
    }

    attr.needsUpdate = true;
    mat.opacity = Math.min(0.95, (avgAlpha / burstCount) * intensity);
  }

  return {
    points,
    update,
    dispose() {
      geo.dispose();
      mat.dispose();
    }
  };
}
