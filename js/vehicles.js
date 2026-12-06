import * as THREE from '../vendor/three.module.min.js';
import { createSeaAirTextures, createEffectTextures, createMapTextures } from './textures.js?v=33';
import { createRealisticSoldierMesh, animateSoldierRig } from './bots.js?v=33';

// ===== 12 COMPLETELY DISTINCT PLAYABLE & BUYABLE LAND (CAR & TANK), SEA, SUBMARINE & AIR VEHICLES! =====
export const VEHICLES = {
  // --- LAND VEHICLES (DRIVE ACROSS BRIDGES BETWEEN CITIES & AIRPORTS!) ---
  car: {
    id: 'car', key: '1', name: 'Tactical SUV', greek: 'Αμάξι SUV', icon: '🚗',
    domain: 'land', landType: 'car', price: 0, maxHp: 240, maxSpeed: 44, turnRate: 2.2,
    mainDmg: 22, mainCooldown: 0.14, mainSalvo: 1, mainSpeed: 210,
    secName: 'Turbo Boost Burst', secDmg: 45, secCooldown: 2.5, secSpeed: 180, secHoming: false,
    camDist: 10.5, camHeight: 4.0, hitRadius: 3.4,
    desc: 'Γρήγορο αμάξι για δρόμους & γέφυρες ανάμεσα στις πόλεις!'
  },
  tank: {
    id: 'tank', key: '2', name: 'M1 Abrams Tank', greek: 'Τανκ M1 Abrams', icon: '🪖',
    domain: 'land', landType: 'tank', price: 1400, maxHp: 600, maxSpeed: 22, turnRate: 1.35,
    mainDmg: 135, mainCooldown: 1.35, mainSalvo: 1, mainSpeed: 175,
    secName: 'Anti-Armor Missile', secDmg: 110, secCooldown: 3.4, secSpeed: 155, secHoming: true,
    camDist: 13.5, camHeight: 5.4, hitRadius: 4.5,
    desc: 'Βαρύ θωρακισμένο Τανκ 600 HP • Κανόνι 120mm & 360° πύργος!'
  },
  // --- SEA WARSHIPS & DIVING SUBMARINE ---
  gunboat: {
    id: 'gunboat', key: '3', name: 'PT Patrol Boat', greek: 'Τορπιλάκατος PT', icon: '🛥',
    domain: 'sea', price: 0, maxHp: 180, maxSpeed: 38, turnRate: 1.50,
    mainDmg: 22, mainCooldown: 0.17, mainSalvo: 1, mainSpeed: 190,
    secName: 'Homing Torpedo', secDmg: 115, secCooldown: 3.3, secSpeed: 76, secHoming: true,
    camDist: 17, camHeight: 6.4, hitRadius: 6.0,
    desc: 'Ευέλικτο λευκό-μπλε ταχύπλοο με τορπίλες'
  },
  destroyer: {
    id: 'destroyer', key: '4', name: 'Stealth Destroyer', greek: 'Stealth Αντιτορπιλικό', icon: '🚢',
    domain: 'sea', price: 900, maxHp: 290, maxSpeed: 26, turnRate: 0.94,
    mainDmg: 50, mainCooldown: 0.70, mainSalvo: 2, mainSpeed: 162,
    secName: 'VLS Anti-Ship Missile', secDmg: 100, secCooldown: 3.6, secSpeed: 122, secHoming: true,
    camDist: 25, camHeight: 9.2, hitRadius: 8.4,
    desc: 'Μοντέρνα γωνιακή φρεγάτα stealth με VLS πυραύλους'
  },
  submarine: {
    id: 'submarine', key: '5', name: 'Nuclear Submarine', greek: 'Πυρηνικό Υποβρύχιο', icon: '🤿',
    domain: 'sea', isSub: true, price: 1200, maxHp: 330, maxSpeed: 24, turnRate: 1.05,
    mainDmg: 38, mainCooldown: 0.42, mainSalvo: 2, mainSpeed: 145,
    secName: 'Dual Stealth Torpedoes', secDmg: 135, secCooldown: 3.2, secSpeed: 88, secHoming: true, secCount: 2,
    camDist: 24, camHeight: 7.2, hitRadius: 7.4,
    desc: 'ΒΥΘΙΖΕΤΑΙ [Ctrl/C] & ΑΝΑΔΥΕΤΑΙ [Space] • Αόρατες τορπίλες!'
  },
  battleship: {
    id: 'battleship', key: '6', name: 'Iowa Battleship', greek: 'Βαρύ Θωρηκτό', icon: '🛳',
    domain: 'sea', price: 2200, maxHp: 460, maxSpeed: 19, turnRate: 0.60,
    mainDmg: 58, mainCooldown: 1.18, mainSalvo: 3, mainSpeed: 170,
    secName: 'Heavy Cruise Missile', secDmg: 135, secCooldown: 4.3, secSpeed: 125, secHoming: true,
    camDist: 34, camHeight: 12.8, hitRadius: 11.5,
    desc: 'Κλασικό θωρηκτό με ξύλινο κατάστρωμα & 3πλά κανόνια'
  },
  dreadnought: {
    id: 'dreadnought', key: '7', name: 'Super Carrier', greek: 'Αεροπλανοφόρο Κολοσσός', icon: '⚓',
    domain: 'sea', price: 3800, maxHp: 680, maxSpeed: 20, turnRate: 0.60,
    mainDmg: 72, mainCooldown: 1.00, mainSalvo: 4, mainSpeed: 185,
    secName: 'Dual Cruise Barrage', secDmg: 145, secCooldown: 3.4, secSpeed: 140, secHoming: true, secCount: 2,
    camDist: 44, camHeight: 16.5, hitRadius: 13.5,
    desc: 'Τεράστιο Αεροπλανοφόρο 680 HP • Διάδρομος & 4πλά κανόνια!'
  },
  // --- AIRPLANES & HELICOPTERS (EJECT MID-AIR WITH [E] FOR 3D PARACHUTE!) ---
  patrol_heli: {
    id: 'patrol_heli', key: '8', name: 'Little Bird Heli', greek: 'Ελικόπτερο Little Bird', icon: '🚁',
    domain: 'air', airType: 'heli', price: 0, maxHp: 190, maxSpeed: 44, climbSpeed: 25,
    mainDmg: 21, mainCooldown: 0.11, mainSalvo: 2, mainSpeed: 265,
    secName: 'Dual Smart Rockets', secDmg: 56, secCooldown: 2.7, secSpeed: 180, secHoming: true, secCount: 2,
    camDist: 17, camHeight: 5.4, hitRadius: 6.2,
    desc: 'Στρογγυλό ελικόπτερο • Πάτα [E] στον αέρα για Αλεξίπτωτο!'
  },
  jet: {
    id: 'jet', key: '9', name: 'F-16 Falcon', greek: 'Μαχητικό F-16', icon: '✈️',
    domain: 'air', airType: 'jet', price: 1100, maxHp: 220, minSpeed: 30, cruiseSpeed: 48, boostSpeed: 94,
    mainDmg: 25, mainCooldown: 0.085, mainSalvo: 2, mainSpeed: 315,
    secName: 'Lock-On AA Missile', secDmg: 110, secCooldown: 2.8, secSpeed: 220, secHoming: true,
    camDist: 16.5, camHeight: 4.4, hitRadius: 6.6,
    desc: 'Μαχητικό F-16 • Πάτα [E] στον αέρα για Αλεξίπτωτο!'
  },
  heli: {
    id: 'heli', key: '0', name: 'AH-64 Apache', greek: 'Επιθετικό Apache', icon: '🚁',
    domain: 'air', airType: 'heli', price: 1900, maxHp: 280, maxSpeed: 46, climbSpeed: 26,
    mainDmg: 32, mainCooldown: 0.105, mainSalvo: 2, mainSpeed: 275,
    secName: '4-Rocket Hydra Salvo', secDmg: 66, secCooldown: 2.7, secSpeed: 190, secHoming: true, secCount: 4,
    camDist: 19.5, camHeight: 6.0, hitRadius: 7.0,
    desc: 'Βαρύ Apache με Longbow ραντάρ & 4 ρουκέτες'
  },
  a10: {
    id: 'a10', key: '', name: 'A-10 Warthog', greek: 'A-10 Warthog', icon: '🦅',
    domain: 'air', airType: 'jet', price: 2400, maxHp: 350, minSpeed: 28, cruiseSpeed: 44, boostSpeed: 82,
    mainDmg: 40, mainCooldown: 0.075, mainSalvo: 2, mainSpeed: 300,
    secName: 'Maverick Twin Missiles', secDmg: 115, secCooldown: 2.9, secSpeed: 210, secHoming: true, secCount: 2,
    camDist: 18.5, camHeight: 4.8, hitRadius: 7.4,
    desc: 'Δικινητήριο A-10 με διπλή ουρά H & κανόνι 30mm!'
  },
  stealth: {
    id: 'stealth', key: '', name: 'B-2 Stealth Wing', greek: 'Stealth B-2 Wing', icon: '🛫',
    domain: 'air', airType: 'jet', price: 3200, maxHp: 330, minSpeed: 32, cruiseSpeed: 56, boostSpeed: 108,
    mainDmg: 38, mainCooldown: 0.088, mainSalvo: 2, mainSpeed: 325,
    secName: 'Triple Plasma Missiles', secDmg: 125, secCooldown: 3.0, secSpeed: 235, secHoming: true, secCount: 3,
    camDist: 21.5, camHeight: 5.4, hitRadius: 7.8,
    desc: 'Μαύρο Flying-Wing Stealth B-2 • Τριπλοί πύραυλοι!'
  }
};

export const VEHICLE_LIST = ['car', 'tank', 'gunboat', 'destroyer', 'submarine', 'battleship', 'dreadnought', 'patrol_heli', 'jet', 'heli', 'a10', 'stealth'];
export const HOTBAR_VEHICLES = ['car', 'tank', 'gunboat', 'destroyer', 'submarine', 'battleship', 'dreadnought', 'patrol_heli', 'jet', 'heli'];

// Strict thematic vehicle filter per mode so Air Combat ONLY shows Aircraft, Naval ONLY shows Ships/Subs, etc.!
export function getModeVehicles(mode) {
  if (mode === 'air') return ['patrol_heli', 'jet', 'heli', 'a10', 'stealth'];
  if (mode === 'naval') return ['gunboat', 'destroyer', 'submarine', 'battleship', 'dreadnought'];
  if (mode === 'combined') return ['gunboat', 'destroyer', 'submarine', 'battleship', 'dreadnought', 'patrol_heli', 'jet', 'heli', 'a10', 'stealth'];
  return VEHICLE_LIST; // 'openworld' has Land + Sea + Air!
}

const BORDER_LIMIT = 460;

// Lazy photorealistic PBR materials
let _VMAT = null;
let _STEX = null;
let _FXTEX = null;
let _MTEX = null;
function getVMats() {
  if (_VMAT) return _VMAT;
  _STEX = createSeaAirTextures();
  _FXTEX = createEffectTextures();
  _MTEX = createMapTextures();
  _VMAT = {
    hullCT:      new THREE.MeshStandardMaterial({ map: _STEX.hullCTMap, normalMap: _STEX.hullNormal, roughness: 0.42, metalness: 0.54, envMapIntensity: 1.25 }),
    hullT:       new THREE.MeshStandardMaterial({ map: _STEX.hullTMap, normalMap: _STEX.hullNormal, roughness: 0.48, metalness: 0.48, envMapIntensity: 1.15 }),
    hullWhite:   new THREE.MeshStandardMaterial({ color: 0xeaf1f8, normalMap: _STEX.hullNormal, roughness: 0.34, metalness: 0.32, envMapIntensity: 1.25 }),
    hullStealth: new THREE.MeshStandardMaterial({ color: 0x5c6978, normalMap: _STEX.hullNormal, roughness: 0.36, metalness: 0.65, envMapIntensity: 1.4 }),
    hullSub:     new THREE.MeshStandardMaterial({ color: 0x182028, normalMap: _STEX.hullNormal, roughness: 0.28, metalness: 0.72, envMapIntensity: 1.35 }),
    hullGold:    new THREE.MeshStandardMaterial({ map: _STEX.hullGoldMap, normalMap: _STEX.hullNormal, roughness: 0.34, metalness: 0.72, envMapIntensity: 1.45 }),
    hullRed:     new THREE.MeshStandardMaterial({ color: 0x7a1f1c, normalMap: _STEX.hullNormal, roughness: 0.58, metalness: 0.28 }),
    carBlue:     new THREE.MeshStandardMaterial({ color: 0x1e60a8, normalMap: _STEX.jetNormal, roughness: 0.22, metalness: 0.72, envMapIntensity: 1.6 }),
    carRed:      new THREE.MeshStandardMaterial({ color: 0xb83024, normalMap: _STEX.jetNormal, roughness: 0.24, metalness: 0.68, envMapIntensity: 1.5 }),
    tankOlive:   new THREE.MeshStandardMaterial({ map: _STEX.hullCTMap, normalMap: _STEX.hullNormal, color: 0x586b4a, roughness: 0.62, metalness: 0.36 }),
    tankSand:    new THREE.MeshStandardMaterial({ map: _STEX.hullTMap, normalMap: _STEX.hullNormal, color: 0xa68e66, roughness: 0.65, metalness: 0.30 }),
    tire:        new THREE.MeshStandardMaterial({ color: 0x171a1f, roughness: 0.92, metalness: 0.06 }),
    headlight:   new THREE.MeshBasicMaterial({ color: 0xfff8cc }),
    teakDeck:    new THREE.MeshStandardMaterial({ color: 0xa47d52, roughness: 0.78, metalness: 0.08 }),
    deckDark:    new THREE.MeshStandardMaterial({ map: _STEX.deckMap, roughness: 0.74, metalness: 0.24 }),
    carrierDeck: new THREE.MeshStandardMaterial({ map: _STEX.runwayMap, color: 0x3b424c, roughness: 0.80, metalness: 0.14 }),
    stripeCT:    new THREE.MeshStandardMaterial({ color: 0x2ea8f5, roughness: 0.35, metalness: 0.4, emissive: 0x093152 }),
    stripeT:     new THREE.MeshStandardMaterial({ color: 0xe6482e, roughness: 0.38, metalness: 0.35, emissive: 0x4a1208 }),
    goldTrim:    new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.24, metalness: 0.85, emissive: 0x3b2800 }),
    bronze:      new THREE.MeshStandardMaterial({ color: 0xc98c3e, roughness: 0.22, metalness: 0.90 }),
    steel:       new THREE.MeshStandardMaterial({ color: 0x9aa8b8, roughness: 0.26, metalness: 0.84, envMapIntensity: 1.35 }),
    darkMetal:   new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.38, metalness: 0.78, envMapIntensity: 1.2 }),
    gunMetal:    new THREE.MeshStandardMaterial({ color: 0x2c343f, roughness: 0.32, metalness: 0.86, envMapIntensity: 1.35 }),
    jetCT:       new THREE.MeshStandardMaterial({ map: _STEX.jetCTMap, normalMap: _STEX.jetNormal, roughness: 0.28, metalness: 0.68, envMapIntensity: 1.45 }),
    jetT:        new THREE.MeshStandardMaterial({ map: _STEX.jetTMap, normalMap: _STEX.jetNormal, roughness: 0.34, metalness: 0.62, envMapIntensity: 1.35 }),
    a10Mat:      new THREE.MeshStandardMaterial({ map: _STEX.jetCTMap, normalMap: _STEX.jetNormal, color: 0x6b7c68, roughness: 0.46, metalness: 0.48, envMapIntensity: 1.15 }),
    stealthMat:  new THREE.MeshStandardMaterial({ map: _STEX.stealthMap, normalMap: _STEX.jetNormal, color: 0x161b22, roughness: 0.24, metalness: 0.78, envMapIntensity: 1.5 }),
    heliScout:   new THREE.MeshStandardMaterial({ color: 0x24303c, normalMap: _STEX.jetNormal, roughness: 0.34, metalness: 0.56, envMapIntensity: 1.3 }),
    heliApache:  new THREE.MeshStandardMaterial({ map: _STEX.jetTMap, normalMap: _STEX.jetNormal, color: 0x4b5c42, roughness: 0.48, metalness: 0.42, envMapIntensity: 1.1 }),
    glass:       new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.06, metalness: 0.94, emissive: 0x0b3554, envMapIntensity: 1.9 }),
    goldGlass:   new THREE.MeshStandardMaterial({ color: 0xf5c451, roughness: 0.06, metalness: 0.95, emissive: 0x3a2806, envMapIntensity: 2.0 }),
    bridgeGlow:  new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.12, metalness: 0.85, emissive: 0x1e5c82 }),
    afterburner: new THREE.MeshBasicMaterial({ color: 0xff7b1a, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false }),
    afterCore:   new THREE.MeshBasicMaterial({ color: 0xbae6ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    plasmaGlow:  new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }),
    rotorBlur:   new THREE.MeshBasicMaterial({ color: 0x0f131a, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }),
    islandRock:  new THREE.MeshStandardMaterial({ map: _STEX.rockMap, normalMap: _STEX.rockNormal, roughness: 0.94, metalness: 0.06 }),
    islandGreen: new THREE.MeshStandardMaterial({ map: _STEX.grassMap, roughness: 0.92, metalness: 0.03 }),
    pineLeaf:    new THREE.MeshStandardMaterial({ color: 0x263822, roughness: 0.92 }),
    treeTrunk:   new THREE.MeshStandardMaterial({ color: 0x453120, roughness: 0.96 }),
    sand:        new THREE.MeshStandardMaterial({ map: _STEX.sandMap, roughness: 0.94 }),
    shallowWater:new THREE.MeshBasicMaterial({ color: 0x1a4857, transparent: true, opacity: 0.28, depthWrite: false }),
    runwayMat:   new THREE.MeshStandardMaterial({ map: _STEX.runwayMap, roughness: 0.86, metalness: 0.06 }),
    roadMat:     new THREE.MeshStandardMaterial({ map: _STEX.roadMap, roughness: 0.88, metalness: 0.05 }),
    asphalt:     new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.90 }),
    concrete:    new THREE.MeshStandardMaterial({ color: 0x6c727a, roughness: 0.88 }),
    sidewalk:    new THREE.MeshStandardMaterial({ color: 0x7c828a, roughness: 0.86 }),
    sandbag:     new THREE.MeshStandardMaterial({ color: 0x85785e, roughness: 0.95 }),
    windowDark:  new THREE.MeshStandardMaterial({ color: 0x161d26, roughness: 0.16, metalness: 0.82 }),
    windowWarm:  new THREE.MeshStandardMaterial({ color: 0xffb35c, emissive: 0x994a10, roughness: 0.20, metalness: 0.35 }),
    lampGlow:    new THREE.MeshBasicMaterial({ color: 0xffcf7a }),
    cityWall1:   new THREE.MeshStandardMaterial({ map: _MTEX.italyWallTex, normalMap: _MTEX.wallNormal, color: 0xb8a996, roughness: 0.90 }),
    cityWall2:   new THREE.MeshStandardMaterial({ map: _MTEX.overpassWallTex, normalMap: _MTEX.wallNormal, color: 0x9da5ae, roughness: 0.84 }),
    cityWall3:   new THREE.MeshStandardMaterial({ map: _MTEX.wallTex, normalMap: _MTEX.wallNormal, color: 0xa8957e, roughness: 0.90 }),
    roofTile:    new THREE.MeshStandardMaterial({ map: _MTEX.roofTileTex, roughness: 0.86 }),
    woodFloor:   new THREE.MeshStandardMaterial({ color: 0x6b4b2e, roughness: 0.86 }),
    crateMat:    new THREE.MeshStandardMaterial({ map: _MTEX.crateTex, normalMap: _MTEX.crateNormal, roughness: 0.82, metalness: 0.06 }),
    hangarMat:   new THREE.MeshStandardMaterial({ map: _STEX.hangarMap, roughness: 0.48, metalness: 0.55 }),
    white:       new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62 }),
    lifeboat:    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.48 }),
    yellow:      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    runwayBlue:  new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    runwayGreen: new THREE.MeshBasicMaterial({ color: 0x4ade80 }),
    redLight:    new THREE.MeshBasicMaterial({ color: 0xff3b30 }),
    red:         new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.55 }),
    wake:        new THREE.MeshBasicMaterial({ map: _STEX.wakeMap, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false }),
    splash:      new THREE.MeshBasicMaterial({ color: 0xf0fbff, transparent: true, opacity: 0.86 }),
    bubble:      new THREE.MeshBasicMaterial({ color: 0xcffafe, transparent: true, opacity: 0.65 }),
    debris:      new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.65, metalness: 0.6, emissive: 0x4a1604 }),
    contrail:    new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.42 }),
    chuteMat:    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.78, side: THREE.DoubleSide }),
    chuteStripe: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78, side: THREE.DoubleSide })
  };
  return _VMAT;
}

function pMesh(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
}

export function getWaveHeight(x, z, tSec) {
  return Math.sin(x * 0.042 + tSec * 1.45) * 0.48
    + Math.cos(z * 0.048 + tSec * 1.15) * 0.40
    + Math.sin((x + z) * 0.028 - tSec * 0.85) * 0.20;
}

