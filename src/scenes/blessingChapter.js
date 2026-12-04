import * as THREE from 'three';
import { createPetalStream } from '../effects/celebrationParticles.js';

function createFlameTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size * 0.62, 4, size / 2, size * 0.5, size * 0.46);
  grad.addColorStop(0, 'rgba(255, 255, 244, 1)');
  grad.addColorStop(0.24, 'rgba(255, 224, 134, 0.96)');
  grad.addColorStop(0.55, 'rgba(244, 154, 52, 0.48)');
  grad.addColorStop(1, 'rgba(244, 130, 36, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Milestone 3 (Divine Blessing):
 * Quiet sacred temple lamp (Deepa) with warm candlelight aura and gently rising flower petals.
 */
export function createBlessingChapter({ isSmallScreen, reducedMotion }) {
  const group = new THREE.Group();
  group.visible = false;

  const lampGroup = new THREE.Group();

  // Traditional brass Deepa profile via LatheGeometry
  const lathePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.05, 0.0),
    new THREE.Vector2(0.95, 0.16),
    new THREE.Vector2(0.35, 0.34),
    new THREE.Vector2(0.22, 0.95),
    new THREE.Vector2(0.28, 1.45),
    new THREE.Vector2(0.18, 1.85),
    new THREE.Vector2(1.22, 2.35),
    new THREE.Vector2(1.12, 2.48),
    new THREE.Vector2(0.55, 2.25),
    new THREE.Vector2(0.0, 2.15)
  ];

  const lampGeo = new THREE.LatheGeometry(lathePoints, 28);
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xdba544,
    metalness: 0.72,
    roughness: 0.3,
    emissive: 0x3a2006,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0
  });
  const lampMesh = new THREE.Mesh(lampGeo, lampMat);
  lampGroup.add(lampMesh);

  // Flame + sanctuary halo
  const flameTex = createFlameTexture();
  const flameSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: flameTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  );
  flameSprite.position.set(0, 2.85, 0);
  flameSprite.scale.set(1.45, 2.1, 1);
  lampGroup.add(flameSprite);

  const sanctuaryGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: flameTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  );
  sanctuaryGlow.position.set(0, 2.6, -0.4);
  sanctuaryGlow.scale.set(8.2, 8.2, 1);
  lampGroup.add(sanctuaryGlow);

  // Warm point light illuminating the brass curves
  const lampLight = new THREE.PointLight(0xffcf70, 0, 14);
  lampLight.position.set(0, 3.2, 1.8);
  lampGroup.add(lampLight);

  group.add(lampGroup);

  // Rising devotional flower petals
  const risingPetals = createPetalStream({
    count: isSmallScreen ? 32 : 58,
    direction: 1,
    spreadX: isSmallScreen ? 13 : 20,
    spreadY: 16,
    colorPalette: [0xffe7c2, 0xf7b98f, 0xffd27d, 0xfff3d6],
    reducedMotion
  });
  group.add(risingPetals.points);

  let active = false;
  let visibilityWeight = 0;

  function update(dt, elapsed, aspect) {
    group.visible = active && visibilityWeight > 0.01;
    if (!group.visible) return;

    const scale = isSmallScreen || aspect < 0.8 ? 0.86 : 1.05;
    lampGroup.position.set(0, isSmallScreen ? 1.85 : 1.55, -1.5);
    lampGroup.scale.setScalar(scale);

    const flicker = reducedMotion
      ? 1
      : 0.94 + Math.sin(elapsed * 5.2) * 0.04 + Math.cos(elapsed * 8.1) * 0.025;

    lampMat.opacity = visibilityWeight * 0.95;
    flameSprite.material.opacity = visibilityWeight * 0.95;
    flameSprite.scale.set(1.4 * flicker, 2.15 * flicker, 1);

    sanctuaryGlow.material.opacity = visibilityWeight * 0.36 * flicker;
    lampLight.intensity = visibilityWeight * 3.4 * flicker;

    risingPetals.update(dt, elapsed, visibilityWeight * 0.82);
  }

  return {
    group,
    setState({ isActive, weight }) {
      active = Boolean(isActive);
      visibilityWeight = Math.max(0, Math.min(1, weight ?? 0));
    },
    update,
    dispose() {
      lampGeo.dispose();
      lampMat.dispose();
      flameTex.dispose();
      flameSprite.material.dispose();
      sanctuaryGlow.material.dispose();
      risingPetals.dispose();
    }
  };
}
