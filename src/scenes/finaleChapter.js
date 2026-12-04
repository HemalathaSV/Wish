import * as THREE from 'three';
import { createPetalStream, createFireworksCluster } from '../effects/celebrationParticles.js';

/**
 * Milestone 5 (Letter & Finale):
 * Calm starry canvas for the letter, blooming into twin glowing stars,
 * celebratory fireworks, and drifting golden petals at the finale.
 */
export function createFinaleChapter({ starTexture, isSmallScreen, reducedMotion }) {
  const group = new THREE.Group();
  group.visible = false;

  const fireworks = createFireworksCluster({
    starTexture,
    burstCount: isSmallScreen ? 3 : 4,
    sparksPerBurst: isSmallScreen ? 26 : 42,
    reducedMotion
  });
  group.add(fireworks.points);

  const petals = createPetalStream({
    count: isSmallScreen ? 36 : 72,
    direction: -1,
    spreadX: isSmallScreen ? 14 : 24,
    spreadY: 18,
    colorPalette: [0xfff0c4, 0xf4cf7c, 0xffd1b3, 0xffe4a0],
    reducedMotion
  });
  group.add(petals.points);

  let active = false;
  let progress = 0;
  let visibilityWeight = 0;

  function update(dt, elapsed, aspect) {
    group.visible = active && visibilityWeight > 0.01;
    if (!group.visible) return;

    const spreadScale = Math.min(1, Math.max(0.58, aspect * 0.8));
    // Keep the letter calm at first, then burst into celebration during the Finale
    const finaleIntensity = Math.max(0, Math.min(1, (progress - 0.35) / 0.45));

    petals.update(dt, elapsed, visibilityWeight * (0.18 + 0.82 * finaleIntensity));
    fireworks.update(elapsed, visibilityWeight * finaleIntensity, spreadScale);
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
      fireworks.dispose();
      petals.dispose();
    }
  };
}