// ===== 12 COMPLETELY UNIQUE 3D VEHICLE BUILDERS (CAR, TANK, SHIPS, SUBMARINE, HELIS & JETS!) =====
function buildVehicleMesh(vehicleId, team) {
  const VMAT = getVMats();
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const isCT = team === 'CT';
  const stripeMat = isCT ? VMAT.stripeCT : VMAT.stripeT;
  const turrets = [];
  const rotors = [];
  const wheels = [];
  let afterburner = null;
  let radarMast = null;
  let wakeMesh = null;

  function addNavalTurret(tz, ty, barrels = 2, scale = 1.0, mat = VMAT.hullCT, tx = 0) {
    const tp = new THREE.Group();
    tp.position.set(tx, ty, tz);
    tp.add(pMesh(new THREE.CylinderGeometry(0.92 * scale, 1.04 * scale, 0.42 * scale, 12), VMAT.darkMetal, 0, 0.18 * scale, 0));
    tp.add(pMesh(new THREE.BoxGeometry(1.7 * scale, 0.88 * scale, 2.2 * scale), mat, 0, 0.58 * scale, 0.1 * scale));
    const bLen = (barrels >= 3 ? 5.2 : 3.6) * scale;
    for (let i = 0; i < barrels; i++) {
      const bx = (i - (barrels - 1) / 2) * 0.36 * scale;
      tp.add(pMesh(new THREE.CylinderGeometry(0.10 * scale, 0.14 * scale, bLen, 10), VMAT.gunMetal, bx, 0.62 * scale, -bLen * 0.52, Math.PI / 2));
    }
    body.add(tp);
    turrets.push(tp);
  }

  // ==================== 1. TACTICAL SUV CAR (DRIVABLE ON ROADS & BRIDGES!) ====================
  if (vehicleId === 'car') {
    const cMat = isCT ? VMAT.carBlue : VMAT.carRed;
    // Lower chassis + sculpted hood + cabin + tinted windows + headlights & taillights!
    body.add(pMesh(new THREE.BoxGeometry(2.35, 0.92, 5.1), cMat, 0, 0.95, 0));
    body.add(pMesh(new THREE.BoxGeometry(2.10, 0.82, 2.65), cMat, 0, 1.75, 0.35));
    body.add(pMesh(new THREE.BoxGeometry(2.14, 0.58, 2.35), VMAT.glass, 0, 1.78, 0.32));
    // Front bullbar bumper + glowing LED headlights + red taillights
    body.add(pMesh(new THREE.BoxGeometry(2.42, 0.36, 0.35), VMAT.darkMetal, 0, 0.65, -2.62));
    body.add(pMesh(new THREE.BoxGeometry(0.45, 0.24, 0.12), VMAT.headlight, -0.78, 1.08, -2.56));
    body.add(pMesh(new THREE.BoxGeometry(0.45, 0.24, 0.12), VMAT.headlight,  0.78, 1.08, -2.56));
    body.add(pMesh(new THREE.BoxGeometry(0.48, 0.24, 0.12), VMAT.redLight, -0.78, 1.08, 2.56));
    body.add(pMesh(new THREE.BoxGeometry(0.48, 0.24, 0.12), VMAT.redLight,  0.78, 1.08, 2.56));
    // Roof-mounted tactical machine gun turret!
    const roofGun = new THREE.Group();
    roofGun.position.set(0, 2.22, 0.3);
    roofGun.add(pMesh(new THREE.CylinderGeometry(0.18, 0.22, 0.28, 10), VMAT.darkMetal, 0, 0.12, 0));
    roofGun.add(pMesh(new THREE.CylinderGeometry(0.06, 0.08, 1.85, 8), VMAT.gunMetal, 0, 0.32, -0.75, Math.PI / 2));
    body.add(roofGun);
    turrets.push(roofGun);
    // 4 Spinning Rubber Wheels with Chrome Alloy Rims!
    for (const [wx, wz] of [[-1.22, -1.62], [1.22, -1.62], [-1.22, 1.62], [1.22, 1.62]]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.52, wz);
      wg.add(pMesh(new THREE.CylinderGeometry(0.52, 0.52, 0.38, 16), VMAT.tire, 0, 0, 0, 0, 0, Math.PI / 2));
      wg.add(pMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.40, 12), VMAT.steel, 0, 0, 0, 0, 0, Math.PI / 2));
      body.add(wg);
      wheels.push(wg);
    }

  // ==================== 2. M1 ABRAMS HEAVY BATTLE TANK (360° ROTATING TURRET & 120mm CANNON!) ====================
  } else if (vehicleId === 'tank') {
    const tMat = isCT ? VMAT.tankOlive : VMAT.tankSand;
    // Heavy Sloped Armored Tank Hull + Side Track Skirts + Caterpillar Treads + Road Wheels!
    body.add(pMesh(new THREE.BoxGeometry(3.8, 1.35, 7.2), tMat, 0, 1.25, 0));
    body.add(pMesh(new THREE.BoxGeometry(3.9, 0.26, 5.2), stripeMat, 0, 1.48, 0.2));
    for (const sx of [-1.95, 1.95]) {
      body.add(pMesh(new THREE.BoxGeometry(0.75, 1.15, 7.4), VMAT.tire, sx, 0.65, 0));
      body.add(pMesh(new THREE.BoxGeometry(0.85, 0.62, 7.1), tMat, sx, 1.22, 0)); // Armored track skirt
      for (let rz = -2.8; rz <= 2.8; rz += 1.12) {
        const rw = pMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.80, 12), VMAT.steel, sx, 0.48, rz, 0, 0, Math.PI / 2);
        body.add(rw); wheels.push(rw);
      }
    }
    body.add(pMesh(new THREE.BoxGeometry(0.45, 0.22, 0.14), VMAT.headlight, -1.25, 1.55, -3.62));
    body.add(pMesh(new THREE.BoxGeometry(0.45, 0.22, 0.14), VMAT.headlight,  1.25, 1.55, -3.62));
    // 360° Rotating Sloped M1 Abrams Turret + 120mm Smoothbore Cannon + Commander Hatch + Antenna!
    const turret = new THREE.Group();
    turret.position.set(0, 2.02, -0.15);
    turret.add(pMesh(new THREE.BoxGeometry(3.15, 1.05, 4.15), tMat, 0, 0.50, 0.25));
    turret.add(pMesh(new THREE.CylinderGeometry(0.55, 0.60, 0.35, 12), VMAT.darkMetal, 0.65, 1.12, 0.65)); // Commander cupola
    turret.add(pMesh(new THREE.CylinderGeometry(0.03, 0.04, 2.8, 6), VMAT.steel, -1.1, 2.2, 1.8)); // Radio whip antenna
    // Heavy 120mm Main Cannon Barrel + Thermal Bore Evacuator!
    turret.add(pMesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 14), VMAT.gunMetal, 0, 0.56, -4.4, Math.PI / 2));
    turret.add(pMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.95, 14), tMat, 0, 0.56, -4.0, Math.PI / 2));
    body.add(turret);
    turrets.push(turret);

  // ==================== 3. PT PATROL GUNBOAT ====================
  } else if (vehicleId === 'gunboat') {
    const len = 13.5, wid = 3.6;
    body.add(pMesh(new THREE.BoxGeometry(wid, 0.9, len * 0.68), VMAT.hullWhite, 0, 0.65, 0.8));
    body.add(pMesh(new THREE.BoxGeometry(wid * 0.94, 0.5, len * 0.68), stripeMat, 0, 0.22, 0.8));
    const bow = pMesh(new THREE.ConeGeometry(wid * 0.52, len * 0.42, 4), VMAT.hullWhite, 0, 0.68, -len * 0.46, -Math.PI / 2, 0, Math.PI / 4);
    bow.scale.set(1.0, 1.0, 0.52); body.add(bow);
    body.add(pMesh(new THREE.BoxGeometry(2.3, 1.35, 3.8), VMAT.hullWhite, 0, 1.65, 0.6));
    body.add(pMesh(new THREE.BoxGeometry(2.36, 0.68, 1.7), VMAT.glass, 0, 1.92, -0.7, 0.32));
    for (const sx of [-1.65, 1.65]) {
      body.add(pMesh(new THREE.CylinderGeometry(0.26, 0.26, 3.2, 10), VMAT.gunMetal, sx, 1.35, 1.2, Math.PI / 2, sx > 0 ? -0.14 : 0.14));
      body.add(pMesh(new THREE.BoxGeometry(0.6, 0.9, 0.8), VMAT.darkMetal, sx * 0.5, 0.65, len * 0.44));
    }
    addNavalTurret(-3.6, 1.15, 2, 0.65, VMAT.hullWhite);
    wakeMesh = pMesh(new THREE.PlaneGeometry(wid * 2.5, len * 1.55), VMAT.wake, 0, 0.22, len * 0.72, -Math.PI / 2);
    body.add(wakeMesh);

  // ==================== 4. STEALTH DESTROYER ====================
  } else if (vehicleId === 'destroyer') {
    const len = 23, wid = 5.0;
    const hMat = isCT ? VMAT.hullStealth : VMAT.hullT;
    body.add(pMesh(new THREE.CylinderGeometry(wid * 0.42, wid * 0.56, len * 0.72, 4), hMat, 0, 1.25, 1.0, Math.PI / 2, 0, Math.PI / 4));
    const bow = pMesh(new THREE.ConeGeometry(wid * 0.52, len * 0.40, 4), hMat, 0, 1.25, -len * 0.46, -Math.PI / 2, 0, Math.PI / 4);
    bow.scale.set(1.0, 1.0, 0.72); body.add(bow);
    body.add(pMesh(new THREE.BoxGeometry(wid * 0.94, 0.20, len * 0.76), VMAT.deckDark, 0, 2.25, 0.6));
    body.add(pMesh(new THREE.BoxGeometry(wid + 0.15, 0.26, len * 0.62), stripeMat, 0, 1.75, 0.6));
    body.add(pMesh(new THREE.ConeGeometry(wid * 0.56, 5.2, 4), hMat, 0, 4.7, 0.6, 0, Math.PI / 4));
    body.add(pMesh(new THREE.BoxGeometry(2.6, 0.55, 1.2), VMAT.bridgeGlow, 0, 4.6, -0.75));
    radarMast = new THREE.Group(); radarMast.position.set(0, 7.5, 0.6);
    radarMast.add(pMesh(new THREE.BoxGeometry(3.2, 0.28, 0.34), VMAT.white, 0, 0, 0));
    body.add(radarMast);
    addNavalTurret(-7.2, 2.28, 2, 0.92, hMat);
    addNavalTurret( 5.4, 2.28, 2, 0.82, hMat);
    wakeMesh = pMesh(new THREE.PlaneGeometry(wid * 2.4, len * 1.4), VMAT.wake, 0, 0.22, len * 0.72, -Math.PI / 2);
    body.add(wakeMesh);

  // ==================== 5. NUCLEAR ATTACK SUBMARINE ====================
  } else if (vehicleId === 'submarine') {
    const len = 22;
    body.add(pMesh(new THREE.CapsuleGeometry(2.15, len * 0.72, 12, 20), VMAT.hullSub, 0, 0.1, 0, Math.PI / 2));
    body.add(pMesh(new THREE.TorusGeometry(2.18, 0.12, 8, 22), stripeMat, 0, 0.1, -5.8));
    body.add(pMesh(new THREE.CapsuleGeometry(0.95, 2.8, 8, 14), VMAT.hullSub, 0, 2.8, -1.8));
    body.add(pMesh(new THREE.BoxGeometry(4.8, 0.22, 1.35), VMAT.darkMetal, 0, 3.0, -1.8));
    body.add(pMesh(new THREE.CylinderGeometry(0.10, 0.12, 2.6, 8), VMAT.steel, 0, 5.2, -1.5));
    body.add(pMesh(new THREE.BoxGeometry(0.24, 0.24, 0.55), VMAT.glass, 0, 6.4, -1.75));
    body.add(pMesh(new THREE.BoxGeometry(0.24, 3.8, 1.8), VMAT.hullSub, 0, 0.1, 9.6));
    body.add(pMesh(new THREE.BoxGeometry(4.2, 0.24, 1.8), VMAT.hullSub, 0, 0.1, 9.6));
    const prop = new THREE.Group(); prop.position.set(0, 0.1, 11.4);
    for (let b = 0; b < 5; b++) prop.add(pMesh(new THREE.BoxGeometry(0.32, 1.75, 0.08), VMAT.bronze, 0, 0, 0, 0.28, 0, (b / 5) * Math.PI * 2));
    body.add(prop); rotors.push({ mesh: prop, axis: 'z', speed: 18 });
    wakeMesh = pMesh(new THREE.PlaneGeometry(5.5, 22), VMAT.wake, 0, 0.22, 14, -Math.PI / 2);
    body.add(wakeMesh);

  // ==================== 6. IOWA BATTLESHIP ====================
  } else if (vehicleId === 'battleship') {
    const len = 30, wid = 6.8, hh = 2.8;
    const hMat = isCT ? VMAT.hullCT : VMAT.hullT;
    body.add(pMesh(new THREE.BoxGeometry(wid * 0.92, hh * 0.52, len * 0.74), VMAT.hullRed, 0, 0.22, 0.7));
    body.add(pMesh(new THREE.BoxGeometry(wid, hh * 0.68, len * 0.74), hMat, 0, hh * 0.58, 0.7));
    const bow = pMesh(new THREE.ConeGeometry(wid * 0.54, len * 0.38, 4), hMat, 0, hh * 0.62, -len * 0.49, -Math.PI / 2, 0, Math.PI / 4);
    bow.scale.set(1.0, 1.0, hh * 0.68 / (wid * 0.54)); body.add(bow);
    body.add(pMesh(new THREE.BoxGeometry(wid * 0.95, 0.20, len * 0.76), VMAT.teakDeck, 0, hh * 0.94, 0.5));
    body.add(pMesh(new THREE.BoxGeometry(wid + 0.18, 0.30, len * 0.58), stripeMat, 0, hh * 0.76, 0.5));
    body.add(pMesh(new THREE.BoxGeometry(wid * 0.62, 3.2, 7.6), hMat, 0, hh + 1.5, 0.8));
    body.add(pMesh(new THREE.BoxGeometry(wid * 0.44, 2.4, 4.8), hMat, 0, hh + 4.1, 0.4));
    body.add(pMesh(new THREE.BoxGeometry(wid * 0.48, 0.68, 2.6), VMAT.bridgeGlow, 0, hh + 4.5, -1.2));
    for (const fz of [3.2, 6.8]) {
      body.add(pMesh(new THREE.CylinderGeometry(0.95, 1.15, 4.6, 12), hMat, 0, hh + 3.2, fz, 0.18));
      body.add(pMesh(new THREE.CylinderGeometry(1.0, 1.0, 0.75, 12), VMAT.red, 0, hh + 5.2, fz + 0.35, 0.18));
    }
    for (const sx of [-wid * 0.44, wid * 0.44]) body.add(pMesh(new THREE.CapsuleGeometry(0.36, 1.5, 4, 8), VMAT.lifeboat, sx, hh + 1.15, 2.0, Math.PI / 2));
    radarMast = new THREE.Group(); radarMast.position.set(0, hh + 6.4, 0.4);
    body.add(pMesh(new THREE.CylinderGeometry(0.18, 0.28, 2.4, 8), VMAT.steel, 0, hh + 5.6, 0.4));
    radarMast.add(pMesh(new THREE.BoxGeometry(4.2, 0.32, 0.34), VMAT.white, 0, 0, 0)); body.add(radarMast);
    addNavalTurret(-len * 0.30, hh * 0.96, 3, 1.25, hMat);
    addNavalTurret(-len * 0.14, hh * 1.50, 3, 1.15, hMat);
    addNavalTurret( len * 0.30, hh * 0.96, 3, 1.20, hMat);
    wakeMesh = pMesh(new THREE.PlaneGeometry(wid * 2.5, len * 1.45), VMAT.wake, 0, 0.22, len * 0.76, -Math.PI / 2);
    body.add(wakeMesh);

  // ==================== 7. SUPER AIRCRAFT CARRIER ====================
  } else if (vehicleId === 'dreadnought') {
    const len = 42, wid = 11.8, hh = 4.2;
    body.add(pMesh(new THREE.BoxGeometry(wid * 0.78, hh * 0.45, len * 0.88), VMAT.hullRed, 0, 0.4, 0));
    body.add(pMesh(new THREE.BoxGeometry(wid * 0.85, hh * 0.65, len * 0.90), VMAT.hullGold, 0, hh * 0.58, 0));
    body.add(pMesh(new THREE.BoxGeometry(wid, 0.45, len), VMAT.carrierDeck, 0, hh, 0));
    body.add(pMesh(new THREE.BoxGeometry(wid + 0.25, 0.32, len * 0.84), VMAT.goldTrim, 0, hh - 0.55, 0));
    body.add(pMesh(new THREE.BoxGeometry(2.6, 6.2, 9.5), VMAT.hullGold, wid * 0.39, hh + 3.1, 2.5));
    body.add(pMesh(new THREE.BoxGeometry(2.75, 1.1, 5.2), VMAT.bridgeGlow, wid * 0.39, hh + 5.0, 1.0));
    radarMast = new THREE.Group(); radarMast.position.set(wid * 0.39, hh + 7.6, 2.5);
    body.add(pMesh(new THREE.CylinderGeometry(0.22, 0.30, 2.8, 8), VMAT.steel, wid * 0.39, hh + 6.6, 2.5));
    radarMast.add(pMesh(new THREE.BoxGeometry(4.8, 0.36, 0.38), VMAT.white, 0, 0, 0)); body.add(radarMast);
    for (const [jx, jz] of [[-3.2, 12], [-3.2, 4], [2.4, -12]]) {
      body.add(pMesh(new THREE.ConeGeometry(0.42, 3.2, 8), isCT ? VMAT.jetCT : VMAT.jetT, jx, hh + 0.55, jz, -Math.PI / 2));
      body.add(pMesh(new THREE.BoxGeometry(2.8, 0.12, 1.1), isCT ? VMAT.jetCT : VMAT.jetT, jx, hh + 0.55, jz + 0.4));
    }
    addNavalTurret(-len * 0.42, hh + 0.2, 4, 1.0, VMAT.hullGold, -wid * 0.30);
    addNavalTurret(-len * 0.42, hh + 0.2, 4, 1.0, VMAT.hullGold,  wid * 0.30);
    addNavalTurret( len * 0.40, hh + 0.2, 4, 1.0, VMAT.hullGold, -wid * 0.30);
    wakeMesh = pMesh(new THREE.PlaneGeometry(wid * 1.9, len * 1.25), VMAT.wake, 0, 0.22, len * 0.70, -Math.PI / 2);
    body.add(wakeMesh);

  // ==================== 8. LITTLE BIRD SCOUT HELICOPTER ====================
  } else if (vehicleId === 'patrol_heli') {
    const hMat = isCT ? VMAT.heliScout : VMAT.hullT;
    const pod = pMesh(new THREE.SphereGeometry(1.55, 16, 14), hMat, 0, 0.45, -0.4); pod.scale.set(0.88, 0.88, 1.48); body.add(pod);
    const bubble = pMesh(new THREE.SphereGeometry(1.42, 16, 12), VMAT.glass, 0, 0.55, -1.15); bubble.scale.set(0.86, 0.78, 1.08); body.add(bubble);
    body.add(pMesh(new THREE.BoxGeometry(3.4, 0.18, 0.75), hMat, 0, -0.15, -0.4));
    for (const sx of [-1.65, 1.65]) {
      body.add(pMesh(new THREE.CylinderGeometry(0.18, 0.22, 1.8, 10), VMAT.gunMetal, sx, -0.18, -1.0, Math.PI / 2));
      body.add(pMesh(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 8), VMAT.steel, sx * 0.65, -0.95, -0.3, Math.PI / 2));
    }
    body.add(pMesh(new THREE.CylinderGeometry(0.18, 0.34, 5.2, 10), hMat, 0, 0.55, 3.8, Math.PI / 2));
    body.add(pMesh(new THREE.BoxGeometry(2.0, 0.10, 0.55), stripeMat, 0, 0.55, 6.1));
    body.add(pMesh(new THREE.BoxGeometry(0.16, 1.5, 0.85), hMat, 0, 1.0, 6.2));
    const mainRotor = new THREE.Group(); mainRotor.position.set(0, 1.95, -0.3);
    mainRotor.add(pMesh(new THREE.BoxGeometry(9.6, 0.06, 0.28), VMAT.darkMetal, 0, 0, 0));
    mainRotor.add(pMesh(new THREE.BoxGeometry(0.28, 0.06, 9.6), VMAT.darkMetal, 0, 0, 0));
    mainRotor.add(pMesh(new THREE.CircleGeometry(4.8, 22), VMAT.rotorBlur, 0, -0.02, 0, -Math.PI / 2));
    body.add(pMesh(new THREE.CylinderGeometry(0.18, 0.22, 0.65, 8), VMAT.steel, 0, 1.65, -0.3), mainRotor);
    rotors.push({ mesh: mainRotor, axis: 'y', speed: 26 });
    const tailRotor = new THREE.Group(); tailRotor.position.set(0.24, 1.05, 6.3);
    tailRotor.add(pMesh(new THREE.BoxGeometry(0.05, 1.6, 0.14), VMAT.darkMetal, 0, 0, 0));
    body.add(tailRotor); rotors.push({ mesh: tailRotor, axis: 'x', speed: 36 });

  // ==================== 9. F-16 FIGHTING FALCON ====================
  } else if (vehicleId === 'jet') {
    const fMat = isCT ? VMAT.jetCT : VMAT.jetT;
    body.add(pMesh(new THREE.CylinderGeometry(0.64, 0.80, 7.8, 16), fMat, 0, 0, 0.2, Math.PI / 2));
    body.add(pMesh(new THREE.BoxGeometry(0.90, 0.54, 2.4), VMAT.darkMetal, 0, -0.56, -1.35));
    body.add(pMesh(new THREE.ConeGeometry(0.64, 3.6, 16), VMAT.darkMetal, 0, 0, -5.4, -Math.PI / 2));
    body.add(pMesh(new THREE.CylinderGeometry(0.025, 0.04, 1.2, 6), VMAT.steel, 0, 0, -7.7, Math.PI / 2));
    const canopy = pMesh(new THREE.SphereGeometry(0.62, 16, 12), VMAT.glass, 0, 0.54, -1.75); canopy.scale.set(0.84, 0.74, 2.65); body.add(canopy);
    body.add(pMesh(new THREE.SphereGeometry(0.24, 10, 8), VMAT.white, 0, 0.52, -1.75));
    const wSpan = 11.2;
    const wShape = new THREE.Shape();
    wShape.moveTo(0, -1.5); wShape.lineTo(wSpan * 0.5, 2.6); wShape.lineTo(wSpan * 0.5, 3.6);
    wShape.lineTo(0, 2.7); wShape.lineTo(-wSpan * 0.5, 3.6); wShape.lineTo(-wSpan * 0.5, 2.6); wShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.06, bevelSegments: 2 });
    wingGeo.rotateX(Math.PI / 2);
    const wings = new THREE.Mesh(wingGeo, fMat); wings.position.set(0, 0.04, -0.6); body.add(wings);
    body.add(pMesh(new THREE.BoxGeometry(wSpan * 0.68, 0.24, 0.50), stripeMat, 0, 0.06, 1.35));
    for (const sx of [-wSpan * 0.49, -wSpan * 0.32, wSpan * 0.32, wSpan * 0.49]) body.add(pMesh(new THREE.CylinderGeometry(0.09, 0.09, 2.5, 8), VMAT.white, sx, -0.22, 1.15, Math.PI / 2));
    body.add(pMesh(new THREE.BoxGeometry(0.16, 2.65, 2.6), fMat, 0, 1.40, 2.95, -0.28));
    body.add(pMesh(new THREE.BoxGeometry(0.18, 0.52, 2.1), stripeMat, 0, 2.18, 3.25, -0.28));
    body.add(pMesh(new THREE.BoxGeometry(4.8, 0.14, 1.65), fMat, 0, 0.04, 3.35));
    afterburner = new THREE.Group();
    body.add(pMesh(new THREE.CylinderGeometry(0.46, 0.58, 0.95, 14), VMAT.gunMetal, 0, 0, 4.15, Math.PI / 2));
    afterburner.add(pMesh(new THREE.ConeGeometry(0.46, 3.8, 12), VMAT.afterburner, 0, 0, 6.2, Math.PI / 2));
    afterburner.add(pMesh(new THREE.ConeGeometry(0.24, 2.2, 10), VMAT.afterCore, 0, 0, 5.4, Math.PI / 2));
    body.add(afterburner);

  // ==================== 10. AH-64 APACHE GUNSHIP ====================
  } else if (vehicleId === 'heli') {
    const hMat = isCT ? VMAT.heliApache : VMAT.hullT;
    body.scale.setScalar(1.16);
    body.add(pMesh(new THREE.BoxGeometry(1.85, 1.65, 5.6), hMat, 0, 0.42, -0.15));
    body.add(pMesh(new THREE.ConeGeometry(1.12, 2.8, 4), hMat, 0, 0.16, -4.1, -Math.PI / 2, 0, Math.PI / 4));
    for (const sx of [-1.15, 1.15]) {
      body.add(pMesh(new THREE.CylinderGeometry(0.46, 0.50, 2.7, 12), hMat, sx, 0.85, 0.15, Math.PI / 2));
      body.add(pMesh(new THREE.CylinderGeometry(0.32, 0.36, 0.55, 8), VMAT.darkMetal, sx, 0.85, 1.62, Math.PI / 2));
    }
    body.add(pMesh(new THREE.BoxGeometry(1.48, 0.90, 2.9), VMAT.goldGlass, 0, 0.96, -1.75, 0.22));
    body.add(pMesh(new THREE.SphereGeometry(0.36, 10, 8), VMAT.darkMetal, 0, 0.18, -5.28));
    body.add(pMesh(new THREE.CylinderGeometry(0.09, 0.12, 2.2, 8), VMAT.gunMetal, 0, -0.58, -3.35, Math.PI / 2));
    body.add(pMesh(new THREE.BoxGeometry(5.8, 0.24, 1.38), hMat, 0, 0.14, -0.4));
    body.add(pMesh(new THREE.BoxGeometry(5.9, 0.28, 0.34), stripeMat, 0, 0.17, -0.4));
    for (const sx of [-2.45, -1.55, 1.55, 2.45]) body.add(pMesh(new THREE.CylinderGeometry(0.30, 0.30, 1.85, 10), VMAT.gunMetal, sx, -0.20, -0.5, Math.PI / 2));
    body.add(pMesh(new THREE.CylinderGeometry(0.28, 0.58, 6.0, 10), hMat, 0, 0.56, 5.2, Math.PI / 2));
    body.add(pMesh(new THREE.BoxGeometry(2.8, 0.14, 0.75), hMat, 0, 0.56, 6.9));
    body.add(pMesh(new THREE.BoxGeometry(0.22, 2.1, 1.35), hMat, 0, 1.32, 7.9, -0.22));
    const mainRotor = new THREE.Group(); mainRotor.position.set(0, 1.94, -0.3);
    mainRotor.add(pMesh(new THREE.BoxGeometry(12.2, 0.08, 0.38), VMAT.darkMetal, 0, 0, 0));
    mainRotor.add(pMesh(new THREE.BoxGeometry(0.38, 0.08, 12.2), VMAT.darkMetal, 0, 0, 0));
    mainRotor.add(pMesh(new THREE.CircleGeometry(6.0, 24), VMAT.rotorBlur, 0, -0.02, 0, -Math.PI / 2));
    body.add(pMesh(new THREE.CylinderGeometry(0.22, 0.28, 0.80, 10), VMAT.steel, 0, 1.50, -0.3));
    body.add(pMesh(new THREE.CylinderGeometry(0.75, 0.68, 0.52, 14), VMAT.darkMetal, 0, 2.34, -0.3), mainRotor);
    rotors.push({ mesh: mainRotor, axis: 'y', speed: 24 });
    const tailRotor = new THREE.Group(); tailRotor.position.set(0.30, 1.72, 8.0);
    tailRotor.add(pMesh(new THREE.BoxGeometry(0.06, 2.3, 0.18), VMAT.darkMetal, 0, 0, 0));
    tailRotor.add(pMesh(new THREE.BoxGeometry(0.06, 0.18, 2.3), VMAT.darkMetal, 0, 0, 0));
    body.add(tailRotor); rotors.push({ mesh: tailRotor, axis: 'x', speed: 34 });

  // ==================== 11. A-10 WARTHOG ====================
  } else if (vehicleId === 'a10') {
    const fMat = isCT ? VMAT.a10Mat : VMAT.jetT;
    body.add(pMesh(new THREE.BoxGeometry(1.45, 1.30, 8.6), fMat, 0, 0, 0.2));
    body.add(pMesh(new THREE.ConeGeometry(0.78, 2.8, 10), fMat, 0, 0.05, -5.4, -Math.PI / 2));
    body.add(pMesh(new THREE.CylinderGeometry(0.22, 0.24, 1.8, 10), VMAT.gunMetal, 0, -0.35, -6.5, Math.PI / 2));
    const canopy = pMesh(new THREE.SphereGeometry(0.65, 14, 10), VMAT.glass, 0, 0.72, -2.1); canopy.scale.set(0.88, 0.72, 2.2); body.add(canopy);
    body.add(pMesh(new THREE.BoxGeometry(15.6, 0.28, 2.4), fMat, 0, -0.18, -0.2));
    body.add(pMesh(new THREE.BoxGeometry(15.7, 0.30, 0.45), stripeMat, 0, -0.14, 0.35));
    for (const sx of [-5.8, -3.8, 3.8, 5.8]) body.add(pMesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 8), VMAT.white, sx, -0.58, -0.2, Math.PI / 2));
    afterburner = new THREE.Group();
    for (const ex of [-1.55, 1.55]) {
      body.add(pMesh(new THREE.CylinderGeometry(0.66, 0.62, 3.2, 14), VMAT.steel, ex, 0.88, 1.8, Math.PI / 2));
      afterburner.add(pMesh(new THREE.ConeGeometry(0.45, 2.8, 10), VMAT.afterburner, ex, 0.88, 4.8, Math.PI / 2));
    }
    body.add(afterburner);
    body.add(pMesh(new THREE.BoxGeometry(5.6, 0.18, 1.6), fMat, 0, 0.15, 4.0));
    body.add(pMesh(new THREE.BoxGeometry(0.18, 2.2, 1.9), fMat, -2.75, 1.15, 4.0));
    body.add(pMesh(new THREE.BoxGeometry(0.18, 2.2, 1.9), fMat,  2.75, 1.15, 4.0));

  // ==================== 12. B-2 SPIRIT STEALTH FLYING WING ====================
  } else {
    const fMat = VMAT.stealthMat;
    const bShape = new THREE.Shape();
    bShape.moveTo(0, -4.6); bShape.lineTo(9.2, 2.4); bShape.lineTo(7.4, 3.8); bShape.lineTo(4.2, 1.8); bShape.lineTo(2.0, 3.6);
    bShape.lineTo(0, 2.0); bShape.lineTo(-2.0, 3.6); bShape.lineTo(-4.2, 1.8); bShape.lineTo(-7.4, 3.8); bShape.lineTo(-9.2, 2.4); bShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(bShape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.22, bevelSegments: 2 });
    wingGeo.rotateX(Math.PI / 2);
    const wing = new THREE.Mesh(wingGeo, fMat); wing.position.set(0, 0.2, 0.4); body.add(wing);
    const spine = pMesh(new THREE.SphereGeometry(1.6, 14, 10), fMat, 0, 0.42, -0.6); spine.scale.set(1.15, 0.48, 2.3); body.add(spine);
    body.add(pMesh(new THREE.BoxGeometry(1.8, 0.42, 1.6), VMAT.goldGlass, 0, 0.72, -2.2, 0.26));
    body.add(pMesh(new THREE.BoxGeometry(6.8, 0.16, 0.35), VMAT.goldTrim, 0, 0.34, 0.6));
    afterburner = new THREE.Group();
    for (const nx of [-1.75, 1.75]) {
      body.add(pMesh(new THREE.BoxGeometry(1.1, 0.38, 1.0), VMAT.gunMetal, nx, 0.36, 1.7));
      afterburner.add(pMesh(new THREE.ConeGeometry(0.42, 3.6, 10), VMAT.plasmaGlow, nx, 0.36, 3.8, Math.PI / 2));
      afterburner.add(pMesh(new THREE.ConeGeometry(0.22, 2.0, 8), VMAT.afterCore, nx, 0.36, 3.2, Math.PI / 2));
    }
    body.add(afterburner);
  }

  return { root, body, turrets, rotors, wheels, afterburner, radarMast, wakeMesh };
}

