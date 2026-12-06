import * as THREE from '../vendor/three.module.min.js';
import { createMapTextures, createEffectTextures } from './textures.js?v=33';

export const MAP_HALF = 100;

export const BOMBSITES = {
  A: { center: new THREE.Vector3(28.5, 0, -16), radius: 10.0, plantPos: new THREE.Vector3(28.5, 0.08, -12.5) },
  B: { center: new THREE.Vector3(-28.5, 0, -16), radius: 10.0, plantPos: new THREE.Vector3(-28.5, 0.08, -12.5) }
};

let cachedTextures = null;
let cachedFxTex = null;

export const MAP_LIST = [
  'dust2', 'mirage', 'inferno', 'nuke', 'italy', 'overpass',
  'train', 'ancient', 'office',
  'vertigo', 'anubis', 'cobble', 'cache', 'santorini', 'jungle'
];

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function buildMap(scene, mapId = 'dust2') {
  if (!cachedTextures) cachedTextures = createMapTextures();
  if (!cachedFxTex) cachedFxTex = createEffectTextures();
  const tex = cachedTextures;
  const isMirage = mapId === 'mirage';
  const isInferno = mapId === 'inferno';
  const isNuke = mapId === 'nuke';
  const isItaly = mapId === 'italy';
  const isOverpass = mapId === 'overpass';
  const isTrain = mapId === 'train';
  const isAncient = mapId === 'ancient';
  const isOffice = mapId === 'office';
  const isVertigo = mapId === 'vertigo';
  const isAnubis = mapId === 'anubis';
  const isCobble = mapId === 'cobble';
  const isCache = mapId === 'cache';
  const isSantorini = mapId === 'santorini';
  const isJungle = mapId === 'jungle';

  const mapGroup = new THREE.Group();
  scene.add(mapGroup);

  const colliders = [];
  const mapMeshes = [];
  const radarWalls = [];
  const doors = [];   // Interactive hinged 3D house & clinic doors ([E] open/close)
  const chests = [];  // Interactive 3D loot chests inside houses ([E] open for money/weapons/HP)
  const clinics = []; // Small medical clinic stations ([E] buy +50 HP up to 150 HP for $300)
  const crates = [];  // Physically falling/tumbling wooden crates when shot! (ONLY crates fall!)

  // ===== MULTI-LEVEL TERRAIN HEIGHT FUNCTION (WALKABLE RAMPS, ELEVATED SITES & OUTER FLANK RIDGES!) =====
  function getTerrainHeight(x, z) {
    // Elevated outer East & West tactical flanking ridges on EVERY 200m map!
    let ridgeH = 0;
    if (Math.abs(x) > 64 && Math.abs(x) < 88 && Math.abs(z) < 28) {
      const rx = Math.min(smoothstep(64, 71, Math.abs(x)), smoothstep(88, 82, Math.abs(x)));
      const rz = smoothstep(28, 18, Math.abs(z));
      ridgeH = rx * rz * 1.65;
    }
    if (isItaly || isOverpass || isTrain || isAncient || isOffice || isVertigo || isAnubis || isCobble || isCache || isSantorini || isJungle) {
      let h = ridgeH;
      if (x > 16 && z > -32 && z < -4) {
        h = Math.max(h, smoothstep(16, 22, x) * Math.min(smoothstep(-4, -9, z), smoothstep(-32, -26, z)) * (isAncient || isSantorini ? 1.45 : 1.05));
      }
      return h;
    }
    if (!isMirage && !isNuke && !isInferno) {
      let h = 0;
      // 1. Iconic Elevated T-Spawn Ridge (z: 26 -> 32 climbs smoothly to y = 1.35m for Mid AWP peek!)
      if (z > 26) {
        h = Math.max(h, smoothstep(26, 32, z) * 1.35);
      }
      // 2. Elevated Bombsite A Plateau (x >= 14, z in [-35..0]) with 3 smooth walkable ramps!
      if (x > 14 && z > -35 && z < 0) {
        const rx = smoothstep(14, 20, x);
        const rzSouth = smoothstep(0, -8, z);
        const rzNorth = smoothstep(-35, -28, z);
        h = Math.max(h, rx * Math.min(rzSouth, rzNorth) * 1.35);
      }
      // 3. Elevated B-Site Back Platform (x < -27, z in [-33..-9])
      if (x < -27 && z > -33 && z < -9) {
        const rx = smoothstep(-27, -32, x);
        const rz = Math.min(smoothstep(-9, -13, z), smoothstep(-33, -29, z));
        h = Math.max(h, rx * rz * 1.05);
      }
      return h;
    } else if (isMirage) {
      let h = 0;
      if (x > 15 && z > -34 && z < -2) {
        const rx = smoothstep(15, 20, x);
        const rz = Math.min(smoothstep(-2, -8, z), smoothstep(-34, -28, z));
        h = Math.max(h, rx * rz * 1.1);
      }
      return h;
    } else if (isNuke) {
      // Nuke: Elevated Yard Silo Ramp & Outside Ramp toward A-Main
      let h = 0;
      if (x > 16 && z > -26 && z < 4) {
        h = Math.max(h, smoothstep(16, 22, x) * Math.min(smoothstep(4, -4, z), smoothstep(-26, -20, z)) * 1.2);
      }
      return h;
    } else {
      let h = 0;
      if (z < 12 && z > -34) {
        h = Math.max(h, smoothstep(12, -24, z) * 1.25);
      }
      return h;
    }
  }

  // ===== 1. SKYBOX & CS2 CINEMATIC SUNLIGHT / SHADOW CONTRAST =====
  const fogHex = isSantorini ? 0xbae6fd : isVertigo ? 0xc8dff5 : isAnubis ? 0xe8c99b : isCobble ? 0xb4c2cc : isCache ? 0xa3adb5 : isJungle ? 0x86b38b : isOffice ? 0xdbeaf7 : isAncient ? 0x99b89c : isTrain ? 0x9aa6b5 : isOverpass ? 0xa9bfca : isItaly ? 0xe4cfb2 : isNuke ? 0x9aaec2 : isInferno ? 0xd8c3a5 : isMirage ? 0xe0b58a : 0xd9c29c;
  scene.fog = new THREE.FogExp2(fogHex, isSantorini || isVertigo ? 0.0042 : 0.0048);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(330, 24, 16),
    new THREE.MeshBasicMaterial({
      map: tex.skyTex,
      color: isSantorini ? 0xd6f0ff : isVertigo ? 0xcce4ff : isAnubis ? 0xffe4b8 : isCobble ? 0xc2d0dc : isCache ? 0xbac6d0 : isJungle ? 0xb4deb8 : isOffice ? 0xdff0ff : isAncient ? 0xc2e0c4 : isTrain ? 0xbdcad8 : isOverpass ? 0xc2d8ea : isItaly ? 0xfff0d4 : isNuke ? 0xb5cde0 : isInferno ? 0xffe8cc : isMirage ? 0xffdcb2 : 0xffffff,
      side: THREE.BackSide,
      fog: false
    })
  );
  mapGroup.add(skyDome);

  // Slanted Volumetric Golden Sunbeams (God Rays!) streaming across the arena
  const beamMat = new THREE.MeshBasicMaterial({
    map: cachedFxTex.sunbeamTex,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  for (const [bx, bz] of [[0, -10], [26, -15], [-26, -15], [0, 14]]) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 18), beamMat);
    beam.position.set(bx, 7.5, bz);
    beam.rotation.set(0.32, 0.45, -0.35);
    mapGroup.add(beam);
  }

  // Rich golden sunlight vs cooler shaded sky bounce (true CS2 depth & shadow contrast!)
  const hemiLight = new THREE.HemisphereLight(isMirage ? 0xffdfb8 : 0x8cc2f2, isMirage ? 0x6e4a2d : 0x634b2e, 0.68);
  hemiLight.position.set(0, 48, 0);
  mapGroup.add(hemiLight);

  const fillLight = new THREE.DirectionalLight(isMirage ? 0xffcca0 : 0xa6cff5, 0.28);
  fillLight.position.set(-38, 30, -40);
  mapGroup.add(fillLight);

  const sunLight = new THREE.DirectionalLight(isMirage ? 0xffdca0 : 0xffecc2, 2.25);
  sunLight.position.set(42, 60, 26);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 290;
  const sd = 116;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0004;
  mapGroup.add(sunLight);

  // ===== 2. MULTI-LEVEL SCULPTED TERRAIN GROUND MESH WITH TRUE RGB NORMAL MAP =====
  const groundSize = MAP_HALF * 2 + 8;
  const groundGeo = new THREE.PlaneGeometry(groundSize, groundSize, 72, 72);
  groundGeo.rotateX(-Math.PI / 2);
  const gPos = groundGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const vx = gPos.getX(i);
    const vz = gPos.getZ(i);
    gPos.setY(i, getTerrainHeight(vx, vz));
  }
  groundGeo.computeVertexNormals();

  const groundMat = new THREE.MeshStandardMaterial({
    map: (isOffice || isVertigo || isCache || isTrain || isNuke) ? tex.nukeFloorTex : (isAncient || isJungle || isOverpass) ? tex.parkGroundTex : (isCobble || isSantorini || isItaly) ? tex.cobbleTex : tex.groundTex,
    normalMap: tex.groundNormal,
    normalScale: new THREE.Vector2(isNuke || isOffice || isVertigo ? 0.55 : 1.15, isNuke || isOffice || isVertigo ? 0.55 : 1.15),
    color: isSantorini ? 0xf5f9fc : isVertigo ? 0xb8c2cc : isAnubis ? 0xe8c996 : isCobble ? 0xb8b8b0 : isCache ? 0x9ca4ab : isJungle ? 0x6f9662 : isOffice ? 0xf0f7ff : isAncient ? 0x9cb88a : isTrain ? 0x9da6b0 : isOverpass ? 0xe4ece2 : isItaly ? 0xf2e8d8 : isNuke ? 0xd8e2ec : isMirage ? 0xe4c6a4 : 0xffffff,
    roughness: isOffice ? 0.80 : (isNuke || isTrain || isVertigo || isCache) ? 0.72 : 0.90,
    metalness: (isNuke || isTrain || isVertigo || isCache) ? 0.14 : 0.02
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  ground.userData.isMap = true;
  ground.userData.surfaceType = 'ground';
  mapGroup.add(ground);
  mapMeshes.push(ground);

  // Shared PBR Materials with Normal Maps!
  const crateMat = new THREE.MeshStandardMaterial({
    map: isNuke ? tex.containerTex : tex.crateTex,
    normalMap: isNuke ? tex.doorNormal : tex.crateNormal,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughness: isNuke ? 0.46 : 0.84,
    metalness: isNuke ? 0.45 : 0.06
  });
  const doorMat = new THREE.MeshStandardMaterial({
    map: tex.doorTex,
    normalMap: tex.doorNormal,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughness: 0.44,
    metalness: 0.55
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    map: tex.concreteTex,
    color: isMirage ? 0xc2744a : 0xffffff,
    roughness: 0.88,
    metalness: 0.04
  });
  const barrelMat = new THREE.MeshStandardMaterial({ map: tex.barrelTex, roughness: 0.42, metalness: 0.52 });
  const sandbagMat = new THREE.MeshStandardMaterial({ map: tex.sandbagTex, roughness: 0.95, metalness: 0.02 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x267380, roughness: 0.46, metalness: 0.30 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: 0x4d3420, roughness: 0.86 });
  const tarpWarmMat = new THREE.MeshStandardMaterial({ color: isMirage ? 0xb8462a : 0xa64b30, roughness: 0.94, side: THREE.DoubleSide });
  const tarpSandMat = new THREE.MeshStandardMaterial({ color: isMirage ? 0x26727e : 0xd4bc90, roughness: 0.94, side: THREE.DoubleSide });

  function makeWallMat(w, h) {
    const srcTex = (isTrain || isOffice || isVertigo || isCache || isNuke) ? tex.nukeWallTex : (isAncient || isCobble || isJungle) ? tex.cobbleTex : isOverpass ? tex.overpassWallTex : (isItaly || isSantorini) ? tex.italyWallTex : tex.wallTex;
    const cloned = srcTex.clone();
    cloned.needsUpdate = true;
    cloned.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 4.5)));
    const clonedNorm = (isNuke || isOverpass || isTrain || isOffice || isVertigo || isCache ? tex.doorNormal : tex.wallNormal).clone();
    clonedNorm.needsUpdate = true;
    clonedNorm.repeat.copy(cloned.repeat);
    return new THREE.MeshStandardMaterial({
      map: cloned,
      normalMap: clonedNorm,
      normalScale: new THREE.Vector2(1.25, 1.25),
      color: isSantorini ? 0xfafdff : isVertigo ? 0xd4dde6 : isAnubis ? 0xf0d2a0 : isCobble ? 0xb5b5ae : isCache ? 0xb8c0c4 : isJungle ? 0x7c8f6e : isOffice ? 0xe8f1fa : isAncient ? 0xaab494 : isTrain ? 0xc2ccd6 : isOverpass ? 0xdfe6ec : isItaly ? 0xf8e2c4 : isNuke ? 0xe4ecf4 : isInferno ? 0xe6b892 : isMirage ? 0xf0d4b6 : 0xffffff,
      roughness: (isNuke || isOverpass || isTrain || isVertigo || isCache) ? 0.58 : 0.90,
      metalness: (isNuke || isTrain || isVertigo || isCache) ? 0.34 : isOverpass ? 0.14 : 0.02
    });
  }

  function addBox(x, y, z, w, h, d, type = 'wall', recordRadar = true, snapToTerrain = false) {
    const baseY = snapToTerrain ? getTerrainHeight(x, z) + y : y;
    let mat;
    if (type === 'crate') mat = crateMat;
    else if (type === 'door') mat = doorMat;
    else if (type === 'concrete') mat = concreteMat;
    else if (type === 'teal') mat = tealMat;
    else mat = makeWallMat(Math.max(w, d), h);

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, baseY + h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isMap = true;
    mesh.userData.surfaceType = type;
    // Mark thin crates & Mid Double Doors as WALLBANG-PENETRABLE like real CS:GO!
    mesh.userData.penetrable = (type === 'door' || type === 'crate');
    mapGroup.add(mesh);
    mapMeshes.push(mesh);

    const colObj = {
      minX: x - w / 2, maxX: x + w / 2,
      minY: baseY, maxY: baseY + h,
      minZ: z - d / 2, maxZ: z + d / 2,
      type, mesh, disabled: false
    };
    colliders.push(colObj);

    if (type === 'crate') {
      const crateObj = {
        mesh, collider: colObj, origPos: mesh.position.clone(),
        hp: 36, falling: false, settled: false,
        vel: new THREE.Vector3(), angVel: new THREE.Vector3(),
        halfH: h * 0.5, life: 5.0
      };
      mesh.userData.crateObj = crateObj;
      crates.push(crateObj);
    }

    if (recordRadar && y < 2.5) {
      radarWalls.push({
        x, z, w, d,
        color: type === 'crate' ? '#b8864d' : type === 'door' ? '#62856a' : type === 'teal' ? '#3897a6' : (isMirage ? '#dfb68e' : '#d2bc90')
      });
    }
    return mesh;
  }

  function addBarrel(x, z) {
    const h = 1.45, r = 0.48;
    const baseY = getTerrainHeight(x, z);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14), barrelMat);
    mesh.position.set(x, baseY + h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isMap = true;
    mesh.userData.surfaceType = 'barrel';
    mapGroup.add(mesh);
    mapMeshes.push(mesh);
    colliders.push({ minX: x - r, maxX: x + r, minY: baseY, maxY: baseY + h, minZ: z - r, maxZ: z + r, type: 'barrel', mesh });
  }

  // Classic Dust2 Parked Desert Car ("A Long Car" / "B Car" cover!)
  function addDesertCar(x, z, rotY = 0, bodyHex = 0x6b7c6e) {
    const baseY = getTerrainHeight(x, z);
    const car = new THREE.Group();
    car.position.set(x, baseY, z);
    car.rotation.y = rotY;
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.55, metalness: 0.38 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x263845, roughness: 0.15, metalness: 0.85 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.9 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 4.4), bodyMat);
    chassis.position.y = 0.72;
    chassis.castShadow = true; chassis.receiveShadow = true;
    chassis.userData.isMap = true; chassis.userData.surfaceType = 'car';
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.68, 2.2), glassMat);
    cabin.position.set(0, 1.44, -0.2);
    cabin.castShadow = true;
    cabin.userData.isMap = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 2.1), bodyMat);
    roof.position.set(0, 1.80, -0.2);
    car.add(chassis, cabin, roof);

    for (const [wx, wz] of [[-1.02, 1.3], [1.02, 1.3], [-1.02, -1.3], [1.02, -1.3]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.36, wz);
      car.add(wheel);
    }
    mapGroup.add(car);
    mapMeshes.push(chassis, cabin);

    // Axis-aligned collider matching car footprint
    const hw = Math.abs(Math.sin(rotY)) > 0.5 ? 2.25 : 1.15;
    const hd = Math.abs(Math.sin(rotY)) > 0.5 ? 1.15 : 2.25;
    colliders.push({ minX: x - hw, maxX: x + hw, minY: baseY, maxY: baseY + 1.85, minZ: z - hd, maxZ: z + hd, type: 'car', mesh: chassis });
    radarWalls.push({ x, z, w: hw * 2, d: hd * 2, color: '#6b857a' });
  }

  function addCanopy(x, y, z, w, d, warm = true) {
    const canopy = new THREE.Mesh(new THREE.PlaneGeometry(w, d), warm ? tarpWarmMat : tarpSandMat);
    canopy.position.set(x, y, z);
    canopy.rotation.x = Math.PI / 2;
    canopy.rotation.y = 0.03;
    canopy.castShadow = true;
    mapGroup.add(canopy);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c3e22, roughness: 0.9 });
    for (const sx of [-w / 2 + 0.2, w / 2 - 0.2]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, d + 0.4), poleMat);
      beam.position.set(x + sx, y + 0.05, z);
      mapGroup.add(beam);
    }
  }

  // Overhead power cables spanning between rooftops (authentic Dust2/Mirage detail!)
  function addOverheadWire(x1, y1, z1, x2, y2, z2) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const sag = Math.sin(t * Math.PI) * 0.9;
      pts.push(new THREE.Vector3(
        THREE.MathUtils.lerp(x1, x2, t),
        THREE.MathUtils.lerp(y1, y2, t) - sag,
        THREE.MathUtils.lerp(z1, z2, t)
      ));
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x222222 })
    );
    mapGroup.add(line);
  }

  function addDecal(texMap, x, y, z, rx, ry, size = 3.4, snap = false) {
    const mat = new THREE.MeshBasicMaterial({
      map: texMap, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    m.position.set(x, snap ? getTerrainHeight(x, z) + y : y, z);
    m.rotation.set(rx, ry, 0);
    mapGroup.add(m);
  }

  // ===== 3. EXPANDED PERIMETER WALLS (116m x 116m BIG MAPS!) & BALCONIES =====
  const P = MAP_HALF; // 58m
  const P2 = P * 2 + 2; // 118m
  addBox(0, 0, -P, P2, 9.8, 2, 'wall');
  addBox(0, 0,  P, P2, 9.8, 2, 'wall');
  addBox(-P, 0, 0, 2, 9.8, P2, 'wall');
  addBox( P, 0, 0, 2, 9.8, P2, 'wall');

  addBox(0, 9.8, -P, P2, 0.55, 2.6, 'concrete', false);
  addBox(0, 9.8,  P, P2, 0.55, 2.6, 'concrete', false);
  addBox(-P, 9.8, 0, 2.6, 0.55, P2, 'concrete', false);
  addBox( P, 9.8, 0, 2.6, 0.55, P2, 'concrete', false);

  for (let i = -48; i <= 48; i += 16) {
    addBox(i, 0, -(P - 1.2), 1.4, 9.8, 0.8, 'concrete', false);
    addBox(i, 0,  (P - 1.2), 1.4, 9.8, 0.8, 'concrete', false);
    addBox(-(P - 1.2), 0, i, 0.8, 9.8, 1.4, 'concrete', false);
    addBox( (P - 1.2), 0, i, 0.8, 9.8, 1.4, 'concrete', false);
  }

  // Overhead power wires across the expanded 116m arena!
  addOverheadWire(-(P - 1), 8.8, -20, P - 1, 8.8, -20);
  addOverheadWire(-(P - 1), 9.0,  10, P - 1, 9.0,  10);
  addOverheadWire(-20, 7.2, -34, 20, 7.2, 14);

  // Stacked burlap sandbag cover piles (visual realism + grounded crouch cover!)
  function addSandbags(x, z, rotY = 0) {
    const baseY = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    const bagGeo = new THREE.SphereGeometry(0.42, 10, 8);
    bagGeo.scale(1.65, 0.52, 0.85);
    const rows = [
      [-0.75, 0.20, 0], [0, 0.20, 0.06], [0.75, 0.20, -0.04],
      [-0.40, 0.56, 0.04], [0.40, 0.56, -0.05],
      [0, 0.90, 0]
    ];
    for (const [bx, by, bz] of rows) {
      const m = new THREE.Mesh(bagGeo, sandbagMat);
      m.position.set(bx, by, bz);
      m.castShadow = true; m.receiveShadow = true;
      g.add(m);
    }
    mapGroup.add(g);
    const hw = Math.abs(Math.sin(rotY)) > 0.5 ? 0.55 : 1.35;
    const hd = Math.abs(Math.sin(rotY)) > 0.5 ? 1.35 : 0.55;
    colliders.push({ minX: x - hw, maxX: x + hw, minY: baseY, maxY: baseY + 1.08, minZ: z - hd, maxZ: z + hd, type: 'crate', mesh: g });
  }

  // High Mediterranean wooden shutters & balconies along perimeter walls
  function addWallBalcony(x, y, z, ry) {
    const b = new THREE.Group();
    b.position.set(x, y, z);
    b.rotation.y = ry;
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 0.25), shutterMat);
    const darkGlass = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.9, 0.28), new THREE.MeshStandardMaterial({ color: 0x161c22, roughness: 0.2, metalness: 0.6 }));
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 1.1), concreteMat);
    ledge.position.set(0, -1.25, 0.48);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.08), shutterMat);
    rail.position.set(0, -0.45, 0.96);
    b.add(winFrame, darkGlass, ledge, rail);
    mapGroup.add(b);
  }

  for (const bx of [-40, -14, 14, 40]) {
    addWallBalcony(bx, 6.2, -(P - 1.1), 0);
    addWallBalcony(bx, 6.2,  (P - 1.1), Math.PI);
  }
  for (const bz of [-36, 0, 34]) {
    addWallBalcony(-(P - 1.1), 6.2, bz, Math.PI / 2);
    addWallBalcony( (P - 1.1), 6.2, bz, -Math.PI / 2);
  }

  // Realistic tactical sandbag positions & outer flank cover across the bigger arena!
  addSandbags(-9.5, -24.5, 0.35);
  addSandbags( 9.5, -24.5, -0.35);
  addSandbags( 24.5, -24.0, 0.6);
  addSandbags(-24.5, -24.0, -0.6);
  addSandbags(-47.0, -8.0, 1.5);
  addSandbags( 47.0, -8.0, 1.5);
  addSandbags(-22.0, 44.0, 0.25);
  addSandbags( 22.0, 44.0, -0.25);

  // Outer Complex Ring Tactical Bunkers, Archways, Crates & Vehicles for the MASSIVE 200m x 200m battleground!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // Corner tactical courtyard L-walls creating complex outer alleyways & ambush angles!
      addBox(sx * 72, 0, sz * 48, 16, 5.4, 2.2, 'wall');
      addBox(sx * 54, 0, sz * 64, 2.2, 5.4, 15, 'wall');
      addBox(sx * 82, 0, sz * 22, 12, 4.8, 2.2, 'concrete');
      addBox(sx * 84, 0, sz * 68, 3.8, 2.4, 3.4, 'crate', true, true);
    }
    // Outer East/West Ridge Bunkers & Overhead Archway Bridges!
    addBox(sx * 76, 0, -14, 3.4, 2.2, 3.0, 'crate', true, true);
    addBox(sx * 76, 0,  14, 3.4, 2.2, 3.0, 'crate', true, true);
    addBox(sx * 64, 4.8, 0, 2.4, 1.8, 16, 'concrete', false);
    addSandbags(sx * 66, -24, sx * 0.4);
    addSandbags(sx * 66,  24, -sx * 0.4);
  }
  addDesertCar(-62, -52, 0.35, isOffice ? 0xe2e8f0 : 0x5c6f63);
  addDesertCar( 62,  52, -0.40, isOffice ? 0x3b6088 : 0x7c5a46);
  addDesertCar(-62,  52, -0.35, 0x8f4c36);
  addDesertCar( 62, -52,  0.40, 0x4b6375);

  const rockMat = new THREE.MeshStandardMaterial({ color: isOffice ? 0xe2eef8 : isSantorini ? 0xeef6ff : (isAncient || isJungle) ? 0x6f7a62 : 0xa68e68, roughness: 0.95 });
  const rockGeo = new THREE.DodecahedronGeometry(0.28, 0);
  for (let r = 0; r < 64; r++) {
    const rx = (Math.sin(r * 17.3) * 0.5) * 184;
    const rz = (Math.cos(r * 23.7) * 0.5) * 184;
    const rk = new THREE.Mesh(rockGeo, rockMat);
    rk.scale.set(1.2 + (r % 3) * 0.4, 0.55, 0.9 + (r % 2) * 0.5);
    rk.position.set(rx, getTerrainHeight(rx, rz) + 0.09, rz);
    rk.rotation.y = r * 1.1;
    rk.castShadow = true; rk.receiveShadow = true;
    mapGroup.add(rk);
  }

  // ===== REALISTIC ENTERABLE HOUSES, OPENING 3D DOORS, LOOT CHESTS & SMALL CLINIC (ΙΑΤΡΕΙΟ) =====
  const houseDoorMat = new THREE.MeshStandardMaterial({ map: tex.houseDoorTex, roughness: 0.72, metalness: 0.14 });
  const roofTileMat = new THREE.MeshStandardMaterial({ map: tex.roofTileTex, roughness: 0.85, metalness: 0.05 });
  const clinicWallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72, metalness: 0.06 });
  const clinicAccentMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45, metalness: 0.18 });
  const clinicCrossMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const clinicSignMat = new THREE.MeshBasicMaterial({ map: tex.clinicSignTex });
  const chestMat = new THREE.MeshStandardMaterial({ map: tex.chestTex, roughness: 0.60, metalness: 0.25 });
  const woodFloorMat = new THREE.MeshStandardMaterial({ color: 0x6b472a, roughness: 0.85 });
  const clinicFloorMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.25, metalness: 0.88 });

  function addPineTree(x, z, scale = 1.0) {
    const baseY = getTerrainHeight(x, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.36 * scale, 3.2 * scale, 8), new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.95 }));
    trunk.position.set(x, baseY + 1.6 * scale, z);
    trunk.castShadow = true;
    mapGroup.add(trunk);
    const folMat = new THREE.MeshStandardMaterial({ color: isOffice ? 0xdbeeff : isAncient ? 0x1f5e2c : isItaly ? 0x2f5a30 : 0x264d2b, roughness: 0.88 });
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry((1.8 - i * 0.35) * scale, (3.2 - i * 0.3) * scale, 8), folMat);
      cone.position.set(x, baseY + (3.4 + i * 1.7) * scale, z);
      cone.castShadow = true;
      mapGroup.add(cone);
    }
    colliders.push({ minX: x - 0.45, maxX: x + 0.45, minY: baseY, maxY: baseY + 3.2, minZ: z - 0.45, maxZ: z + 0.45, type: 'wall', mesh: trunk });
  }

  function addLootChest(cx, cz, label = 'Σεντούκι') {
    const baseY = getTerrainHeight(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, baseY + 0.05, cz);

    // Chest base box
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 0.72), chestMat);
    base.position.y = 0.275;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    // Golden clasp on front
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.06), goldMat);
    clasp.position.set(0, 0.46, 0.37);
    g.add(clasp);

    // Hinged Lid Pivot (swings open smoothly when looted!)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.55, -0.35);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.74), chestMat);
    lid.position.set(0, 0.12, 0.35);
    lid.castShadow = true;
    lidPivot.add(lid);
    g.add(lidPivot);

    // Warm golden glow hovering above unopened chest so player spots it inside the house!
    const glowLight = new THREE.PointLight(0xffcb45, 2.2, 5.5);
    glowLight.position.set(0, 1.05, 0);
    g.add(glowLight);

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
    gem.position.set(0, 1.15, 0);
    g.add(gem);

    mapGroup.add(g);
    chests.push({
      id: `chest_${chests.length + 1}`,
      pos: new THREE.Vector3(cx, baseY, cz),
      lidPivot, glowLight, gem,
      opened: false, openAnim: 0, label
    });
  }

  function addSolidWallPart(x, baseY, z, w, h, d, mat, radarColor = '#c9ad82', recordRadar = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, baseY + h / 2, z);
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.userData.isMap = true; mesh.userData.surfaceType = 'wall';
    mapGroup.add(mesh); mapMeshes.push(mesh);
    colliders.push({ minX: x - w / 2, maxX: x + w / 2, minY: baseY, maxY: baseY + h, minZ: z - d / 2, maxZ: z + d / 2, type: 'wall', mesh });
    if (recordRadar) radarWalls.push({ x, z, w, d, color: radarColor });
    return mesh;
  }

  // Reusable Enterable 3D House with Hinged Opening Door ([E]), Roof, Interior Floor, Lantern & Loot Chest!
  function addEnterableHouse({ x, z, w = 6.6, d = 6.2, h = 4.2, doorSide = 'south', wallMat = null, roofMat = roofTileMat, label = 'Σπίτι', withChest = true, isClinic = false }) {
    const baseY = getTerrainHeight(x, z);
    const t = 0.42; // wall thickness
    const doorW = 2.0, doorH = 2.75;
    const wMat = wallMat || makeWallMat(w, h);
    const rCol = isClinic ? '#e2f1ff' : (isItaly ? '#e0a972' : '#c8b08a');

    // Interior floor slab
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.12, d - 0.2), isClinic ? clinicFloorMat : woodFloorMat);
    floor.position.set(x, baseY + 0.04, z);
    floor.receiveShadow = true;
    mapGroup.add(floor);

    // Helper to build a wall with optional centered doorway + hinged 3D opening door!
    function buildSide(side) {
      const hasDoor = side === doorSide;
      const isNS = (side === 'north' || side === 'south');
      const span = isNS ? w : d;
      const wx = side === 'west' ? x - w / 2 + t / 2 : side === 'east' ? x + w / 2 - t / 2 : x;
      const wz = side === 'north' ? z - d / 2 + t / 2 : side === 'south' ? z + d / 2 - t / 2 : z;

      if (!hasDoor) {
        addSolidWallPart(wx, baseY, wz, isNS ? w : t, h, isNS ? t : d, wMat, rCol);
        return;
      }

      const seg = (span - doorW) / 2;
      if (isNS) {
        addSolidWallPart(x - (doorW / 2 + seg / 2), baseY, wz, seg, h, t, wMat, rCol);
        addSolidWallPart(x + (doorW / 2 + seg / 2), baseY, wz, seg, h, t, wMat, rCol);
        // Header lintel above doorway
        addSolidWallPart(x, baseY + doorH, wz, doorW, h - doorH, t, wMat, rCol, false);
      } else {
        addSolidWallPart(wx, baseY, z - (doorW / 2 + seg / 2), t, h, seg, wMat, rCol);
        addSolidWallPart(wx, baseY, z + (doorW / 2 + seg / 2), t, h, seg, wMat, rCol);
        addSolidWallPart(wx, baseY + doorH, z, t, h - doorH, doorW, wMat, rCol, false);
      }

      // Hinged 3D Interactive Door mounted cleanly inside the doorway!
      const pivot = new THREE.Group();
      const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.08, doorH - 0.06, 0.14), isClinic ? clinicAccentMat : houseDoorMat);
      doorMesh.castShadow = true; doorMesh.receiveShadow = true;
      doorMesh.userData.isMap = true; doorMesh.userData.surfaceType = 'door'; doorMesh.userData.penetrable = true;

      if (isNS) {
        pivot.position.set(x - doorW / 2 + 0.04, baseY, wz);
        doorMesh.position.set(doorW / 2 - 0.04, doorH / 2, 0);
      } else {
        pivot.position.set(wx, baseY, z - doorW / 2 + 0.04);
        doorMesh.rotation.y = Math.PI / 2;
        doorMesh.position.set(0, doorH / 2, doorW / 2 - 0.04);
      }
      pivot.add(doorMesh);
      mapGroup.add(pivot);

      const dCol = {
        minX: isNS ? x - doorW / 2 : wx - 0.28,
        maxX: isNS ? x + doorW / 2 : wx + 0.28,
        minY: baseY,
        maxY: baseY + doorH,
        minZ: isNS ? wz - 0.28 : z - doorW / 2,
        maxZ: isNS ? wz + 0.28 : z + doorW / 2,
        type: 'door',
        mesh: doorMesh,
        disabled: false
      };
      colliders.push(dCol);

      const doorSign = (side === 'north' || side === 'east') ? 1 : -1;
      doors.push({
        id: `door_${doors.length + 1}`,
        pivot,
        pos: new THREE.Vector3(wx, baseY, wz),
        collider: dCol,
        open: false,
        openAngle: 0,
        targetAngle: 0,
        swingDir: doorSign * (Math.PI * 0.54),
        label: isClinic ? 'Πόρτα Ιατρείου' : `Πόρτα (${label})`
      });
    }

    buildSide('north'); buildSide('south'); buildSide('east'); buildSide('west');

    // Roof (pitched terracotta pyramid roof for village houses, sleek flat/trimmed roof for clinic!)
    if (isClinic) {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.35, d + 0.5), clinicWallMat);
      roof.position.set(x, baseY + h + 0.18, z);
      roof.castShadow = true; roof.receiveShadow = true;
      mapGroup.add(roof);
      // Iconic Glowing 3D Red Cross Beacon on Clinic Roof!
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.32, 0.32), clinicCrossMat);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.5, 0.32), clinicCrossMat);
      crossH.position.set(x, baseY + h + 1.15, z);
      crossV.position.set(x, baseY + h + 1.15, z);
      mapGroup.add(crossH, crossV);
      // Front "ΙΑΤΡΕΙΟ • +40 HP • $500" Signboard above entrance!
      const signMesh = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.14), clinicSignMat);
      if (doorSide === 'north') { signMesh.position.set(x, baseY + doorH + 0.68, z - d / 2 - 0.12); signMesh.rotation.y = Math.PI; }
      else if (doorSide === 'south') { signMesh.position.set(x, baseY + doorH + 0.68, z + d / 2 + 0.12); }
      else if (doorSide === 'east') { signMesh.position.set(x + w / 2 + 0.12, baseY + doorH + 0.68, z); signMesh.rotation.y = Math.PI / 2; }
      else { signMesh.position.set(x - w / 2 - 0.12, baseY + doorH + 0.68, z); signMesh.rotation.y = -Math.PI / 2; }
      mapGroup.add(signMesh);
    } else {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.9, 4), roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.set(x, baseY + h + 0.92, z);
      roof.castShadow = true; roof.receiveShadow = true;
      mapGroup.add(roof);
    }

    // Warm interior ceiling light so inside the house/clinic is clearly visible & atmospheric!
    const lamp = new THREE.PointLight(isClinic ? 0xdff7ff : 0xffd28a, isClinic ? 2.4 : 1.8, 9.5);
    lamp.position.set(x, baseY + h - 0.55, z);
    mapGroup.add(lamp);

    if (isClinic) {
      // Interior Clinic Props: Hospital Bed + Glowing Green First-Aid Med-Station!
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 2.2), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }));
      bedFrame.position.set(x - 1.5, baseY + 0.35, z + 0.4);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.45), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
      pillow.position.set(x - 1.5, baseY + 0.68, z + 1.15);
      mapGroup.add(bedFrame, pillow);

      // Glowing Medical Healing Station Counter!
      const medX = x + 1.15, medZ = z + 0.85;
      const medDesk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 0.9), clinicWallMat);
      medDesk.position.set(medX, baseY + 0.6, medZ);
      const medBox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.52, 0.45), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
      medBox.position.set(medX, baseY + 1.4, medZ);
      const medPlusH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.48), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
      const medPlusV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.48), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
      medPlusH.position.set(medX, baseY + 1.4, medZ);
      medPlusV.position.set(medX, baseY + 1.4, medZ);
      const healGlow = new THREE.PointLight(0x4ade80, 2.5, 6.0);
      healGlow.position.set(medX, baseY + 1.9, medZ);
      mapGroup.add(medDesk, medBox, medPlusH, medPlusV, healGlow);

      clinics.push({
        pos: new THREE.Vector3(medX, baseY, medZ),
        center: new THREE.Vector3(x, baseY, z),
        cost: 300,
        healAmount: 50,
        maxHp: 150
      });
    } else if (withChest) {
      // Interior wooden side table + Loot Chest placed cleanly opposite the doorway!
      const cx = doorSide === 'east' ? x - 1.45 : doorSide === 'west' ? x + 1.45 : x;
      const cz = doorSide === 'north' ? z + 1.45 : doorSide === 'south' ? z - 1.45 : z;
      addLootChest(cx, cz, label);
    }
  }

  let waypoints = [];

  if (!isMirage && !isInferno && !isNuke && !isItaly && !isOverpass && !isTrain && !isAncient && !isOffice && !isVertigo && !isAnubis && !isCobble && !isCache && !isSantorini && !isJungle) {
    // ====================================================
    //       MAP 1: DUST II (MULTI-LEVEL WITH RAMPS!)
    // ====================================================
    addBox(-14, 0, -26, 2.5, 7.0, 12, 'wall');
    addBox(-14, 0,   6, 2.5, 7.0, 26, 'wall');
    addBox(-14, 5.0, -13.5, 2.8, 2.0, 13, 'concrete', false);
    addBox(-32.5, 0, 8, 17, 7.0, 2.5, 'wall');
    addBox(-19.6, 4.8, 8, 9.2, 2.2, 2.8, 'concrete', false);

    addBox(14, 0, -26, 2.5, 7.0, 12, 'wall');
    addBox(14, 0,   6, 2.5, 7.0, 26, 'wall');
    addBox(14, 5.0, -13.5, 2.8, 2.0, 13, 'concrete', false);
    addBox(32.5, 0, 8, 17, 7.0, 2.5, 'wall');
    addBox(19.6, 4.8, 8, 9.2, 2.2, 2.8, 'concrete', false);

    // Iconic Mid Double Doors (WALLBANGABLE!)
    addBox(-7.8, 0, -8, 10.0, 5.6, 1.4, 'door');
    addBox( 7.8, 0, -8, 10.0, 5.6, 1.4, 'door');
    addBox(0, 4.4, -8, 6.2, 1.7, 1.9, 'concrete', false);

    // Elevated T-Spawn ridge cover (low sniper shield on left/right, clear AWP view down Mid!)
    addBox(-6.8, 0, 32, 2.6, 2.0, 2.6, 'crate', true, true);
    addBox( 6.8, 0, 32, 2.6, 2.0, 2.6, 'crate', true, true);
    addBarrel(-9.5, 31.5); addBarrel(9.5, 31.5);

    // CT-Spawn cover & canopy
    addBox(-5.5, 0, -33, 2.6, 2.0, 2.6, 'crate', true, true);
    addBox( 5.5, 0, -33, 2.6, 2.0, 2.6, 'crate', true, true);
    addCanopy(0, 6.6, -35, 16, 7.5, false);

    // Mid "Xbox" & lower mid
    addBox(-6.5, 0, 4.5, 3.0, 2.4, 3.0, 'crate', true, true);
    addBox( 6.5, 0, 11.5, 2.6, 1.6, 2.6, 'crate', true, true);
    addBox(-6.5, 0, -18, 2.4, 1.8, 2.4, 'crate', true, true);
    addBarrel(8.5, 2.0);
    addCanopy(0, 6.4, 12, 25, 5.5, true);
    addCanopy(0, 6.4, -2, 25, 4.8, false);

    // Elevated Site A (y = +1.35m!): A-Site Crates + Goose + Iconic A-Long Car!
    addBox(28.5, 0, -18, 3.6, 2.3, 3.6, 'crate', true, true);
    addBox(28.8, 2.3, -18.2, 2.1, 1.7, 2.1, 'crate', false, true);
    addBox(36.0, 0, -28.5, 2.8, 2.1, 2.8, 'crate', true, true);
    addDesertCar(35.5, -3.0, 0.25, 0x7a5c44); // Iconic A-Long Car!
    addBox(31.0, 0, 20.0, 3.2, 2.2, 2.4, 'crate', true, true);
    addBarrel(33.5, -18.5); addBarrel(34.5, -17.3);
    addCanopy(31, 7.4, -24, 15, 7, true);

    // Site B + Elevated B-Platform + Iconic B-Site Car!
    addBox(-28.5, 0, -18, 3.6, 2.3, 3.6, 'crate', true, true);
    addBox(-28.2, 2.3, -17.8, 2.1, 1.7, 2.1, 'crate', false, true);
    addBox(-36.0, 0, -28.5, 2.8, 2.1, 2.8, 'crate', true, true);
    addDesertCar(-35.5, -3.5, -0.35, 0x4e6678); // Iconic B-Site Car!
    addBox(-31.0, 0, 20.0, 3.2, 2.2, 2.4, 'crate', true, true);
    addBarrel(-33.5, -18.5); addBarrel(-34.5, -17.3);
    addCanopy(-31, 7.2, -24, 15, 7, false);

    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -36), neighbors: ['ct_west', 'ct_east', 'mid_north'] },
      { id: 'ct_west', pos: new THREE.Vector3(-19, 0, -36), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(19, 0, -36), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-25, 0, -31), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-23, 0, -14), neighbors: ['b_north', 'b_mid_conn', 'b_tunnels_exit'] },
      { id: 'b_west', pos: new THREE.Vector3(-36, 0, -15), neighbors: ['b_north', 'b_tunnels_exit'] },
      { id: 'b_mid_conn', pos: new THREE.Vector3(-14, 0, -14), neighbors: ['b_site', 'mid_north'] },
      { id: 'b_tunnels_exit', pos: new THREE.Vector3(-20, 0, -1), neighbors: ['b_site', 'b_west', 'b_tunnels_door'] },
      { id: 'b_tunnels_door', pos: new THREE.Vector3(-20, 0, 9), neighbors: ['b_tunnels_exit', 'b_tunnels_south'] },
      { id: 'b_tunnels_south', pos: new THREE.Vector3(-22, 0, 26), neighbors: ['b_tunnels_door', 't_west'] },
      { id: 'mid_north', pos: new THREE.Vector3(0, 0, -16), neighbors: ['ct_spawn', 'b_mid_conn', 'a_mid_conn', 'mid_doors'] },
      { id: 'mid_doors', pos: new THREE.Vector3(0, 0, -8), neighbors: ['mid_north', 'mid_center'] },
      { id: 'mid_center', pos: new THREE.Vector3(0, 0, 3), neighbors: ['mid_doors', 'mid_south'] },
      { id: 'mid_south', pos: new THREE.Vector3(0, 0, 17), neighbors: ['mid_center', 't_west', 't_east'] },
      { id: 'a_mid_conn', pos: new THREE.Vector3(14, 0, -14), neighbors: ['mid_north', 'a_site'] },
      { id: 'a_north', pos: new THREE.Vector3(25, 0, -31), neighbors: ['ct_east', 'a_site', 'a_east'] },
      { id: 'a_site', pos: new THREE.Vector3(23, 0, -14), neighbors: ['a_north', 'a_mid_conn', 'a_long_north'] },
      { id: 'a_east', pos: new THREE.Vector3(36, 0, -15), neighbors: ['a_north', 'a_long_north'] },
      { id: 'a_long_north', pos: new THREE.Vector3(20, 0, -1), neighbors: ['a_site', 'a_east', 'a_long_door'] },
      { id: 'a_long_door', pos: new THREE.Vector3(20, 0, 9), neighbors: ['a_long_north', 'a_long_south'] },
      { id: 'a_long_south', pos: new THREE.Vector3(22, 0, 26), neighbors: ['a_long_door', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-12, 0, 31), neighbors: ['t_spawn', 'b_tunnels_south', 'mid_south'] },
      { id: 't_east', pos: new THREE.Vector3(12, 0, 31), neighbors: ['t_spawn', 'a_long_south', 'mid_south'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 36), neighbors: ['t_west', 't_east'] }
    ];
  } else if (isMirage) {
    // ====================================================
    //         MAP 2: MIRAGE PALACE (MULTI-LEVEL!)
    // ====================================================
    addBox(-9.5, 0, -20, 9.0, 6.5, 2.2, 'wall');
    addBox( 9.5, 0, -20, 9.0, 6.5, 2.2, 'wall');
    addBox(0, 0, -20, 10.0, 1.25, 2.2, 'concrete');
    addBox(0, 4.5, -20, 10.2, 2.0, 2.4, 'concrete', false);

    addBox(14, 0, -28, 2.4, 7.0, 10, 'wall');
    addBox(14, 0,   8, 2.4, 7.0, 22, 'wall');
    addBox(14, 5.0, -13, 2.8, 2.0, 20, 'concrete', false);

    addBox(-14, 0, -28, 2.4, 7.0, 10, 'wall');
    addBox(-14, 0,   8, 2.4, 7.0, 22, 'wall');
    addBox(-14, 5.0, -13, 2.8, 2.0, 20, 'concrete', false);

    addBox(22, 0, 10, 12, 7.0, 2.4, 'wall');
    addBox(34.5, 4.9, 10, 13.5, 2.1, 2.8, 'concrete', false);
    addBox(29, 0, 10, 1.2, 7.0, 1.2, 'teal', false);
    addBox(39, 0, 10, 1.2, 7.0, 1.2, 'teal', false);

    addBox(-22, 0, 10, 12, 7.0, 2.4, 'wall');
    addBox(-34.5, 4.9, 10, 13.5, 2.1, 2.8, 'concrete', false);

    addBox(0, 0, 15, 3.6, 2.2, 3.6, 'crate', true, true);
    addBox(-7, 0, 1, 2.6, 1.9, 2.6, 'crate', true, true);
    addBox( 7, 0, -5, 2.6, 2.1, 2.6, 'crate', true, true);
    addCanopy(0, 6.4, 4, 24, 6.5, true);
    addCanopy(0, 6.4, -12, 24, 5.2, false);

    // Site A (Elevated!)
    addBox(27, 0, -17, 3.4, 2.4, 3.4, 'crate', true, true);
    addBox(27.2, 2.4, -17.2, 2.0, 1.8, 2.0, 'crate', false, true);
    addBox(21, 0, -5, 3.0, 1.7, 2.8, 'crate', true, true);
    addBox(35.5, 0, -29, 3.6, 3.2, 3.2, 'teal', true, true);
    addBox(33.5, 0, -4, 2.6, 1.9, 2.6, 'crate', true, true);
    addBarrel(23, -24); addBarrel(38, -16);
    addCanopy(28, 7.2, -16, 16, 8, false);

    // Site B (Iconic Parked Teal Van!)
    addDesertCar(-35.0, 1.5, 0.08, 0x2a7b88);
    addBox(-27.5, 0, -18, 3.4, 2.8, 3.4, 'concrete', true, true);
    addBox(-36, 0, -24, 2.6, 1.8, 3.4, 'crate', true, true);
    addBox(-20, 0, -24, 2.8, 2.2, 2.4, 'crate', true, true);
    addBarrel(-31, -8); addBarrel(-22, 22);
    addCanopy(-28, 6.4, -16, 16, 8, true);

    addBox(0, 0, 27, 8.0, 2.5, 1.8, 'wall');
    addBox(-7, 0, 33, 2.6, 2.0, 2.6, 'crate', true, true);
    addBox( 7, 0, 33, 2.6, 2.0, 2.6, 'crate', true, true);
    addBox(-6, 0, -33, 2.6, 2.0, 2.6, 'crate', true, true);
    addBox( 6, 0, -33, 2.6, 2.0, 2.6, 'crate', true, true);

    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -36), neighbors: ['ct_west', 'ct_east'] },
      { id: 'ct_west', pos: new THREE.Vector3(-19, 0, -36), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(19, 0, -36), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-27, 0, -32), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-22, 0, -14), neighbors: ['b_north', 'b_short_conn', 'b_apps_exit'] },
      { id: 'b_west', pos: new THREE.Vector3(-36, 0, -14), neighbors: ['b_north', 'b_apps_exit'] },
      { id: 'b_short_conn', pos: new THREE.Vector3(-14, 0, -12), neighbors: ['b_site', 'mid_center'] },
      { id: 'b_apps_exit', pos: new THREE.Vector3(-29, 0, 2), neighbors: ['b_site', 'b_west', 'b_apps_door'] },
      { id: 'b_apps_door', pos: new THREE.Vector3(-34, 0, 10), neighbors: ['b_apps_exit', 'b_apps_south'] },
      { id: 'b_apps_south', pos: new THREE.Vector3(-28, 0, 25), neighbors: ['b_apps_door', 't_west'] },
      { id: 'mid_center', pos: new THREE.Vector3(0, 0, -8), neighbors: ['b_short_conn', 'a_conn', 'mid_lower'] },
      { id: 'mid_lower', pos: new THREE.Vector3(0, 0, 6), neighbors: ['mid_center', 'mid_south_l', 'mid_south_r'] },
      { id: 'mid_south_l', pos: new THREE.Vector3(-7, 0, 17), neighbors: ['mid_lower', 't_west'] },
      { id: 'mid_south_r', pos: new THREE.Vector3(7, 0, 17), neighbors: ['mid_lower', 't_east'] },
      { id: 'a_conn', pos: new THREE.Vector3(14, 0, -12), neighbors: ['mid_center', 'a_site'] },
      { id: 'a_north', pos: new THREE.Vector3(26, 0, -32), neighbors: ['ct_east', 'a_site'] },
      { id: 'a_site', pos: new THREE.Vector3(22, 0, -14), neighbors: ['a_north', 'a_conn', 'a_palace_exit'] },
      { id: 'a_palace_exit', pos: new THREE.Vector3(33, 0, 2), neighbors: ['a_site', 'a_palace_door'] },
      { id: 'a_palace_door', pos: new THREE.Vector3(34, 0, 10), neighbors: ['a_palace_exit', 'a_palace_south'] },
      { id: 'a_palace_south', pos: new THREE.Vector3(28, 0, 25), neighbors: ['a_palace_door', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-12, 0, 31), neighbors: ['t_spawn', 'b_apps_south', 'mid_south_l'] },
      { id: 't_east', pos: new THREE.Vector3(12, 0, 31), neighbors: ['t_spawn', 'a_palace_south', 'mid_south_r'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 36), neighbors: ['t_west', 't_east'] }
    ];
  } else if (isNuke) {
    // ====================================================
    //     MAP 4: NUKE (INDUSTRIAL FACILITY & CONTAINERS!)
    // ====================================================
    // Central Reactor Warehouse Dividers
    addBox(-14, 0, -25, 2.4, 7.5, 14, 'wall');
    addBox(-14, 0,   9, 2.4, 7.5, 22, 'wall');
    addBox(-14, 5.2, -10, 2.8, 2.3, 16, 'concrete', false);

    addBox(14, 0, -25, 2.4, 7.5, 14, 'wall');
    addBox(14, 0,   9, 2.4, 7.5, 22, 'wall');
    addBox(14, 5.2, -10, 2.8, 2.3, 16, 'concrete', false);

    // Iconic Nuke Squeaky / Main Steel Blast Doors across Center
    addBox(-8.2, 0, -4, 9.2, 5.8, 1.5, 'door');
    addBox( 8.2, 0, -4, 9.2, 5.8, 1.5, 'door');
    addBox(0, 4.5, -4, 7.4, 1.8, 2.0, 'concrete', false);

    // Iconic Nuke Outside Shipping Containers ("Red Container" / "Blue Container"!)
    addBox(0, 0, 14, 3.6, 3.0, 8.2, 'crate', true, true);   // Giant Blue Shipping Container in Yard!
    addBox(-29, 0, 10, 14, 7.0, 2.4, 'wall');
    addBox( 29, 0, 10, 14, 7.0, 2.4, 'wall');

    // Site A: Nuclear Reactor Silo Cylinder + Cover Containers!
    const siloY = getTerrainHeight(28.5, -18);
    const silo = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 3.0, 4.6, 18),
      new THREE.MeshStandardMaterial({ color: 0xc9a032, roughness: 0.42, metalness: 0.55 })
    );
    silo.position.set(28.5, siloY + 2.3, -18);
    silo.castShadow = true; silo.receiveShadow = true;
    mapGroup.add(silo);
    colliders.push({ minX: 25.5, maxX: 31.5, minY: siloY, maxY: siloY + 4.6, minZ: -21.0, maxZ: -15.0, type: 'concrete', mesh: silo });
    radarWalls.push({ x: 28.5, z: -18, w: 6.0, d: 6.0, color: '#e0b238' });

    addBox(35, 0, -28, 3.2, 2.6, 5.4, 'crate', true, true);
    addBox(22, 0, -2, 3.0, 2.4, 4.6, 'crate', true, true);

    // Site B: Steel Containers + Forklift/Truck Cover!
    addBox(-28.5, 0, -18, 3.4, 2.8, 6.2, 'crate', true, true);
    addDesertCar(-35, -4, 0.15, 0xd49b28); // Industrial Yard Truck!
    addBox(-35, 0, -27, 3.2, 2.4, 3.2, 'crate', true, true);
    addBarrel(-22, -16); addBarrel(-21, -15); addBarrel(22, -18); addBarrel(9, 4);

    // Giant Iconic Nuclear Cooling Towers outside perimeter!
    const towerMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.85 });
    for (const [tx, tz] of [[-55, -52], [55, -52]]) {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 11.5, 34, 18, 1, true), towerMat);
      tw.position.set(tx, 17, tz);
      mapGroup.add(tw);
    }

    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -36), neighbors: ['ct_west', 'ct_east', 'mid_north'] },
      { id: 'ct_west', pos: new THREE.Vector3(-19, 0, -36), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(19, 0, -36), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-25, 0, -31), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-22, 0, -13), neighbors: ['b_north', 'b_conn', 'b_yard'] },
      { id: 'b_west', pos: new THREE.Vector3(-36, 0, -15), neighbors: ['b_north', 'b_yard'] },
      { id: 'b_conn', pos: new THREE.Vector3(-14, 0, -10), neighbors: ['b_site', 'mid_north'] },
      { id: 'b_yard', pos: new THREE.Vector3(-19, 0, 2), neighbors: ['b_site', 'b_west', 'b_door'] },
      { id: 'b_door', pos: new THREE.Vector3(-19, 0, 10), neighbors: ['b_yard', 'b_south'] },
      { id: 'b_south', pos: new THREE.Vector3(-22, 0, 26), neighbors: ['b_door', 't_west'] },
      { id: 'mid_north', pos: new THREE.Vector3(0, 0, -14), neighbors: ['ct_spawn', 'b_conn', 'a_conn', 'mid_doors'] },
      { id: 'mid_doors', pos: new THREE.Vector3(0, 0, -4), neighbors: ['mid_north', 'mid_center'] },
      { id: 'mid_center', pos: new THREE.Vector3(0, 0, 4), neighbors: ['mid_doors', 'mid_left', 'mid_right'] },
      { id: 'mid_left', pos: new THREE.Vector3(-7, 0, 14), neighbors: ['mid_center', 't_west'] },
      { id: 'mid_right', pos: new THREE.Vector3(7, 0, 14), neighbors: ['mid_center', 't_east'] },
      { id: 'a_conn', pos: new THREE.Vector3(14, 0, -10), neighbors: ['mid_north', 'a_site'] },
      { id: 'a_north', pos: new THREE.Vector3(25, 0, -31), neighbors: ['ct_east', 'a_site', 'a_east'] },
      { id: 'a_site', pos: new THREE.Vector3(22, 0, -13), neighbors: ['a_north', 'a_conn', 'a_yard'] },
      { id: 'a_east', pos: new THREE.Vector3(36, 0, -15), neighbors: ['a_north', 'a_yard'] },
      { id: 'a_yard', pos: new THREE.Vector3(19, 0, 4), neighbors: ['a_site', 'a_east', 'a_door'] },
      { id: 'a_door', pos: new THREE.Vector3(19, 0, 10), neighbors: ['a_yard', 'a_south'] },
      { id: 'a_south', pos: new THREE.Vector3(22, 0, 26), neighbors: ['a_door', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-12, 0, 31), neighbors: ['t_spawn', 'b_south', 'mid_left'] },
      { id: 't_east', pos: new THREE.Vector3(12, 0, 31), neighbors: ['t_spawn', 'a_south', 'mid_right'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 36), neighbors: ['t_west', 't_east'] }
    ];
  } else if (isInferno) {
    // ====================================================
    //     MAP 3: INFERNO (TUSCAN COURTYARD & BANANA!)
    // ====================================================
    addBox(-13, 0, -25, 2.5, 7.2, 14, 'wall');
    addBox(-13, 0,   8, 2.5, 7.2, 24, 'wall');
    addBox(-13, 5.0, -11, 2.8, 2.2, 14, 'concrete', false);

    addBox(13, 0, -25, 2.5, 7.2, 14, 'wall');
    addBox(13, 0,   8, 2.5, 7.2, 24, 'wall');
    addBox(13, 5.0, -11, 2.8, 2.2, 14, 'concrete', false);

    // Classic Inferno Mid Boiler / Archway Chokepoint
    addBox(-7.5, 0, -12, 8.5, 6.2, 2.2, 'wall');
    addBox( 7.5, 0, -12, 8.5, 6.2, 2.2, 'wall');
    addBox(0, 4.6, -12, 6.8, 2.0, 2.5, 'concrete', false);

    // Iconic Banana Corridor (West) with Car & Wooden Logs!
    addBox(-32, 0, 10, 16, 6.8, 2.4, 'wall');
    addBox(-19, 4.8, 10, 10, 2.0, 2.8, 'concrete', false);
    addDesertCar(-26, 2.0, 0.45, 0x8f4030);
    addBox(-34, 0, 20, 4.2, 1.3, 1.5, 'crate', true, true);

    // Iconic B-Site Tuscan Stone Fountain!
    const fBaseY = getTerrainHeight(-28.5, -18);
    const fMat = new THREE.MeshStandardMaterial({ map: tex.concreteTex, roughness: 0.72 });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x2c8db8, roughness: 0.12, metalness: 0.55 });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.9, 16), fMat);
    basin.position.set(-28.5, fBaseY + 0.45, -18);
    basin.castShadow = true; basin.receiveShadow = true;
    const water = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.12, 16), waterMat);
    water.position.set(-28.5, fBaseY + 0.85, -18);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.2, 12), fMat);
    pillar.position.set(-28.5, fBaseY + 1.6, -18);
    mapGroup.add(basin, water, pillar);
    colliders.push({ minX: -31.1, maxX: -25.9, minY: fBaseY, maxY: fBaseY + 1.0, minZ: -20.6, maxZ: -15.4, type: 'concrete', mesh: basin });
    radarWalls.push({ x: -28.5, z: -18, w: 5.2, d: 5.2, color: '#459cc4' });

    // Site A (East): Truck/Pit Cover & Crates
    addBox(32, 0, 10, 16, 6.8, 2.4, 'wall');
    addBox(19, 4.8, 10, 10, 2.0, 2.8, 'concrete', false);
    addBox(27, 0, -18, 3.2, 2.2, 3.2, 'crate', true, true);
    addBox(35, 0, -24, 3.0, 2.1, 2.8, 'crate', true, true);
    addDesertCar(34, -3.5, -0.2, 0x456b4e);
    addCanopy(28, 7.2, -16, 16, 8, true);
    addCanopy(-28, 7.2, -16, 16, 8, false);
    addCanopy(0, 6.6, 4, 22, 6, true);

    addBox(0, 0, 4, 3.2, 2.0, 3.2, 'crate', true, true);
    addBox(-6, 0, 18, 2.6, 1.8, 2.6, 'crate', true, true);
    addBox( 6, 0, 18, 2.6, 1.8, 2.6, 'crate', true, true);
    addBox(-6, 0, -33, 2.6, 2.0, 2.6, 'crate', true, true);
    addBox( 6, 0, -33, 2.6, 2.0, 2.6, 'crate', true, true);
    addBarrel(8, -5); addBarrel(-8, -5);

    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -36), neighbors: ['ct_west', 'ct_east', 'mid_north'] },
      { id: 'ct_west', pos: new THREE.Vector3(-19, 0, -36), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(19, 0, -36), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-25, 0, -31), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-22, 0, -13), neighbors: ['b_north', 'b_conn', 'b_banana'] },
      { id: 'b_west', pos: new THREE.Vector3(-36, 0, -15), neighbors: ['b_north', 'b_banana'] },
      { id: 'b_conn', pos: new THREE.Vector3(-13, 0, -11), neighbors: ['b_site', 'mid_north'] },
      { id: 'b_banana', pos: new THREE.Vector3(-19, 0, 2), neighbors: ['b_site', 'b_west', 'b_banana_door'] },
      { id: 'b_banana_door', pos: new THREE.Vector3(-19, 0, 11), neighbors: ['b_banana', 'b_south'] },
      { id: 'b_south', pos: new THREE.Vector3(-22, 0, 26), neighbors: ['b_banana_door', 't_west'] },
      { id: 'mid_north', pos: new THREE.Vector3(0, 0, -19), neighbors: ['ct_spawn', 'b_conn', 'a_conn', 'mid_arch'] },
      { id: 'mid_arch', pos: new THREE.Vector3(0, 0, -12), neighbors: ['mid_north', 'mid_center'] },
      { id: 'mid_center', pos: new THREE.Vector3(0, 0, -2), neighbors: ['mid_arch', 'mid_south'] },
      { id: 'mid_south', pos: new THREE.Vector3(0, 0, 14), neighbors: ['mid_center', 't_west', 't_east'] },
      { id: 'a_conn', pos: new THREE.Vector3(13, 0, -11), neighbors: ['mid_north', 'a_site'] },
      { id: 'a_north', pos: new THREE.Vector3(25, 0, -31), neighbors: ['ct_east', 'a_site', 'a_east'] },
      { id: 'a_site', pos: new THREE.Vector3(22, 0, -13), neighbors: ['a_north', 'a_conn', 'a_apts'] },
      { id: 'a_east', pos: new THREE.Vector3(36, 0, -15), neighbors: ['a_north', 'a_apts'] },
      { id: 'a_apts', pos: new THREE.Vector3(19, 0, 2), neighbors: ['a_site', 'a_east', 'a_apts_door'] },
      { id: 'a_apts_door', pos: new THREE.Vector3(19, 0, 11), neighbors: ['a_apts', 'a_south'] },
      { id: 'a_south', pos: new THREE.Vector3(22, 0, 26), neighbors: ['a_apts_door', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-12, 0, 31), neighbors: ['t_spawn', 'b_south', 'mid_south'] },
      { id: 't_east', pos: new THREE.Vector3(12, 0, 31), neighbors: ['t_spawn', 'a_south', 'mid_south'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 36), neighbors: ['t_west', 't_east'] }
    ];
  } else if (isItaly) {
    // ====================================================
    //  MAP 5: ITALY (VILLAGE PIAZZA, 3 HOUSES & CLINIC!)
    // ====================================================
    addBox(-13.5, 0, -25, 2.4, 7.0, 14, 'wall');
    addBox(-13.5, 0,   4, 2.4, 7.0, 18, 'wall');
    addBox(-13.5, 4.8, -11.5, 2.6, 2.2, 13, 'concrete', false);

    addBox(13.5, 0, -25, 2.4, 7.0, 14, 'wall');
    addBox(13.5, 0,   4, 2.4, 7.0, 18, 'wall');
    addBox(13.5, 4.8, -11.5, 2.6, 2.2, 13, 'concrete', false);

    // Classic Italian Archway Market Gates (East & West)
    addBox(-32, 0, 8, 16, 6.6, 2.2, 'wall');
    addBox(-19, 4.8, 8, 10, 2.0, 2.6, 'concrete', false);
    addBox( 32, 0, 8, 16, 6.6, 2.2, 'wall');
    addBox( 19, 4.8, 8, 10, 2.0, 2.6, 'concrete', false);

    // Mid Village Stone Fountain & Colorful Market Canopies
    const mfY = getTerrainHeight(0, -14);
    const fMat = new THREE.MeshStandardMaterial({ map: tex.concreteTex, roughness: 0.72 });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x2c95c2, roughness: 0.12, metalness: 0.55 });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.0, 0.9, 16), fMat);
    basin.position.set(0, mfY + 0.45, -14); basin.castShadow = true; basin.receiveShadow = true;
    const water = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.12, 16), waterMat);
    water.position.set(0, mfY + 0.85, -14);
    mapGroup.add(basin, water);
    colliders.push({ minX: -2.9, maxX: 2.9, minY: mfY, maxY: mfY + 1.0, minZ: -16.9, maxZ: -11.1, type: 'concrete', mesh: basin });
    radarWalls.push({ x: 0, z: -14, w: 5.8, d: 5.8, color: '#459cc4' });

    // 3rd Enterable House right in Italy Mid Market!
    addEnterableHouse({ x: 0, z: -2.5, w: 6.4, d: 5.8, h: 4.1, doorSide: 'south', label: 'Σπίτι Αγοράς', withChest: true });

    // Cypress Trees, Market Stalls & Site Covers
    addPineTree(-22, -26, 1.15); addPineTree(22, -26, 1.15);
    addPineTree(-10, -33, 1.0);  addPineTree(10, -33, 1.0);
    addCanopy(28, 7.0, -16, 15, 8, true);
    addCanopy(-28, 7.0, -16, 15, 8, false);
    addBox(27, 0, -18, 3.2, 2.2, 3.2, 'crate', true, true);
    addBox(-28, 0, -17, 3.2, 2.2, 3.2, 'crate', true, true);
    addDesertCar(-34, -2, 0.25, 0x8f3f2f);
    addDesertCar( 34, -2, -0.25, 0x3b6d54);
    addBarrel(9, -6); addBarrel(-9, -6);

    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -36), neighbors: ['ct_west', 'ct_east', 'mid_north'] },
      { id: 'ct_west', pos: new THREE.Vector3(-19, 0, -36), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(19, 0, -36), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-26, 0, -30), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-22, 0, -13), neighbors: ['b_north', 'b_conn', 'b_lane'] },
      { id: 'b_west', pos: new THREE.Vector3(-36, 0, -15), neighbors: ['b_north', 'b_lane'] },
      { id: 'b_conn', pos: new THREE.Vector3(-13.5, 0, -11.5), neighbors: ['b_site', 'mid_north'] },
      { id: 'b_lane', pos: new THREE.Vector3(-19, 0, 2), neighbors: ['b_site', 'b_west', 'b_south'] },
      { id: 'b_south', pos: new THREE.Vector3(-19, 0, 20), neighbors: ['b_lane', 't_west'] },
      { id: 'mid_north', pos: new THREE.Vector3(0, 0, -21), neighbors: ['ct_spawn', 'b_conn', 'a_conn', 'mid_left', 'mid_right'] },
      { id: 'mid_left', pos: new THREE.Vector3(-7.5, 0, -4), neighbors: ['mid_north', 'mid_south'] },
      { id: 'mid_right', pos: new THREE.Vector3(7.5, 0, -4), neighbors: ['mid_north', 'mid_south'] },
      { id: 'mid_south', pos: new THREE.Vector3(0, 0, 12), neighbors: ['mid_left', 'mid_right', 't_west', 't_east'] },
      { id: 'a_conn', pos: new THREE.Vector3(13.5, 0, -11.5), neighbors: ['mid_north', 'a_site'] },
      { id: 'a_north', pos: new THREE.Vector3(26, 0, -30), neighbors: ['ct_east', 'a_site', 'a_east'] },
      { id: 'a_site', pos: new THREE.Vector3(22, 0, -13), neighbors: ['a_north', 'a_conn', 'a_lane'] },
      { id: 'a_east', pos: new THREE.Vector3(36, 0, -15), neighbors: ['a_north', 'a_lane'] },
      { id: 'a_lane', pos: new THREE.Vector3(19, 0, 2), neighbors: ['a_site', 'a_east', 'a_south'] },
      { id: 'a_south', pos: new THREE.Vector3(19, 0, 20), neighbors: ['a_lane', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-11, 0, 31), neighbors: ['t_spawn', 'b_south', 'mid_south'] },
      { id: 't_east', pos: new THREE.Vector3(11, 0, 31), neighbors: ['t_spawn', 'a_south', 'mid_south'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 36), neighbors: ['t_west', 't_east'] }
    ];
  } else if (isOverpass) {
    // ====================================================
    //  MAP 6: OVERPASS (PARK, HIGHWAY BRIDGE, HOUSES & CLINIC!)
    // ====================================================
    // Iconic Massive Overhead Highway Overpass Bridge spanning East-West across Mid!
    addBox(0, 5.4, -4, 78, 1.4, 7.2, 'concrete', false);
    // Guardrails on top of bridge
    addBox(0, 6.8, -7.4, 78, 0.9, 0.4, 'concrete', false);
    addBox(0, 6.8, -0.6, 78, 0.9, 0.4, 'concrete', false);
    // Heavy Concrete Bridge Support Pillars (natural tactical cover!)
    for (const px of [-24, -10, 10, 24]) {
      addBox(px, 0, -4, 2.2, 5.5, 2.2, 'concrete', true);
    }

    // Park Retaining Walls & Tunnel Corridors
    addBox(-14, 0, -25, 2.4, 6.4, 15, 'wall');
    addBox(-14, 0,   9, 2.4, 6.4, 15, 'wall');
    addBox( 14, 0, -25, 2.4, 6.4, 15, 'wall');
    addBox( 14, 0,   9, 2.4, 6.4, 15, 'wall');
    addBox(-32, 0, 10, 16, 5.8, 2.2, 'wall');
    addBox( 32, 0, 10, 16, 5.8, 2.2, 'wall');

    // Tall Park Pine Trees, Tactical Vehicles & Site Crates!
    addPineTree(-22, -28, 1.25); addPineTree(22, -28, 1.25);
    addPineTree(-7, -28, 1.1);   addPineTree(7, -28, 1.1);
    addPineTree(-35, 3, 1.15);   addPineTree(35, 3, 1.15);
    addDesertCar(28, -22, 0.15, 0x3b586e);
    addDesertCar(-28, -22, -0.15, 0x4b5c49);
    addBox(27, 0, -14, 3.2, 2.2, 3.2, 'crate', true, true);
    addBox(-28, 0, -14, 3.2, 2.2, 3.2, 'crate', true, true);
    addBox(0, 0, -14, 3.6, 2.2, 2.4, 'crate', true, true);
    addBox(0, 0, 8, 3.4, 2.0, 2.8, 'crate', true, true);
    addBarrel(6, -12); addBarrel(-6, -12);

    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -36), neighbors: ['ct_west', 'ct_east', 'mid_north'] },
      { id: 'ct_west', pos: new THREE.Vector3(-19, 0, -36), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(19, 0, -36), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-26, 0, -30), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-22, 0, -13), neighbors: ['b_north', 'b_conn', 'b_lane'] },
      { id: 'b_west', pos: new THREE.Vector3(-36, 0, -15), neighbors: ['b_north', 'b_lane'] },
      { id: 'b_conn', pos: new THREE.Vector3(-14, 0, -10), neighbors: ['b_site', 'mid_north'] },
      { id: 'b_lane', pos: new THREE.Vector3(-19, 0, 3), neighbors: ['b_site', 'b_west', 'b_south'] },
      { id: 'b_south', pos: new THREE.Vector3(-19, 0, 19), neighbors: ['b_lane', 't_west'] },
      { id: 'mid_north', pos: new THREE.Vector3(0, 0, -21), neighbors: ['ct_spawn', 'b_conn', 'a_conn', 'mid_bridge'] },
      { id: 'mid_bridge', pos: new THREE.Vector3(0, 0, -4), neighbors: ['mid_north', 'mid_south'] },
      { id: 'mid_south', pos: new THREE.Vector3(0, 0, 14), neighbors: ['mid_bridge', 't_west', 't_east'] },
      { id: 'a_conn', pos: new THREE.Vector3(14, 0, -10), neighbors: ['mid_north', 'a_site'] },
      { id: 'a_north', pos: new THREE.Vector3(26, 0, -30), neighbors: ['ct_east', 'a_site', 'a_east'] },
      { id: 'a_site', pos: new THREE.Vector3(22, 0, -13), neighbors: ['a_north', 'a_conn', 'a_lane'] },
      { id: 'a_east', pos: new THREE.Vector3(36, 0, -15), neighbors: ['a_north', 'a_lane'] },
      { id: 'a_lane', pos: new THREE.Vector3(19, 0, 3), neighbors: ['a_site', 'a_east', 'a_south'] },
      { id: 'a_south', pos: new THREE.Vector3(19, 0, 19), neighbors: ['a_lane', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-11, 0, 31), neighbors: ['t_spawn', 'b_south', 'mid_south'] },
      { id: 't_east', pos: new THREE.Vector3(11, 0, 31), neighbors: ['t_spawn', 'a_south', 'mid_south'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 36), neighbors: ['t_west', 't_east'] }
    ];
  } else if (isTrain) {
    // ====================================================
    //  MAP 7: TRAIN (INDUSTRIAL RAILYARD, FREIGHT CARS & GANTRIES!)
    // ====================================================
    const railMat = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.35, metalness: 0.85 });
    const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.92 });
    const trainCols = [0x9e3028, 0x2a5478, 0x3a6e4c, 0xb87a24];
    function addFreightTrain(tx, tz, len = 14, colHex = 0x9e3028, isTanker = false) {
      const y = getTerrainHeight(tx, tz);
      const tMat = new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.48, metalness: 0.42 });
      if (isTanker) {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, len, 14), tMat);
        tank.rotation.x = Math.PI / 2;
        tank.position.set(tx, y + 2.35, tz);
        tank.castShadow = true; tank.receiveShadow = true;
        mapGroup.add(tank);
      } else {
        const car = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.1, len), tMat);
        car.position.set(tx, y + 2.25, tz);
        car.castShadow = true; car.receiveShadow = true;
        car.userData.isMap = true; car.userData.surfaceType = 'crate';
        mapGroup.add(car); mapMeshes.push(car);
      }
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.55, len + 0.8), railMat);
      chassis.position.set(tx, y + 0.52, tz);
      mapGroup.add(chassis);
      colliders.push({ minX: tx - 1.75, maxX: tx + 1.75, minY: y, maxY: y + 3.85, minZ: tz - len / 2, maxZ: tz + len / 2, type: 'wall', mesh: chassis });
      radarWalls.push({ x: tx, z: tz, w: 3.5, d: len, color: '#' + colHex.toString(16).padStart(6, '0') });
    }

    // Parallel Steel Railway Tracks spanning North-South across the 156m railyard!
    for (const rx of [-28, -10, 10, 28]) {
      for (const ox of [-0.95, 0.95]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 130), railMat);
        rail.position.set(rx + ox, 0.08, 0);
        mapGroup.add(rail);
      }
      for (let sz = -60; sz <= 60; sz += 3.5) {
        const sl = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 0.35), sleeperMat);
        sl.position.set(rx, 0.04, sz);
        mapGroup.add(sl);
      }
    }
    // Iconic 3D Freight Trains & Tanker Cars across Sites A, Mid & Site B!
    addFreightTrain(-28, -18, 15, trainCols[0], false);
    addFreightTrain(-28,  10, 14, trainCols[1], true);
    addFreightTrain(-10, -24, 14, trainCols[2], true);
    addFreightTrain(-10,   4, 15, trainCols[3], false);
    addFreightTrain( 10, -14, 15, trainCols[1], false);
    addFreightTrain( 10,  16, 13, trainCols[0], true);
    addFreightTrain( 28, -16, 16, trainCols[2], false);
    addFreightTrain( 28,  14, 14, trainCols[3], false);

    // Overhead Steel Railway Signal Gantries & Depot Walls
    for (const gz of [-28, 22]) {
      addBox(-42, 0, gz, 2.0, 8.0, 2.0, 'concrete', true);
      addBox( 42, 0, gz, 2.0, 8.0, 2.0, 'concrete', true);
      addBox(0, 7.2, gz, 86, 1.0, 1.4, 'teal', false);
    }
    addBox(-46, 0, -2, 2.4, 6.2, 24, 'wall');
    addBox( 46, 0, -2, 2.4, 6.2, 24, 'wall');
    addBarrel(0, -10); addBarrel(0, 12);

    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -56), neighbors: ['ct_west', 'ct_east', 'mid_north'] },
      { id: 'ct_west', pos: new THREE.Vector3(-20, 0, -50), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(20, 0, -50), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-20, 0, -34), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-20, 0, -14), neighbors: ['b_north', 'b_conn', 'b_lane'] },
      { id: 'b_west', pos: new THREE.Vector3(-38, 0, -14), neighbors: ['b_north', 'b_lane'] },
      { id: 'b_conn', pos: new THREE.Vector3(0, 0, -14), neighbors: ['b_site', 'mid_north', 'a_site'] },
      { id: 'b_lane', pos: new THREE.Vector3(-20, 0, 8), neighbors: ['b_site', 'b_west', 'b_south'] },
      { id: 'b_south', pos: new THREE.Vector3(-20, 0, 32), neighbors: ['b_lane', 't_west'] },
      { id: 'mid_north', pos: new THREE.Vector3(0, 0, -34), neighbors: ['ct_spawn', 'b_conn', 'mid_south'] },
      { id: 'mid_south', pos: new THREE.Vector3(0, 0, 24), neighbors: ['mid_north', 'b_conn', 't_west', 't_east'] },
      { id: 'a_north', pos: new THREE.Vector3(20, 0, -34), neighbors: ['ct_east', 'a_site', 'a_east'] },
      { id: 'a_site', pos: new THREE.Vector3(20, 0, -14), neighbors: ['a_north', 'b_conn', 'a_lane'] },
      { id: 'a_east', pos: new THREE.Vector3(38, 0, -14), neighbors: ['a_north', 'a_lane'] },
      { id: 'a_lane', pos: new THREE.Vector3(20, 0, 8), neighbors: ['a_site', 'a_east', 'a_south'] },
      { id: 'a_south', pos: new THREE.Vector3(20, 0, 32), neighbors: ['a_lane', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-18, 0, 50), neighbors: ['t_spawn', 'b_south', 'mid_south'] },
      { id: 't_east', pos: new THREE.Vector3(18, 0, 50), neighbors: ['t_spawn', 'a_south', 'mid_south'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 56), neighbors: ['t_west', 't_east'] }
    ];
  } else if (isAncient) {
    // ====================================================
    //  MAP 8: ANCIENT (MAYAN JUNGLE TEMPLE PYRAMID & RUINS!)
    // ====================================================
    // Monumental Stepped Mayan Stone Pyramid right in the heart of Mid!
    addBox(0, 0, -6, 13.0, 2.4, 13.0, 'wall');
    addBox(0, 2.4, -6, 9.6, 2.4, 9.6, 'wall', false);
    addBox(0, 4.8, -6, 6.2, 2.2, 6.2, 'wall', false);
    addBox(0, 7.0, -6, 3.6, 2.2, 3.6, 'concrete', false);

    // Ancient Carved Temple Walls, Archways & Mossy Monolith Pillars!
    addBox(-16, 0, -28, 2.6, 7.0, 14, 'wall');
    addBox(-16, 0,  10, 2.6, 7.0, 16, 'wall');
    addBox( 16, 0, -28, 2.6, 7.0, 14, 'wall');
    addBox( 16, 0,  10, 2.6, 7.0, 16, 'wall');
    addBox(-34, 0,  12, 16, 6.4, 2.6, 'wall');
    addBox( 34, 0,  12, 16, 6.4, 2.6, 'wall');
    for (const [px, pz] of [[-26, -24], [26, -24], [-10, 24], [10, 24], [-40, -6], [40, -6]]) {
      addBox(px, 0, pz, 2.2, 6.8, 2.2, 'wall', true);
    }
    // Lush Jungle Trees & Relic Crates around Sites A & B!
    for (const [tx, tz] of [[-24, -34], [24, -34], [-42, -24], [42, -24], [-38, 24], [38, 24], [-12, -38], [12, -38], [-54, 4], [54, 4]]) {
      addPineTree(tx, tz, 1.3);
    }
    addBox(28, 0, -16, 3.2, 2.2, 3.2, 'crate', true, true);
    addBox(-28, 0, -16, 3.2, 2.2, 3.2, 'crate', true, true);
    addBarrel(9, -16); addBarrel(-9, -16);

    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -56), neighbors: ['ct_west', 'ct_east', 'mid_north'] },
      { id: 'ct_west', pos: new THREE.Vector3(-22, 0, -50), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(22, 0, -50), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-28, 0, -32), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-24, 0, -14), neighbors: ['b_north', 'b_conn', 'b_lane'] },
      { id: 'b_west', pos: new THREE.Vector3(-42, 0, -14), neighbors: ['b_north', 'b_lane'] },
      { id: 'b_conn', pos: new THREE.Vector3(-10, 0, -14), neighbors: ['b_site', 'mid_north', 'mid_left'] },
      { id: 'b_lane', pos: new THREE.Vector3(-22, 0, 4), neighbors: ['b_site', 'b_west', 'b_south'] },
      { id: 'b_south', pos: new THREE.Vector3(-22, 0, 26), neighbors: ['b_lane', 't_west'] },
      { id: 'mid_north', pos: new THREE.Vector3(0, 0, -24), neighbors: ['ct_spawn', 'b_conn', 'a_conn', 'mid_left', 'mid_right'] },
      { id: 'mid_left', pos: new THREE.Vector3(-10, 0, -5), neighbors: ['mid_north', 'mid_south'] },
      { id: 'mid_right', pos: new THREE.Vector3(10, 0, -5), neighbors: ['mid_north', 'mid_south'] },
      { id: 'mid_south', pos: new THREE.Vector3(0, 0, 14), neighbors: ['mid_left', 'mid_right', 't_west', 't_east'] },
      { id: 'a_conn', pos: new THREE.Vector3(10, 0, -14), neighbors: ['mid_north', 'a_site', 'mid_right'] },
      { id: 'a_north', pos: new THREE.Vector3(28, 0, -32), neighbors: ['ct_east', 'a_site', 'a_east'] },
      { id: 'a_site', pos: new THREE.Vector3(24, 0, -14), neighbors: ['a_north', 'a_conn', 'a_lane'] },
      { id: 'a_east', pos: new THREE.Vector3(42, 0, -14), neighbors: ['a_north', 'a_lane'] },
      { id: 'a_lane', pos: new THREE.Vector3(22, 0, 4), neighbors: ['a_site', 'a_east', 'a_south'] },
      { id: 'a_south', pos: new THREE.Vector3(22, 0, 26), neighbors: ['a_lane', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-18, 0, 50), neighbors: ['t_spawn', 'b_south', 'mid_south'] },
      { id: 't_east', pos: new THREE.Vector3(18, 0, 50), neighbors: ['t_spawn', 'a_south', 'mid_south'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 56), neighbors: ['t_west', 't_east'] }
    ];
  } else if (isOffice) {
    // ====================================================
    //  MAP 9: OFFICE (SNOWY ALPINE COMPOUND, LODGES & FROSTED PINES!)
    // ====================================================
    addBox(-15, 0, -26, 2.4, 6.8, 16, 'wall');
    addBox(-15, 0,  10, 2.4, 6.8, 16, 'wall');
    addBox( 15, 0, -26, 2.4, 6.8, 16, 'wall');
    addBox( 15, 0,  10, 2.4, 6.8, 16, 'wall');
    addBox(-34, 0,   8, 16, 6.2, 2.4, 'wall');
    addBox( 34, 0,   8, 16, 6.2, 2.4, 'wall');
    // Glass-and-steel skybridge spanning the Snowy Courtyard!
    addBox(0, 5.2, -10, 32, 1.2, 5.0, 'teal', false);
    addBox(-8, 0, -10, 1.8, 5.4, 1.8, 'concrete', true);
    addBox( 8, 0, -10, 1.8, 5.4, 1.8, 'concrete', true);

    // Extra Snowy Office Lodge right in Mid Courtyard!
    addEnterableHouse({ x: 0, z: 6, w: 7.2, d: 6.4, h: 4.2, doorSide: 'north', label: 'Κεντρικό Γραφείο', withChest: true });

    // Frosted Alpine Pine Trees & Snow-Covered Vehicles!
    for (const [tx, tz] of [[-26, -32], [26, -32], [-42, -18], [42, -18], [-38, 22], [38, 22], [-56, 0], [56, 0], [0, -34]]) {
      addPineTree(tx, tz, 1.28);
    }
    addDesertCar(-28, -22, 0.2, 0xdbeafe);
    addDesertCar( 28, -22, -0.2, 0x385878);
    addBox(27, 0, -14, 3.2, 2.2, 3.2, 'crate', true, true);
    addBox(-28, 0, -14, 3.2, 2.2, 3.2, 'crate', true, true);
    addBarrel(9, -18); addBarrel(-9, -18);

    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -56), neighbors: ['ct_west', 'ct_east', 'mid_north'] },
      { id: 'ct_west', pos: new THREE.Vector3(-22, 0, -50), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(22, 0, -50), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-28, 0, -32), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-24, 0, -14), neighbors: ['b_north', 'b_conn', 'b_lane'] },
      { id: 'b_west', pos: new THREE.Vector3(-42, 0, -14), neighbors: ['b_north', 'b_lane'] },
      { id: 'b_conn', pos: new THREE.Vector3(-12, 0, -12), neighbors: ['b_site', 'mid_north'] },
      { id: 'b_lane', pos: new THREE.Vector3(-22, 0, 4), neighbors: ['b_site', 'b_west', 'b_south'] },
      { id: 'b_south', pos: new THREE.Vector3(-22, 0, 26), neighbors: ['b_lane', 't_west'] },
      { id: 'mid_north', pos: new THREE.Vector3(0, 0, -24), neighbors: ['ct_spawn', 'b_conn', 'a_conn', 'mid_left', 'mid_right'] },
      { id: 'mid_left', pos: new THREE.Vector3(-9, 0, 6), neighbors: ['mid_north', 'mid_south'] },
      { id: 'mid_right', pos: new THREE.Vector3(9, 0, 6), neighbors: ['mid_north', 'mid_south'] },
      { id: 'mid_south', pos: new THREE.Vector3(0, 0, 22), neighbors: ['mid_left', 'mid_right', 't_west', 't_east'] },
      { id: 'a_conn', pos: new THREE.Vector3(12, 0, -12), neighbors: ['mid_north', 'a_site'] },
      { id: 'a_north', pos: new THREE.Vector3(28, 0, -32), neighbors: ['ct_east', 'a_site', 'a_east'] },
      { id: 'a_site', pos: new THREE.Vector3(24, 0, -14), neighbors: ['a_north', 'a_conn', 'a_lane'] },
      { id: 'a_east', pos: new THREE.Vector3(42, 0, -14), neighbors: ['a_north', 'a_lane'] },
      { id: 'a_lane', pos: new THREE.Vector3(22, 0, 4), neighbors: ['a_site', 'a_east', 'a_south'] },
      { id: 'a_south', pos: new THREE.Vector3(22, 0, 26), neighbors: ['a_lane', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-18, 0, 50), neighbors: ['t_spawn', 'b_south', 'mid_south'] },
      { id: 't_east', pos: new THREE.Vector3(18, 0, 50), neighbors: ['t_spawn', 'a_south', 'mid_south'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 56), neighbors: ['t_west', 't_east'] }
    ];
  } else if (isVertigo) {
    // ====================================================
    //  MAP 10: VERTIGO (SKYSCRAPER ROOFTOP, YELLOW CRANES & STEEL GIRDERS!)
    // ====================================================
    const craneMat = new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.42, metalness: 0.55 });
    const girderMat = new THREE.MeshStandardMaterial({ color: 0xb03a2e, roughness: 0.48, metalness: 0.62 });
    // Central Concrete Elevator Core + Steel Girder Scaffolding across Mid!
    addBox(0, 0, -8, 12, 9.5, 10, 'concrete');
    addBox(-18, 0, -24, 2.4, 6.2, 18, 'wall');
    addBox( 18, 0, -24, 2.4, 6.2, 18, 'wall');
    addBox(-18, 0,  14, 2.4, 6.2, 18, 'wall');
    addBox( 18, 0,  14, 2.4, 6.2, 18, 'wall');
    // Iconic Tall Yellow Skyscraper Construction Cranes!
    for (const [cx, cz, ry] of [[-44, -34, 0.4], [44, 28, -2.5]]) {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(2.6, 30, 2.6), craneMat);
      mast.position.set(cx, 15, cz); mapGroup.add(mast);
      const jib = new THREE.Mesh(new THREE.BoxGeometry(34, 1.8, 1.8), craneMat);
      jib.position.set(cx, 29, cz); jib.rotation.y = ry; mapGroup.add(jib);
      colliders.push({ minX: cx - 1.5, maxX: cx + 1.5, minY: 0, maxY: 30, minZ: cz - 1.5, maxZ: cz + 1.5, type: 'wall', mesh: mast });
    }
    // Red Steel Construction I-Beams & Supply Crates!
    for (const gz of [-26, 6, 30]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(38, 0.85, 0.9), girderMat);
      beam.position.set(0, 6.5, gz); mapGroup.add(beam);
    }
    addBox(28, 0, -16, 3.6, 2.4, 3.4, 'crate', true, true);
    addBox(-28, 0, -16, 3.6, 2.4, 3.4, 'crate', true, true);
    addBarrel(11, -18); addBarrel(-11, -18); addBarrel(11, 16); addBarrel(-11, 16);
  } else if (isAnubis) {
    // ====================================================
    //  MAP 11: ANUBIS (EGYPTIAN TURQUOISE CANALS, STONE BRIDGES & OBELISKS!)
    // ====================================================
    const canalWaterMat = new THREE.MeshStandardMaterial({ color: 0x16a8b8, roughness: 0.10, metalness: 0.62 });
    const obeliskMat = new THREE.MeshStandardMaterial({ color: 0xd9b37c, roughness: 0.72 });
    const goldCapMat = new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.22, metalness: 0.88 });
    // Glowing Turquoise Egyptian Canal running through Mid + Arched Stone Bridges!
    const canal = new THREE.Mesh(new THREE.PlaneGeometry(11, 140), canalWaterMat);
    canal.rotation.x = -Math.PI / 2; canal.position.set(0, 0.05, 0);
    mapGroup.add(canal);
    for (const bz of [-32, -8, 18, 42]) {
      addBox(0, 0, bz, 15, 0.55, 5.2, 'concrete', true); // Walkable canal bridges!
    }
    // Monumental Sandstone Egyptian Obelisks with Golden Pyramidion Tips!
    for (const [ox, oz] of [[-24, -28], [24, -28], [-24, 26], [24, 26]]) {
      const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.6, 13, 4), obeliskMat);
      ob.position.set(ox, 6.5, oz); ob.rotation.y = Math.PI / 4; mapGroup.add(ob);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.2, 4), goldCapMat);
      tip.position.set(ox, 14.1, oz); tip.rotation.y = Math.PI / 4; mapGroup.add(tip);
      colliders.push({ minX: ox - 1.6, maxX: ox + 1.6, minY: 0, maxY: 14, minZ: oz - 1.6, maxZ: oz + 1.6, type: 'wall', mesh: ob });
    }
    addBox(-17, 0, -20, 2.4, 6.8, 18, 'wall');
    addBox( 17, 0, -20, 2.4, 6.8, 18, 'wall');
    addBox(-17, 0,  16, 2.4, 6.8, 18, 'wall');
    addBox( 17, 0,  16, 2.4, 6.8, 18, 'wall');
    addBox(28, 0, -16, 3.4, 2.2, 3.2, 'crate', true, true);
    addBox(-28, 0, -16, 3.4, 2.2, 3.2, 'crate', true, true);
    addCanopy(28, 7.0, -14, 14, 7.5, true); addCanopy(-28, 7.0, -14, 14, 7.5, false);
  } else if (isCobble) {
    // ====================================================
    //  MAP 12: COBBLESTONE (MEDIEVAL CASTLE TOWERS, BATTLEMENTS & COURTYARD!)
    // ====================================================
    const stoneMat = new THREE.MeshStandardMaterial({ map: tex.cobbleTex, color: 0xa6a49d, roughness: 0.90 });
    // 4 Giant Circular Medieval Stone Castle Keep Towers with Crenellations!
    for (const [tx, tz] of [[-26, -34], [26, -34], [-26, 28], [26, 28]]) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 13.5, 14), stoneMat);
      tower.position.set(tx, 6.75, tz); tower.castShadow = true; mapGroup.add(tower);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 4.8, 14), roofTileMat);
      roof.position.set(tx, 15.8, tz); mapGroup.add(roof);
      colliders.push({ minX: tx - 4.0, maxX: tx + 4.0, minY: 0, maxY: 14, minZ: tz - 4.0, maxZ: tz + 4.0, type: 'wall', mesh: tower });
      radarWalls.push({ x: tx, z: tz, w: 8, d: 8, color: '#9ca3af' });
    }
    // Castle Archway Walls & Courtyard Battlements!
    addBox(-15, 0, -18, 2.6, 7.2, 20, 'wall');
    addBox( 15, 0, -18, 2.6, 7.2, 20, 'wall');
    addBox(0, 5.4, -18, 30, 2.2, 3.0, 'concrete', false); // Castle gate bridge!
    addBox(-34, 0, 10, 18, 6.8, 2.6, 'wall');
    addBox( 34, 0, 10, 18, 6.8, 2.6, 'wall');
    addBox(28, 0, -16, 3.2, 2.2, 3.2, 'crate', true, true);
    addBox(-28, 0, -16, 3.2, 2.2, 3.2, 'crate', true, true);
    addPineTree(-10, 14, 1.25); addPineTree(10, 14, 1.25);
  } else if (isCache) {
    // ====================================================
    //  MAP 13: CACHE (INDUSTRIAL SHIPPING CONTAINERS & CONCRETE BUNKERS!)
    // ====================================================
    const cCols = [0xb91c1c, 0x1d4ed8, 0xd97706, 0x15803d, 0x475569];
    function addContainer(cx, cz, rotY = 0, colHex = 0xb91c1c) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 9.6), new THREE.MeshStandardMaterial({ map: tex.containerTex, color: colHex, roughness: 0.48, metalness: 0.45 }));
      m.position.set(cx, 1.6, cz); m.rotation.y = rotY;
      m.castShadow = true; m.receiveShadow = true; m.userData.isMap = true; m.userData.surfaceType = 'crate';
      mapGroup.add(m); mapMeshes.push(m);
      const hw = Math.abs(Math.sin(rotY)) > 0.5 ? 4.8 : 1.65;
      const hd = Math.abs(Math.sin(rotY)) > 0.5 ? 1.65 : 4.8;
      colliders.push({ minX: cx - hw, maxX: cx + hw, minY: 0, maxY: 3.3, minZ: cz - hd, maxZ: cz + hd, type: 'wall', mesh: m });
      radarWalls.push({ x: cx, z: cz, w: hw * 2, d: hd * 2, color: '#' + colHex.toString(16).padStart(6, '0') });
    }
    addContainer(-10, -16, 0, cCols[0]);
    addContainer( 10, -16, 0, cCols[1]);
    addContainer(  0,   8, Math.PI / 2, cCols[2]);
    addContainer(-28, -14, 0, cCols[3]);
    addContainer( 28, -14, 0, cCols[0]);
    addContainer(-32,  16, Math.PI / 2, cCols[4]);
    addContainer( 32,  16, Math.PI / 2, cCols[1]);
    addContainer(  0, -34, Math.PI / 2, cCols[3]);
    addBox(-18, 0, -28, 2.4, 6.8, 16, 'wall');
    addBox( 18, 0, -28, 2.4, 6.8, 16, 'wall');
    addBarrel(6, -4); addBarrel(-6, -4); addBarrel(18, 6); addBarrel(-18, 6);
  } else if (isSantorini) {
    // ====================================================
    //  MAP 14: SANTORINI (GREEK WHITEWASHED CYCLADES & AEGEAN BLUE DOMES!)
    // ====================================================
    const blueDomeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.18 });
    const whitePlaster = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82 });
    // Iconic Whitewashed Santorini Chapels with Bright Aegean Blue Domes!
    for (const [dx, dz] of [[0, -14], [-30, -28], [30, -28], [-32, 24], [32, 24]]) {
      const baseB = new THREE.Mesh(new THREE.BoxGeometry(7.2, 6.2, 7.2), whitePlaster);
      baseB.position.set(dx, 3.1, dz); baseB.castShadow = true; baseB.receiveShadow = true;
      baseB.userData.isMap = true; mapGroup.add(baseB); mapMeshes.push(baseB);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), blueDomeMat);
      dome.position.set(dx, 6.2, dz); mapGroup.add(dome);
      colliders.push({ minX: dx - 3.6, maxX: dx + 3.6, minY: 0, maxY: 6.4, minZ: dz - 3.6, maxZ: dz + 3.6, type: 'wall', mesh: baseB });
      radarWalls.push({ x: dx, z: dz, w: 7.2, d: 7.2, color: '#38bdf8' });
    }
    addBox(-16, 0, -18, 2.4, 5.8, 16, 'wall');
    addBox( 16, 0, -18, 2.4, 5.8, 16, 'wall');
    addBox(-16, 0,  16, 2.4, 5.8, 16, 'wall');
    addBox( 16, 0,  16, 2.4, 5.8, 16, 'wall');
    addBox(0, 4.6, 8, 32, 1.6, 3.2, 'wall', false); // Cycladic sunlit bridge arch!
    addPineTree(-10, -28, 1.15); addPineTree(10, -28, 1.15);
    addBox(27, 0, -14, 3.2, 2.2, 3.2, 'crate', true, true);
    addBox(-28, 0, -14, 3.2, 2.2, 3.2, 'crate', true, true);
  } else {
    // ====================================================
    //  MAP 15: JUNGLE BASE (TROPICAL COMMANDO OUTPOST, WATCHTOWERS & FOREST!)
    // ====================================================
    const tentMat = new THREE.MeshStandardMaterial({ color: 0x3f5e36, roughness: 0.90 });
    const towerWood = new THREE.MeshStandardMaterial({ color: 0x6b4b2a, roughness: 0.92 });
    // Military Commando Watchtowers & Camouflage Field Tents!
    for (const [tx, tz] of [[-24, -26], [24, -26], [-24, 24], [24, 24]]) {
      for (const [ox, oz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 7.5, 6), towerWood);
        leg.position.set(tx + ox, 3.75, tz + oz); mapGroup.add(leg);
      }
      addBox(tx, 6.4, tz, 4.2, 0.6, 4.2, 'crate', false);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2.0, 4), tentMat);
      roof.position.set(tx, 9.6, tz); roof.rotation.y = Math.PI / 4; mapGroup.add(roof);
    }
    // Dense Tropical Jungle Forest Trees across the 200m Outpost!
    for (const [tx, tz] of [
      [-12, -32], [12, -32], [-44, -18], [44, -18], [-44, 18], [44, 18],
      [-14, 20], [14, 20], [-60, -8], [60, -8], [-34, -42], [34, -42], [-34, 42], [34, 42], [0, -24]
    ]) {
      addPineTree(tx, tz, 1.4);
    }
    addBox(-16, 0, -6, 2.4, 5.2, 16, 'wall');
    addBox( 16, 0, -6, 2.4, 5.2, 16, 'wall');
    addBox(0, 0, 2, 10, 3.4, 6, 'crate', true, true);
    addBox(28, 0, -14, 3.4, 2.2, 3.4, 'crate', true, true);
    addBox(-28, 0, -14, 3.4, 2.2, 3.4, 'crate', true, true);
  }

  // Ensure every new map has full connected tactical waypoints across the massive 200m battleground!
  if (waypoints.length === 0) {
    waypoints = [
      { id: 'ct_spawn', pos: new THREE.Vector3(0, 0, -76), neighbors: ['ct_west', 'ct_east', 'mid_north'] },
      { id: 'ct_west', pos: new THREE.Vector3(-28, 0, -64), neighbors: ['ct_spawn', 'b_north'] },
      { id: 'ct_east', pos: new THREE.Vector3(28, 0, -64), neighbors: ['ct_spawn', 'a_north'] },
      { id: 'b_north', pos: new THREE.Vector3(-32, 0, -36), neighbors: ['ct_west', 'b_site', 'b_west'] },
      { id: 'b_site', pos: new THREE.Vector3(-24, 0, -14), neighbors: ['b_north', 'b_conn', 'b_lane'] },
      { id: 'b_west', pos: new THREE.Vector3(-48, 0, -14), neighbors: ['b_north', 'b_lane'] },
      { id: 'b_conn', pos: new THREE.Vector3(-12, 0, -12), neighbors: ['b_site', 'mid_north'] },
      { id: 'b_lane', pos: new THREE.Vector3(-24, 0, 8), neighbors: ['b_site', 'b_west', 'b_south'] },
      { id: 'b_south', pos: new THREE.Vector3(-24, 0, 38), neighbors: ['b_lane', 't_west'] },
      { id: 'mid_north', pos: new THREE.Vector3(0, 0, -34), neighbors: ['ct_spawn', 'b_conn', 'a_conn', 'mid_left', 'mid_right'] },
      { id: 'mid_left', pos: new THREE.Vector3(-10, 0, 2), neighbors: ['mid_north', 'mid_south'] },
      { id: 'mid_right', pos: new THREE.Vector3(10, 0, 2), neighbors: ['mid_north', 'mid_south'] },
      { id: 'mid_south', pos: new THREE.Vector3(0, 0, 32), neighbors: ['mid_left', 'mid_right', 't_west', 't_east'] },
      { id: 'a_conn', pos: new THREE.Vector3(12, 0, -12), neighbors: ['mid_north', 'a_site'] },
      { id: 'a_north', pos: new THREE.Vector3(32, 0, -36), neighbors: ['ct_east', 'a_site', 'a_east'] },
      { id: 'a_site', pos: new THREE.Vector3(24, 0, -14), neighbors: ['a_north', 'a_conn', 'a_lane'] },
      { id: 'a_east', pos: new THREE.Vector3(48, 0, -14), neighbors: ['a_north', 'a_lane'] },
      { id: 'a_lane', pos: new THREE.Vector3(24, 0, 8), neighbors: ['a_site', 'a_east', 'a_south'] },
      { id: 'a_south', pos: new THREE.Vector3(24, 0, 38), neighbors: ['a_lane', 't_east'] },
      { id: 't_west', pos: new THREE.Vector3(-28, 0, 64), neighbors: ['t_spawn', 'b_south', 'mid_south'] },
      { id: 't_east', pos: new THREE.Vector3(28, 0, 64), neighbors: ['t_spawn', 'a_south', 'mid_south'] },
      { id: 't_spawn', pos: new THREE.Vector3(0, 0, 76), neighbors: ['t_west', 't_east'] }
    ];
  }

  // ===== 2 RANDOMIZED MEDICAL CLINICS (🏥 ΙΑΤΡΕΙΑ) + 6 ENTERABLE LOOT HOUSES ACROSS THE MASSIVE 200m MAP! =====
  const buildingSpots = [
    { x:   0.0, z:  52.0, doorSide: 'north', label: 'Νότια Αυλή' },
    { x: -76.0, z:  16.0, doorSide: 'east',  label: 'Δυτικό Φυλάκιο' },
    { x:  76.0, z:  16.0, doorSide: 'west',  label: 'Ανατολικό Φυλάκιο' },
    { x: -76.0, z: -34.0, doorSide: 'east',  label: 'Βορειοδυτικό Σπίτι' },
    { x:  76.0, z: -34.0, doorSide: 'west',  label: 'Βορειοανατολικό Σπίτι' },
    { x:   0.0, z: -54.0, doorSide: 'south', label: 'Βόρεια Πλατεία' },
    { x: -40.0, z:  58.0, doorSide: 'north', label: 'Νοτιοδυτικό Σπίτι' },
    { x:  40.0, z: -58.0, doorSide: 'south', label: 'Βορειοανατολική Βίλα' },
    { x: -40.0, z: -58.0, doorSide: 'south', label: 'Βορειοδυτική Βίλα' },
    { x:  40.0, z:  58.0, doorSide: 'north', label: 'Νοτιοανατολικό Σπίτι' }
  ];
  for (let i = buildingSpots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [buildingSpots[i], buildingSpots[j]] = [buildingSpots[j], buildingSpots[i]];
  }
  // 2 Randomized Medical Clinics across the massive 200m map!
  for (let c = 0; c < 2; c++) {
    const clinicSpot = buildingSpots[c];
    addEnterableHouse({
      x: clinicSpot.x, z: clinicSpot.z, w: 6.4, d: 5.6, h: 4.0,
      doorSide: clinicSpot.doorSide, wallMat: clinicWallMat,
      label: `Ιατρείο (${clinicSpot.label})`, withChest: false, isClinic: true
    });
  }
  // 6 Enterable Loot Houses with Opening Doors & Glowing Chests!
  for (let i = 2; i < 8; i++) {
    const sp = buildingSpots[i];
    addEnterableHouse({
      x: sp.x, z: sp.z, w: 6.8, d: 6.2, h: 4.2,
      doorSide: sp.doorSide, label: sp.label, withChest: true
    });
  }

  // Add wide outer flank waypoints connected to the huge 200m perimeter!
  waypoints.push(
    { id: 'flank_west', pos: new THREE.Vector3(-72, 0, -6), neighbors: ['b_west', 'b_south'] },
    { id: 'flank_east', pos: new THREE.Vector3( 72, 0, -6), neighbors: ['a_east', 'a_south'] }
  );

  // Snap waypoint Y to terrain height
  for (const wp of waypoints) wp.pos.y = getTerrainHeight(wp.pos.x, wp.pos.z);

  // ===== 4. BOMBSITE A & B SPRAY DECALS =====
  addDecal(tex.siteATex, 28.5, 0.06, -12.5, -Math.PI / 2, 0, 4.0, true);
  addDecal(tex.siteBTex, -28.5, 0.06, -12.5, -Math.PI / 2, 0, 4.0, true);
  addDecal(tex.siteATex, P - 1.15, 4.2, -18, 0, -Math.PI / 2, 3.2, false);
  addDecal(tex.siteBTex, -(P - 1.15), 4.2, -18, 0, Math.PI / 2, 3.2, false);

  // ===== 5. SKYLINE BUILDINGS, DOMES & PALM/PINE TREES =====
  const bgMat = new THREE.MeshStandardMaterial({ color: isSantorini ? 0xf8fafc : isVertigo ? 0x64748b : isOffice ? 0xdde8f2 : isAncient || isJungle ? 0x7c8a6c : isTrain || isCache ? 0x8e99a6 : isMirage || isAnubis ? 0xe0b48c : 0xd6bd92, roughness: 0.94 });
  const domeMat = new THREE.MeshStandardMaterial({ color: isSantorini ? 0x0284c7 : isOffice ? 0xc2d8ea : isMirage ? 0x2d7e8a : 0xe8d5b0, roughness: 0.72 });
  const windowMat = new THREE.MeshBasicMaterial({ color: 0x3b2f24 });
  const bgBuildings = [
    [-124, -122, 22, 28, 20, true], [0, -130, 30, 32, 22, true], [124, -120, 24, 30, 20, true],
    [-130, 18, 22, 26, 28, false], [128, 16, 24, 32, 24, true],
    [-120, 124, 24, 26, 22, false], [16, 128, 28, 28, 22, true], [124, 122, 22, 34, 20, false]
  ];
  for (const [bx, bz, bw, bh, bd, hasDome] of bgBuildings) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bgMat);
    b.position.set(bx, bh / 2, bz);
    mapGroup.add(b);
    for (let wy = 7; wy < bh - 3; wy += 4.5) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.65, 1.5, bd + 0.2), windowMat);
      win.position.set(bx, wy, bz);
      mapGroup.add(win);
    }
    if (hasDome) {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(bw * 0.28, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
      dome.position.set(bx, bh, bz);
      mapGroup.add(dome);
    }
  }

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x735133, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: isOffice ? 0xdbeeff : 0x3d6e35, roughness: 0.85, side: THREE.DoubleSide });
  for (const [px, pz] of [[-110, -52], [110, -50], [-110, 50], [110, 52], [-36, -112], [36, 112]]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 13, 7), trunkMat);
    trunk.position.set(px, 6.5, pz);
    mapGroup.add(trunk);
    for (let a = 0; a < 6; a++) {
      const ang = (a / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(1.1, 5.2, 4), leafMat);
      frond.position.set(px + Math.cos(ang) * 2.2, 12.6, pz + Math.sin(ang) * 2.2);
      frond.rotation.z = -Math.cos(ang) * 1.15;
      frond.rotation.x = Math.sin(ang) * 1.15;
      mapGroup.add(frond);
    }
  }

  // Ambient sunlit dust motes / snow flakes across the huge 156m arena
  const dustCount = 320;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 148;
    dustPos[i * 3 + 1] = 0.5 + Math.random() * 10.0;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 148;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: isOffice ? 0xffffff : 0xfff0c8, size: isOffice ? 0.22 : 0.14, transparent: true, opacity: isOffice ? 0.72 : 0.45 }));
  mapGroup.add(dustPoints);

  function toggleDoor(door) {
    if (!door) return false;
    door.open = !door.open;
    door.targetAngle = door.open ? door.swingDir : 0;
    door.collider.disabled = door.open;
    return door.open;
  }

  function openChest(chest) {
    if (!chest || chest.opened) return false;
    chest.opened = true;
    chest.glowLight.intensity = 0;
    if (chest.gem) chest.gem.visible = false;
    return true;
  }

  function damageCrate(mesh, dmg, hitDir) {
    const cr = mesh?.userData?.crateObj;
    if (!cr || cr.falling) return false;
    cr.hp -= dmg;
    if (cr.hp <= 0) {
      cr.falling = true;
      cr.settled = false;
      cr.life = 5.5;
      cr.collider.disabled = true;
      const push = hitDir ? hitDir.clone().normalize() : new THREE.Vector3(0, 0, -1);
      cr.vel.set(push.x * 5.8 + (Math.random() - 0.5) * 2.2, 3.6 + Math.random() * 1.8, push.z * 5.8 + (Math.random() - 0.5) * 2.2);
      cr.angVel.set((Math.random() - 0.5) * 6.5, (Math.random() - 0.5) * 4.5, (Math.random() - 0.5) * 6.5);
      return true;
    }
    // Slight knock wobble on first bullet hit!
    cr.mesh.rotation.z = (Math.random() - 0.5) * 0.08;
    return false;
  }

  function resetInteractables() {
    for (const cr of crates) {
      cr.hp = 36;
      cr.falling = false;
      cr.settled = false;
      cr.life = 5.5;
      cr.collider.disabled = false;
      cr.mesh.visible = true;
      cr.mesh.position.copy(cr.origPos);
      cr.mesh.rotation.set(0, 0, 0);
      cr.mesh.scale.set(1, 1, 1);
    }
    for (const d of doors) {
      d.open = false;
      d.openAngle = 0;
      d.targetAngle = 0;
      d.pivot.rotation.y = 0;
      d.collider.disabled = false;
    }
    for (const ch of chests) {
      ch.opened = false;
      ch.openAnim = 0;
      ch.lidPivot.rotation.x = 0;
      ch.glowLight.intensity = 2.2;
      if (ch.gem) ch.gem.visible = true;
    }
  }

  function updateAmbient(dt) {
    const arr = dustGeo.attributes.position.array;
    const tSec = performance.now() * 0.001;
    for (let i = 0; i < dustCount; i++) {
      arr[i * 3] += dt * 0.45;
      arr[i * 3 + 1] += Math.sin(tSec + i) * dt * 0.08;
      if (arr[i * 3] > 55) arr[i * 3] = -55;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // Smoothly swing hinged 3D house & clinic doors!
    for (const d of doors) {
      d.openAngle += (d.targetAngle - d.openAngle) * Math.min(1, dt * 10);
      d.pivot.rotation.y = d.openAngle;
    }
    // Smoothly swing open loot chest lids + spin floating golden gem beacon!
    for (const ch of chests) {
      if (ch.opened && ch.openAnim < 1) {
        ch.openAnim = Math.min(1, ch.openAnim + dt * 4.5);
        ch.lidPivot.rotation.x = -ch.openAnim * 1.85;
      } else if (!ch.opened && ch.gem) {
        ch.gem.rotation.y += dt * 2.4;
        ch.gem.position.y = 1.15 + Math.sin(tSec * 3.2) * 0.09;
      }
    }
    // Physics simulation for falling/tumbling crates! (ONLY crates fall — buildings stay solid!)
    for (const cr of crates) {
      if (!cr.falling || !cr.mesh.visible) continue;
      cr.life -= dt;
      if (!cr.settled) {
        cr.vel.y -= 18.0 * dt;
        cr.mesh.position.addScaledVector(cr.vel, dt);
        cr.mesh.rotation.x += cr.angVel.x * dt;
        cr.mesh.rotation.y += cr.angVel.y * dt;
        cr.mesh.rotation.z += cr.angVel.z * dt;
        const floorY = getTerrainHeight(cr.mesh.position.x, cr.mesh.position.z) + cr.halfH * 0.65;
        if (cr.mesh.position.y <= floorY) {
          cr.mesh.position.y = floorY;
          if (Math.abs(cr.vel.y) > 2.0) {
            cr.vel.y = -cr.vel.y * 0.34;
            cr.vel.x *= 0.62; cr.vel.z *= 0.62;
            cr.angVel.multiplyScalar(0.55);
          } else {
            cr.settled = true;
            cr.vel.set(0, 0, 0);
          }
        }
      }
      if (cr.life < 1.2) {
        const s = Math.max(0.01, cr.life / 1.2);
        cr.mesh.scale.setScalar(s);
        if (cr.life <= 0) cr.mesh.visible = false;
      }
    }
  }

  // Expanded 10 CT & 10 T spawn points for the MASSIVE 200m x 200m maps (5v5, 8v8 & 10v10!)
  const ctSpawns = [
    new THREE.Vector3(0, 0, -86.5), new THREE.Vector3(-7.0, 0, -87.0), new THREE.Vector3(7.0, 0, -87.0),
    new THREE.Vector3(-14.5, 0, -85.5), new THREE.Vector3(14.5, 0, -85.5),
    new THREE.Vector3(-3.5, 0, -83.5), new THREE.Vector3(3.5, 0, -83.5),
    new THREE.Vector3(-22.0, 0, -86.0), new THREE.Vector3(22.0, 0, -86.0), new THREE.Vector3(0, 0, -89.0)
  ];
  const tSpawns = [
    new THREE.Vector3(0, 0, 86.5), new THREE.Vector3(-7.0, 0, 87.0), new THREE.Vector3(7.0, 0, 87.0),
    new THREE.Vector3(-14.5, 0, 85.5), new THREE.Vector3(14.5, 0, 85.5),
    new THREE.Vector3(-3.5, 0, 83.5), new THREE.Vector3(3.5, 0, 83.5),
    new THREE.Vector3(-22.0, 0, 86.0), new THREE.Vector3(22.0, 0, 86.0), new THREE.Vector3(0, 0, 89.0)
  ];
  for (const s of [...ctSpawns, ...tSpawns]) s.y = getTerrainHeight(s.x, s.z);

  const waypointMap = new Map(waypoints.map((w) => [w.id, w]));

  function isInBombsite(pos) {
    for (const key of ['A', 'B']) {
      const bs = BOMBSITES[key];
      const dx = pos.x - bs.center.x, dz = pos.z - bs.center.z;
      if (dx * dx + dz * dz <= bs.radius * bs.radius) return key;
    }
    return null;
  }

  function getZoneName(pos) {
    for (const cl of clinics) {
      if (pos.distanceTo(cl.center) < 3.8) return '🏥 ΙΑΤΡΕΙΟ (CLINIC)';
    }
    if (pos.z < -72) return 'CT SPAWN';
    if (pos.z > 72) return 'T SPAWN';
    if (isVertigo) return pos.x > 16 ? 'VERTIGO CRANE A' : pos.x < -16 ? 'VERTIGO SCAFFOLD B' : 'SKYSCRAPER CORE MID';
    if (isAnubis) return pos.x > 16 ? 'ANUBIS TEMPLE A' : pos.x < -16 ? 'ANUBIS RUINS B' : 'EGYPTIAN CANAL MID';
    if (isCobble) return pos.x > 16 ? 'CASTLE KEEP A' : pos.x < -16 ? 'CASTLE COURTYARD B' : 'MEDIEVAL GATE MID';
    if (isCache) return pos.x > 16 ? 'CARGO YARD A' : pos.x < -16 ? 'BUNKERS B' : 'CONTAINER DEPOT MID';
    if (isSantorini) return pos.x > 16 ? 'CYCLADES DOME A' : pos.x < -16 ? 'AEGEAN ALLEY B' : 'SANTORINI SQUARE';
    if (isJungle) return pos.x > 16 ? 'JUNGLE TOWER A' : pos.x < -16 ? 'COMMANDO CAMP B' : 'TROPICAL OUTPOST MID';
    if (isTrain) {
      if (pos.x > 16 && pos.z < -4) return 'TRAIN YARD A';
      if (pos.x < -16 && pos.z < -4) return 'TRAIN YARD B';
      return 'RAILWAY MID TRACKS';
    } else if (isAncient) {
      if (pos.x > 16 && pos.z < -4) return 'TEMPLE SITE A';
      if (pos.x < -16 && pos.z < -4) return 'RUINS SITE B';
      return 'MAYAN PYRAMID MID';
    } else if (isOffice) {
      if (pos.x > 16 && pos.z < -4) return 'EAST SNOW LODGE A';
      if (pos.x < -16 && pos.z < -4) return 'WEST SNOW LODGE B';
      return 'ALPINE COURTYARD MID';
    } else if (isItaly) {
      if (pos.x > 16 && pos.z < -4) return 'ITALY SITE A';
      if (pos.x > 16) return 'ITALY EAST VILLAGE';
      if (pos.x < -16 && pos.z < -4) return 'ITALY SITE B';
      if (pos.x < -16) return 'ITALY WEST VILLAGE';
      return 'ITALY PIAZZA / MARKET';
    } else if (isOverpass) {
      if (pos.x > 16 && pos.z < -4) return 'OVERPASS SITE A';
      if (pos.x > 16) return 'BRIDGE EAST';
      if (pos.x < -16 && pos.z < -4) return 'OVERPASS SITE B';
      if (pos.x < -16) return 'PARK WEST';
      return 'HIGHWAY OVERPASS MID';
    } else if (isNuke) {
      if (pos.x > 16 && pos.z < -4) return 'REACTOR SITE A';
      if (pos.x > 16) return 'A MAIN / OUTSIDE';
      if (pos.x < -16 && pos.z < -4) return 'VAULT SITE B';
      if (pos.x < -16) return 'OUTSIDE YARD';
      return 'NUKE SQUEAKY / MID';
    } else if (isInferno) {
      if (pos.x > 16 && pos.z < -4) return 'BOMBSITE A (PIT)';
      if (pos.x > 16) return 'A APARTMENTS';
      if (pos.x < -16 && pos.z < -4) return 'BOMBSITE B (FOUNTAIN)';
      if (pos.x < -16) return 'BANANA';
      return 'INFERNO MID ARCH';
    } else if (isMirage) {
      if (pos.x > 16 && pos.z < -4) return 'BOMBSITE A';
      if (pos.x > 16) return 'A PALACE';
      if (pos.x < -16 && pos.z < -4) return 'BOMBSITE B';
      if (pos.x < -16) return 'B APTS / VAN';
      if (pos.z < -14) return 'SNIPER WINDOW';
      return 'MIRAGE MID';
    } else {
      if (pos.x > 16 && pos.z < -5) return 'BOMBSITE A (RAMP)';
      if (pos.x > 16) return 'LONG A / CAR';
      if (pos.x < -16 && pos.z < -5) return 'BOMBSITE B';
      if (pos.x < -16) return 'B TUNNELS';
      return 'MID DOORS';
    }
  }

  function resolveMovement(pos, radius, height, velY) {
    let grounded = false;
    let floorY = getTerrainHeight(pos.x, pos.z);

    for (let pass = 0; pass < 2; pass++) {
      for (const c of colliders) {
        if (c.disabled) continue;
        if (pos.y >= c.maxY - 0.18) continue;
        if (pos.y + height <= c.minY + 0.05) continue;
        const closestX = Math.max(c.minX, Math.min(pos.x, c.maxX));
        const closestZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
        const dx = pos.x - closestX, dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          } else {
            const penLeft = Math.abs(pos.x - c.minX), penRight = Math.abs(c.maxX - pos.x);
            const penTop = Math.abs(pos.z - c.minZ), penBot = Math.abs(c.maxZ - pos.z);
            const m = Math.min(penLeft, penRight, penTop, penBot);
            if (m === penLeft) pos.x = c.minX - radius;
            else if (m === penRight) pos.x = c.maxX + radius;
            else if (m === penTop) pos.z = c.minZ - radius;
            else pos.z = c.maxZ + radius;
          }
        }
      }
    }

    // Recompute terrain height after horizontal wall slide
    floorY = getTerrainHeight(pos.x, pos.z);
    for (const c of colliders) {
      if (c.disabled) continue;
      if (pos.x + radius > c.minX && pos.x - radius < c.maxX &&
          pos.z + radius > c.minZ && pos.z - radius < c.maxZ) {
        if (pos.y >= c.maxY - 0.35 && velY <= 0) floorY = Math.max(floorY, c.maxY);
      }
    }

    if (pos.y <= floorY + 0.04 && velY <= 0) {
      pos.y = floorY;
      grounded = true;
    } else if (pos.y < floorY) {
      pos.y = floorY;
      grounded = true;
    }

    pos.x = Math.max(-MAP_HALF + 1.5, Math.min(MAP_HALF - 1.5, pos.x));
    pos.z = Math.max(-MAP_HALF + 1.5, Math.min(MAP_HALF - 1.5, pos.z));
    return { grounded, floorY };
  }

  function hasLineOfSight(a, b, smokeZones = []) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const invX = dx !== 0 ? 1 / dx : 1e9;
    const invY = dy !== 0 ? 1 / dy : 1e9;
    const invZ = dz !== 0 ? 1 / dz : 1e9;

    const segLenSq = dx * dx + dy * dy + dz * dz;
    if (smokeZones.length > 0 && segLenSq > 0.01) {
      for (const sm of smokeZones) {
        const t = Math.max(0, Math.min(1,
          ((sm.pos.x - a.x) * dx + (sm.pos.y - a.y) * dy + (sm.pos.z - a.z) * dz) / segLenSq
        ));
        const px = a.x + t * dx - sm.pos.x;
        const py = a.y + t * dy - sm.pos.y;
        const pz = a.z + t * dz - sm.pos.z;
        if (px * px + py * py + pz * pz < sm.radius * sm.radius) return false;
      }
    }

    for (const c of colliders) {
      if (c.disabled) continue;
      let tmin = 0, tmax = 1;
      const tx1 = (c.minX - a.x) * invX, tx2 = (c.maxX - a.x) * invX;
      tmin = Math.max(tmin, Math.min(tx1, tx2)); tmax = Math.min(tmax, Math.max(tx1, tx2));
      const ty1 = (c.minY - a.y) * invY, ty2 = (c.maxY - a.y) * invY;
      tmin = Math.max(tmin, Math.min(ty1, ty2)); tmax = Math.min(tmax, Math.max(ty1, ty2));
      const tz1 = (c.minZ - a.z) * invZ, tz2 = (c.maxZ - a.z) * invZ;
      tmin = Math.max(tmin, Math.min(tz1, tz2)); tmax = Math.min(tmax, Math.max(tz1, tz2));
      if (tmax >= Math.max(0, tmin) && tmin <= 1) return false;
    }
    return true;
  }

  function findPath(startPos, goalId) {
    let closestId = waypoints[0].id, bestD = Infinity;
    for (const wp of waypoints) {
      const d = wp.pos.distanceToSquared(startPos);
      if (d < bestD) { bestD = d; closestId = wp.id; }
    }
    const targetWp = waypointMap.get(goalId) || waypoints[0];
    if (closestId === targetWp.id) return [targetWp.pos];

    const queue = [[closestId]];
    const visited = new Set([closestId]);
    while (queue.length > 0) {
      const path = queue.shift();
      const last = path[path.length - 1];
      if (last === targetWp.id) return path.map((id) => waypointMap.get(id).pos);
      const node = waypointMap.get(last);
      for (const nId of node.neighbors) {
        if (!visited.has(nId) && waypointMap.has(nId)) {
          visited.add(nId);
          queue.push([...path, nId]);
        }
      }
    }
    return [targetWp.pos];
  }

  function dispose() { scene.remove(mapGroup); }

  return {
    mapId,
    name: isJungle ? 'JUNGLE BASE' : isSantorini ? 'SANTORINI' : isCache ? 'CACHE' : isCobble ? 'COBBLESTONE' : isAnubis ? 'ANUBIS' : isVertigo ? 'VERTIGO' : isOffice ? 'OFFICE (SNOW)' : isAncient ? 'ANCIENT' : isTrain ? 'TRAIN' : isOverpass ? 'OVERPASS' : isItaly ? 'ITALY' : isNuke ? 'NUKE' : isInferno ? 'INFERNO' : isMirage ? 'MIRAGE' : 'DUST II',
    colliders,
    mapMeshes,
    radarWalls,
    doors,
    chests,
    clinics,
    crates,
    ctSpawns,
    tSpawns,
    waypoints,
    waypointMap,
    getTerrainHeight,
    isInBombsite,
    getZoneName,
    resolveMovement,
    hasLineOfSight,
    findPath,
    toggleDoor,
    openChest,
    damageCrate,
    resetInteractables,
    updateAmbient,
    dispose
  };
}

export function buildDustMap(scene) { return buildMap(scene, 'dust2'); }
