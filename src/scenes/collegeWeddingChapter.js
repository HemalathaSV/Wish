import * as THREE from 'three';
import { createPetalStream, createFireworksCluster } from '../effects/celebrationParticles.js';

/**
 * Milestone 3 (College -> 2001 Marriage & Acceptance):
 * Soft glowing string-of-lights arc transitioning into falling petals and celebratory fireworks.
 */
export function createCollegeWeddingChapter({ starTexture, isSmallScreen, reducedMotion }) {
  const group = new THREE.Group();
  group.visible = false;

  // String-of-lights festive garland arc
  const bulbCount = isSmallScreen ? 15 : 23;
  const bulbPositions = new Float32Array(bulbCount * 3);
  for (let i = 0; i < bulbCount; i++) {
    const t = i / (bulbCount - 1);
    const x = (t - 0.5) * 16;
    const sag = Math.sin(t * Math.PI) * 2.1;
    bulbPositions[i * 3] = x;
    bulbPositions[i * 3 + 1] = 6.2 - sag;
    bulbPositions[i * 3 + 2] = -3;
  }

  const garlandGeo = new THREE.BufferGeometry();
  garlandGeo.setAttribute('position', new THREE.BufferAttribute(bulbPositions, 3));
  const garlandMat = new THREE.PointsMaterial({
    size: isSmallScreen ? 0.92 : 0.82,
    map: starTexture,
    color: 0xe66824,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.NormalBlending
  });
  const garland = new THREE.Points(garlandGeo, garlandMat);
  group.add(garland);

  const petals = createPetalStream({
    count: isSmallScreen ? 38 : 74,
    direction: -1,
    spreadX: isSmallScreen ? 14 : 24,
    spreadY: 18,
    reducedMotion
  });
  group.add(petals.points);

  const fireworks = createFireworksCluster({
    starTexture,
    burstCount: isSmallScreen ? 2 : 3,
    sparksPerBurst: isSmallScreen ? 24 : 38,
    reducedMotion
  });
  group.add(fireworks.points);

  let active = false;
  let progress = 0;
  let visibilityWeight = 0;

  function update(dt, elapsed, aspect) {
    group.visible = active && visibilityWeight > 0.01;
    if (!group.visible) return;

    const spreadScale = Math.min(1, Math.max(0.55, aspect * 0.78));
    garland.scale.set(spreadScale, 1, 1);

    const garlandGlow = Math.sin(Math.min(1, progress * 1.4) * Math.PI * 0.85);
    const twinkle = reducedMotion ? 1 : 0.86 + Math.sin(elapsed * 2.2) * 0.14;
    garlandMat.opacity = visibilityWeight * (0.35 + 0.55 * garlandGlow) * twinkle;

    // Petals and fireworks swell in as scroll moves from College into 2001 Marriage
    const weddingWeight = Math.max(0, Math.min(1, (progress - 0.18) / 0.45));
    petals.update(dt, elapsed, visibilityWeight * (0.25 + 0.75 * weddingWeight));
    fireworks.update(elapsed, visibilityWeight * weddingWeight, spreadScale);
  }

  return {
    group,
    setState({ isActive, progress: p, weight }) {
      active = Boolean(isActive);
      progress = Math.max(0, Math.min(1, p ?? 0));
      visibilityWeight = Math.max(0, Math.min(1, weight ?? 0));
    },
    update,
    dispose() {
      garlandGeo.dispose();
      garlandMat.dispose();
      petals.dispose();
      fireworks.dispose();
    }
  };
}
