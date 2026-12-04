/**
 * Lightweight golden sparkle trail for mouse & touch input.
 * - Capped particle pool and throttled spawn rate for smooth 60fps mobile performance.
 * - Automatically pauses its RAF loop when no particles are alive.
 * - Respects prefers-reduced-motion.
 */
export function createSparkleCursor(canvas) {
  if (!canvas) {
    return { setEnabled() {}, dispose() {} };
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { setEnabled() {}, dispose() {} };
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  let enabled = true;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastSpawnTime = 0;
  let lastX = -9999;
  let lastY = -9999;

  const particles = [];
  const palette = ['#d9162b', '#ff5a26', '#e89024', '#b80e22'];

  function getCaps() {
    const mobile = isCoarsePointer || window.innerWidth < 768;
    return {
      maxParticles: mobile ? 32 : 68,
      minSpawnMs: mobile ? 28 : 14,
      minDistSq: mobile ? 64 : 16,
      perBurst: mobile ? 1 : 2
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSparkle(x, y, boost = 1) {
    if (!enabled || reducedMotionQuery.matches) return;

    const { maxParticles } = getCaps();
    if (particles.length >= maxParticles) {
      particles.shift();
    }

    const angle = Math.random() * Math.PI * 2;
    const speed = (0.25 + Math.random() * 0.75) * boost;

    particles.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.25,
      size: 1.8 + Math.random() * 2.6,
      rotation: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.08,
      life: 0,
      maxLife: 28 + Math.random() * 20,
      color: palette[Math.floor(Math.random() * palette.length)]
    });

    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function handleMove(x, y) {
    if (!enabled || reducedMotionQuery.matches) return;
    const now = performance.now();
    const { minSpawnMs, minDistSq, perBurst } = getCaps();

    const dx = x - lastX;
    const dy = y - lastY;
    if (now - lastSpawnTime < minSpawnMs && dx * dx + dy * dy < minDistSq) {
      return;
    }

    lastSpawnTime = now;
    lastX = x;
    lastY = y;

    for (let i = 0; i < perBurst; i++) {
      spawnSparkle(x, y, 1);
    }
  }

  function onPointerMove(e) {
    if (e.pointerType === 'touch') return; // handled smoothly by touch listeners too
    handleMove(e.clientX, e.clientY);
  }

  function onPointerDown(e) {
    if (!enabled || reducedMotionQuery.matches) return;
    const count = isCoarsePointer ? 4 : 6;
    for (let i = 0; i < count; i++) {
      spawnSparkle(e.clientX, e.clientY, 1.45);
    }
  }

  function onTouchMove(e) {
    if (!e.touches || e.touches.length === 0) return;
    const t = e.touches[0];
    handleMove(t.clientX, t.clientY);
  }

  function drawFourPointStar(p, alpha) {
    const rOuter = p.size * (1.25 - p.life / p.maxLife * 0.35);
    const rInner = rOuter * 0.32;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;

    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 1;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }

      p.x += p.vx;
      p.y += p.vy;
      p.vy -= 0.012; // subtle candlelight float
      p.vx *= 0.985;
      p.rotation += p.vr;

      const progress = p.life / p.maxLife;
      const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
      drawFourPointStar(p, Math.max(0, Math.min(0.92, alpha)));
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });

  return {
    setEnabled(next) {
      enabled = Boolean(next);
      if (!enabled) {
        particles.length = 0;
        ctx.clearRect(0, 0, width, height);
      }
    },
    dispose() {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchmove', onTouchMove);
    }
  };
}
