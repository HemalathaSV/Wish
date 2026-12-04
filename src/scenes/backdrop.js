import * as THREE from 'three';
import { createVPBrandBackdrop } from './vpBrandBackdrop.js';
import { createEntryShowcase3D } from './entryShowcase3D.js';
import { createTwoStarsChapter } from './twoStarsChapter.js';
import { createCollegeWeddingChapter } from './collegeWeddingChapter.js';
import { createBlessingChapter } from './blessingChapter.js';
import { createDreamHomeChapter } from './dreamHomeChapter.js';
import { createFinaleChapter } from './finaleChapter.js';

function createSoftStarTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const center = size / 2;
  const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, 'rgba(217, 22, 43, 0.95)');
  gradient.addColorStop(0.32, 'rgba(255, 118, 46, 0.72)');
  gradient.addColorStop(0.68, 'rgba(244, 175, 76, 0.24)');
  gradient.addColorStop(1, 'rgba(244, 175, 76, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Unified 3D stage orchestrating the starry night backdrop and all chapter scenes.
 * Falls back gracefully if WebGL is unavailable.
 */
export function createSkyBackdrop(canvas, { entryPhotoPath } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return {
      supported: false,
      setUnlocked() {},
      setScrollProgress() {},
      setEntryShowcaseState() {},
      setVPBrandVisibility() {},
      setTwoStarsProgress() {},
      setTwoStarsWeight() {},
      setSceneState() {},
      triggerGiftBurst() {},
      dispose() {}
    };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallScreen = window.innerWidth < 768;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xfff4ea, 0.006);

  const ambientLight = new THREE.AmbientLight(0xfff5ea, 1.05);
  scene.add(ambientLight);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    180
  );
  camera.position.set(0, 0, 26);

  const starTexture = createSoftStarTexture();

  // Deep starfield
  const starCount = isSmallScreen ? 360 : 820;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);

  const warmWhite = new THREE.Color(0xe68a2e);
  const softGold = new THREE.Color(0xd94b27);
  const paleBlue = new THREE.Color(0xc41b32);

  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    starPositions[i3] = (Math.random() - 0.5) * 90;
    starPositions[i3 + 1] = (Math.random() - 0.5) * 70;
    starPositions[i3 + 2] = -Math.random() * 85 - 4;

    const pick = Math.random();
    const color = pick < 0.55 ? warmWhite : pick < 0.85 ? softGold : paleBlue;
    starColors[i3] = color.r;
    starColors[i3 + 1] = color.g;
    starColors[i3 + 2] = color.b;
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

  const starMaterial = new THREE.PointsMaterial({
    size: isSmallScreen ? 0.54 : 0.46,
    map: starTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);

  // Foreground warm golden-amber dust motes
  const dustCount = isSmallScreen ? 50 : 115;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const i3 = i * 3;
    dustPositions[i3] = (Math.random() - 0.5) * 38;
    dustPositions[i3 + 1] = (Math.random() - 0.5) * 28;
    dustPositions[i3 + 2] = (Math.random() - 0.5) * 18 - 4;
  }

  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));

  const dustMaterial = new THREE.PointsMaterial({
    size: isSmallScreen ? 0.88 : 0.78,
    map: starTexture,
    color: 0xff6b2b,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  // Reusable "VP" monogram + blood-red hearts + warm heater glow across all chapters & finale
  const vpBackdrop = createVPBrandBackdrop({ isSmallScreen, reducedMotion });
  scene.add(vpBackdrop.group);

  // Full-viewport 3D Entry Showcase (transparent cutout placed directly in WebGL space)
  const entryShowcase = createEntryShowcase3D({
    photoPath: entryPhotoPath,
    starTexture,
    isSmallScreen,
    reducedMotion
  });
  scene.add(entryShowcase.group);

  // Modular 3D chapter layers
  const twoStars = createTwoStarsChapter({ starTexture, isSmallScreen, reducedMotion });
  const wedding = createCollegeWeddingChapter({ starTexture, isSmallScreen, reducedMotion });
  const blessing = createBlessingChapter({ isSmallScreen, reducedMotion });
  const dreamHome = createDreamHomeChapter({ starTexture, isSmallScreen, reducedMotion });
  const finale = createFinaleChapter({ starTexture, isSmallScreen, reducedMotion });

  scene.add(twoStars.group);
  scene.add(wedding.group);
  scene.add(blessing.group);
  scene.add(dreamHome.group);
  scene.add(finale.group);

  const chapterMap = {
    wedding,
    blessing,
    dreamHome,
    finale
  };

  let unlockedState = false;
  let scrollProgress = 0;
  let burstEnergy = 0;
  let pointerX = 0;
  let pointerY = 0;
  let rafId = null;
  let prevElapsed = 0;
  const clock = new THREE.Clock();

  function onPointerMove(e) {
    if (reducedMotion) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    pointerX = nx * 0.45;
    pointerY = -ny * 0.3;
    vpBackdrop.setPointer(nx, -ny);
    entryShowcase.setPointer(nx, -ny);
  }

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  let lastResizeW = window.innerWidth;
  let lastResizeH = window.innerHeight;
  let resizeTimer = null;

  function applyResize() {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    // Ignore tiny vertical-only address-bar jitter on mobile touch devices
    if (isCoarsePointer && width === lastResizeW && Math.abs(height - lastResizeH) < 90) {
      return;
    }
    lastResizeW = width;
    lastResizeH = height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
  }

  function onResize() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(applyResize, 120);
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  function animate() {
    rafId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const dt = Math.min(0.05, Math.max(0.001, elapsed - prevElapsed));
    prevElapsed = elapsed;

    if (!reducedMotion) {
      stars.rotation.y = elapsed * 0.009;
      stars.rotation.x = Math.sin(elapsed * 0.07) * 0.02;
      dust.rotation.y = -elapsed * 0.016;
      dust.position.y = Math.sin(elapsed * 0.35) * 0.35;
    }

    if (burstEnergy > 0.001) {
      burstEnergy *= 0.94;
      dustMaterial.opacity = 0.42 + burstEnergy * 0.5;
      dust.scale.setScalar(1 + burstEnergy * 0.3);
    } else {
      dustMaterial.opacity = 0.42;
      dust.scale.setScalar(1);
    }

    vpBackdrop.setScrollProgress(scrollProgress);
    vpBackdrop.update(dt, elapsed, camera.aspect);

    entryShowcase.update(dt, elapsed, camera.aspect);
    twoStars.update(elapsed, camera.aspect);
    wedding.update(dt, elapsed, camera.aspect);
    blessing.update(dt, elapsed, camera.aspect);
    dreamHome.update(dt, elapsed, camera.aspect);
    finale.update(dt, elapsed, camera.aspect);

    const targetZ = 26 - scrollProgress * 2.2;
    const targetY = pointerY;
    camera.position.x += (pointerX - camera.position.x) * 0.035;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.position.z += (targetZ - camera.position.z) * 0.05;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();

  return {
    supported: true,
    setUnlocked(unlocked) {
      unlockedState = Boolean(unlocked);
      twoStars.setActive(unlockedState);
      if (unlockedState) {
        entryShowcase.setState({ isActive: true, weight: 1, scrollOut: 0 });
        entryShowcase.triggerEnter();
      }
    },
    setEntryShowcaseState(state) {
      if (unlockedState) {
        entryShowcase.setState(state);
      }
    },
    setVPBrandVisibility(v) {
      vpBackdrop.setBrandVisibility(v);
    },
    setScrollProgress(progress) {
      scrollProgress = Math.max(0, Math.min(1, progress));
    },
    setTwoStarsProgress(progress) {
      twoStars.setProgress(progress);
    },
    setTwoStarsWeight(weight) {
      twoStars.setVisibilityWeight(weight);
    },
    setSceneState(key, state) {
      const target = chapterMap[key];
      if (target && unlockedState) {
        target.setState(state);
      }
    },
    triggerGiftBurst() {
      burstEnergy = reducedMotion ? 0 : 1;
    },
    dispose() {
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      vpBackdrop.dispose();
      entryShowcase.dispose();
      twoStars.dispose();
      wedding.dispose();
      blessing.dispose();
      dreamHome.dispose();
      finale.dispose();
      starGeometry.dispose();
      starMaterial.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
      starTexture.dispose();
      renderer.dispose();
    }
  };
}