// Build 3D Overhead Parachute Canopy attached to player while gliding down from airplanes!
function buildParachuteMesh() {
  const VMAT = getVMats();
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), VMAT.chuteMat);
  dome.scale.set(1.15, 0.65, 1.0);
  dome.position.y = 4.2;
  g.add(dome);
  const stripe = new THREE.Mesh(new THREE.SphereGeometry(3.44, 16, 8, 0, Math.PI * 2, 0.22, 0.18), VMAT.chuteStripe);
  stripe.scale.set(1.15, 0.65, 1.0);
  stripe.position.y = 4.2;
  g.add(stripe);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x22262c });
  for (const [lx, lz] of [[-2.4, -1.6], [2.4, -1.6], [-2.4, 1.6], [2.4, 1.6]]) {
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 4.4, 4), lineMat);
    line.position.set(lx * 0.5, 2.2, lz * 0.5);
    line.rotation.z = -lx * 0.19;
    line.rotation.x = lz * 0.18;
    g.add(line);
  }
  return g;
}

// ===== SEAMLESS OPEN-WORLD CITIES, AIRPORTS, CARS, TANKS, PLANES, SHIPS, PARACHUTE & SWIMMING ENGINE! =====
export class SeaAirBattle {
  constructor(scene, camera, audio, callbacks = {}) {
    this.scene = scene;
    this.camera = camera;
    this.audio = audio;
    this.cb = callbacks;

    this.active = false;
    this.mode = 'openworld';
    this.worldGroup = new THREE.Group();
    this.skyMesh = null;
    this.oceanGeo = null;
    this.oceanNormal = null;
    this.clouds = [];
    this.towerRadars = [];
    this.lighthouseBeams = [];

    // World walkable surfaces, enterable buildings, falling crates, parked vehicles & city soldiers!
    this.landZones = [];         // { kind: 'circle'|'rect'|'bridge', ... , y, name }
    this.buildingColliders = []; // Hollow wall boxes of enterable buildings!
    this.worldMeshes = [];       // Shootable buildings & crates for on-foot raycast
    this.crates = [];            // ONLY crates fall & tumble when shot or rammed!
    this.parkedVehicles = [];    // { id, vehicleId, team, pos, yaw, model, hp, maxHp }
    this.footBots = [];          // Patrolling infantry soldiers in Cities & Airports!
    this.remotePeers = new Map();// Online & LAN real friends (Cars, Tanks, Jets, Ships, Soldiers & Parachutes!)
    this.obstacles = [];         // Sea/Air collision obstacles

    this.units = [];
    this.projectiles = [];
    this.fx = [];
    this.debris = [];

    // Seamless On-Foot + Parachute + Swimming State!
    this.onFoot = false;
    this.parachuting = false;
    this.swimming = false;
    this.footPos = new THREE.Vector3(0, 2.2, 295);
    this.footYaw = 0;
    this.footPitch = 0;
    this.footVelY = 0;
    this.footGrounded = true;
    this.footHp = 120;
    this.footMaxHp = 120;
    this.parachuteMesh = null;
    this.nearVehicle = null;
    this.swimSplashAcc = 0;

    this.player = null;
    this.playerTeam = 'CT';
    this.ctScore = 0;
    this.tScore = 0;
    this.winScore = 25;
    this.matchEnded = false;
    this.cockpitView = false;
    this.aimYaw = 0;
    this.aimPitch = 0;
    this.camLookTarget = new THREE.Vector3();
    this.lockedTarget = null;
    this.lockProgress = 0;
    this.lockBeepAcc = 0;
    this.repairCooldown = 0;
    this.smokeAcc = 0;
    this.contrailAcc = 0;
    this.bubbleAcc = 0;
    this.regenAcc = 0;
    this.borderWarnCd = 0;
    this.borderWallMat = null;
    this.surfaceFog = null;
    this.underwaterFog = null;
    this.prevFog = null;

    this.ownedVehicles = new Set(['car', 'gunboat', 'patrol_heli']);
    this.upgrades = { armorLvl: 0, dmgLvl: 0, reloadLvl: 0, speedLvl: 0, regenLvl: 0, radarLvl: 0 };
  }

  start(mode, playerTeam, startVehicleId, difficulty = 'normal') {
    this.dispose();
    this.active = true;
    this.mode = mode;
    this.playerTeam = playerTeam;
    this.difficulty = difficulty;
    this.ctScore = 0;
    this.tScore = 0;
    this.matchEnded = false;
    this.cockpitView = false;
    this.lockedTarget = null;
    this.lockProgress = 0;
    this.repairCooldown = 0;

    this.onFoot = false;
    this.parachuting = false;
    this.swimming = false;
    this.footHp = 120;
    this.footMaxHp = 120;

    const allowed = getModeVehicles(mode);
    const starterPool = mode === 'air'
      ? ['patrol_heli', 'jet']
      : mode === 'naval'
        ? ['gunboat', 'destroyer']
        : mode === 'combined'
          ? ['gunboat', 'patrol_heli', 'jet']
          : ['car', 'tank', 'gunboat', 'patrol_heli', 'jet'];
    this.ownedVehicles = new Set(starterPool.filter((id) => allowed.includes(id)));
    this.upgrades = { armorLvl: 0, dmgLvl: 0, reloadLvl: 0, speedLvl: 0, regenLvl: 0, radarLvl: 0 };
    const chosenStart = (startVehicleId && allowed.includes(startVehicleId))
      ? startVehicleId
      : (mode === 'openworld' ? 'car' : mode === 'air' ? 'jet' : 'gunboat');
    this.ownedVehicles.add(chosenStart);

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
    this.prevFog = this.scene.fog;
    this.surfaceFog = new THREE.FogExp2(0x635d61, 0.00095);
    this.underwaterFog = new THREE.FogExp2(0x05283a, 0.0115);
    this.scene.fog = this.surfaceFog;

    this.parachuteMesh = buildParachuteMesh();
    this.parachuteMesh.visible = false;
    this.worldGroup.add(this.parachuteMesh);

    this._buildEnvironment();
    this._spawnParkedOpenWorldVehicles();
    this._spawnCityFootBots();
    this._spawnPlayerVehicle(chosenStart);
    this._spawnFleetAndSquadrons();
  }

  // ===== HOLLOW ENTERABLE 3D BUILDING (WIDE OPEN DOORWAY + SHOOTING WINDOWS — EVERY BUILDING IS ENTERABLE!) =====
  _addEnterableBuilding(x, yBase, z, w, d, h, wallMat, roofMat, label = 'Κτίριο', doorSide = 'south') {
    const VMAT = getVMats();
    const g = this.worldGroup;
    const t = 0.45;
    const doorW = 2.8, doorH = 3.0;
    const winW = 2.4, winH = 1.4, winSill = 1.15;

    // Solid Interior Floor
    const floor = pMesh(new THREE.BoxGeometry(w - 0.1, 0.18, d - 0.1), VMAT.woodFloor, x, yBase + 0.08, z);
    g.add(floor);

    const addPart = (px, py, pz, pw, ph, pd, solid = true) => {
      const m = pMesh(new THREE.BoxGeometry(pw, ph, pd), wallMat, px, py + ph / 2, pz);
      m.userData.isBuilding = true;
      g.add(m);
      this.worldMeshes.push(m);
      if (solid) {
        this.buildingColliders.push({
          minX: px - pw / 2, maxX: px + pw / 2,
          minY: py, maxY: py + ph,
          minZ: pz - pd / 2, maxZ: pz + pd / 2
        });
      }
    };

    const buildWall = (side) => {
      const isNS = side === 'north' || side === 'south';
      const span = isNS ? w : d;
      const wx = side === 'west' ? x - w / 2 + t / 2 : side === 'east' ? x + w / 2 - t / 2 : x;
      const wz = side === 'north' ? z - d / 2 + t / 2 : side === 'south' ? z + d / 2 - t / 2 : z;

      if (side === doorSide) {
        // Wide Open Walk-In Doorway!
        const seg = Math.max(0.5, (span - doorW) / 2);
        if (isNS) {
          addPart(x - (doorW / 2 + seg / 2), yBase, wz, seg, h, t);
          addPart(x + (doorW / 2 + seg / 2), yBase, wz, seg, h, t);
          addPart(x, yBase + doorH, wz, doorW, h - doorH, t, false);
        } else {
          addPart(wx, yBase, z - (doorW / 2 + seg / 2), t, h, seg);
          addPart(wx, yBase, z + (doorW / 2 + seg / 2), t, h, seg);
          addPart(wx, yBase + doorH, z, t, h - doorH, doorW, false);
        }
      } else {
        // Wall with Wide Tactical Shooting Window so you can shoot out from inside ANY building!
        const seg = Math.max(0.5, (span - winW) / 2);
        if (isNS) {
          addPart(x - (winW / 2 + seg / 2), yBase, wz, seg, h, t);
          addPart(x + (winW / 2 + seg / 2), yBase, wz, seg, h, t);
          addPart(x, yBase, wz, winW, winSill, t);
          addPart(x, yBase + winSill + winH, wz, winW, h - (winSill + winH), t, false);
        } else {
          addPart(wx, yBase, z - (winW / 2 + seg / 2), t, h, seg);
          addPart(wx, yBase, z + (winW / 2 + seg / 2), t, h, seg);
          addPart(wx, yBase, z, t, winSill, winW);
          addPart(wx, yBase + winSill + winH, z, t, h - (winSill + winH), winW, false);
        }
      }
    };

    buildWall('north'); buildWall('south'); buildWall('east'); buildWall('west');

    // Roof & subtle interior glow
    const roof = pMesh(new THREE.BoxGeometry(w + 0.6, 0.45, d + 0.6), roofMat, x, yBase + h + 0.22, z);
    g.add(roof);
  }

  // ===== SHOOTABLE FALLING WOODEN CRATE (ONLY CRATES FALL & TUMBLE — BUILDINGS NEVER FALL!) =====
  _addFallingCrate(x, yBase, z, sz = 1.9) {
    const VMAT = getVMats();
    const m = pMesh(new THREE.BoxGeometry(sz, sz, sz), VMAT.crateMat, x, yBase + sz / 2, z);
    this.worldGroup.add(m);
    const col = {
      minX: x - sz / 2, maxX: x + sz / 2,
      minY: yBase, maxY: yBase + sz,
      minZ: z - sz / 2, maxZ: z + sz / 2,
      disabled: false
    };
    this.buildingColliders.push(col);
    const cr = {
      mesh: m, collider: col, hp: 35, falling: false, settled: false,
      vel: new THREE.Vector3(), angVel: new THREE.Vector3(),
      halfH: sz * 0.5, life: 5.5
    };
    m.userData.crateObj = cr;
    this.worldMeshes.push(m);
    this.crates.push(cr);
  }

