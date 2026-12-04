import * as THREE from 'three';

function createGlowTexture(innerRgba, midRgba, outerRgba) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.26, midRgba);
  grad.addColorStop(0.62, outerRgba);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function sampleHeartPoint(t, layerRadius = 1) {
  const sinT = Math.sin(t);
  const x = 16 * sinT * sinT * sinT;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  // Normalize roughly to [-1, 1] range
  return {
    x: (x / 17) * layerRadius,
    y: ((y + 2.2) / 17) * layerRadius
  };
}

/**
 * Three.js scene layer for Milestone 2:
 * Two drifting stars spiral closer as the user scrolls and unite into a glowing 3D heart.
 */
export function createTwoStarsChapter({ starTexture, isSmallScreen, reducedMotion }) {
  const group = new THREE.Group();
  group.visible = false;

  const warmStarTex = createGlowTexture(
    'rgba(217, 22, 43, 1)',
    'rgba(255, 118, 46, 0.85)',
    'rgba(244, 175, 76, 0.16)'
  );
  const roseGoldTex = createGlowTexture(
    'rgba(184, 14, 34, 1)',
    'rgba(244, 128, 60, 0.85)',
    'rgba(236, 154, 96, 0.16)'
  );

  // Star A (Appa) & Star B (Amma)
  function createHeroStar(tex) {
    const starGroup = new THREE.Group();

    const core = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: THREE.NormalBlending
      })
    );
    core.scale.set(1.5, 1.5, 1);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.NormalBlending
      })
    );
    halo.scale.set(4.2, 4.2, 1);

    starGroup.add(halo);
    starGroup.add(core);
    return { starGroup, core, halo };
  }

  const starA = createHeroStar(warmStarTex);
  const starB = createHeroStar(roseGoldTex);
  group.add(starA.starGroup);
  group.add(starB.starGroup);

  // Subtle trailing sparkles for the two drifting stars
  const trailCount = isSmallScreen ? 20 : 36;
  const trailPositions = new Float32Array(trailCount * 3);
  const trailSeeds = [];
  for (let i = 0; i < trailCount; i++) {
    trailSeeds.push({
      owner: i % 2,
      offsetAngle: Math.random() * Math.PI * 2,
      radius: 0.35 + Math.random() * 0.95,
      lag: 0.03 + (i / trailCount) * 0.14
    });
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  const trailMat = new THREE.PointsMaterial({
    size: isSmallScreen ? 0.58 : 0.48,
    map: starTexture,
    color: 0xd93026,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.NormalBlending
  });
  const trailPoints = new THREE.Points(trailGeo, trailMat);
  group.add(trailPoints);

  // Union flash glow when the two stars meet
  const unionFlash = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmStarTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  );
  group.add(unionFlash);

  // Glowing 3D Heart particle sculpture
  const heartCount = isSmallScreen ? 220 : 420;
  const heartBase = new Float32Array(heartCount * 3);
  const heartScatter = new Float32Array(heartCount * 3);
  const heartCurr = new Float32Array(heartCount * 3);
  const heartColors = new Float32Array(heartCount * 3);

  const goldBright = new THREE.Color(0xd9162b);
  const goldWarm = new THREE.Color(0xb81022);
  const amberSoft = new THREE.Color(0xff6b2b);

  for (let i = 0; i < heartCount; i++) {
    const i3 = i * 3;
    const t = (i / heartCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
    // Mix crisp outline points with soft inner volumetric points
    const isOutline = i < heartCount * 0.62;
    const layer = isOutline ? 0.94 + Math.random() * 0.12 : 0.25 + Math.sqrt(Math.random()) * 0.72;
    const pt = sampleHeartPoint(t, layer);

    heartBase[i3] = pt.x + (Math.random() - 0.5) * 0.05;
    heartBase[i3 + 1] = pt.y + (Math.random() - 0.5) * 0.05;
    heartBase[i3 + 2] = (Math.random() - 0.5) * (isOutline ? 0.22 : 0.45);

    const scatterAngle = Math.random() * Math.PI * 2;
    const scatterDist = 0.25 + Math.random() * 1.4;
    heartScatter[i3] = Math.cos(scatterAngle) * scatterDist;
    heartScatter[i3 + 1] = Math.sin(scatterAngle) * scatterDist;
    heartScatter[i3 + 2] = (Math.random() - 0.5) * 1.2;

    const c = isOutline
      ? goldBright.clone().lerp(goldWarm, Math.random() * 0.5)
      : goldWarm.clone().lerp(amberSoft, Math.random() * 0.65);
    heartColors[i3] = c.r;
    heartColors[i3 + 1] = c.g;
    heartColors[i3 + 2] = c.b;
  }

  const heartGeo = new THREE.BufferGeometry();
  heartGeo.setAttribute('position', new THREE.BufferAttribute(heartCurr, 3));
  heartGeo.setAttribute('color', new THREE.BufferAttribute(heartColors, 3));

  const heartMat = new THREE.PointsMaterial({
    size: isSmallScreen ? 0.72 : 0.6,
    map: starTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const heartPoints = new THREE.Points(heartGeo, heartMat);
  const heartGroup = new THREE.Group();
  heartGroup.add(heartPoints);

  const heartCoreGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmStarTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  );
  heartCoreGlow.scale.set(5.5, 5.5, 1);
  heartGroup.add(heartCoreGlow);

  group.add(heartGroup);

  let progress = 0;
  let active = false;
  let visibilityWeight = 1;

  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function computeStarPositions(p, time, spreadX, centerY) {
    // 0 -> 0.56: converge from wide apart into tight playful orbit ("small fight"), meeting at ~0.58
    const converge = smoothstep(0.02, 0.58, p);
    const baseDist = spreadX * (1 - converge);
    const spiralRadius = Math.sin(converge * Math.PI) * (isSmallScreen ? 0.85 : 1.35);
    const orbitAngle = converge * Math.PI * 2.4 + (reducedMotion ? 0 : time * 0.35);

    const ax = -baseDist + Math.cos(orbitAngle) * spiralRadius;
    const ay = centerY + Math.sin(orbitAngle) * spiralRadius * 0.75 + (1 - converge) * 0.6;
    const az = Math.sin(orbitAngle) * 1.4 * (1 - converge * 0.6);

    const bx = baseDist - Math.cos(orbitAngle) * spiralRadius;
    const by = centerY - Math.sin(orbitAngle) * spiralRadius * 0.75 - (1 - converge) * 0.4;
    const bz = -az;

    return { ax, ay, az, bx, by, bz };
  }

  function update(elapsed, aspect) {
    group.visible = active && visibilityWeight > 0.01;
    if (!group.visible) return;

    // Visible half-width at z=0 with camera at z=26, fov=55
    const visibleHalfHeight = 26 * Math.tan(THREE.MathUtils.degToRad(55 / 2));
    const visibleHalfWidth = visibleHalfHeight * aspect;
    const spreadX = Math.min(8.2, Math.max(2.9, visibleHalfWidth * 0.62));
    const centerY = isSmallScreen ? 5.2 : 5.4;

    const p = progress;
    const { ax, ay, az, bx, by, bz } = computeStarPositions(p, elapsed, spreadX, centerY);

    starA.starGroup.position.set(ax, ay, az);
    starB.starGroup.position.set(bx, by, bz);

    // Fade two individual stars out cleanly as the heart forms (0.55 -> 0.68)
    const starAlpha = 1 - smoothstep(0.54, 0.68, p);
    const twinkleA = reducedMotion ? 1 : 0.92 + Math.sin(elapsed * 2.4) * 0.08;
    const twinkleB = reducedMotion ? 1 : 0.92 + Math.cos(elapsed * 2.1) * 0.08;

    starA.core.material.opacity = starAlpha * visibilityWeight;
    starA.halo.material.opacity = starAlpha * 0.45 * twinkleA * visibilityWeight;
    starB.core.material.opacity = starAlpha * visibilityWeight;
    starB.halo.material.opacity = starAlpha * 0.45 * twinkleB * visibilityWeight;

    const starScale = 1 + smoothstep(0.45, 0.6, p) * 0.35;
    starA.starGroup.scale.setScalar(starScale);
    starB.starGroup.scale.setScalar(starScale);

    // Update stardust trails behind both stars
    const posAttr = trailGeo.getAttribute('position');
    for (let i = 0; i < trailCount; i++) {
      const seed = trailSeeds[i];
      const laggedP = Math.max(0, p - seed.lag * 0.6);
      const lagged = computeStarPositions(laggedP, elapsed - seed.lag * 2, spreadX, centerY);
      const sx = seed.owner === 0 ? lagged.ax : lagged.bx;
      const sy = seed.owner === 0 ? lagged.ay : lagged.by;
      const sz = seed.owner === 0 ? lagged.az : lagged.bz;
      const swirl = seed.offsetAngle + (reducedMotion ? 0 : elapsed * 0.8);

      posAttr.setXYZ(
        i,
        sx + Math.cos(swirl) * seed.radius * 0.35,
        sy + Math.sin(swirl) * seed.radius * 0.35,
        sz
      );
    }
    posAttr.needsUpdate = true;
    trailMat.opacity = starAlpha * 0.72 * visibilityWeight;

    // Union golden flash peaking around p = 0.59
    const flashEnv = Math.exp(-Math.pow((p - 0.59) / 0.065, 2));
    unionFlash.position.set(0, centerY, 0);
    unionFlash.material.opacity = flashEnv * 0.95 * visibilityWeight;
    const flashSize = 2.5 + flashEnv * (isSmallScreen ? 6.5 : 9.0);
    unionFlash.scale.set(flashSize, flashSize, 1);

    // Heart formation & gentle heartbeat (0.56 -> 1.0)
    const heartAppear = smoothstep(0.55, 0.74, p);
    const heartFadeOut = 1; // stays luminous through Milestone 2 School chapter

    const heartScaleBase = Math.min(2.75, Math.max(1.9, visibleHalfWidth * 0.4));
    const beat = reducedMotion ? 1 : 1 + Math.sin(elapsed * 2.5) * 0.038 * heartAppear;
    const finalScale = heartScaleBase * (0.4 + 0.6 * heartAppear) * beat;

    heartGroup.position.set(0, centerY, 0);
    heartGroup.scale.setScalar(finalScale);
    if (!reducedMotion) {
      heartGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.16;
      heartGroup.rotation.z = Math.cos(elapsed * 0.4) * 0.03;
    }

    const hAttr = heartGeo.getAttribute('position');
    const assembleT = smoothstep(0.56, 0.78, p);
    for (let i = 0; i < heartCount; i++) {
      const i3 = i * 3;
      const floatZ = reducedMotion ? 0 : Math.sin(elapsed * 1.4 + i * 0.2) * 0.035;
      hAttr.setXYZ(
        i,
        THREE.MathUtils.lerp(heartScatter[i3], heartBase[i3], assembleT),
        THREE.MathUtils.lerp(heartScatter[i3 + 1], heartBase[i3 + 1], assembleT),
        THREE.MathUtils.lerp(heartScatter[i3 + 2], heartBase[i3 + 2], assembleT) + floatZ
      );
    }
    hAttr.needsUpdate = true;

    heartMat.opacity = heartAppear * heartFadeOut * 0.95 * visibilityWeight;
    heartCoreGlow.material.opacity = heartAppear * heartFadeOut * 0.34 * visibilityWeight;
  }

  return {
    group,
    setActive(nextActive) {
      active = Boolean(nextActive);
    },
    setProgress(nextProgress) {
      progress = Math.max(0, Math.min(1, nextProgress));
    },
    setVisibilityWeight(nextWeight) {
      visibilityWeight = Math.max(0, Math.min(1, nextWeight));
    },
    update,
    dispose() {
      warmStarTex.dispose();
      roseGoldTex.dispose();
      trailGeo.dispose();
      trailMat.dispose();
      heartGeo.dispose();
      heartMat.dispose();
      starA.core.material.dispose();
      starA.halo.material.dispose();
      starB.core.material.dispose();
      starB.halo.material.dispose();
      unionFlash.material.dispose();
      heartCoreGlow.material.dispose();
    }
  };
}
