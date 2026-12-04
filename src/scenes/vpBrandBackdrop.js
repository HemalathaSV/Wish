import * as THREE from 'three';

function createHeaterGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 4, c, c, c);
  grad.addColorStop(0, 'rgba(255, 138, 61, 0.42)');
  grad.addColorStop(0.32, 'rgba(255, 77, 26, 0.24)');
  grad.addColorStop(0.65, 'rgba(217, 22, 43, 0.1)');
  grad.addColorStop(1, 'rgba(217, 22, 43, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createVShape() {
  const s = new THREE.Shape();
  s.moveTo(-3.0, 2.2);
  s.lineTo(-2.15, 2.2);
  s.lineTo(-1.65, -0.78);
  s.lineTo(-1.15, 2.2);
  s.lineTo(-0.3, 2.2);
  s.lineTo(-1.24, -2.2);
  s.lineTo(-2.06, -2.2);
  s.closePath();
  return s;
}

function createPShape() {
  const s = new THREE.Shape();
  s.moveTo(0.45, -2.2);
  s.lineTo(0.45, 2.2);
  s.lineTo(1.85, 2.2);
  s.bezierCurveTo(3.18, 2.2, 3.18, -0.16, 1.85, -0.16);
  s.lineTo(1.25, -0.16);
  s.lineTo(1.25, -2.2);
  s.closePath();

  const hole = new THREE.Path();
  hole.moveTo(1.25, 0.54);
  hole.lineTo(1.25, 1.52);
  hole.lineTo(1.8, 1.52);
  hole.bezierCurveTo(2.42, 1.52, 2.42, 0.54, 1.8, 0.54);
  hole.closePath();
  s.holes.push(hole);
  return s;
}

function createHeartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.75);
  s.bezierCurveTo(-0.15, -0.62, -0.95, -0.05, -0.95, 0.45);
  s.bezierCurveTo(-0.95, 0.85, -0.45, 1.02, 0, 0.62);
  s.bezierCurveTo(0.45, 1.02, 0.95, 0.85, 0.95, 0.45);
  s.bezierCurveTo(0.95, -0.05, 0.15, -0.62, 0, -0.75);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 16
  });
  geo.center();
  return geo;
}

/**
 * Reusable 3D background layer rendering:
 * - Large, standalone 3D rotating "VP" text object (hidden on the initial opening screen)
 * - Warm heater-like amber/orange-red rim lighting (#FF4D1A / #FF8A3D)
 * - Floating blood-red 3D hearts (#9E0B1A / #D9162B)
 * Respects mobile particle caps and prefers-reduced-motion.
 */