  damageWorldCrate(mesh, dmg, hitDir) {
    const cr = mesh?.userData?.crateObj;
    if (!cr || cr.falling) return false;
    cr.hp -= dmg;
    if (cr.hp <= 0) {
      cr.falling = true;
      cr.settled = false;
      cr.collider.disabled = true;
      const push = hitDir ? hitDir.clone().normalize() : new THREE.Vector3(0, 0, -1);
      cr.vel.set(push.x * 7.5 + (Math.random() - 0.5) * 3, 4.2 + Math.random() * 2, push.z * 7.5 + (Math.random() - 0.5) * 3);
      cr.angVel.set((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 7);
      return true;
    }
    cr.mesh.rotation.z = (Math.random() - 0.5) * 0.10;
    return false;
  }

  // ===== REALISTIC 4-LANE STEEL-TRUSS HIGHWAY BRIDGE WITH GUARDRAILS & STREETLAMPS! =====
  _addHighwayBridge(x1, z1, x2, z2, width = 18) {
    const VMAT = getVMats();
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const angle = Math.atan2(dx, dz);

    const bg = new THREE.Group();
    bg.position.set(cx, 2.24, cz);
    bg.rotation.y = angle;
    // Weathered 4-lane asphalt deck + steel deck under-girder
    bg.add(pMesh(new THREE.BoxGeometry(width, 0.52, len), VMAT.roadMat, 0, 0, 0));
    bg.add(pMesh(new THREE.BoxGeometry(width + 1.2, 0.85, len), VMAT.darkMetal, 0, -0.68, 0));
    // Solid Concrete Jersey Crash Barriers + Steel Side Guardrails!
    for (const sx of [-width / 2 + 0.4, width / 2 - 0.4]) {
      bg.add(pMesh(new THREE.BoxGeometry(0.75, 1.15, len), VMAT.concrete, sx, 0.62, 0));
      bg.add(pMesh(new THREE.BoxGeometry(0.18, 0.16, len), VMAT.steel, sx, 1.32, 0));
    }
    // Concrete Support Pillars + Steel Arch Portal Frames + Warm Highway Streetlamps!
    for (let pz = -len / 2 + 16; pz <= len / 2 - 16; pz += 34) {
      bg.add(pMesh(new THREE.CylinderGeometry(1.2, 1.5, 14, 10), VMAT.concrete, -width * 0.38, -7.2, pz));
      bg.add(pMesh(new THREE.CylinderGeometry(1.2, 1.5, 14, 10), VMAT.concrete,  width * 0.38, -7.2, pz));
      // Tall Steel Overhead Bridge Truss Portal
      bg.add(pMesh(new THREE.BoxGeometry(0.55, 7.2, 0.55), VMAT.darkMetal, -width / 2 + 0.35, 3.8, pz));
      bg.add(pMesh(new THREE.BoxGeometry(0.55, 7.2, 0.55), VMAT.darkMetal,  width / 2 - 0.35, 3.8, pz));
      bg.add(pMesh(new THREE.BoxGeometry(width, 0.55, 0.55), VMAT.darkMetal, 0, 7.4, pz));
      // Warm Amber Highway Streetlamp Glow
      bg.add(pMesh(new THREE.BoxGeometry(0.9, 0.22, 0.35), VMAT.lampGlow, -width / 2 + 1.4, 7.05, pz));
      bg.add(pMesh(new THREE.BoxGeometry(0.9, 0.22, 0.35), VMAT.lampGlow,  width / 2 - 1.4, 7.05, pz));
    }
    this.worldGroup.add(bg);

    this.landZones.push({
      kind: 'bridge', x1, z1, x2, z2, dx, dz, lenSq: len * len, halfW: width * 0.44, y: 2.50, name: '🌉 ΑΥΤΟΚΙΝΗΤΟΔΡΟΜΟΣ / ΓΕΦΥΡΑ'
    });
  }

  // ===== ENTERABLE MILITARY AIRPORT ISLAND (WITH ENTERABLE TERMINAL HOUSE & OPEN HANGARS!) =====
  _buildAirbaseIsland(zCenter, team) {
    const VMAT = getVMats();
    const g = this.worldGroup;
    const isCT = team === 'CT';
    const facing = isCT ? -1 : 1;
    const accentMat = isCT ? VMAT.stripeCT : VMAT.stripeT;

    const base = new THREE.Group();
    base.position.set(0, 0, zCenter);
    g.add(base);

    base.add(pMesh(new THREE.BoxGeometry(132, 0.14, 106), VMAT.shallowWater, 0, 0.12, 0));
    base.add(pMesh(new THREE.BoxGeometry(120, 2.2, 94), VMAT.sand, 0, 0.42, 0));
    base.add(pMesh(new THREE.BoxGeometry(108, 2.4, 82), VMAT.concrete, 0, 0.88, 0));
    base.add(pMesh(new THREE.BoxGeometry(18, 0.18, 74), VMAT.runwayMat, 0, 2.10, 0));
    for (let lz = -32; lz <= 32; lz += 8) {
      const lMat = Math.abs(lz) >= 30 ? VMAT.runwayGreen : VMAT.runwayBlue;
      base.add(pMesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), lMat, -9.6, 2.34, lz));
      base.add(pMesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), lMat,  9.6, 2.34, lz));
    }

    // ENTERABLE AIRPORT TERMINAL / PILOT HOUSE right next to the Runway & Airplane!
    this._addEnterableBuilding(24, 2.1, zCenter - 6 * facing, 11.5, 9.5, 4.6, VMAT.cityWall2, accentMat, 'Σπίτι Αεροδρομίου', 'west');
    // Second floor observation tower perched cleanly atop the enterable Airport Terminal!
    base.add(pMesh(new THREE.BoxGeometry(8.8, 3.6, 8.8), VMAT.bridgeGlow, 24, 8.6, -6 * facing));
    base.add(pMesh(new THREE.BoxGeometry(9.6, 0.85, 9.6), accentMat, 24, 10.8, -6 * facing));
    const tRadar = new THREE.Group();
    tRadar.position.set(24, 13.0, -6 * facing);
    base.add(pMesh(new THREE.CylinderGeometry(0.32, 0.42, 2.2, 8), VMAT.steel, 24, 11.9, -6 * facing));
    tRadar.add(pMesh(new THREE.BoxGeometry(5.6, 0.78, 0.56), VMAT.white, 0, 0, 0));
    base.add(tRadar);
    this.towerRadars.push(tRadar);

    // 2 ENTERABLE Open-Bay Aircraft Hangars (walk or drive right inside!)
    for (const hz of [18 * facing, -22 * facing]) {
      this._addEnterableBuilding(32, 2.1, zCenter + hz, 14, 12, 5.2, VMAT.hangarMat, accentMat, 'Υπόστεγο Αεροδρομίου', 'west');
    }

    // Shootable Falling Supply Crates on the Airport Apron!
    for (const [cx, cz] of [[15, 8], [15, 11], [-16, 12], [-16, -12]]) {
      this._addFallingCrate(cx, 2.1, zCenter + cz, 1.8);
    }

    // Marked Airport Helipad ("H")
    base.add(pMesh(new THREE.CylinderGeometry(9.4, 9.4, 0.20, 24), VMAT.asphalt, -24, 2.10, 0));
    base.add(pMesh(new THREE.RingGeometry(7.2, 8.2, 24), VMAT.yellow, -24, 2.23, 0, -Math.PI / 2));
    base.add(pMesh(new THREE.BoxGeometry(1.1, 0.08, 7.6), VMAT.yellow, -26.8, 2.23, 0));
    base.add(pMesh(new THREE.BoxGeometry(1.1, 0.08, 7.6), VMAT.yellow, -21.2, 2.23, 0));
    base.add(pMesh(new THREE.BoxGeometry(6.4, 0.08, 1.2), VMAT.yellow, -24.0, 2.23, 0));

    // Concrete Naval Harbor Pier
    base.add(pMesh(new THREE.BoxGeometry(10.5, 2.2, 44), VMAT.concrete, -38, 0.92, facing * 52));
    base.add(pMesh(new THREE.BoxGeometry(10.9, 0.36, 44), accentMat, -38, 2.12, facing * 52));

    this.landZones.push({
      kind: 'rect', x: 0, z: zCenter, halfW: 58, halfD: 46, y: 2.18,
      name: isCT ? '🛫 ΝΟΤΙΟ ΑΕΡΟΔΡΟΜΙΟ (CT)' : '🛫 ΒΟΡΕΙΟ ΑΕΡΟΔΡΟΜΙΟ (T)'
    });
    this.obstacles.push({ type: 'airbase', x: 0, z: zCenter, halfW: 58, halfD: 45, radius: 54, height: 2.4, label: 'Ακτή Αεροδρομίου' });
  }

  // ===== REALISTIC GRITTY WARZONE ISLAND CITY (MULTI-STORY BUILDINGS, PAVED ROADS, SIDEWALKS & STREETLAMPS!) =====
  _buildWalkableIslandCity(ix, iz, rad, cityName, hasLighthouse, wallMat) {
    const VMAT = getVMats();
    const g = this.worldGroup;
    const isl = new THREE.Group();
    isl.position.set(ix, 0, iz);
    g.add(isl);

    // Layered Realistic Rocky Seawall Cliff + Coastal Gravel Shore + Gritty Olive-Earth Plateau!
    isl.add(pMesh(new THREE.CylinderGeometry(rad * 1.18, rad * 1.28, 0.14, 24), VMAT.shallowWater, 0, 0.08, 0));
    isl.add(pMesh(new THREE.CylinderGeometry(rad * 1.04, rad * 1.16, 2.3, 22), VMAT.islandRock, 0, 0.45, 0));
    isl.add(pMesh(new THREE.CylinderGeometry(rad * 1.00, rad * 1.06, 2.2, 22), VMAT.sand, 0, 0.72, 0));
    isl.add(pMesh(new THREE.CylinderGeometry(rad * 0.94, rad * 1.00, 2.2, 22), VMAT.islandGreen, 0, 1.12, 0));
    // Weathered Concrete Coastal Seawall Ring Rim
    isl.add(pMesh(new THREE.CylinderGeometry(rad * 0.95, rad * 0.96, 0.42, 28, 1, true), VMAT.concrete, 0, 2.12, 0));

    // Realistic 4-Lane Asphalt Boulevards + Concrete Sidewalks & Curbs + Central Paved Roundabout!
    isl.add(pMesh(new THREE.BoxGeometry(20, 0.14, rad * 1.76), VMAT.sidewalk, 0, 2.20, 0));
    isl.add(pMesh(new THREE.BoxGeometry(rad * 1.76, 0.14, 20), VMAT.sidewalk, 0, 2.20, 0));
    isl.add(pMesh(new THREE.BoxGeometry(15.5, 0.18, rad * 1.78), VMAT.roadMat, 0, 2.24, 0));
    isl.add(pMesh(new THREE.BoxGeometry(rad * 1.78, 0.18, 15.5), VMAT.roadMat, 0, 2.24, 0));
    isl.add(pMesh(new THREE.CylinderGeometry(16, 16, 0.19, 24), VMAT.asphalt, 0, 2.25, 0));
    isl.add(pMesh(new THREE.CylinderGeometry(6.8, 7.2, 0.42, 20), VMAT.concrete, 0, 2.40, 0)); // Central Roundabout Island!
    isl.add(pMesh(new THREE.CylinderGeometry(5.6, 5.8, 0.45, 18), VMAT.islandGreen, 0, 2.44, 0));

    // Streetlamps & Military Concrete Jersey Barriers along the City Boulevards!
    for (const d of [-38, -22, 22, 38]) {
      for (const s of [-9.4, 9.4]) {
        isl.add(pMesh(new THREE.CylinderGeometry(0.10, 0.14, 5.6, 6), VMAT.darkMetal, s, 5.0, d));
        isl.add(pMesh(new THREE.BoxGeometry(1.2, 0.14, 0.16), VMAT.darkMetal, s - Math.sign(s) * 0.55, 7.7, d));
        isl.add(pMesh(new THREE.BoxGeometry(0.55, 0.18, 0.25), VMAT.lampGlow, s - Math.sign(s) * 0.95, 7.55, d));
      }
      // Sandbag Military Checkpoint Barricades near sidewalks
      isl.add(pMesh(new THREE.BoxGeometry(3.2, 0.95, 0.85), VMAT.sandbag, d > 0 ? 11.2 : -11.2, 2.72, d));
    }

    // 4 REALISTIC MULTI-STORY ENTERABLE URBAN BUILDINGS (Ground floor 100% Enterable + Upper Stories + Rooftop AC & Antennas!)
    const houseSpecs = [
      [-24, -22, 13, 11, 4.6, 'south', 2],
      [ 24, -22, 13, 11, 4.8, 'south', 3],
      [-24,  22, 13, 11, 4.6, 'north', 3],
      [ 24,  22, 13, 11, 4.8, 'north', 2]
    ];
    for (const [hx, hz, hw, hd, hh, side, floors] of houseSpecs) {
      this._addEnterableBuilding(ix + hx, 2.24, iz + hz, hw, hd, hh, wallMat, VMAT.concrete, cityName, side);
      // Add Realistic Upper Stories with Recessed Windows, Parapet Roofs, AC Units & Radio Antennas!
      const upperH = (floors - 1) * 3.8;
      const uy = 2.24 + hh + upperH / 2;
      isl.add(pMesh(new THREE.BoxGeometry(hw - 0.15, upperH, hd - 0.15), wallMat, hx, uy, hz));
      // Concrete Rooftop Parapet Rim + Mechanical AC Unit + Radio Mast
      isl.add(pMesh(new THREE.BoxGeometry(hw + 0.3, 0.72, hd + 0.3), VMAT.concrete, hx, 2.24 + hh + upperH + 0.3, hz));
      isl.add(pMesh(new THREE.BoxGeometry(2.2, 1.3, 1.8), VMAT.darkMetal, hx + 2.4, 2.24 + hh + upperH + 1.1, hz - 1.5));
      isl.add(pMesh(new THREE.CylinderGeometry(0.08, 0.14, 5.2, 6), VMAT.steel, hx - 3.2, 2.24 + hh + upperH + 3.0, hz + 2.0));
      // Multi-Story Facade Windows (mix of dark glass & warm lit warzone windows!)
      for (let f = 0; f < floors - 1; f++) {
        const wy = 2.24 + hh + 1.9 + f * 3.8;
        for (const wx of [-3.6, 0, 3.6]) {
          const wMat = ((hx + f + wx) % 3 === 0) ? VMAT.windowWarm : VMAT.windowDark;
          isl.add(pMesh(new THREE.BoxGeometry(2.0, 1.5, 0.16), wMat, hx + wx, wy, hz + hd / 2));
          isl.add(pMesh(new THREE.BoxGeometry(2.0, 1.5, 0.16), wMat, hx + wx, wy, hz - hd / 2));
        }
      }
    }

    // Scatter Shootable FALLING Wooden Crates across the City Streets! (ONLY crates fall!)
    for (const [cx, cz] of [[-11, -11], [11, -11], [-11, 11], [11, 11], [0, -28], [0, 28], [-28, 0], [28, 0]]) {
      this._addFallingCrate(ix + cx, 2.24, iz + cz, 1.9);
    }

    // Realistic Multi-Cluster Dark-Olive Mediterranean Pines & Cypresses around perimeter
    for (let t = 0; t < 16; t++) {
      const ang = (t / 16) * Math.PI * 2 + 0.22;
      const dist = rad * (0.72 + (t % 3) * 0.06);
      const tx = Math.cos(ang) * dist, tz = Math.sin(ang) * dist;
      if (Math.abs(tx) < 13 || Math.abs(tz) < 13) continue; // Keep roads & sidewalks clear!
      const hScale = 0.85 + (t % 4) * 0.18;
      isl.add(pMesh(new THREE.CylinderGeometry(0.28, 0.44, 3.4 * hScale, 6), VMAT.treeTrunk, tx, 3.6 + hScale * 0.5, tz));
      isl.add(pMesh(new THREE.DodecahedronGeometry(2.2 * hScale, 0), VMAT.pineLeaf, tx, 5.8 * hScale, tz));
      isl.add(pMesh(new THREE.DodecahedronGeometry(1.7 * hScale, 0), VMAT.pineLeaf, tx + 1.0, 6.4 * hScale, tz - 0.8));
      isl.add(pMesh(new THREE.DodecahedronGeometry(1.5 * hScale, 0), VMAT.pineLeaf, tx - 0.9, 7.2 * hScale, tz + 0.7));
    }

    if (hasLighthouse) {
      const lx = rad * 0.62, lz = -rad * 0.45;
      isl.add(pMesh(new THREE.CylinderGeometry(1.6, 2.4, 18, 12), VMAT.concrete, lx, 11, lz));
      isl.add(pMesh(new THREE.CylinderGeometry(1.88, 2.02, 3.4, 12), VMAT.red, lx, 14, lz));
      isl.add(pMesh(new THREE.CylinderGeometry(1.7, 1.7, 2.2, 12), VMAT.goldGlass, lx, 20.5, lz));
      isl.add(pMesh(new THREE.ConeGeometry(2.0, 2.4, 12), VMAT.red, lx, 22.8, lz));
      const beamGroup = new THREE.Group();
      beamGroup.position.set(lx, 20.5, lz);
      const beamMat = new THREE.MeshBasicMaterial({ color: 0xffd78a, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      beamGroup.add(pMesh(new THREE.ConeGeometry(4.5, 36, 10, 1, true), beamMat, 0, 0, -18, Math.PI / 2));
      beamGroup.add(pMesh(new THREE.ConeGeometry(4.5, 36, 10, 1, true), beamMat, 0, 0,  18, -Math.PI / 2));
      isl.add(beamGroup);
      this.lighthouseBeams.push(beamGroup);
    }

    // Register Walkable City Plateau + Sea-Crash Island Obstacle!
    this.landZones.push({ kind: 'circle', x: ix, z: iz, radius: rad * 0.98, y: 2.25, name: cityName });
    this.obstacles.push({ type: 'island', x: ix, z: iz, radius: rad * 0.96, height: 18, label: cityName });
  }

  _buildEnvironment() {
    const VMAT = getVMats();
    const g = this.worldGroup;
    this.landZones = [];
    this.buildingColliders = [];
    this.worldMeshes = [];
    this.crates = [];
    this.obstacles = [];
    this.towerRadars = [];
    this.lighthouseBeams = [];

    this.skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1180, 32, 20),
      new THREE.MeshBasicMaterial({ map: _STEX.skyMap, side: THREE.BackSide, fog: false })
    );
    g.add(this.skyMesh);

    g.add(new THREE.HemisphereLight(0xb8c6d8, 0x1e1818, 1.05));
    const sun = new THREE.DirectionalLight(0xffcf9a, 2.75);
    sun.position.set(170, 210, 130);
    g.add(sun);
    const rim = new THREE.DirectionalLight(0x7090b8, 0.92);
    rim.position.set(-140, 80, -160);
    g.add(rim);

    // Shimmering Double-Sided Ocean Surface (Swimmable & Divable!)
    this.oceanGeo = new THREE.PlaneGeometry(1760, 1760, 68, 68);
    this.oceanGeo.rotateX(-Math.PI / 2);
    this.oceanNormal = _STEX.oceanNormal;
    const oceanMat = new THREE.MeshStandardMaterial({
      map: _STEX.oceanMap, normalMap: _STEX.oceanNormal, normalScale: new THREE.Vector2(1.25, 1.25),
      roughness: 0.11, metalness: 0.62, envMapIntensity: 1.75, transparent: true, opacity: 0.90, side: THREE.DoubleSide
    });
    g.add(new THREE.Mesh(this.oceanGeo, oceanMat));

    const seabed = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: _STEX.sandMap, color: 0x1b4d5c, roughness: 0.95 }));
    seabed.rotation.x = -Math.PI / 2; seabed.position.y = -32; g.add(seabed);

    // 2 Military Airport Islands (South CT & North T) with Enterable Terminals & Hangars!
    this._buildAirbaseIsland( 295, 'CT');
    this._buildAirbaseIsland(-295, 'T');

    // 3 HUGE WALKABLE ISLAND CITIES (with Enterable Buildings, Streets & Falling Crates!)
    this._buildWalkableIslandCity(-195,  115, 70, '🏙 ΔΥΤΙΚΗ ΠΟΛΗ (WEST CITY)', true, VMAT.cityWall1);
    this._buildWalkableIslandCity(   0,    0, 76, '🏙 ΚΕΝΤΡΙΚΗ ΠΟΛΗ (METRO CITY)', true, VMAT.cityWall2);
    this._buildWalkableIslandCity( 195, -110, 70, '🏙 ΑΝΑΤΟΛΙΚΗ ΠΟΛΗ (EAST CITY)', true, VMAT.cityWall3);

    // 3D 4-LANE STEEL-TRUSS HIGHWAY BRIDGES overlapping cleanly into Airports & All 3 Cities (ZERO gaps into water!)
    this._addHighwayBridge(0, 268, 0, 56, 18);              // South Airport -> Central Metropolis!
    this._addHighwayBridge(-42, 266, -152, 152, 16);        // South Airport -> West City!
    this._addHighwayBridge(-142, 86, -54, 30, 16);          // West City -> Central Metropolis!
    this._addHighwayBridge(54, -30, 142, -84, 16);          // Central Metropolis -> East City!
    this._addHighwayBridge(152, -148, 42, -266, 16);        // East City -> North Airport!
    this._addHighwayBridge(0, -56, 0, -268, 18);            // Central Metropolis -> North Airport!

    // Dramatic Stormy Warzone Clouds
    this.clouds = [];
    const cloudMat = new THREE.SpriteMaterial({ map: _FXTEX.smokeTex, color: 0xb6bec8, transparent: true, opacity: 0.68, depthWrite: false });
    for (let i = 0; i < 30; i++) {
      const cg = new THREE.Group();
      const ang = (i / 30) * Math.PI * 2 + (i % 3) * 0.4;
      const dist = 90 + (i % 5) * 68;
      cg.position.set(Math.cos(ang) * dist, 102 + (i % 4) * 20, Math.sin(ang) * dist);
      for (let p = 0; p < 4; p++) {
        const puff = new THREE.Sprite(cloudMat);
        const sc = 34 + (p % 3) * 14;
        puff.scale.set(sc * 1.65, sc * 0.72, 1);
        puff.position.set((p - 1.5) * 14, (p % 2) * 3.5, ((p % 3) - 1) * 7);
        cg.add(puff);
      }
      g.add(cg);
      this.clouds.push(cg);
    }

    // Deadly Glowing 3D Combat Border Wall + Buoys!
    const bSpan = BORDER_LIMIT * 2, bH = 210;
    this.borderWallMat = new THREE.MeshBasicMaterial({ color: 0xff2233, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
    const bStripMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, side: THREE.DoubleSide });
    for (const [wx, wy, wz, wry] of [
      [0, bH / 2, -BORDER_LIMIT, 0], [0, bH / 2, BORDER_LIMIT, 0],
      [-BORDER_LIMIT, bH / 2, 0, Math.PI / 2], [BORDER_LIMIT, bH / 2, 0, Math.PI / 2]
    ]) {
      g.add(pMesh(new THREE.PlaneGeometry(bSpan, bH), this.borderWallMat, wx, wy, wz, 0, wry, 0));
      g.add(pMesh(new THREE.PlaneGeometry(bSpan, 3.2), bStripMat, wx, 2.2, wz, 0, wry, 0));
      g.add(pMesh(new THREE.PlaneGeometry(bSpan, 2.2), bStripMat, wx, 65, wz, 0, wry, 0));
    }
    for (let d = -BORDER_LIMIT; d <= BORDER_LIMIT; d += 55) {
      for (const [bx, bz] of [[d, -BORDER_LIMIT], [d, BORDER_LIMIT], [-BORDER_LIMIT, d], [BORDER_LIMIT, d]]) {
        g.add(pMesh(new THREE.CylinderGeometry(1.4, 2.0, 5.2, 8), VMAT.red, bx, 2.2, bz));
        g.add(pMesh(new THREE.SphereGeometry(1.1, 8, 6), VMAT.redLight, bx, 5.4, bz));
      }
    }
  }

  // ===== SPAWN INTERACTIVE PARKED CARS, TANKS, PLANES, HELIS & BOATS ACROSS AIRPORTS & ALL 3 CITIES! =====
  _addParkedVehicle(vehicleId, team, x, y, z, yaw = 0) {
    const def = VEHICLES[vehicleId];
    if (!def) return;
    const model = buildVehicleMesh(vehicleId, team);
    model.root.position.set(x, y, z);
    model.root.rotation.set(0, yaw, 0);
    this.worldGroup.add(model.root);
    this.parkedVehicles.push({
      id: `parked_${this.parkedVehicles.length + 1}`,
      vehicleId, def, team, pos: new THREE.Vector3(x, y, z), yaw, model
    });
  }

  _spawnParkedOpenWorldVehicles() {
    this.parkedVehicles = [];
    const team = this.playerTeam;
    const baseZ = team === 'CT' ? 295 : -295;
    const yawFwd = team === 'CT' ? 0 : Math.PI;
    const allowed = new Set(getModeVehicles(this.mode));

    // Strict Mode-Thematic Parked Vehicles (Air mode = ONLY Jets/Helis; Naval = ONLY Ships/Subs; Open World = ALL!)
    if (allowed.has('car'))         this._addParkedVehicle('car',         team,  12, 2.2, baseZ - 14, yawFwd);
    if (allowed.has('tank'))        this._addParkedVehicle('tank',        team, -12, 2.2, baseZ - 18, yawFwd);
    if (allowed.has('jet'))         this._addParkedVehicle('jet',         team,   0, 3.1, baseZ + 12, yawFwd);
    if (allowed.has('patrol_heli')) this._addParkedVehicle('patrol_heli', team, -24, 3.2, baseZ,      yawFwd);
    if (allowed.has('gunboat'))     this._addParkedVehicle('gunboat',     team, -24, 0.0, baseZ - (team === 'CT' ? 60 : -60), yawFwd);
    if (allowed.has('submarine'))   this._addParkedVehicle('submarine',   team,  24, 0.0, baseZ - (team === 'CT' ? 62 : -62), yawFwd);

    if (this.mode === 'openworld') {
      // Parked Cars, Tanks & Helis in ALL 3 Walkable Island Cities so you can switch vehicles anywhere!
      this._addParkedVehicle('car',  team, -195, 2.25,  104, 0.6);
      this._addParkedVehicle('tank', team, -180, 2.25,  125, -0.4);
      this._addParkedVehicle('car',  team,   10, 2.25,    8, 0);
      this._addParkedVehicle('tank', team,  -12, 2.25,   -8, Math.PI);
      this._addParkedVehicle('heli', team,    0, 3.2,  -42, 0);
      this._addParkedVehicle('car',  team,  195, 2.25, -100, -0.5);
      this._addParkedVehicle('tank', team,  182, 2.25, -122, 0.3);
    }
  }

  // ===== ENEMY & ALLIED FOOT SOLDIERS PATROLLING ALL 3 CITIES & AIRPORTS! =====
  _spawnCityFootBots() {
    this.footBots = [];
    const enemyTeam = this.playerTeam === 'CT' ? 'T' : 'CT';
    const spots = [
      // West City
      [-195, 115, enemyTeam, 'ak47'], [-212, 102, enemyTeam, 'm4a4'], [-178, 128, enemyTeam, 'mp5sd'],
      // Central Metropolis
      [0, 14, enemyTeam, 'ak47'], [-16, -16, enemyTeam, 'awp'], [18, -12, enemyTeam, 'm4a1s'], [6, 30, enemyTeam, 'p90'],
      // East City
      [195, -110, enemyTeam, 'ak47'], [210, -96, enemyTeam, 'm4a4'], [180, -124, enemyTeam, 'scar20'],
      // Enemy Airport
      [14, enemyTeam === 'T' ? -295 : 295, enemyTeam, 'ak47'], [-14, enemyTeam === 'T' ? -285 : 285, enemyTeam, 'm4a1s']
    ];
    const names = ['Viper', 'Ghost', 'Drago', 'Kadir', 'Rico', 'Cobra', 'Zane', 'Marek', 'Boris', 'Tariq', 'Reaper', 'Shade'];
    spots.forEach(([sx, sz, tm, wpn], idx) => {
      const meshObj = createRealisticSoldierMesh(tm, false, wpn);
      const gy = this.getGroundHeight(sx, sz).y;
      meshObj.group.position.set(sx, gy, sz);
      this.worldGroup.add(meshObj.group);
      const bot = {
        id: `citybot_${idx}`, name: names[idx % names.length], team: tm, weaponId: wpn,
        meshObj, homePos: new THREE.Vector3(sx, gy, sz), pos: new THREE.Vector3(sx, gy, sz),
        yaw: Math.random() * Math.PI * 2, hp: 100, alive: true, respawnTimer: 0,
        fireCd: 1.0 + Math.random(), patrolPhase: Math.random() * 6,
        walkPhase: 0, moveMode: 'walk', wantsCrouch: false, grounded: true,
        crouchAnim: 0, runBlend: 0, airBlend: 0, landSquash: 0, velY: 0, airHeight: 0, recoilAnim: 0, seed: idx
      };
      for (const hb of meshObj.hitboxes) {
        hb.mesh.userData.cityBot = bot;
        hb.mesh.userData.hitZone = hb.zone;
      }
      this.footBots.push(bot);
    });
  }

  // ===== TERRAIN & BRIDGE HEIGHT LOOKUP (RETURNS LAND/BRIDGE HEIGHT OR 0 FOR SWIMMABLE OCEAN!) =====
  getGroundHeight(x, z) {
    let bestY = 0, onLand = false, zoneName = '🌊 ΑΙΓΑΙΟ ΠΕΛΑΓΟΣ';
    for (const lz of this.landZones) {
      if (lz.kind === 'rect') {
        if (Math.abs(x - lz.x) <= lz.halfW && Math.abs(z - lz.z) <= lz.halfD) {
          if (lz.y > bestY) { bestY = lz.y; onLand = true; zoneName = lz.name; }
        }
      } else if (lz.kind === 'circle') {
        const d = Math.hypot(x - lz.x, z - lz.z);
        if (d <= lz.radius) {
          // Smooth walkable beach slope at outer 12% of island so you swim seamlessly onto shore!
          const slope = d > lz.radius * 0.88 ? Math.max(0.2, 1 - (d - lz.radius * 0.88) / (lz.radius * 0.14)) : 1;
          const yHere = lz.y * slope;
          if (yHere > bestY) { bestY = yHere; onLand = true; zoneName = lz.name; }
        }
      } else if (lz.kind === 'bridge') {
        const t = Math.max(0, Math.min(1, ((x - lz.x1) * lz.dx + (z - lz.z1) * lz.dz) / lz.lenSq));
        const px = lz.x1 + t * lz.dx, pz = lz.z1 + t * lz.dz;
        if (Math.hypot(x - px, z - pz) <= lz.halfW) {
          if (lz.y > bestY) { bestY = lz.y; onLand = true; zoneName = lz.name; }
        }
      }
    }
    return { y: bestY, onLand, zoneName };
  }

  _resolveBuildingCollisions(pos, radius = 0.55) {
    for (const c of this.buildingColliders) {
      if (c.disabled) continue;
      if (pos.y >= c.maxY - 0.1 || pos.y + 1.75 <= c.minY + 0.05) continue;
      const cx = Math.max(c.minX, Math.min(pos.x, c.maxX));
      const cz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
      const dx = pos.x - cx, dz = pos.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        if (dSq > 1e-6) {
          const d = Math.sqrt(dSq);
          pos.x += (dx / d) * (radius - d);
          pos.z += (dz / d) * (radius - d);
        } else {
          pos.x += radius;
        }
      }
    }
  }

  // ===== [E] EXIT VEHICLE -> ON-FOOT SOLDIER / 3D PARACHUTE / SWIMMING! =====
  ejectToFoot() {
    if (!this.active || this.onFoot || !this.player || !this.player.alive) return false;
    const p = this.player;
    const isMidAir = p.def.domain === 'air' && p.pos.y > 7.5;

    // Leave land/sea/landed vehicles parked in the world so you can hop back in anytime!
    if (!isMidAir) {
      this._addParkedVehicle(p.vehicleId, p.team, p.pos.x, p.pos.y, p.pos.z, p.yaw);
    } else {
      // Mid-air airplane bailout explodes empty jet in the distance for pure action cinema!
      this._spawnExplosion(p.pos.clone().add(new THREE.Vector3(-Math.sin(p.yaw) * 18, -2, -Math.cos(p.yaw) * 18)), 1.4);
    }

    if (p.model) this.worldGroup.remove(p.model.root);
    this.player = null;

    const sideOff = p.def.domain === 'sea' ? 6.5 : p.def.domain === 'land' ? 3.8 : 0;
    this.footPos.set(
      p.pos.x + Math.cos(p.yaw) * sideOff,
      isMidAir ? p.pos.y : Math.max(0.2, this.getGroundHeight(p.pos.x + Math.cos(p.yaw) * sideOff, p.pos.z - Math.sin(p.yaw) * sideOff).y),
      p.pos.z - Math.sin(p.yaw) * sideOff
    );
    this.footYaw = p.yaw;
    this.footPitch = 0;
    this.footVelY = 0;
    this.onFoot = true;
    this.parachuting = isMidAir;
    this.swimming = !isMidAir && !this.getGroundHeight(this.footPos.x, this.footPos.z).onLand;
    this.footHp = this.footMaxHp;
    if (this.parachuteMesh) this.parachuteMesh.visible = this.parachuting;

    this.cb.onFootStateChanged?.(true, this.parachuting, this.swimming);
    if (this.parachuting) {
      this.cb.onBanner?.('🪂 ΑΛΕΞΙΠΤΩΤΟ ΑΝΟΙΞΕ!', 'Μπορείς να στοχεύεις & να πυροβολείς στον αέρα! Προσγειώσου σε νησί ή κολύμπησε!', 3.6);
    } else if (this.swimming) {
      this.cb.onBanner?.('🏊 ΚΟΛΥΜΠΙ ΣΤΗ ΘΑΛΑΣΣΑ!', 'Κολύμπησε προς οποιοδήποτε νησί-πόλη ή πάτα [E] δίπλα σε πλοίο!', 2.8);
    } else {
      this.cb.onBanner?.('🪖 ΕΞΟΔΟΣ ΠΕΖΙΚΟΥ!', 'Μπες σε όποιο κτίριο θες, πυροβόλησε κουτιά & εχθρούς ή πάτα [E] σε όχημα!', 2.8);
    }
    return true;
  }

  findNearestParkedVehicle(maxDist = 9.5) {
    let best = null, bestD = maxDist, bestIdx = -1;
    for (let i = 0; i < this.parkedVehicles.length; i++) {
      const pv = this.parkedVehicles[i];
      const d = Math.hypot(this.footPos.x - pv.pos.x, this.footPos.z - pv.pos.z);
      if (d < bestD) { bestD = d; best = pv; bestIdx = i; }
    }
    return best ? { vehicle: best, index: bestIdx } : null;
  }

  // ===== [E] ENTER NEARBY PARKED CAR, TANK, JET, HELI, SHIP OR SUBMARINE! =====
  tryEnterNearbyVehicle() {
    if (!this.active || !this.onFoot) return false;
    const found = this.findNearestParkedVehicle(10.5);
    if (!found) return false;
    const { vehicle, index } = found;
    this.worldGroup.remove(vehicle.model.root);
    this.parkedVehicles.splice(index, 1);

    this.onFoot = false;
    this.parachuting = false;
    this.swimming = false;
    if (this.parachuteMesh) this.parachuteMesh.visible = false;

    this.ownedVehicles.add(vehicle.vehicleId);
    this._spawnPlayerVehicle(vehicle.vehicleId, vehicle.pos.clone(), vehicle.yaw);
    this.audio.playBuy();
    this.cb.onFootStateChanged?.(false, false, false);
    this.cb.onBanner?.(`${vehicle.def.icon} ${vehicle.def.greek.toUpperCase()}`, 'Πάτα [E] όποτε θες για Έξοδο / Αλεξίπτωτο!', 2.4);
    return true;
  }

  // ===== ON-FOOT SHOOTING IN OPEN WORLD (HITS CITY ENEMIES, FALLING CRATES & VEHICLES!) =====
  handleFootShot(origin, dir, dmg, range, isMelee = false) {
    const ray = new THREE.Raycaster(origin, dir, 0.1, range);
    // 1. Check Enemy Foot Soldiers in Cities & Airports!
    const botMeshes = [];
    for (const b of this.footBots) {
      if (b.alive && b.team !== this.playerTeam) {
        for (const hb of b.meshObj.hitboxes) botMeshes.push(hb.mesh);
      }
    }
    const botHits = ray.intersectObjects(botMeshes, false);
    const worldHits = ray.intersectObjects(this.worldMeshes, false);
    const solidDist = worldHits.length > 0 ? worldHits[0].distance : range;

    if (botHits.length > 0 && botHits[0].distance < solidDist) {
      const hit = botHits[0];
      const bot = hit.object.userData.cityBot;
      const isHead = hit.object.userData.hitZone === 'head';
      const finalDmg = Math.round(dmg * (isHead ? 2.5 : 1.0));
      bot.hp -= finalDmg;
      this.audio.playHit(isHead);
      this.cb.onHitMarker?.(isHead);
      if (bot.hp <= 0 && bot.alive) {
        bot.alive = false;
        bot.respawnTimer = 10;
        bot.meshObj.group.visible = false;
        if (this.playerTeam === 'CT') this.ctScore++; else this.tScore++;
        this.cb.onKill?.({
          killerName: 'You', killerTeam: this.playerTeam,
          victimName: `🪖 ${bot.name}`, victimTeam: bot.team,
          weaponName: isMelee ? 'Melee' : 'Rifle', isHeadshot: isHead
        }, this.ctScore, this.tScore);
        this.cb.onPlayerScoreKill?.(bot.name, 500);
      }
      return { hit: true, point: hit.point };
    }

    // 2. Check Shootable FALLING CRATES (ONLY Crates fall & tumble!)
    if (worldHits.length > 0) {
      const wh = worldHits[0];
      if (wh.object.userData.crateObj) {
        const fell = this.damageWorldCrate(wh.object, dmg, dir);
        this.audio.playHit(fell);
        this.cb.onHitMarker?.(fell);
        if (fell) this._spawnSmokeTrail(wh.point, false);
      }
      return { hit: true, point: wh.point };
    }

    // 3. Check Online / LAN Remote Friends (On-Foot Soldiers OR Vehicles!)
    for (const rp of this.remotePeers.values()) {
      if (!rp.alive || rp.team === this.playerTeam) continue;
      const aimPos = rp.pos.clone().add(new THREE.Vector3(0, rp.onFoot ? 1.2 : 1.8, 0));
      const toR = aimPos.sub(origin);
      const dist = toR.length();
      if (dist > range) continue;
      const hitCone = rp.onFoot ? 0.992 : 0.982;
      if (dir.dot(toR.normalize()) > hitCone) {
        this.audio.playHit(false);
        this.cb.onHitMarker?.(false);
        this.cb.onRemoteHit?.(rp.id, dmg, false, isMelee ? 'Melee' : 'Rifle');
        return { hit: true, point: rp.pos.clone() };
      }
    }

    // 4. Also allow shooting Enemy AI Vehicles from on foot / parachute!
    for (const u of this.units) {
      if (!u.alive || u.team === this.playerTeam) continue;
      const toU = u.pos.clone().sub(origin);
      const dist = toU.length();
      if (dist > range) continue;
      if (dir.dot(toU.normalize()) > 0.985) {
        this._damageUnit(u, Math.round(dmg * 0.65), { isPlayer: true, name: 'You', team: this.playerTeam }, 'Infantry Fire');
        return { hit: true, point: u.pos.clone() };
      }
    }
    return { hit: false, point: origin.clone().addScaledVector(dir, Math.min(range, 120)) };
  }

  _getEffectiveMaxHp(def) { return def.maxHp + this.upgrades.armorLvl * 100; }

  _spawnPlayerVehicle(vehicleId, customPos = null, customYaw = null) {
    if (this.player?.model) this.worldGroup.remove(this.player.model.root);
    this.onFoot = false;
    this.parachuting = false;
    this.swimming = false;
    if (this.parachuteMesh) this.parachuteMesh.visible = false;
    this.cb.onFootStateChanged?.(false, false, false);

    const def = VEHICLES[vehicleId] || VEHICLES.car;
    const model = buildVehicleMesh(def.id, this.playerTeam);
    this.worldGroup.add(model.root);

    const isCT = this.playerTeam === 'CT';
    const baseZ = isCT ? 295 : -295;
    const startYaw = customYaw !== null ? customYaw : (isCT ? 0 : Math.PI);
    const dirSign = isCT ? -1 : 1;

    let startPos, takeoffPhase = false;
    if (customPos) {
      startPos = customPos.clone();
    } else if (def.domain === 'land') {
      // Cars & Tanks spawn DEAD-CENTER on the 4-lane Asphalt Highway Bridge approach heading straight to Central Metropolis!
      startPos = new THREE.Vector3(def.id === 'tank' ? -3.8 : 0.0, 2.50, baseZ + dirSign * 38);
    } else if (def.domain === 'sea') {
      startPos = new THREE.Vector3(-22, 0, baseZ + dirSign * 64);
    } else if (def.airType === 'jet') {
      startPos = new THREE.Vector3(0, 3.1, baseZ - dirSign * 24);
      takeoffPhase = true;
    } else {
      startPos = new THREE.Vector3(-24, 3.2, baseZ);
    }

    const effMaxHp = this._getEffectiveMaxHp(def);
    this.player = {
      id: 'player', isPlayer: true, name: 'You', team: this.playerTeam,
      vehicleId: def.id, def, model, pos: startPos, yaw: startYaw, pitch: 0, roll: 0,
      speed: def.airType === 'jet' && !customPos ? 32 : 0, velY: 0, subDepth: 0,
      hp: effMaxHp, maxHp: effMaxHp, alive: true,
      onRunway: takeoffPhase, runwayTimer: takeoffPhase ? 2.2 : 0, spawnGrace: 2.5,
      mainCd: 0, secCd: 0
    };
    this.aimYaw = startYaw;
    this.aimPitch = def.domain === 'air' ? 0.04 : -0.02;
    this.camLookTarget.copy(startPos).add(new THREE.Vector3(-Math.sin(startYaw) * 55, 3, -Math.cos(startYaw) * 55));
    model.root.position.copy(this.player.pos);
    model.root.rotation.set(0, startYaw, 0);
  }

  switchPlayerVehicle(vehicleId) {
    if (!this.active || !VEHICLES[vehicleId]) return false;
    if (!this.ownedVehicles.has(vehicleId)) {
      this.cb.onBanner?.(`🔒 ${VEHICLES[vehicleId].greek}`, `Αγόρασέ το πρώτα στο Κατάστημα [B] ($${VEHICLES[vehicleId].price})!`, 2.2);
      this.audio.playEmptyClick();
      return false;
    }
    this._spawnPlayerVehicle(vehicleId);
    this.audio.playBuy();
    const def = VEHICLES[vehicleId];
    const loc = def.domain === 'land'
      ? 'Οδήγησε πάνω στις γέφυρες προς τις 3 Πόλεις • Πάτα [E] για έξοδο!'
      : def.isSub
        ? 'Υποβρύχιο • [C/Ctrl]: Κατάδυση • [Space]: Ανάδυση • [E]: Κολύμπι!'
        : def.domain === 'sea' ? 'Αναχώρηση από το Λιμάνι • [E]: Κολύμπι!' : 'Απογείωση • Πάτα [E] στον αέρα για Αλεξίπτωτο!';
    this.cb.onBanner?.(`${def.icon} ${def.greek.toUpperCase()}`, loc, 3.0);
    return true;
  }

  unlockVehicle(vehicleId) {
    this.ownedVehicles.add(vehicleId);
    this.switchPlayerVehicle(vehicleId);
  }

  applyUpgrade(type) {
    if (type === 'armor' && this.upgrades.armorLvl < 4) {
      this.upgrades.armorLvl++;
      if (this.player) {
        this.player.maxHp = this._getEffectiveMaxHp(this.player.def);
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 100);
      }
      return true;
    }
    if (type === 'dmg' && this.upgrades.dmgLvl < 4) { this.upgrades.dmgLvl++; return true; }
    if (type === 'reload' && this.upgrades.reloadLvl < 3) { this.upgrades.reloadLvl++; return true; }
    if (type === 'speed' && this.upgrades.speedLvl < 3) { this.upgrades.speedLvl++; return true; }
    if (type === 'regen' && this.upgrades.regenLvl < 3) { this.upgrades.regenLvl++; return true; }
    if (type === 'radar' && this.upgrades.radarLvl < 2) { this.upgrades.radarLvl++; return true; }
    return false;
  }

  _checkPlayerTerrainCrash(p) {
    if (!p || !p.alive || p.spawnGrace > 0) return false;
    const isLand = p.def.domain === 'land';
    const isSea = p.def.domain === 'sea';
    const pad = isSea ? p.def.hitRadius * 0.60 : p.def.hitRadius * 0.42;

    const maxCoord = Math.max(Math.abs(p.pos.x), Math.abs(p.pos.z));
    if (maxCoord >= BORDER_LIMIT) {
      this._triggerPlayerCrash(p, '☠️ ΜΠΗΚΕΣ ΣΤΟ BORDER — ΠΕΘΑΝΕΣ!', `Το ${p.def.greek} βγήκε εκτός ζώνης μάχης και καταστράφηκε!`);
      return true;
    } else if (maxCoord >= BORDER_LIMIT - 48 && this.borderWarnCd <= 0) {
      this.borderWarnCd = 1.6;
      this.audio.playLockBeep(true);
      this.cb.onBanner?.('⚠️ ΠΡΟΣΟΧΗ! BORDER!', 'Πλησιάζεις το κόκκινο όριο — Γύρισε πίσω αλλιώς θα πεθάνεις!', 1.5);
    }

    if (isLand) return false; // Cars & Tanks drive smoothly on islands & bridges!

    if (!isSea && !p.onRunway && p.pos.y <= 1.35) {
      const gh = this.getGroundHeight(p.pos.x, p.pos.z);
      if (!gh.onLand) {
        this._triggerPlayerCrash(p, '💥 ΠΤΩΣΗ ΣΤΗ ΘΑΛΑΣΣΑ!', `Το ${p.def.greek} συνετρίβη στο νερό!`);
        return true;
      }
    }

    for (const obs of this.obstacles) {
      if (obs.type === 'airbase') {
        if (isSea) {
          const dx = Math.abs(p.pos.x - obs.x), dz = Math.abs(p.pos.z - obs.z);
          if (dx < obs.halfW + pad && dz < obs.halfD + pad) {
            this._triggerPlayerCrash(p, '💥 ΠΡΟΣΚΡΟΥΣΗ ΣΤΗΝ ΑΚΤΗ!', `Το ${p.def.greek} προσέκρουσε στην ${obs.label}!`);
            return true;
          }
        }
        continue;
      }
      const distXZ = Math.hypot(p.pos.x - obs.x, p.pos.z - obs.z);
      if (obs.type === 'island') {
        if (isSea && distXZ < obs.radius + pad) {
          this._triggerPlayerCrash(p, '💥 ΠΡΟΣΚΡΟΥΣΗ ΣΕ ΝΗΣΙ!', `Το ${p.def.greek} προσέκρουσε στην ακτή της ${obs.label}!`);
          return true;
        }
      }
    }
    return false;
  }

  _triggerPlayerCrash(p, title, sub) {
    if (!p || !p.alive) return;
    p.hp = 0; p.alive = false; p.sinkTimer = 0; p.respawnTimer = 2.4;
    this._spawnCrashExplosion(p.pos, p.def.domain === 'sea' ? 2.8 : 2.3);
    this.audio.playExplosion(1.15);
    this.cb.onPlayerDamaged?.();
    this.cb.onBanner?.(title, `${sub} • Επανεμφάνιση σε 2s...`, 2.6);
    this.cb.onKill?.({
      killerName: '🏝 BORDER / ΝΗΣΙ', killerTeam: p.team === 'CT' ? 'T' : 'CT',
      victimName: `${p.def.icon} ${p.name}`, victimTeam: p.team, weaponName: 'Crash', isHeadshot: true
    }, this.ctScore, this.tScore);
  }

  _spawnFleetAndSquadrons() {
    this.units = [];
    const roster = this.mode === 'naval'
      ? ['gunboat', 'destroyer', 'submarine', 'battleship', 'patrol_heli', 'jet']
      : this.mode === 'air'
        ? ['jet', 'patrol_heli', 'heli', 'a10', 'stealth', 'destroyer']
        : ['gunboat', 'destroyer', 'submarine', 'jet', 'heli', 'a10', 'stealth'];

    const ctNames = ['HMS Poseidon', 'Aegean Viper', 'Sub-Triton', 'Alpha Eagle', 'Warthog-1', 'Valkyrie', 'Falcon-2'];
    const tNames  = ['Red Corsair', 'Iron Kraken', 'U-Boot IX', 'Crimson Hawk', 'Storm-4', 'Reaper', 'Bandit-7'];

    for (const team of ['CT', 'T']) {
      roster.forEach((vId, idx) => {
        if (team === this.playerTeam && idx === 0) return;
        const def = VEHICLES[vId];
        const model = buildVehicleMesh(vId, team);
        this.worldGroup.add(model.root);
        const u = {
          id: `${team}_${vId}_${idx}`, isPlayer: false,
          name: (team === 'CT' ? ctNames : tNames)[idx % ctNames.length],
          team, vehicleId: vId, def, model,
          pos: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, speed: 0,
          hp: Math.round(def.maxHp * 0.85), maxHp: Math.round(def.maxHp * 0.85),
          alive: true, sinkTimer: 0, respawnTimer: 0,
          mainCd: 1.2 + Math.random() * 1.6, secCd: 4.5 + Math.random() * 4.5,
          orbitDir: idx % 2 === 0 ? 1 : -1, patrolAngle: Math.random() * Math.PI * 2,
          altTarget: def.airType === 'heli' ? 36 + (idx % 3) * 10 : 62 + (idx % 3) * 14
        };
        this._resetUnitSpawn(u, idx);
        this.units.push(u);
      });
    }
  }

  _resetUnitSpawn(u, idx = 0) {
    const isCT = u.team === 'CT';
    const baseZ = isCT ? 295 : -295;
    const dir = isCT ? -1 : 1;
    const spreadX = ((idx % 5) - 2) * 58;
    if (u.def.domain === 'sea') u.pos.set(spreadX === 0 ? 60 : spreadX, u.def.isSub ? -1.4 : 0, baseZ + dir * 78);
    else u.pos.set(spreadX * 0.4, 28 + (idx % 3) * 10, baseZ + dir * 35);
    u.yaw = isCT ? 0 : Math.PI;
    u.pitch = 0; u.roll = 0;
    u.speed = u.def.domain === 'air' ? (u.def.cruiseSpeed || 32) : (u.def.maxSpeed * 0.68);
    u.hp = u.maxHp; u.alive = true; u.sinkTimer = 0;
    u.model.root.visible = true; u.model.body.rotation.set(0, 0, 0);
    u.model.root.position.copy(u.pos); u.model.root.rotation.set(0, u.yaw, 0);
  }

  toggleCamera() { this.cockpitView = !this.cockpitView; }

  triggerRepair() {
    if (this.onFoot) return;
    const p = this.player;
    if (!p || !p.alive || this.repairCooldown > 0 || p.hp >= p.maxHp) return;
    p.hp = Math.min(p.maxHp, p.hp + 110);
    this.repairCooldown = 7.5;
    this.audio.playHeal();
    this.cb.onBanner?.('🔧 ΕΠΙΣΚΕΥΗ ΟΧΗΜΑΤΟΣ', `+110 HP • Αντοχή: ${Math.round(p.hp)}/${p.maxHp}`, 1.8);
  }

  _firePrimary(shooter, aimDir) {
    const def = shooter.def;
    shooter.mainCd = def.mainCooldown;
    const isSea = def.domain === 'sea';
    const isTank = def.id === 'tank';
    const isPlayer = shooter.isPlayer;

    const finalAim = aimDir.clone();
    if (isPlayer && this.lockedTarget && this.lockedTarget.alive) {
      const toT = this.lockedTarget.pos.clone().sub(shooter.pos);
      const dist = toT.length();
      const lead = this.lockedTarget.pos.clone().add(new THREE.Vector3(0, (isSea && def.id !== 'gunboat' && !def.isSub) || isTank ? dist * 0.035 : 0, 0));
      const idealDir = lead.sub(shooter.pos).normalize();
      if (finalAim.dot(idealDir) > 0.86) finalAim.lerp(idealDir, 0.74).normalize();
    }

    if (isPlayer) {
      if (isTank || (isSea && def.id !== 'gunboat' && !def.isSub)) this.audio.playNavalCannon(1.0);
      else this.audio.playMinigun(0.95);
    } else if (this.player && shooter.pos.distanceTo(this.player.pos) < 170) {
      const vol = Math.max(0.15, 1 - shooter.pos.distanceTo(this.player.pos) / 180);
      if (isSea && def.id !== 'gunboat') this.audio.playNavalCannon(vol * 0.5);
      else this.audio.playMinigun(vol * 0.4);
    }

    const dmgMult = isPlayer ? (1 + this.upgrades.dmgLvl * 0.30) : 0.44;
    const salvo = def.mainSalvo || 1;
    const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, shooter.yaw, 0));

    for (let i = 0; i < salvo; i++) {
      const sideOff = (i - (salvo - 1) / 2) * (isSea ? 1.4 : 2.1);
      const start = shooter.pos.clone()
        .addScaledVector(right, sideOff)
        .add(new THREE.Vector3(0, isTank ? 2.6 : def.id === 'car' ? 2.4 : def.isSub ? 0.5 : isSea ? 3.2 : -0.3, 0))
        .addScaledVector(finalAim, isTank ? 5.2 : 4.2);

      const dir = finalAim.clone();
      const spread = isPlayer ? 0.007 : 0.062;
      dir.x += (Math.random() - 0.5) * spread;
      dir.y += (Math.random() - 0.5) * spread;
      dir.z += (Math.random() - 0.5) * spread;
      dir.normalize();

      const isShell = isTank || (isSea && def.id !== 'gunboat' && !def.isSub);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(isShell ? 0.46 : 0.24, isShell ? 0.46 : 0.24, isShell ? 2.4 : 4.2),
        new THREE.MeshBasicMaterial({ color: isTank ? 0xffd166 : def.isSub ? 0x22d3ee : shooter.team === 'CT' ? 0x7ce4ff : 0xffaa44 })
      );
      mesh.position.copy(start);
      mesh.lookAt(start.clone().add(dir));
      this.worldGroup.add(mesh);

      this.projectiles.push({
        kind: def.isSub ? 'torpedo' : isShell ? 'shell' : 'tracer',
        owner: shooter, team: shooter.team, pos: start,
        vel: dir.multiplyScalar(def.mainSpeed), speed: def.mainSpeed,
        gravity: isShell ? 10.0 : 0,
        dmg: Math.round(def.mainDmg * dmgMult),
        splashRadius: isShell ? 11.0 : 0,
        life: isSea || isTank ? 4.5 : 2.2, mesh, target: null, smokeAcc: 0
      });
    }
  }

  _fireSecondary(shooter, aimDir, lockedTarget = null) {
    const def = shooter.def;
    if (shooter.secCd > 0) return;
    const isPlayer = shooter.isPlayer;
    const cdMult = isPlayer ? Math.pow(0.75, this.upgrades.reloadLvl) : 1.6;
    shooter.secCd = def.secCooldown * cdMult;

    if (isPlayer) this.audio.playMissileLaunch(1.0);
    else if (this.player && shooter.pos.distanceTo(this.player.pos) < 180) this.audio.playMissileLaunch(0.4);

    const dmgMult = isPlayer ? (1 + this.upgrades.dmgLvl * 0.30) : 0.45;
    const isTorpedo = def.id === 'gunboat' || def.isSub;
    const count = def.secCount || 1;
    const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, shooter.yaw, 0));

    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * 2.2;
      const start = shooter.pos.clone()
        .addScaledVector(right, off)
        .add(new THREE.Vector3(0, isTorpedo ? 0.35 : (def.domain === 'land' ? 2.8 : def.domain === 'sea' ? 3.5 : -0.8), 0))
        .addScaledVector(aimDir, 4.8);
      const dir = aimDir.clone();
      if (isTorpedo) { dir.y = 0; dir.normalize(); }

      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.20, 0.24, 2.9, 8),
        new THREE.MeshBasicMaterial({ color: isTorpedo ? 0x67e8f9 : 0xff5a1f })
      );
      mesh.rotation.x = Math.PI / 2;
      const wrap = new THREE.Group(); wrap.add(mesh); wrap.position.copy(start); wrap.lookAt(start.clone().add(dir));
      this.worldGroup.add(wrap);

      this.projectiles.push({
        kind: isTorpedo ? 'torpedo' : 'missile',
        owner: shooter, team: shooter.team, pos: start,
        vel: dir.multiplyScalar(def.secSpeed), speed: def.secSpeed, gravity: 0,
        dmg: Math.round(def.secDmg * dmgMult), splashRadius: 12,
        life: isTorpedo ? 8.5 : 5.8, mesh: wrap, target: lockedTarget || null, smokeAcc: 0
      });
    }
  }

  _spawnWaterSplash(pos, scale = 1.0) {
    const VMAT = getVMats();
    const col = new THREE.Mesh(new THREE.ConeGeometry(2.2 * scale, 11 * scale, 8), VMAT.splash.clone()); col.position.set(pos.x, 3.8 * scale, pos.z);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.5 * scale, 3.6 * scale, 16), VMAT.splash.clone()); ring.rotation.x = -Math.PI / 2; ring.position.set(pos.x, 0.35, pos.z);
    this.worldGroup.add(col, ring);
    this.fx.push({ type: 'splash', meshes: [col, ring], life: 0.95, maxLife: 0.95, scale });
    if (this.player && pos.distanceTo(this.player.pos) < 140) this.audio.playWaterSplash(Math.max(0.2, 1 - pos.distanceTo(this.player.pos) / 150));
  }

  _spawnExplosion(pos, scale = 1.0) {
    getVMats();
    const ball = new THREE.Sprite(new THREE.SpriteMaterial({ map: _FXTEX.flameTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.96, depthWrite: false }));
    ball.position.copy(pos); ball.scale.setScalar(6.5 * scale);
    const smoke = new THREE.Sprite(new THREE.SpriteMaterial({ map: _FXTEX.smokeTex, color: 0x2a2f36, transparent: true, opacity: 0.78, depthWrite: false }));
    smoke.position.copy(pos).add(new THREE.Vector3(0, 1.8 * scale, 0)); smoke.scale.setScalar(8.5 * scale);
    this.worldGroup.add(ball, smoke);
    this.fx.push({ type: 'boom', meshes: [ball, smoke], life: 1.0, maxLife: 1.0, scale });
    const refPos = this.onFoot ? this.footPos : this.player?.pos;
    if (refPos && pos.distanceTo(refPos) < 230) this.audio.playExplosion(Math.max(0.25, (1 - pos.distanceTo(refPos) / 250) * scale * 0.85));
  }

  _spawnCrashExplosion(pos, scale = 2.4) {
    const VMAT = getVMats();
    this._spawnExplosion(pos, scale);
    this._spawnExplosion(pos.clone().add(new THREE.Vector3(2.2, 1.5, -1.6)), scale * 0.78);
    for (let i = 0; i < 14; i++) {
      const sz = 0.65 + Math.random() * 1.15;
      const chunk = new THREE.Mesh(new THREE.BoxGeometry(sz, sz * 0.45, sz * 1.4), VMAT.debris);
      chunk.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 3, 1.2, (Math.random() - 0.5) * 3));
      const vel = new THREE.Vector3((Math.random() - 0.5) * 38, 12 + Math.random() * 24, (Math.random() - 0.5) * 38);
      this.worldGroup.add(chunk);
      this.debris.push({ mesh: chunk, vel, rot: new THREE.Vector3(Math.random() * 7, Math.random() * 7, Math.random() * 7), life: 2.2 });
    }
  }

  _spawnSmokeTrail(pos, isWater = false) {
    getVMats();
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: _FXTEX.smokeTex, color: isWater ? 0xe0f7ff : 0x2b3038,
      transparent: true, opacity: isWater ? 0.55 : 0.65, depthWrite: false
    }));
    sp.position.copy(pos); sp.scale.setScalar(isWater ? 2.4 : 2.8);
    this.worldGroup.add(sp);
    this.fx.push({ type: 'trail', meshes: [sp], life: isWater ? 1.1 : 0.85, maxLife: isWater ? 1.1 : 0.85, scale: 1 });
  }

  _spawnBubble(pos) {
    const VMAT = getVMats();
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.28 + Math.random() * 0.22, 6, 5), VMAT.bubble.clone());
    sp.position.copy(pos); this.worldGroup.add(sp);
    this.fx.push({ type: 'bubble', meshes: [sp], life: 1.6, maxLife: 1.6, scale: 1 });
  }

  _spawnContrailPuff(pos) {
    const VMAT = getVMats();
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 5, 4), VMAT.contrail.clone());
    sp.position.copy(pos); this.worldGroup.add(sp);
    this.fx.push({ type: 'trail', meshes: [sp], life: 0.65, maxLife: 0.65, scale: 0.6 });
  }

  _damageUnit(target, dmg, attacker, weaponLabel) {
    if (!target || !target.alive) return;
    if (target.def.isSub && target.pos.y < -3.5 && weaponLabel !== 'Torpedo') dmg = Math.round(dmg * 0.35);
    target.hp = Math.max(0, target.hp - dmg);
    if (attacker?.isPlayer) { this.audio.playHit(dmg >= 60); this.cb.onHitMarker?.(dmg >= 60); }
    if (target.isPlayer) { this.audio.playDamageTaken(); this.cb.onPlayerDamaged?.(); }

    if (target.hp <= 0) {
      target.alive = false; target.sinkTimer = 0; target.respawnTimer = target.isPlayer ? 2.2 : 4.2;
      this._spawnCrashExplosion(target.pos, target.def.domain === 'sea' ? 2.4 : 1.8);
      if (attacker) {
        if (attacker.team === 'CT') this.ctScore++; else this.tScore++;
        this.cb.onKill?.({
          killerName: attacker.name, killerTeam: attacker.team,
          victimName: `${target.def.icon} ${target.name}`, victimTeam: target.team,
          weaponName: weaponLabel, isHeadshot: dmg >= 85
        }, this.ctScore, this.tScore);
        if (attacker.isPlayer) this.cb.onPlayerScoreKill?.(target.def.name, 1000);
        if (this.ctScore >= this.winScore || this.tScore >= this.winScore) {
          this.matchEnded = true;
          this.cb.onMatchEnd?.(this.ctScore, this.tScore);
        }
      }
    }
  }

  _updateTargetLock(dt) {
    const p = this.player;
    if (this.onFoot || !p || !p.alive) { this.lockedTarget = null; this.lockProgress = 0; return; }
    const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    const camPos = this.camera.position;
    const maxRange = 400 * (1 + this.upgrades.radarLvl * 0.50);

    let best = null, bestDot = 0.76;
    for (const u of this.units) {
      if (!u.alive || u.team === p.team) continue;
      if ((p.def.id === 'gunboat' || p.def.isSub) && u.def.domain !== 'sea') continue;
      const toU = u.pos.clone().sub(camPos);
      if (toU.length() > maxRange) continue;
      const dot = camDir.dot(toU.normalize());
      if (dot > bestDot) { bestDot = dot; best = u; }
    }

    if (best) {
      if (this.lockedTarget !== best) { this.lockedTarget = best; this.lockProgress = 0.50; }
      this.lockProgress = Math.min(1, this.lockProgress + dt * (2.2 + this.upgrades.radarLvl * 1.0));
      this.lockBeepAcc += dt;
      if (this.lockBeepAcc >= (this.lockProgress >= 1 ? 0.30 : 0.45)) { this.lockBeepAcc = 0; this.audio.playLockBeep(this.lockProgress >= 1); }
    } else {
      this.lockedTarget = null; this.lockProgress = 0;
    }
  }

  update(dt, controls, lookDx, lookDy, fireHeld, altPressed, jumpHeld) {
    if (!this.active) return null;
    const tSec = performance.now() * 0.001;

    if (this.oceanGeo) {
      const posAttr = this.oceanGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) posAttr.setY(i, getWaveHeight(posAttr.getX(i), posAttr.getZ(i), tSec));
      posAttr.needsUpdate = true;
    }
    if (this.oceanNormal) {
      this.oceanNormal.offset.x = (tSec * 0.045) % 1;
      this.oceanNormal.offset.y = (tSec * 0.032) % 1;
    }
    for (const cl of this.clouds) { cl.position.x += dt * 1.4; if (cl.position.x > 460) cl.position.x = -460; }
    for (const r of this.towerRadars) r.rotation.y += dt * 1.8;
    for (const lb of this.lighthouseBeams) lb.rotation.y += dt * 1.1;
    if (this.repairCooldown > 0) this.repairCooldown = Math.max(0, this.repairCooldown - dt);
    if (this.borderWarnCd > 0) this.borderWarnCd = Math.max(0, this.borderWarnCd - dt);
    if (this.borderWallMat) this.borderWallMat.opacity = 0.20 + Math.sin(tSec * 4.2) * 0.08;

    // Update Falling Wooden Crates (ONLY Crates fall & tumble with gravity!)
    for (const cr of this.crates) {
      if (!cr.falling || !cr.mesh.visible) continue;
      cr.life -= dt;
      if (!cr.settled) {
        cr.vel.y -= 18 * dt;
        cr.mesh.position.addScaledVector(cr.vel, dt);
        cr.mesh.rotation.x += cr.angVel.x * dt; cr.mesh.rotation.y += cr.angVel.y * dt; cr.mesh.rotation.z += cr.angVel.z * dt;
        const floorY = Math.max(0.2, this.getGroundHeight(cr.mesh.position.x, cr.mesh.position.z).y) + cr.halfH * 0.65;
        if (cr.mesh.position.y <= floorY) {
          cr.mesh.position.y = floorY;
          if (Math.abs(cr.vel.y) > 2.0) { cr.vel.y = -cr.vel.y * 0.34; cr.vel.x *= 0.6; cr.vel.z *= 0.6; cr.angVel.multiplyScalar(0.55); }
          else { cr.settled = true; cr.vel.set(0, 0, 0); }
        }
      }
      if (cr.life < 1.0) { cr.mesh.scale.setScalar(Math.max(0.01, cr.life)); if (cr.life <= 0) cr.mesh.visible = false; }
    }

    const spdMult = 1 + this.upgrades.speedLvl * 0.18;
    let desiredFov = 74;
    let zoneLabel = '🌍 OPEN WORLD';

    // ==================== A. SEAMLESS ON-FOOT SOLDIER + 3D PARACHUTE + OCEAN SWIMMING! ====================
    if (this.onFoot) {
      this.footYaw += lookDx;
      this.footPitch = THREE.MathUtils.clamp(this.footPitch + lookDy, -Math.PI / 2 + 0.08, Math.PI / 2 - 0.08);
      const fwdX = -Math.sin(this.footYaw), fwdZ = -Math.cos(this.footYaw);
      const rgtX =  Math.cos(this.footYaw), rgtZ = -Math.sin(this.footYaw);

      const moveSpd = this.parachuting ? 15.0 : this.swimming ? (controls.state.walk ? 11.5 : 8.2) : (controls.state.crouch ? 4.4 : 9.2);
      this.footPos.x += (fwdX * controls.state.forward + rgtX * controls.state.right) * moveSpd * dt;
      this.footPos.z += (fwdZ * controls.state.forward + rgtZ * controls.state.right) * moveSpd * dt;
      this._resolveBuildingCollisions(this.footPos, 0.58);

      // Deadly Border check on foot / swimming / parachuting!
      if (Math.max(Math.abs(this.footPos.x), Math.abs(this.footPos.z)) >= BORDER_LIMIT) {
        this.footHp = 0;
        this.cb.onBanner?.('☠️ ΜΠΗΚΕΣ ΣΤΟ BORDER — ΠΕΘΑΝΕΣ!', 'Επανεμφάνιση στο Αεροδρόμιο...', 2.4);
        this.audio.playExplosion(0.9);
        this.footPos.set(12, 2.2, this.playerTeam === 'CT' ? 280 : -280);
        this.footHp = this.footMaxHp;
        this.parachuting = false; this.swimming = false;
      }

      const gh = this.getGroundHeight(this.footPos.x, this.footPos.z);
      zoneLabel = gh.zoneName;

      if (this.parachuting) {
        this.footVelY = -6.4; // Smooth controllable parachute glide descent!
        this.footPos.y += this.footVelY * dt;
        if (this.parachuteMesh) {
          this.parachuteMesh.visible = true;
          this.parachuteMesh.position.copy(this.footPos);
          this.parachuteMesh.rotation.set(controls.state.forward * 0.14, this.footYaw, -controls.state.right * 0.16);
        }
        const landY = gh.onLand ? gh.y : 0.25;
        if (this.footPos.y <= landY + 0.1) {
          this.footPos.y = landY;
          this.parachuting = false;
          if (this.parachuteMesh) this.parachuteMesh.visible = false;
          this.swimming = !gh.onLand;
          this.cb.onFootStateChanged?.(true, false, this.swimming);
          this.cb.onBanner?.(this.swimming ? '🏊 ΠΡΟΣΓΕΙΩΣΗ ΣΤΗ ΘΑΛΑΣΣΑ — ΚΟΛΥΜΠΙ!' : `🪂 ΠΡΟΣΓΕΙΩΣΗ ΣΕ ${gh.zoneName}!`, 'Συνέχισε τη μάχη πεζός ή μπες σε αμάξι/τανκ με [E]!', 2.4);
        }
      } else {
        if (!gh.onLand && this.footPos.y <= 0.8) {
          // REAL OCEAN SWIMMING MODE!
          this.swimming = true;
          this.footGrounded = true;
          this.footVelY = 0;
          const waveY = getWaveHeight(this.footPos.x, this.footPos.z, tSec);
          this.footPos.y = THREE.MathUtils.lerp(this.footPos.y, waveY - 0.15, Math.min(1, dt * 8));
          zoneLabel = '🏊 ΚΟΛΥΜΠΙ ΣΤΟ ΑΙΓΑΙΟ';
          this.swimSplashAcc += dt;
          if ((Math.abs(controls.state.forward) > 0.1 || Math.abs(controls.state.right) > 0.1) && this.swimSplashAcc >= 0.45) {
            this.swimSplashAcc = 0;
            this._spawnSmokeTrail(new THREE.Vector3(this.footPos.x, 0.25, this.footPos.z), true);
          }
        } else {
          this.swimming = false;
          if (jumpHeld && this.footGrounded) { this.footVelY = 7.4; this.footGrounded = false; }
          this.footVelY -= 19.5 * dt;
          this.footPos.y += this.footVelY * dt;
          if (gh.onLand && this.footPos.y <= gh.y) {
            this.footPos.y = gh.y;
            this.footVelY = 0;
            this.footGrounded = true;
          } else if (!gh.onLand && this.footPos.y <= 0.1) {
            this.footPos.y = 0.1; this.footVelY = 0; this.swimming = true;
          }
        }
      }

      const eyeH = this.swimming ? 0.72 : (controls.state.crouch ? 1.15 : 1.68);
      this.camera.position.set(this.footPos.x, this.footPos.y + eyeH, this.footPos.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.set(this.footPitch, this.footYaw, 0);
      this.nearVehicle = this.findNearestParkedVehicle(10.5)?.vehicle || null;

    // ==================== B. VEHICLE PHYSICS (CAR, TANK, SHIPS, SUBMARINE, HELIS & JETS!) ====================
    } else {
      const p = this.player;
      if (p && !this.matchEnded) {
        if (p.mainCd > 0) p.mainCd -= dt;
        if (p.secCd > 0) p.secCd -= dt;
        if (p.spawnGrace > 0) p.spawnGrace = Math.max(0, p.spawnGrace - dt);

        if (p.alive && this.upgrades.regenLvl > 0 && p.hp < p.maxHp) {
          this.regenAcc += dt * (this.upgrades.regenLvl * 12);
          if (this.regenAcc >= 1) { const g = Math.floor(this.regenAcc); this.regenAcc -= g; p.hp = Math.min(p.maxHp, p.hp + g); }
        }

        if (!p.alive) {
          p.sinkTimer += dt;
          if (p.def.domain === 'sea') { p.pos.y -= dt * 2.2; p.model.body.rotation.z += dt * 0.55; }
          else if (p.def.domain === 'air') { p.pos.y = Math.max(-2, p.pos.y - dt * 18); p.model.body.rotation.z += dt * 3.5; }
          p.model.root.position.copy(p.pos);
          if (Math.random() < dt * 12) this._spawnSmokeTrail(p.pos, false);
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) this._spawnPlayerVehicle(p.vehicleId);
        } else {
          const def = p.def;
          const boost = controls.state.walk;

          if (def.domain === 'land') {
            // ===== CAR & M1 ABRAMS TANK DRIVING ACROSS CITIES & OCEAN BRIDGES! =====
            const targetSpd = controls.state.forward * def.maxSpeed * spdMult * (boost ? 1.32 : 1.0);
            p.speed = THREE.MathUtils.lerp(p.speed, targetSpd, Math.min(1, dt * 4.2));
            const steerDir = Math.abs(p.speed) > 0.8 ? Math.sign(p.speed) : 1;
            p.yaw -= controls.state.right * def.turnRate * dt * steerDir;

            const stepX = -Math.sin(p.yaw) * p.speed * dt;
            const stepZ = -Math.cos(p.yaw) * p.speed * dt;
            const nextX = p.pos.x + stepX;
            const nextZ = p.pos.z + stepZ;
            // Strict Road & Land Guardrail Physics: NEVER drive off roads/bridges/islands into the ocean!
            const isSafeRoadPos = (tx, tz) => {
              const g = this.getGroundHeight(tx, tz);
              if (!g.onLand) return null;
              // Check 1.6m safety margin around vehicle edges so wheels stay firmly on road/land!
              const gL = this.getGroundHeight(tx - 1.5, tz);
              const gR = this.getGroundHeight(tx + 1.5, tz);
              const gF = this.getGroundHeight(tx, tz - 1.5);
              const gB = this.getGroundHeight(tx, tz + 1.5);
              if (!gL.onLand || !gR.onLand || !gF.onLand || !gB.onLand) return null;
              return g;
            };
            const ghFull = isSafeRoadPos(nextX, nextZ);
            if (ghFull) {
              p.pos.x = nextX; p.pos.z = nextZ; p.pos.y = THREE.MathUtils.lerp(p.pos.y, ghFull.y, Math.min(1, dt * 16));
              zoneLabel = ghFull.zoneName;
            } else {
              // Smoothly slide along the road/bridge guardrail (NEVER drop into sea or bounce awkwardly!)
              const ghX = isSafeRoadPos(nextX, p.pos.z);
              const ghZ = isSafeRoadPos(p.pos.x, nextZ);
              if (ghX) {
                p.pos.x = nextX; p.pos.y = THREE.MathUtils.lerp(p.pos.y, ghX.y, Math.min(1, dt * 16));
                p.speed *= 0.92; zoneLabel = ghX.zoneName;
              } else if (ghZ) {
                p.pos.z = nextZ; p.pos.y = THREE.MathUtils.lerp(p.pos.y, ghZ.y, Math.min(1, dt * 16));
                p.speed *= 0.92; zoneLabel = ghZ.zoneName;
              } else {
                p.speed *= 0.45;
              }
            }
            this._resolveBuildingCollisions(p.pos, def.id === 'tank' ? 2.6 : 1.8);
            // Ramming wooden crates with Car or Tank knocks them flying!
            for (const cr of this.crates) {
              if (!cr.falling && cr.mesh.position.distanceTo(p.pos) < (def.id === 'tank' ? 4.4 : 3.2)) {
                this.damageWorldCrate(cr.mesh, 100, new THREE.Vector3(-Math.sin(p.yaw), 0.4, -Math.cos(p.yaw)));
              }
            }

            this.aimYaw += lookDx * 1.1;
            this.aimPitch = THREE.MathUtils.clamp(this.aimPitch + lookDy * 0.85, -0.20, 0.48);

            p.model.root.position.copy(p.pos);
            p.model.root.rotation.set(0, p.yaw, 0);
            for (const w of p.model.wheels) w.rotation.x -= p.speed * dt * 0.8;
            for (const tp of p.model.turrets) tp.rotation.y = this.aimYaw - p.yaw;

            desiredFov = boost ? 82 : 74;
            if (this.cockpitView) {
              this.camera.position.copy(p.pos).add(new THREE.Vector3(0, def.id === 'tank' ? 3.2 : 2.3, 0));
              this.camera.rotation.set(this.aimPitch, this.aimYaw, 0);
            } else {
              const back = new THREE.Vector3(Math.sin(this.aimYaw), 0, Math.cos(this.aimYaw));
              const desiredCam = p.pos.clone().addScaledVector(back, def.camDist).add(new THREE.Vector3(0, def.camHeight - this.aimPitch * 5.0, 0));
              desiredCam.y = Math.max(p.pos.y + 1.8, desiredCam.y);
              this.camera.position.lerp(desiredCam, Math.min(1, dt * 9));
              const idealLook = p.pos.clone().add(new THREE.Vector3(-Math.sin(this.aimYaw) * 45, 2.2 + this.aimPitch * 32, -Math.cos(this.aimYaw) * 45));
              this.camLookTarget.lerp(idealLook, Math.min(1, dt * 12));
              this.camera.lookAt(this.camLookTarget);
            }

            if (!this._checkPlayerTerrainCrash(p)) {
              const fireDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
              if (fireHeld && p.mainCd <= 0) this._firePrimary(p, fireDir);
              if (altPressed && p.secCd <= 0) this._fireSecondary(p, fireDir, this.lockedTarget);
            }

          } else if (def.domain === 'sea') {
            const targetSpd = controls.state.forward * def.maxSpeed * spdMult * (boost ? 1.25 : 1.0);
            p.speed = THREE.MathUtils.lerp(p.speed, targetSpd, Math.min(1, dt * 2.6));
            const steerFactor = Math.abs(p.speed) > 1 ? Math.sign(p.speed) : 1;
            p.yaw -= controls.state.right * def.turnRate * dt * steerFactor;
            p.roll = THREE.MathUtils.lerp(p.roll, controls.state.right * 0.08, Math.min(1, dt * 4));
            p.pos.x = THREE.MathUtils.clamp(p.pos.x - Math.sin(p.yaw) * p.speed * dt, -BORDER_LIMIT - 8, BORDER_LIMIT + 8);
            p.pos.z = THREE.MathUtils.clamp(p.pos.z - Math.cos(p.yaw) * p.speed * dt, -BORDER_LIMIT - 8, BORDER_LIMIT + 8);

            if (def.isSub) {
              const diveCmd = (jumpHeld ? 1 : 0) - (controls.state.crouch ? 1 : 0);
              p.subDepth = THREE.MathUtils.clamp((p.subDepth || 0) + diveCmd * 12 * dt, -24, 0);
              p.pos.y = THREE.MathUtils.lerp(p.pos.y, p.subDepth === 0 ? getWaveHeight(p.pos.x, p.pos.z, tSec) - 0.6 : p.subDepth, Math.min(1, dt * 4.5));
              p.pitch = THREE.MathUtils.lerp(p.pitch, diveCmd * 0.22, Math.min(1, dt * 4));
              this.bubbleAcc += dt;
              if (p.pos.y < -1.5 && this.bubbleAcc >= 0.08) {
                this.bubbleAcc = 0;
                this._spawnBubble(p.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 3, 0.5, (Math.random() - 0.5) * 3)));
              }
            } else {
              p.pos.y = getWaveHeight(p.pos.x, p.pos.z, tSec);
            }

            this.aimYaw += lookDx * 1.1;
            this.aimPitch = THREE.MathUtils.clamp(this.aimPitch + lookDy * 0.85, -0.22, 0.58);
            p.model.root.position.copy(p.pos); p.model.root.rotation.order = 'YXZ'; p.model.root.rotation.set(p.pitch || 0, p.yaw, 0);
            p.model.body.rotation.set(Math.sin(tSec * 1.4) * 0.018, 0, p.roll + Math.cos(tSec * 1.1) * 0.018);
            if (p.model.radarMast) p.model.radarMast.rotation.y += dt * 2.4;
            if (p.model.wakeMesh) {
              p.model.wakeMesh.visible = !def.isSub || p.pos.y > -2.5;
              const ws = Math.min(1.3, 0.25 + Math.abs(p.speed) / Math.max(1, def.maxSpeed));
              p.model.wakeMesh.scale.set(0.85 + ws * 0.25, ws, 1);
            }
            for (const tp of p.model.turrets) tp.rotation.y = this.aimYaw - p.yaw;

            if (this.cockpitView) {
              this.camera.position.copy(p.pos).add(new THREE.Vector3(0, def.isSub ? 5.6 : 6.4, 0));
              this.camera.rotation.set(this.aimPitch, this.aimYaw, 0);
            } else {
              const back = new THREE.Vector3(Math.sin(this.aimYaw), 0, Math.cos(this.aimYaw));
              const desiredCam = p.pos.clone().addScaledVector(back, def.camDist).add(new THREE.Vector3(0, def.camHeight - this.aimPitch * 8.5, 0));
              if (!def.isSub || p.pos.y > -1.5) desiredCam.y = Math.max(3.6, desiredCam.y);
              this.camera.position.lerp(desiredCam, Math.min(1, dt * 7.5));
              const idealLook = p.pos.clone().add(new THREE.Vector3(-Math.sin(this.aimYaw) * 62, (def.isSub ? 1.8 : 4.2) + this.aimPitch * 50, -Math.cos(this.aimYaw) * 62));
              this.camLookTarget.lerp(idealLook, Math.min(1, dt * 10));
              this.camera.lookAt(this.camLookTarget);
            }
            desiredFov = boost ? 80 : 73;

            if (!this._checkPlayerTerrainCrash(p)) {
              const fireDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
              if (fireHeld && p.mainCd <= 0) this._firePrimary(p, fireDir);
              if ((altPressed || (!def.isSub && jumpHeld)) && p.secCd <= 0) this._fireSecondary(p, fireDir, this.lockedTarget);
            }

          } else if (def.airType === 'jet') {
            if (p.onRunway) {
              p.runwayTimer -= dt;
              p.speed = THREE.MathUtils.lerp(p.speed, def.cruiseSpeed * 1.15, Math.min(1, dt * 2.2));
              if (p.runwayTimer < 1.1) p.pitch = THREE.MathUtils.lerp(p.pitch, 0.28, Math.min(1, dt * 3.5));
              if (p.runwayTimer <= 0 || p.pos.y > 14) p.onRunway = false;
            } else {
              const desiredSpd = (boost ? def.boostSpeed : controls.state.forward > 0.1 ? def.cruiseSpeed * 1.25 : controls.state.forward < -0.1 ? def.minSpeed : def.cruiseSpeed) * spdMult;
              p.speed = THREE.MathUtils.lerp(p.speed, desiredSpd, Math.min(1, dt * 2.8));
              p.yaw += lookDx * 1.05 - controls.state.right * 1.45 * dt;
              p.pitch = THREE.MathUtils.clamp(p.pitch + lookDy * 0.80, -0.68, 0.62);
              const targetRoll = THREE.MathUtils.clamp(-lookDx * 10 - controls.state.right * 0.65, -0.82, 0.82);
              p.roll = THREE.MathUtils.lerp(p.roll, targetRoll, Math.min(1, dt * 7.5));
            }
            const fwd = new THREE.Vector3(-Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw) * Math.cos(p.pitch)).normalize();
            p.pos.addScaledVector(fwd, p.speed * dt);
            p.pos.x = THREE.MathUtils.clamp(p.pos.x, -BORDER_LIMIT - 8, BORDER_LIMIT + 8);
            p.pos.z = THREE.MathUtils.clamp(p.pos.z, -BORDER_LIMIT - 8, BORDER_LIMIT + 8);
            p.pos.y = p.onRunway ? Math.max(3.1, p.pos.y) : THREE.MathUtils.clamp(p.pos.y, 0.8, 150);
            p.model.root.position.copy(p.pos); p.model.root.rotation.order = 'YXZ'; p.model.root.rotation.set(p.pitch, p.yaw, p.roll);
            if (p.model.afterburner) p.model.afterburner.scale.set(1, 1, (boost || p.onRunway ? 1.60 : 0.82) + Math.random() * 0.24);
            this.contrailAcc += dt;
            if ((boost || Math.abs(p.roll) > 0.25) && this.contrailAcc >= 0.055) {
              this.contrailAcc = 0;
              const wingR = new THREE.Vector3(1, 0, 0).applyEuler(p.model.root.rotation).multiplyScalar(def.id === 'stealth' ? 8.4 : def.id === 'a10' ? 7.5 : 5.3);
              this._spawnContrailPuff(p.pos.clone().add(wingR)); this._spawnContrailPuff(p.pos.clone().sub(wingR));
            }
            desiredFov = boost ? 86 : 74;
            if (this.cockpitView) {
              this.camera.position.copy(p.pos).addScaledVector(fwd, 1.3).add(new THREE.Vector3(0, 0.92, 0));
              this.camera.rotation.set(p.pitch, p.yaw, p.roll * 0.25);
            } else {
              const sideBank = new THREE.Vector3(Math.cos(p.yaw), 0, -Math.sin(p.yaw)).multiplyScalar(-p.roll * 2.8);
              const desiredCam = p.pos.clone().addScaledVector(fwd, -def.camDist).add(sideBank).add(new THREE.Vector3(0, def.camHeight, 0));
              desiredCam.y = Math.max(4.5, desiredCam.y);
              this.camera.position.lerp(desiredCam, Math.min(1, dt * 9.5));
              this.camLookTarget.lerp(p.pos.clone().addScaledVector(fwd, 90).add(new THREE.Vector3(0, 1.2, 0)), Math.min(1, dt * 12));
              this.camera.lookAt(this.camLookTarget);
            }
            if (!this._checkPlayerTerrainCrash(p)) {
              if (fireHeld && p.mainCd <= 0) this._firePrimary(p, fwd);
              if (altPressed && p.secCd <= 0) this._fireSecondary(p, fwd, this.lockedTarget);
            }

          } else {
            p.yaw += lookDx * 1.15;
            this.aimPitch = THREE.MathUtils.clamp(this.aimPitch + lookDy * 0.85, -0.52, 0.35);
            const fwdXZ = new THREE.Vector3(-Math.sin(p.yaw), 0, -Math.cos(p.yaw));
            const rightXZ = new THREE.Vector3(Math.cos(p.yaw), 0, -Math.sin(p.yaw));
            const moveSpd = def.maxSpeed * spdMult * (boost ? 1.25 : 1.0);
            let climbInput = (jumpHeld ? 1 : 0) - (controls.state.crouch ? 1 : 0);
            if (p.pos.y < 18 && Math.abs(controls.state.forward) > 0.1 && climbInput === 0) climbInput = 0.85;
            p.pos.addScaledVector(fwdXZ, controls.state.forward * moveSpd * dt);
            p.pos.addScaledVector(rightXZ, controls.state.right * moveSpd * 0.78 * dt);
            p.velY = THREE.MathUtils.lerp(p.velY, climbInput * def.climbSpeed, Math.min(1, dt * 5));
            p.pos.y = THREE.MathUtils.clamp(p.pos.y + p.velY * dt, 1.0, 125);
            p.pos.x = THREE.MathUtils.clamp(p.pos.x, -BORDER_LIMIT - 8, BORDER_LIMIT + 8);
            p.pos.z = THREE.MathUtils.clamp(p.pos.z, -BORDER_LIMIT - 8, BORDER_LIMIT + 8);
            p.speed = Math.hypot(controls.state.forward * moveSpd, controls.state.right * moveSpd * 0.78);
            p.pitch = THREE.MathUtils.lerp(p.pitch, -controls.state.forward * 0.20, Math.min(1, dt * 6));
            p.roll  = THREE.MathUtils.lerp(p.roll,  -controls.state.right * 0.25, Math.min(1, dt * 6));
            p.model.root.position.copy(p.pos); p.model.root.rotation.order = 'YXZ'; p.model.root.rotation.set(p.pitch, p.yaw, p.roll);
            desiredFov = boost ? 80 : 74;
            if (this.cockpitView) {
              this.camera.position.copy(p.pos).addScaledVector(fwdXZ, 2.2).add(new THREE.Vector3(0, 0.6, 0));
              this.camera.rotation.set(this.aimPitch, p.yaw, p.roll * 0.20);
            } else {
              const desiredCam = p.pos.clone().addScaledVector(fwdXZ, -def.camDist).add(new THREE.Vector3(0, def.camHeight - this.aimPitch * 6.5, 0));
              desiredCam.y = Math.max(4.5, desiredCam.y);
              this.camera.position.lerp(desiredCam, Math.min(1, dt * 8.5));
              this.camLookTarget.lerp(p.pos.clone().addScaledVector(fwdXZ, 36).add(new THREE.Vector3(0, 0.8 + this.aimPitch * 42, 0)), Math.min(1, dt * 11));
              this.camera.lookAt(this.camLookTarget);
            }
            if (!this._checkPlayerTerrainCrash(p)) {
              const fireDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
              if (fireHeld && p.mainCd <= 0) this._firePrimary(p, fireDir);
              if (altPressed && p.secCd <= 0) this._fireSecondary(p, fireDir, this.lockedTarget);
            }
          }

          for (const r of p.model.rotors) r.mesh.rotation[r.axis] += dt * r.speed;
          this.smokeAcc += dt;
          if (p.hp < p.maxHp * 0.45 && this.smokeAcc >= 0.14) { this.smokeAcc = 0; this._spawnSmokeTrail(p.pos, false); }
        }
      }
    }

    // Update Patrolling City Foot Soldiers!
    const playerRefPos = this.onFoot ? this.footPos : (this.player?.pos || new THREE.Vector3(0, 500, 0));
    for (const b of this.footBots) {
      if (!b.alive) {
        b.respawnTimer -= dt;
        if (b.respawnTimer <= 0) { b.alive = true; b.hp = 100; b.pos.copy(b.homePos); b.meshObj.group.visible = true; }
        continue;
      }
      b.patrolPhase += dt * 0.8;
      const distP = b.pos.distanceTo(playerRefPos);
      if (distP < 65 && this.onFoot) {
        b.yaw = Math.atan2(playerRefPos.x - b.pos.x, playerRefPos.z - b.pos.z);
        b.moveMode = distP > 22 ? 'walk' : 'idle';
        if (distP > 22) {
          b.pos.x += Math.sin(b.yaw) * 3.0 * dt;
          b.pos.z += Math.cos(b.yaw) * 3.0 * dt;
        }
        b.fireCd -= dt;
        if (b.fireCd <= 0 && distP < 48) {
          b.fireCd = 0.95 + Math.random() * 0.7;
          b.recoilAnim = 0.8;
          if (Math.random() < 0.30) {
            this.footHp = Math.max(0, this.footHp - 8);
            this.audio.playDamageTaken();
            this.cb.onPlayerDamaged?.();
            if (this.footHp <= 0) {
              this.footHp = this.footMaxHp;
              this.footPos.set(12, 2.2, this.playerTeam === 'CT' ? 280 : -280);
              this.cb.onBanner?.('💀 ΕΞΟΥΔΕΤΕΡΩΘΗΚΕΣ!', 'Επανεμφάνιση στο Αεροδρόμιο...', 2.2);
            }
          }
        }
      } else {
        b.pos.x = b.homePos.x + Math.cos(b.patrolPhase) * 6.5;
        b.pos.z = b.homePos.z + Math.sin(b.patrolPhase) * 6.5;
        b.yaw = Math.atan2(-Math.sin(b.patrolPhase), Math.cos(b.patrolPhase));
        b.moveMode = 'walk';
      }
      b.pos.y = this.getGroundHeight(b.pos.x, b.pos.z).y;
      b.meshObj.group.position.copy(b.pos);
      b.meshObj.group.rotation.y = b.yaw;
      animateSoldierRig(b.meshObj, b, dt, tSec);
    }

    // Dynamic Sky Center + Underwater Fog + Smooth Camera FOV (only when piloting vehicle!)
    if (this.skyMesh) this.skyMesh.position.copy(this.camera.position);
    this.scene.fog = this.camera.position.y < -0.2 ? this.underwaterFog : this.surfaceFog;
    if (!this.onFoot && Math.abs(this.camera.fov - desiredFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, desiredFov, Math.min(1, dt * 6));
      this.camera.updateProjectionMatrix();
    }

    // 3. AI Allied & Enemy Fleet + Squadrons
    const allCombatants = this.player ? [this.player, ...this.units] : this.units;
    for (const u of this.units) {
      for (const r of u.model.rotors) r.mesh.rotation[r.axis] += dt * r.speed;
      if (u.model.radarMast) u.model.radarMast.rotation.y += dt * 2.2;
      if (!u.alive) {
        u.sinkTimer += dt;
        if (u.def.domain === 'sea') { u.pos.y -= dt * 2.0; u.model.body.rotation.z += dt * 0.45; }
        else { u.pos.y = Math.max(-2, u.pos.y - dt * 24); u.model.body.rotation.z += dt * 4.0; }
        u.model.root.position.copy(u.pos);
        u.respawnTimer -= dt;
        if (u.respawnTimer <= 0 && !this.matchEnded) this._resetUnitSpawn(u, Math.floor(Math.random() * 5));
        continue;
      }
      let target = null, bestScore = Infinity;
      for (const other of allCombatants) {
        if (!other.alive || other.team === u.team) continue;
        if (other.def.isSub && other.pos.y < -6 && u.pos.distanceTo(other.pos) > 130) continue;
        const d = u.pos.distanceTo(other.pos);
        const domainBonus = other.def.domain === u.def.domain ? 0.65 : 1.0;
        if (d * domainBonus < bestScore) { bestScore = d * domainBonus; target = other; }
      }
      if (u.mainCd > 0) u.mainCd -= dt;
      if (u.secCd > 0) u.secCd -= dt;

      if (u.def.domain === 'sea') {
        const desiredPos = target
          ? target.pos.clone().add(new THREE.Vector3(Math.cos(tSec * 0.16 * u.orbitDir + u.patrolAngle) * 95, 0, Math.sin(tSec * 0.16 * u.orbitDir + u.patrolAngle) * 95))
          : new THREE.Vector3(120, 0, 120);
        for (const obs of this.obstacles) {
          if (obs.type !== 'island') continue;
          const dx = u.pos.x - obs.x, dz = u.pos.z - obs.z, d = Math.hypot(dx, dz);
          if (d < obs.radius + 32 && d > 0.1) { desiredPos.x += (dx / d) * 85; desiredPos.z += (dz / d) * 85; }
        }
        const desiredYaw = Math.atan2(-(desiredPos.x - u.pos.x), -(desiredPos.z - u.pos.z));
        u.yaw = this._lerpAngle(u.yaw, desiredYaw, Math.min(1, dt * u.def.turnRate * 0.85));
        u.pos.x = THREE.MathUtils.clamp(u.pos.x - Math.sin(u.yaw) * u.speed * dt, -BORDER_LIMIT + 55, BORDER_LIMIT - 55);
        u.pos.z = THREE.MathUtils.clamp(u.pos.z - Math.cos(u.yaw) * u.speed * dt, -215, 215);
        u.pos.y = u.def.isSub ? -1.4 + Math.sin(tSec * 0.7 + u.patrolAngle) * 1.1 : getWaveHeight(u.pos.x, u.pos.z, tSec);
        u.model.root.position.copy(u.pos); u.model.root.rotation.set(0, u.yaw, 0);
        u.model.body.rotation.set(Math.sin(tSec * 1.4 + u.patrolAngle) * 0.03, 0, Math.cos(tSec * 1.1 + u.patrolAngle) * 0.03);
        if (target && !this.matchEnded) {
          const dist = u.pos.distanceTo(target.pos);
          const aimY = Math.atan2(-(target.pos.x - u.pos.x), -(target.pos.z - u.pos.z));
          for (const tp of u.model.turrets) tp.rotation.y = aimY - u.yaw;
          if (dist < 245 && u.mainCd <= 0) {
            const lead = target.pos.clone().add(new THREE.Vector3(0, target.def.domain === 'sea' ? (dist * 0.045) : 0, 0));
            this._firePrimary(u, lead.sub(u.pos).normalize()); u.mainCd *= 1.65;
          }
          if (dist < 210 && u.secCd <= 0 && Math.random() < 0.28) { this._fireSecondary(u, target.pos.clone().sub(u.pos).normalize(), target); u.secCd *= 2.0; }
        }
      } else {
        const orbitR = u.def.airType === 'heli' ? 75 : 130;
        const goal = target
          ? target.pos.clone().add(new THREE.Vector3(Math.cos(tSec * 0.38 * u.orbitDir + u.patrolAngle) * orbitR, u.altTarget - target.pos.y, Math.sin(tSec * 0.38 * u.orbitDir + u.patrolAngle) * orbitR))
          : new THREE.Vector3(0, u.altTarget, 0);
        goal.y = THREE.MathUtils.clamp(goal.y, 28, 120);
        const toGoal = goal.sub(u.pos), desiredYaw = Math.atan2(-toGoal.x, -toGoal.z), prevYaw = u.yaw;
        u.yaw = this._lerpAngle(u.yaw, desiredYaw, Math.min(1, dt * (u.def.airType === 'heli' ? 1.7 : 1.25)));
        const yawDelta = (u.yaw - prevYaw) / Math.max(0.001, dt);
        u.roll = THREE.MathUtils.lerp(u.roll, THREE.MathUtils.clamp(yawDelta * 0.5, -0.8, 0.8), Math.min(1, dt * 4));
        u.pitch = THREE.MathUtils.lerp(u.pitch, THREE.MathUtils.clamp(toGoal.y / 65, -0.32, 0.32), Math.min(1, dt * 3));
        const fwd = new THREE.Vector3(-Math.sin(u.yaw) * Math.cos(u.pitch), Math.sin(u.pitch), -Math.cos(u.yaw) * Math.cos(u.pitch)).normalize();
        u.pos.addScaledVector(fwd, u.speed * dt);
        u.pos.x = THREE.MathUtils.clamp(u.pos.x, -BORDER_LIMIT + 55, BORDER_LIMIT - 55);
        u.pos.z = THREE.MathUtils.clamp(u.pos.z, -BORDER_LIMIT + 55, BORDER_LIMIT - 55);
        u.pos.y = THREE.MathUtils.clamp(u.pos.y, 26, 130);
        u.model.root.position.copy(u.pos); u.model.root.rotation.order = 'YXZ'; u.model.root.rotation.set(u.pitch, u.yaw, u.roll);
        if (target && !this.matchEnded) {
          const toT = target.pos.clone().sub(u.pos), dist = toT.length(), dir = toT.normalize();
          if (dist < 220 && fwd.dot(dir) > 0.72 && u.mainCd <= 0) { this._firePrimary(u, dir); u.mainCd *= 2.2; }
          if (dist < 245 && fwd.dot(dir) > 0.78 && u.secCd <= 0) { this._fireSecondary(u, dir, target); u.secCd *= 2.4; }
        }
      }
      if (u.hp < u.maxHp * 0.45 && Math.random() < dt * 4.5) this._spawnSmokeTrail(u.pos, false);
    }

    // 4. Update Projectiles (also blast City Foot Soldiers & knock over Crates!)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      if (pr.gravity) pr.vel.y -= pr.gravity * dt;
      if ((pr.kind === 'missile' || pr.kind === 'torpedo') && pr.target && pr.target.alive) {
        const desired = pr.target.pos.clone().sub(pr.pos);
        if (pr.kind === 'torpedo') desired.y = pr.target.pos.y - pr.pos.y;
        desired.normalize().multiplyScalar(pr.speed);
        pr.vel.lerp(desired, Math.min(1, dt * (pr.kind === 'torpedo' ? 3.5 : 5.4))).normalize().multiplyScalar(pr.speed);
      }
      pr.pos.addScaledVector(pr.vel, dt);
      if (pr.kind === 'torpedo' && pr.pos.y > 0.2) pr.pos.y = getWaveHeight(pr.pos.x, pr.pos.z, tSec) + 0.15;
      pr.mesh.position.copy(pr.pos); pr.mesh.lookAt(pr.pos.clone().add(pr.vel));
      if (pr.kind === 'missile' || pr.kind === 'torpedo') {
        pr.smokeAcc += dt; if (pr.smokeAcc >= 0.07) { pr.smokeAcc = 0; this._spawnSmokeTrail(pr.pos, pr.kind === 'torpedo'); }
      }

      let hit = false;
      for (const c of allCombatants) {
        if (!c.alive || c.team === pr.team) continue;
        const bonus = pr.owner?.isPlayer ? 2.4 : 0;
        const r = c.def.hitRadius + bonus + (pr.kind === 'missile' || pr.kind === 'torpedo' ? 2.6 : 1.0);
        if (pr.pos.distanceToSquared(c.pos) <= r * r) {
          this._damageUnit(c, pr.dmg, pr.owner, pr.kind === 'shell' ? 'Cannon' : pr.kind === 'torpedo' ? 'Torpedo' : pr.kind === 'missile' ? 'Missile' : 'Autocannon');
          this._spawnExplosion(pr.pos, pr.kind === 'tracer' ? 0.7 : 1.5);
          hit = true; break;
        }
      }
      // Tank shells / Car bullets also hit City Foot Soldiers, Remote Friends & knock over Crates!
      if (!hit && pr.owner?.isPlayer) {
        for (const rp of this.remotePeers.values()) {
          if (rp.alive && rp.team !== pr.team) {
            const hitR = rp.onFoot ? 2.4 : (VEHICLES[rp.vehicleId]?.hitRadius || 6.5) + 1.8;
            if (pr.pos.distanceTo(rp.pos) < hitR) {
              this.audio.playHit(pr.dmg >= 60);
              this.cb.onHitMarker?.(pr.dmg >= 60);
              this.cb.onRemoteHit?.(rp.id, pr.dmg, pr.dmg >= 80, pr.kind === 'shell' ? 'Cannon' : pr.kind === 'missile' ? 'Missile' : 'Autocannon');
              this._spawnExplosion(rp.pos, pr.kind === 'tracer' ? 0.8 : 1.5);
              hit = true; break;
            }
          }
        }
        if (!hit) for (const b of this.footBots) {
          if (b.alive && b.team !== pr.team && pr.pos.distanceTo(b.pos) < (pr.splashRadius > 0 ? 5.5 : 2.2)) {
            b.hp = 0; b.alive = false; b.respawnTimer = 10; b.meshObj.group.visible = false;
            if (this.playerTeam === 'CT') this.ctScore++; else this.tScore++;
            this.cb.onPlayerScoreKill?.(b.name, 500);
            this._spawnExplosion(b.pos, 1.1); hit = true; break;
          }
        }
        for (const cr of this.crates) {
          if (!cr.falling && pr.pos.distanceTo(cr.mesh.position) < (pr.splashRadius > 0 ? 5.0 : 1.8)) {
            this.damageWorldCrate(cr.mesh, pr.dmg, pr.vel);
            if (pr.kind === 'shell') { this._spawnExplosion(pr.pos, 1.1); hit = true; }
          }
        }
      }
      if (!hit && pr.kind !== 'torpedo' && pr.pos.y <= 0.25) {
        if (pr.kind === 'shell' || pr.kind === 'missile') this._spawnWaterSplash(pr.pos, 1.0);
        hit = true;
      }
      if (hit || pr.life <= 0) { this.worldGroup.remove(pr.mesh); this.projectiles.splice(i, 1); }
    }

    // 5. Update FX & Debris
    for (let i = this.fx.length - 1; i >= 0; i--) {
      const f = this.fx[i]; f.life -= dt;
      const k = 1 - Math.max(0, f.life / f.maxLife);
      if (f.type === 'splash') {
        f.meshes[0].scale.set(1 + k * 0.5, 1 + Math.sin(k * Math.PI) * 0.85, 1 + k * 0.5); f.meshes[0].material.opacity = 0.86 * (1 - k);
        f.meshes[1].scale.setScalar(1 + k * 2.8); f.meshes[1].material.opacity = 0.65 * (1 - k);
      } else if (f.type === 'boom') {
        f.meshes[0].scale.setScalar((6.5 + k * 14) * f.scale); f.meshes[0].material.opacity = Math.max(0, 0.96 * (1 - k * 1.35));
        f.meshes[1].scale.setScalar((8.5 + k * 18) * f.scale); f.meshes[1].position.y += dt * 5.2; f.meshes[1].material.opacity = Math.max(0, 0.72 * (1 - k));
      } else if (f.type === 'bubble') {
        f.meshes[0].position.y += dt * 4.5; f.meshes[0].material.opacity = Math.max(0, 0.65 * (1 - k));
      } else {
        f.meshes[0].scale.multiplyScalar(1 + dt * 1.4); f.meshes[0].position.y += dt * 1.6; f.meshes[0].material.opacity = Math.max(0, 0.52 * (1 - k));
      }
      if (f.life <= 0) { for (const m of f.meshes) this.worldGroup.remove(m); this.fx.splice(i, 1); }
    }
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i]; d.life -= dt; d.vel.y -= 28 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.rot.x * dt; d.mesh.rotation.y += d.rot.y * dt; d.mesh.rotation.z += d.rot.z * dt;
      if (d.mesh.position.y < -1.5 || d.life <= 0) { this.worldGroup.remove(d.mesh); this.debris.splice(i, 1); }
    }

    this._updateTargetLock(dt);
    let lockScreen = null;
    if (this.lockedTarget && this.lockedTarget.alive) {
      const proj = this.lockedTarget.pos.clone().project(this.camera);
      if (proj.z < 1) {
        lockScreen = {
          x: (proj.x * 0.5 + 0.5) * window.innerWidth, y: (-proj.y * 0.5 + 0.5) * window.innerHeight,
          locked: this.lockProgress >= 1, name: `${this.lockedTarget.def.icon} ${this.lockedTarget.name}`,
          dist: Math.round(this.player.pos.distanceTo(this.lockedTarget.pos))
        };
      }
    }

    const p = this.player;
    return {
      onFoot: this.onFoot, parachuting: this.parachuting, swimming: this.swimming,
      nearVehicle: this.nearVehicle, zoneLabel,
      hp: Math.round(this.onFoot ? this.footHp : (p?.hp || 0)),
      maxHp: this.onFoot ? this.footMaxHp : (p?.maxHp || 100),
      speedKts: Math.round(Math.abs(p?.speed || 0) * 3.2),
      altM: Math.round(this.onFoot ? this.footPos.y : (p?.pos.y || 0)),
      isSub: !!p?.def?.isSub,
      vehicle: p?.def || VEHICLES.car,
      secCd: Math.max(0, p?.secCd || 0), repairCd: this.repairCooldown,
      cockpitView: this.cockpitView, lockScreen,
      ctScore: this.ctScore, tScore: this.tScore
    };
  }

  drawRadar(ctx, w, h) {
    if (!this.active) return;
    const refPos = this.onFoot ? this.footPos : this.player?.pos;
    if (!refPos) return;
    const refYaw = this.onFoot ? this.footYaw : (this.player.def.domain === 'sea' || this.player.def.domain === 'land' ? this.aimYaw : this.player.yaw);
    const cx = w / 2, cy = h / 2, scale = 0.21;
    ctx.fillStyle = refPos.y < -2 ? '#052636' : '#0a1c2b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)'; ctx.lineWidth = 1;
    for (const r of [24, 48, 72]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(refYaw);
    ctx.translate(-refPos.x * scale, -refPos.z * scale);

    ctx.strokeStyle = '#ff2a3a'; ctx.lineWidth = 2.2; ctx.setLineDash([6, 4]);
    ctx.strokeRect(-BORDER_LIMIT * scale, -BORDER_LIMIT * scale, BORDER_LIMIT * 2 * scale, BORDER_LIMIT * 2 * scale);
    ctx.setLineDash([]);

    // Draw Bridges, Airports & 3 Giant Island Cities on Radar!
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)'; ctx.lineWidth = 3.5;
    for (const lz of this.landZones) {
      if (lz.kind === 'bridge') {
        ctx.beginPath(); ctx.moveTo(lz.x1 * scale, lz.z1 * scale); ctx.lineTo(lz.x2 * scale, lz.z2 * scale); ctx.stroke();
      } else if (lz.kind === 'rect') {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.fillRect((lz.x - lz.halfW) * scale, (lz.z - lz.halfD) * scale, lz.halfW * 2 * scale, lz.halfD * 2 * scale);
      } else if (lz.kind === 'circle') {
        ctx.fillStyle = 'rgba(134, 179, 98, 0.60)';
        ctx.beginPath(); ctx.arc(lz.x * scale, lz.z * scale, lz.radius * scale, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Parked Vehicles (gold dots), City Enemies (red dots) & AI Ships/Jets!
    ctx.fillStyle = '#facc15';
    for (const pv of this.parkedVehicles) ctx.fillRect(pv.pos.x * scale - 2, pv.pos.z * scale - 2, 4, 4);
    ctx.fillStyle = '#fb7185';
    for (const b of this.footBots) if (b.alive) { ctx.beginPath(); ctx.arc(b.pos.x * scale, b.pos.z * scale, 2.8, 0, Math.PI * 2); ctx.fill(); }
    for (const u of this.units) {
      if (!u.alive) continue;
      const isAlly = u.team === this.playerTeam;
      const rx = u.pos.x * scale, rz = u.pos.z * scale;
      ctx.fillStyle = u.def.isSub ? '#22d3ee' : isAlly ? '#38bdf8' : '#ef4444';
      if (u.def.domain === 'air') { ctx.beginPath(); ctx.moveTo(rx, rz - 5); ctx.lineTo(rx - 4, rz + 4); ctx.lineTo(rx + 4, rz + 4); ctx.closePath(); ctx.fill(); }
      else ctx.fillRect(rx - 3.5, rz - 3.5, 7, 7);
    }
    // Online & LAN Real Friends on Open World Radar!
    for (const rp of this.remotePeers.values()) {
      if (!rp.alive) continue;
      const isAlly = rp.team === this.playerTeam;
      const rx = rp.pos.x * scale, rz = rp.pos.z * scale;
      ctx.fillStyle = isAlly ? '#4ade80' : '#ff2a2a';
      ctx.beginPath(); ctx.arc(rx, rz, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx - 4.5, cy + 5); ctx.lineTo(cx + 4.5, cy + 5); ctx.closePath(); ctx.fill();
  }

  _createPeerTag(name, isAlly) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = isAlly ? 'rgba(10, 38, 22, 0.88)' : 'rgba(68, 12, 16, 0.88)';
    g.fillRect(8, 12, 240, 40);
    g.strokeStyle = isAlly ? '#4ade80' : '#ff3b30';
    g.lineWidth = 3;
    g.strokeRect(8, 12, 240, 40);
    g.fillStyle = '#ffffff';
    g.font = 'bold 24px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText((name || 'Friend').slice(0, 14), 128, 33);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(4.5, 1.12, 1);
    return sp;
  }

  // ===== REAL-TIME ONLINE & LAN FRIENDS SYNC (CARS, TANKS, JETS, HELIS, SHIPS, SOLDIERS & PARACHUTES!) =====
  syncRemotePeers(dt, remoteList) {
    if (!this.active || !this.worldGroup) return;
    const activeIds = new Set();
    const nowSec = performance.now() * 0.001;

    for (const p of (remoteList || [])) {
      if (!p.id) continue;
      activeIds.add(p.id);
      const isAlly = (p.team || 'CT') === this.playerTeam;
      const wantOnFoot = !!p.onFoot;
      const wantVeh = VEHICLES[p.vehicleId] ? p.vehicleId : 'car';
      let rp = this.remotePeers.get(p.id);

      if (!rp || rp.team !== (p.team || 'CT') || rp.onFoot !== wantOnFoot || (!wantOnFoot && rp.vehicleId !== wantVeh)) {
        if (rp?.group) this.worldGroup.remove(rp.group);
        const group = new THREE.Group();
        let vehModel = null, soldierObj = null, paraMesh = null;
        if (wantOnFoot) {
          soldierObj = createRealisticSoldierMesh(p.team || 'CT', isAlly, p.weapon || 'm4a1s');
          group.add(soldierObj.group);
          paraMesh = buildParachuteMesh();
          paraMesh.visible = !!p.parachuting;
          group.add(paraMesh);
        } else {
          vehModel = buildVehicleMesh(wantVeh, p.team || 'CT');
          group.add(vehModel.root);
        }
        const tag = this._createPeerTag(p.name || 'Friend', isAlly);
        tag.position.set(0, wantOnFoot ? 2.6 : (VEHICLES[wantVeh]?.domain === 'sea' ? 9.5 : 5.5), 0);
        group.add(tag);
        this.worldGroup.add(group);
        const startPos = new THREE.Vector3(p.x || 0, p.y || 2.5, p.z || 260);
        group.position.copy(startPos);
        rp = {
          id: p.id, name: p.name || 'Friend', team: p.team || 'CT',
          alive: p.alive !== false, onFoot: wantOnFoot, parachuting: !!p.parachuting,
          vehicleId: wantVeh, group, vehModel, soldierObj, paraMesh,
          pos: startPos.clone(), targetPos: startPos.clone(),
          targetYaw: p.yaw || 0, targetPitch: p.pitch || 0,
          walkPhase: 0, moveMode: 'walk', wantsCrouch: false, grounded: true,
          crouchAnim: 0, runBlend: 0, airBlend: 0, landSquash: 0, velY: 0, airHeight: 0, recoilAnim: 0, seed: Math.random() * 10
        };
        this.remotePeers.set(p.id, rp);
      }

      rp.alive = p.alive !== false && !!p.inMatch;
      rp.parachuting = !!p.parachuting;
      rp.targetPos.set(p.x || 0, p.y || 2.5, p.z || 0);
      rp.targetYaw = p.yaw || 0;
      rp.targetPitch = p.pitch || 0;
      rp.group.visible = rp.alive;
      if (rp.paraMesh) rp.paraMesh.visible = rp.parachuting;
    }

    for (const [id, rp] of this.remotePeers.entries()) {
      if (!activeIds.has(id)) {
        if (rp.group) this.worldGroup.remove(rp.group);
        this.remotePeers.delete(id);
      }
    }

    for (const rp of this.remotePeers.values()) {
      if (!rp.group.visible) continue;
      const moved = rp.pos.distanceTo(rp.targetPos);
      rp.pos.lerp(rp.targetPos, Math.min(1, dt * 11));
      rp.group.position.copy(rp.pos);
      if (rp.onFoot && rp.soldierObj) {
        rp.soldierObj.group.rotation.y = rp.targetYaw + Math.PI;
        rp.moveMode = moved > 0.25 ? 'run' : moved > 0.04 ? 'walk' : 'idle';
        animateSoldierRig(rp.soldierObj, rp, dt, nowSec);
      } else if (rp.vehModel) {
        rp.vehModel.root.rotation.order = 'YXZ';
        rp.vehModel.root.rotation.set(rp.targetPitch, rp.targetYaw, 0);
        for (const r of rp.vehModel.rotors) r.mesh.rotation[r.axis] += dt * r.speed;
        for (const w of rp.vehModel.wheels) w.rotation.x -= moved * 0.8;
      }
    }
  }

  takeRemoteDamage(dmg, attackerName, attackerTeam, weaponName) {
    if (!this.active) return;
    if (this.onFoot) {
      this.footHp = Math.max(0, this.footHp - dmg);
      this.audio.playDamageTaken();
      this.cb.onPlayerDamaged?.();
      if (this.footHp <= 0) {
        this.footHp = this.footMaxHp;
        this.footPos.set(12, 2.25, this.playerTeam === 'CT' ? 280 : -280);
        this.cb.onBanner?.(`💀 ${attackerName} (${weaponName})`, 'Επανεμφάνιση στο Αεροδρόμιο...', 2.2);
      }
    } else if (this.player && this.player.alive) {
      this._damageUnit(this.player, dmg, { isPlayer: false, name: attackerName || 'Friend', team: attackerTeam || 'T' }, weaponName || 'Fire');
    }
  }

  _lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  dispose() {
    if (this.worldGroup) this.scene.remove(this.worldGroup);
    if (this.prevFog) this.scene.fog = this.prevFog;
    this.active = false;
    this.onFoot = false; this.parachuting = false; this.swimming = false;
    this.units = []; this.projectiles = []; this.fx = []; this.debris = [];
    this.landZones = []; this.buildingColliders = []; this.worldMeshes = [];
    this.crates = []; this.parkedVehicles = []; this.footBots = [];
    this.remotePeers.clear();
    this.clouds = []; this.towerRadars = []; this.lighthouseBeams = []; this.obstacles = [];
    this.player = null; this.lockedTarget = null;
  }
}
