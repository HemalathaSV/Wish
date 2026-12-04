import * as THREE from 'three';

/**
 * Milestone 4 (Children 2003/2006 -> Dream Home 2019 -> Sacrifices -> Now):
 * A 3D house that builds itself brick-by-brick / tier-by-tier as the user scrolls,
 * then lights up its windows and doorway with warm golden light.
 */
export function createDreamHomeChapter({ starTexture, isSmallScreen, reducedMotion }) {
  const group = new THREE.Group();
  group.visible = false;

  const housePivot = new THREE.Group();
  group.add(housePivot);

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xe9dbc2,
    roughness: 0.72,
    metalness: 0.08,
    transparent: true,
    opacity: 0
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xd6a449,
    roughness: 0.42,
    metalness: 0.55,
    transparent: true,
    opacity: 0
  });

  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xa65f3c,
    roughness: 0.58,
    metalness: 0.16,
    transparent: true,
    opacity: 0
  });

  const windowMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c15,
    emissive: 0xffcf6a,
    emissiveIntensity: 0,
    roughness: 0.25,
    transparent: true,
    opacity: 0
  });

  const pieces = [];
  const geometries = [];

  function addPiece(geo, mat, pos, stageStart, stageEnd, dropOffset = 1.6) {
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    housePivot.add(mesh);
    pieces.push({
      mesh,
      baseY: pos.y,
      stageStart,
      stageEnd,
      dropOffset
    });
    return mesh;
  }

  // Stage 1 (0.04 -> 0.22): Foundation plinth & steps
  addPiece(new THREE.BoxGeometry(5.8, 0.35, 4.2), trimMat, new THREE.Vector3(0, 0.175, 0), 0.04, 0.2, 0.9);
  addPiece(new THREE.BoxGeometry(2.2, 0.2, 0.8), trimMat, new THREE.Vector3(0, 0.1, 2.35), 0.08, 0.24, 0.7);

  // Stage 2 (0.18 -> 0.52): Individual rising brick courses / wall blocks
  const brickGeo = new THREE.BoxGeometry(1.15, 0.46, 0.65);
  geometries.push(brickGeo);

  // Front & back wall brick courses
  for (let row = 0; row < 4; row++) {
    const y = 0.58 + row * 0.48;
    for (let col = 0; col < 4; col++) {
      const x = -1.8 + col * 1.2;
      // Leave central doorway gap on bottom 2 rows
      const isDoorGap = row < 2 && (col === 1 || col === 2);
      const tStart = 0.16 + row * 0.07 + col * 0.015;
      if (!isDoorGap) {
        addPiece(brickGeo, wallMat, new THREE.Vector3(x, y, 1.55), tStart, tStart + 0.12, 1.4);
      }
      addPiece(brickGeo, wallMat, new THREE.Vector3(x, y, -1.55), tStart + 0.01, tStart + 0.13, 1.4);
    }
  }

  // Side walls & corner pillars
  const sideWallGeo = new THREE.BoxGeometry(0.45, 1.95, 3.3);
  addPiece(sideWallGeo, wallMat, new THREE.Vector3(-2.45, 1.32, 0), 0.28, 0.46, 1.5);
  addPiece(sideWallGeo, wallMat, new THREE.Vector3(2.45, 1.32, 0), 0.3, 0.48, 1.5);

  const pillarGeo = new THREE.CylinderGeometry(0.14, 0.16, 2.05, 12);
  addPiece(pillarGeo, trimMat, new THREE.Vector3(-1.35, 1.35, 2.05), 0.38, 0.54, 1.4);
  addPiece(pillarGeo, trimMat, new THREE.Vector3(1.35, 1.35, 2.05), 0.4, 0.56, 1.4);

  // Stage 3 (0.48 -> 0.72): Upper slab & pitched golden-trimmed roof
  addPiece(new THREE.BoxGeometry(5.6, 0.22, 4.1), trimMat, new THREE.Vector3(0, 2.42, 0), 0.48, 0.62, 1.5);
  const roofGeo = new THREE.ConeGeometry(4.1, 1.65, 4);
  const roofMesh = addPiece(roofGeo, roofMat, new THREE.Vector3(0, 3.35, 0), 0.56, 0.74, 1.8);
  roofMesh.rotation.y = Math.PI / 4;

  // Stage 4 (0.64 -> 0.85): Doorway & glowing windows
  addPiece(new THREE.BoxGeometry(1.1, 1.55, 0.2), windowMat, new THREE.Vector3(0, 1.12, 1.62), 0.62, 0.78, 0.8);
  addPiece(new THREE.BoxGeometry(0.82, 0.72, 0.22), windowMat, new THREE.Vector3(-1.62, 1.68, 1.66), 0.66, 0.8, 0.7);
  addPiece(new THREE.BoxGeometry(0.82, 0.72, 0.22), windowMat, new THREE.Vector3(1.62, 1.68, 1.66), 0.68, 0.82, 0.7);
  addPiece(new THREE.BoxGeometry(0.22, 0.72, 0.9), windowMat, new THREE.Vector3(-2.54, 1.55, 0), 0.7, 0.84, 0.7);
  addPiece(new THREE.BoxGeometry(0.22, 0.72, 0.9), windowMat, new THREE.Vector3(2.54, 1.55, 0), 0.72, 0.86, 0.7);

  // Ambient stars / childhood sparkles floating around the home
  const sparkleCount = isSmallScreen ? 28 : 54;
  const sparklePos = new Float32Array(sparkleCount * 3);
  for (let i = 0; i < sparkleCount; i++) {
    sparklePos[i * 3] = (Math.random() - 0.5) * 10;
    sparklePos[i * 3 + 1] = 0.5 + Math.random() * 5.2;
    sparklePos[i * 3 + 2] = (Math.random() - 0.5) * 7;
  }
  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
  const sparkleMat = new THREE.PointsMaterial({
    size: 0.45,
    map: starTexture,
    color: 0xffe49c,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const homeSparkles = new THREE.Points(sparkleGeo, sparkleMat);
  housePivot.add(homeSparkles);

  // Warm light inside the home when lit
  const warmHomeLight = new THREE.PointLight(0xffcb66, 0, 12);
  warmHomeLight.position.set(0, 1.8, 3.2);
  housePivot.add(warmHomeLight);

  const keyLight = new THREE.DirectionalLight(0xfff1d4, 0);
  keyLight.position.set(5, 8, 6);
  group.add(keyLight);

  let active = false;
  let progress = 0;
  let visibilityWeight = 0;

  function smoothstep(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  function update(dt, elapsed, aspect) {
    group.visible = active && visibilityWeight > 0.01;
    if (!group.visible) return;

    const scale = isSmallScreen || aspect < 0.8 ? 0.72 : 0.96;
    housePivot.position.set(0, isSmallScreen ? 2.1 : 1.7, -3.5);
    housePivot.scale.setScalar(scale);

    // Gentle architectural turntable so 3D depth reads cleanly
    if (!reducedMotion) {
      housePivot.rotation.y = Math.sin(elapsed * 0.32) * 0.34 - 0.16;
    } else {
      housePivot.rotation.y = -0.22;
    }

    wallMat.opacity = visibilityWeight;
    trimMat.opacity = visibilityWeight;
    roofMat.opacity = visibilityWeight;
    windowMat.opacity = visibilityWeight;
    keyLight.intensity = visibilityWeight * 1.45;

    for (const p of pieces) {
      const localT = smoothstep(p.stageStart, p.stageEnd, progress);
      p.mesh.visible = localT > 0.01;
      if (p.mesh.visible) {
        p.mesh.position.y = p.baseY + (1 - localT) * p.dropOffset;
        p.mesh.scale.setScalar(0.35 + 0.65 * localT);
      }
    }

    // Warm golden window illumination once home finishes rising (~0.72 -> 1.0)
    const glowT = smoothstep(0.66, 0.9, progress);
    const pulse = reducedMotion ? 1 : 0.95 + Math.sin(elapsed * 2.1) * 0.05;
    windowMat.emissiveIntensity = glowT * 1.85 * pulse;
    warmHomeLight.intensity = visibilityWeight * glowT * 2.8 * pulse;
    sparkleMat.opacity = visibilityWeight * (0.28 + 0.55 * glowT);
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
      geometries.forEach((g) => g.dispose());
      wallMat.dispose();
      trimMat.dispose();
      roofMat.dispose();
      windowMat.dispose();
      sparkleGeo.dispose();
      sparkleMat.dispose();
    }
  };
}