export function createVPBrandBackdrop({ isSmallScreen = false, reducedMotion = false } = {}) {
  const group = new THREE.Group();

  const extrudeSettings = {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.075,
    bevelSegments: 3,
    curveSegments: 22
  };

  const vGeo = new THREE.ExtrudeGeometry(createVShape(), extrudeSettings);
  const pGeo = new THREE.ExtrudeGeometry(createPShape(), extrudeSettings);
  // Center Z depth around 0 so the 3D text spins symmetrically on its own axis
  vGeo.translate(0, 0, -0.31);
  pGeo.translate(0, 0, -0.31);

  const vpMat = new THREE.MeshStandardMaterial({
    color: 0xc21428,
    metalness: 0.48,
    roughness: 0.28,
    emissive: 0x9e0b1a,
    emissiveIntensity: 0.34,
    transparent: true,
    opacity: 0
  });

  const vpPivot = new THREE.Group();
  vpPivot.position.set(0, 0.15, -16.5);
  vpPivot.visible = false;

  const vMesh = new THREE.Mesh(vGeo, vpMat);
  const pMesh = new THREE.Mesh(pGeo, vpMat);

  vpPivot.add(vMesh);
  vpPivot.add(pMesh);

  // Warm heater-like background glow sprite behind the large 3D VP text
  const heaterTex = createHeaterGlowTexture();
  const heaterGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: heaterTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  );
  heaterGlow.position.set(0, 0, -2.2);
  heaterGlow.scale.set(22, 22, 1);
  vpPivot.add(heaterGlow);

  // Lower horizon warm heater ambient glow
  const cornerHeater = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: heaterTex,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  );
  cornerHeater.position.set(0, -10.5, -18);
  cornerHeater.scale.set(36, 18, 1);
  group.add(cornerHeater);

  // Warm heater & blood-red rim lights for the rotating 3D VP text and hearts
  const heaterLightLeft = new THREE.PointLight(0xff4d1a, 4.6, 36);
  heaterLightLeft.position.set(-6.5, -2.5, -12.0);
  group.add(heaterLightLeft);

  const heaterLightRight = new THREE.PointLight(0xff8a3d, 4.0, 36);
  heaterLightRight.position.set(6.5, 3.0, -12.0);
  group.add(heaterLightRight);

  const bloodRimLight = new THREE.PointLight(0xd9162b, 3.6, 34);
  bloodRimLight.position.set(0, 5.2, -13.0);
  group.add(bloodRimLight);

  group.add(vpPivot);

  // Floating 3D blood-red hearts (#9E0B1A / #D9162B)
  const heartGeo = createHeartGeometry();
  const heartMatDeep = new THREE.MeshStandardMaterial({
    color: 0x9e0b1a,
    metalness: 0.28,
    roughness: 0.32,
    emissive: 0x610710,
    emissiveIntensity: 0.38,
    transparent: true,
    opacity: 0.72
  });
  const heartMatCrimson = new THREE.MeshStandardMaterial({
    color: 0xd9162b,
    metalness: 0.24,
    roughness: 0.28,
    emissive: 0x8a0d1b,
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: 0.68
  });

  const heartCount = isSmallScreen ? 10 : 20;
  const floatingHearts = [];

  for (let i = 0; i < heartCount; i++) {
    const mat = i % 2 === 0 ? heartMatDeep : heartMatCrimson;
    const mesh = new THREE.Mesh(heartGeo, mat);
    const scale = (isSmallScreen ? 0.22 : 0.28) + Math.random() * 0.22;
    mesh.scale.setScalar(scale);

    const spreadX = isSmallScreen ? 12 : 24;
    const startX = (Math.random() - 0.5) * spreadX;
    const startY = (Math.random() - 0.5) * 20;
    const startZ = -6 - Math.random() * 13;

    mesh.position.set(startX, startY, startZ);
    mesh.rotation.set(
      (Math.random() - 0.5) * 0.3,
      (Math.random() - 0.5) * 0.7,
      (Math.random() - 0.5) * 0.25
    );

    group.add(mesh);
    floatingHearts.push({
      mesh,
      baseX: startX,
      speedY: 0.45 + Math.random() * 0.55,
      swayAmp: 0.4 + Math.random() * 0.65,
      swayFreq: 0.5 + Math.random() * 0.65,
      rotSpeed: (Math.random() - 0.5) * 0.45,
      phase: Math.random() * Math.PI * 2
    });
  }

  let scrollProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  // Hidden on initial opening/gift screen until unlocked & past entry hero
  let brandVisibility = 0;

  function update(dt, elapsed, aspect) {
    const baseScale = isSmallScreen || aspect < 0.8 ? 1.85 : 2.85;
    const finalScale = baseScale * (1 + Math.sin(scrollProgress * Math.PI) * 0.06);
    vpPivot.scale.setScalar(finalScale);

    vpPivot.visible = brandVisibility > 0.01;
    vpMat.opacity = 0.25 * brandVisibility;

    const targetX = pointerX * 0.75;
    const targetY = 0.15 + pointerY * 0.45 + (scrollProgress - 0.5) * 1.1;
    vpPivot.position.x += (targetX - vpPivot.position.x) * 0.04;
    vpPivot.position.y += (targetY - vpPivot.position.y) * 0.04;

    if (vpPivot.visible) {
      if (!reducedMotion) {
        // Standalone smooth continuous 3D rotation
        vpPivot.rotation.y = elapsed * 0.26 + pointerX * 0.16;
        vpPivot.rotation.x = Math.sin(elapsed * 0.34) * 0.14 - pointerY * 0.08;
        vpPivot.rotation.z = Math.cos(elapsed * 0.22) * 0.03;

        const heaterPulse = 0.92 + Math.sin(elapsed * 1.6) * 0.08;
        heaterGlow.material.opacity = 0.46 * heaterPulse * brandVisibility;
        heaterLightLeft.intensity = 4.4 * heaterPulse;
        heaterLightRight.intensity = 3.8 * heaterPulse;
      } else {
        vpPivot.rotation.set(0.06, 0.22, 0);
        heaterGlow.material.opacity = 0.42 * brandVisibility;
      }
    }

    for (const h of floatingHearts) {
      if (!reducedMotion) {
        h.mesh.position.y += h.speedY * dt;
        h.mesh.position.x = h.baseX + Math.sin(elapsed * h.swayFreq + h.phase) * h.swayAmp;
        h.mesh.rotation.y += h.rotSpeed * dt;
        if (h.mesh.position.y > 11.5) {
          h.mesh.position.y = -11.5;
        }
      }
    }
  }

  return {
    group,
    setScrollProgress(p) {
      scrollProgress = Math.max(0, Math.min(1, p));
    },
    setBrandVisibility(v) {
      brandVisibility = Math.max(0, Math.min(1, v));
    },
    setPointer(nx, ny) {
      pointerX = nx;
      pointerY = ny;
    },
    update,
    dispose() {
      vGeo.dispose();
      pGeo.dispose();
      heartGeo.dispose();
      vpMat.dispose();
      heartMatDeep.dispose();
      heartMatCrimson.dispose();
      heaterTex.dispose();
      heaterGlow.material.dispose();
      cornerHeater.material.dispose();
    }
  };
}
