import * as THREE from 'three';
import { resolveAssetUrl } from '../utils/mediaLoader.js';

function createBacklightTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 8, c, c, c);
  grad.addColorStop(0, 'rgba(255, 224, 168, 0.72)');
  grad.addColorStop(0.28, 'rgba(255, 138, 61, 0.45)');
  grad.addColorStop(0.58, 'rgba(255, 77, 26, 0.18)');
  grad.addColorStop(1, 'rgba(158, 11, 26, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Places the transparent cutout of entry pic directly inside Three.js 3D space:
 * - Slightly curved 3D portrait plane with warm heater backlight aura
 * - Floating golden sparkles and blood-red hearts orbiting both behind and in front
 * - Interactive 3D parallax & scroll-driven dissolve into the Prologue
 */
export function createEntryShowcase3D({
  photoPath,
  starTexture,
  isSmallScreen = false,
  reducedMotion = false,
  onFallback
}) {
  const group = new THREE.Group();
  group.visible = false;

  const pivot = new THREE.Group();
  group.add(pivot);

  const backlightTex = createBacklightTexture();
  const backlightSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: backlightTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  );
  backlightSprite.position.set(0, 0.3, -1.2);
  backlightSprite.scale.set(16, 20, 1);
  pivot.add(backlightSprite);

  // Subtle curved 3D portrait geometry (aspect ~ 720 / 1154 = 0.624)
  const baseH = 14.5;
  const baseW = baseH * 0.624;
  const portraitGeo = new THREE.PlaneGeometry(baseW, baseH, 24, 8);
  const posAttr = portraitGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const nx = x / (baseW * 0.5);
    // Gentle 3D cylinder wrap so the portrait feels sculptural in WebGL space
    posAttr.setZ(i, -0.35 * (nx * nx));
  }
  portraitGeo.computeVertexNormals();

  const portraitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
  portraitMesh.position.set(0, -0.35, 0.2);
  pivot.add(portraitMesh);

  // Foreground orbiting golden sparkles in front of the portrait (z > 0.6)
  const sparkCount = isSmallScreen ? 26 : 52;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkSeeds = [];
  for (let i = 0; i < sparkCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radiusX = 3.2 + Math.random() * 4.5;
    const y = (Math.random() - 0.5) * 14;
    const z = Math.cos(angle) * 2.1 + 0.3;
    sparkPositions[i * 3] = Math.sin(angle) * radiusX;
    sparkPositions[i * 3 + 1] = y;
    sparkPositions[i * 3 + 2] = z;
    sparkSeeds.push({
      angle,
      radiusX,
      baseY: y,
      speed: 0.16 + Math.random() * 0.22,
      bobAmp: 0.25 + Math.random() * 0.35
    });
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = new THREE.PointsMaterial({
    size: isSmallScreen ? 0.54 : 0.46,
    map: starTexture,
    color: 0xd93b26,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.NormalBlending
  });
  const orbitSparks = new THREE.Points(sparkGeo, sparkMat);
  pivot.add(orbitSparks);

  // Load cutout PNG texture cleanly
  let textureLoaded = false;
  let loadedTex = null;
  if (photoPath) {
    const loader = new THREE.TextureLoader();
    loader.load(
      resolveAssetUrl(photoPath),
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        loadedTex = tex;
        portraitMat.map = tex;
        portraitMat.needsUpdate = true;
        textureLoaded = true;
      },
      undefined,
      () => {
        if (typeof onFallback === 'function') onFallback();
      }
    );
  }

  let active = false;
  let weight = 0;
  let scrollOutProgress = 0;
  let enterProgress = 0;
  let pointerX = 0;
  let pointerY = 0;

  function triggerEnter() {
    enterProgress = reducedMotion ? 1 : 0.01;
  }

  function update(dt, elapsed, aspect) {
    group.visible = active && weight > 0.01 && textureLoaded;
    if (!group.visible) return;

    if (enterProgress > 0 && enterProgress < 1) {
      enterProgress = Math.min(1, enterProgress + dt * 1.15);
    }
    const easeEnter = 1 - Math.pow(1 - Math.max(0.01, enterProgress), 3);

    // Responsive framing so full height fits cleanly on both desktop and portrait phones
    const visibleHalfHeight = 26 * Math.tan(THREE.MathUtils.degToRad(55 / 2));
    const visibleHalfWidth = visibleHalfHeight * aspect;
    const fitH = Math.min(1.18, (visibleHalfWidth * 1.55) / baseW);
    const baseScale = Math.min(1.22, Math.max(0.74, fitH));

    // Subtle 3D emergence & scroll-away motion
    const scale = baseScale * (0.78 + 0.22 * easeEnter) * (1 + scrollOutProgress * 0.18);
    pivot.scale.setScalar(scale);

    const targetY = -0.35 + scrollOutProgress * 3.8 + (reducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.16);
    const targetZ = (1 - easeEnter) * -6.5 + scrollOutProgress * 4.5;
    pivot.position.set(0, targetY, targetZ);

    if (!reducedMotion) {
      const targetRotY = pointerX * 0.2 + Math.sin(elapsed * 0.45) * 0.05;
      const targetRotX = -pointerY * 0.09 + Math.cos(elapsed * 0.38) * 0.025;
      pivot.rotation.y += (targetRotY - pivot.rotation.y) * 0.06;
      pivot.rotation.x += (targetRotX - pivot.rotation.x) * 0.06;
    }

    const alpha = weight * easeEnter * (1 - scrollOutProgress);
    portraitMat.opacity = alpha;
    backlightSprite.material.opacity = alpha * (reducedMotion ? 0.52 : 0.48 + Math.sin(elapsed * 1.7) * 0.08);
    sparkMat.opacity = alpha * 0.85;

    if (!reducedMotion) {
      const sAttr = sparkGeo.getAttribute('position');
      for (let i = 0; i < sparkCount; i++) {
        const s = sparkSeeds[i];
        const a = s.angle + elapsed * s.speed;
        sAttr.setXYZ(
          i,
          Math.sin(a) * s.radiusX,
          s.baseY + Math.sin(elapsed * 1.2 + i) * s.bobAmp,
          Math.cos(a) * 2.2 + 0.4
        );
      }
      sAttr.needsUpdate = true;
    }
  }

  return {
    group,
    triggerEnter,
    setState({ isActive, weight: nextW, scrollOut }) {
      active = Boolean(isActive);
      weight = Math.max(0, Math.min(1, nextW ?? 0));
      scrollOutProgress = Math.max(0, Math.min(1, scrollOut ?? 0));
    },
    setPointer(nx, ny) {
      pointerX = nx;
      pointerY = ny;
    },
    update,
    dispose() {
      portraitGeo.dispose();
      portraitMat.dispose();
      if (loadedTex) loadedTex.dispose();
      backlightTex.dispose();
      backlightSprite.material.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
    }
  };
}
