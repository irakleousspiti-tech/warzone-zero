import * as THREE from '../vendor/three.module.min.js';
import { createWeaponSkinTextures, createCharacterTextures, createEffectTextures } from './textures.js?v=33';

// Authentic CS:GO Arsenal with real spray patterns, pellets, scopes & kill rewards
export const WEAPONS = {
  usp: {
    id: 'usp', name: 'USP-S', category: 'pistols', slot: 2, price: 0,
    damage: 35, headMult: 3.1, rpm: 352, auto: false, magSize: 12, reserveMax: 36,
    reloadTime: 1.5, spread: 0.009, moveSpread: 0.022, recoilPitch: 0.016, recoilYaw: 0.007,
    range: 95, moveSpeedMult: 0.98, killReward: 300,
    stats: { dmg: 45, rate: 55, acc: 90 }
  },
  glock: {
    id: 'glock', name: 'Glock-18', category: 'pistols', slot: 2, price: 0,
    damage: 28, headMult: 3.2, rpm: 400, auto: false, magSize: 20, reserveMax: 120,
    reloadTime: 1.6, spread: 0.012, moveSpread: 0.020, recoilPitch: 0.014, recoilYaw: 0.009,
    range: 90, moveSpeedMult: 0.98, killReward: 300,
    stats: { dmg: 38, rate: 64, acc: 78 }
  },
  p250: {
    id: 'p250', name: 'P250', category: 'pistols', slot: 2, price: 300,
    damage: 38, headMult: 3.0, rpm: 400, auto: false, magSize: 13, reserveMax: 26,
    reloadTime: 1.55, spread: 0.011, moveSpread: 0.025, recoilPitch: 0.022, recoilYaw: 0.010,
    range: 95, moveSpeedMult: 0.97, killReward: 300,
    stats: { dmg: 54, rate: 62, acc: 80 }
  },
  deagle: {
    id: 'deagle', name: 'Desert Eagle', category: 'pistols', slot: 2, price: 700,
    damage: 62, headMult: 3.2, rpm: 245, auto: false, magSize: 7, reserveMax: 35,
    reloadTime: 1.85, spread: 0.009, moveSpread: 0.048, recoilPitch: 0.048, recoilYaw: 0.016,
    range: 110, moveSpeedMult: 0.94, killReward: 300,
    stats: { dmg: 84, rate: 40, acc: 84 }
  },
  fiveseven: {
    id: 'fiveseven', name: 'Five-SeveN', category: 'pistols', slot: 2, price: 500,
    damage: 40, headMult: 3.1, rpm: 420, auto: false, magSize: 20, reserveMax: 100,
    reloadTime: 1.6, spread: 0.0085, moveSpread: 0.022, recoilPitch: 0.018, recoilYaw: 0.008,
    range: 105, moveSpeedMult: 0.97, killReward: 300,
    stats: { dmg: 58, rate: 70, acc: 86 }
  },
  revolver: {
    id: 'revolver', name: 'R8 Revolver', category: 'pistols', slot: 2, price: 850,
    damage: 86, headMult: 3.0, rpm: 145, auto: false, magSize: 6, reserveMax: 24,
    reloadTime: 2.1, spread: 0.0045, moveSpread: 0.032, recoilPitch: 0.062, recoilYaw: 0.014,
    range: 135, moveSpeedMult: 0.93, killReward: 350,
    stats: { dmg: 96, rate: 28, acc: 94 }
  },
  nova: {
    id: 'nova', name: 'Nova Shotgun', category: 'heavy', slot: 1, price: 1050,
    damage: 24, headMult: 2.2, pellets: 8, pelletSpread: 0.052, rpm: 88, auto: false,
    magSize: 8, reserveMax: 32, reloadTime: 2.3, spread: 0.015, moveSpread: 0.024,
    recoilPitch: 0.058, recoilYaw: 0.018, range: 42, moveSpeedMult: 0.90, killReward: 900,
    stats: { dmg: 92, rate: 26, acc: 48 }
  },
  xm1014: {
    id: 'xm1014', name: 'XM1014 Auto', category: 'heavy', slot: 1, price: 2000,
    damage: 21, headMult: 2.2, pellets: 7, pelletSpread: 0.058, rpm: 185, auto: true,
    magSize: 7, reserveMax: 35, reloadTime: 2.2, spread: 0.018, moveSpread: 0.026,
    recoilPitch: 0.044, recoilYaw: 0.016, range: 38, moveSpeedMult: 0.89, killReward: 600,
    stats: { dmg: 90, rate: 58, acc: 46 }
  },
  negev: {
    id: 'negev', name: 'Negev LMG', category: 'heavy', slot: 1, price: 1700,
    damage: 34, headMult: 2.8, rpm: 800, auto: true, magSize: 150, reserveMax: 300,
    reloadTime: 3.2, spread: 0.045, laserAfter: 9, moveSpread: 0.065,
    recoilPitch: 0.014, recoilYaw: 0.018, range: 110, moveSpeedMult: 0.78, killReward: 300,
    stats: { dmg: 70, rate: 96, acc: 72 }
  },
  mp9: {
    id: 'mp9', name: 'MP9', category: 'smgs', slot: 1, price: 1250,
    damage: 26, headMult: 2.8, rpm: 857, auto: true, magSize: 30, reserveMax: 120,
    reloadTime: 1.75, spread: 0.019, moveSpread: 0.020, recoilPitch: 0.013, recoilYaw: 0.013,
    range: 75, moveSpeedMult: 0.96, killReward: 600,
    stats: { dmg: 44, rate: 92, acc: 65 }
  },
  mp5sd: {
    id: 'mp5sd', name: 'MP5-SD', category: 'smgs', slot: 1, price: 1500,
    damage: 29, headMult: 2.9, rpm: 760, auto: true, magSize: 30, reserveMax: 120,
    reloadTime: 1.85, spread: 0.012, moveSpread: 0.018, recoilPitch: 0.011, recoilYaw: 0.009,
    range: 88, moveSpeedMult: 0.96, killReward: 600,
    stats: { dmg: 52, rate: 84, acc: 82 }
  },
  vector: {
    id: 'vector', name: 'KRISS Vector', category: 'smgs', slot: 1, price: 2100,
    damage: 28, headMult: 2.8, rpm: 1050, auto: true, magSize: 35, reserveMax: 140,
    reloadTime: 1.7, spread: 0.014, moveSpread: 0.018, recoilPitch: 0.0085, recoilYaw: 0.009,
    range: 84, moveSpeedMult: 0.96, killReward: 500,
    stats: { dmg: 54, rate: 100, acc: 80 }
  },
  p90: {
    id: 'p90', name: 'P90', category: 'smgs', slot: 1, price: 2350,
    damage: 27, headMult: 2.7, rpm: 857, auto: true, magSize: 50, reserveMax: 100,
    reloadTime: 2.25, spread: 0.019, moveSpread: 0.021, recoilPitch: 0.013, recoilYaw: 0.014,
    range: 82, moveSpeedMult: 0.95, killReward: 300,
    stats: { dmg: 48, rate: 94, acc: 68 }
  },
  famas: {
    id: 'famas', name: 'FAMAS', category: 'rifles', slot: 1, price: 2050,
    damage: 30, headMult: 3.0, rpm: 666, auto: true, magSize: 25, reserveMax: 90,
    reloadTime: 2.1, spread: 0.0085, moveSpread: 0.040, recoilPitch: 0.019, recoilYaw: 0.012,
    range: 118, moveSpeedMult: 0.90, killReward: 300,
    stats: { dmg: 68, rate: 80, acc: 84 }
  },
  ak47: {
    id: 'ak47', name: 'AK-47', category: 'rifles', slot: 1, price: 2700,
    damage: 38, headMult: 3.5, rpm: 600, auto: true, magSize: 30, reserveMax: 90,
    reloadTime: 2.15, spread: 0.0075, moveSpread: 0.052, recoilPitch: 0.025, recoilYaw: 0.014,
    sprayPattern: [
      [0,0.012],[0,0.018],[0,0.024],[0,0.026],[0.004,0.025],[0.008,0.022],
      [0.014,0.016],[0.018,0.008],[0.012,0.004],[-0.012,0.004],[-0.020,0.003],
      [-0.022,0.002],[-0.016,0.002],[-0.008,0.003],[0.014,0.004],[0.022,0.003]
    ],
    range: 130, moveSpeedMult: 0.89, killReward: 300,
    stats: { dmg: 88, rate: 74, acc: 84 }
  },
  m4a1s: {
    id: 'm4a1s', name: 'M4A1-S', category: 'rifles', slot: 1, price: 2900,
    damage: 38, headMult: 3.1, rpm: 600, auto: true, magSize: 20, reserveMax: 80,
    reloadTime: 1.95, spread: 0.0052, moveSpread: 0.036, recoilPitch: 0.016, recoilYaw: 0.008,
    sprayPattern: [
      [0,0.009],[0,0.013],[0,0.016],[0,0.018],[-0.003,0.016],[-0.006,0.013],
      [-0.008,0.008],[0.005,0.004],[0.010,0.003],[0.012,0.002],[-0.008,0.002]
    ],
    range: 132, moveSpeedMult: 0.91, killReward: 300,
    stats: { dmg: 82, rate: 76, acc: 96 }
  },
  m4a4: {
    id: 'm4a4', name: 'M4A4', category: 'rifles', slot: 1, price: 3100,
    damage: 34, headMult: 3.0, rpm: 666, auto: true, magSize: 30, reserveMax: 90,
    reloadTime: 2.0, spread: 0.0062, moveSpread: 0.042, recoilPitch: 0.019, recoilYaw: 0.010,
    sprayPattern: [
      [0,0.010],[0,0.015],[0,0.019],[0,0.021],[-0.004,0.020],[-0.008,0.017],
      [-0.012,0.010],[0.006,0.005],[0.014,0.004],[0.016,0.003],[0.012,0.002],
      [-0.010,0.003],[-0.015,0.003],[-0.012,0.002],[0.008,0.002]
    ],
    range: 130, moveSpeedMult: 0.90, killReward: 300,
    stats: { dmg: 78, rate: 82, acc: 92 }
  },
  aug: {
    id: 'aug', name: 'AUG', category: 'rifles', slot: 1, price: 3300,
    damage: 35, headMult: 3.1, rpm: 600, auto: true, magSize: 30, reserveMax: 90,
    reloadTime: 2.2, spread: 0.0055, moveSpread: 0.040, recoilPitch: 0.018, recoilYaw: 0.010,
    hasScope: true, scopeFovs: [42], range: 135, moveSpeedMult: 0.89, killReward: 300,
    stats: { dmg: 80, rate: 75, acc: 95 }
  },
  scout: {
    id: 'scout', name: 'SSG 08 Scout', category: 'rifles', slot: 1, price: 1700,
    damage: 78, headMult: 3.2, rpm: 52, auto: false, magSize: 10, reserveMax: 90,
    reloadTime: 2.2, spread: 0.001, unscopedSpread: 0.042, moveSpread: 0.018,
    jumpAccurate: true, recoilPitch: 0.045, recoilYaw: 0.010, range: 160,
    hasScope: true, scopeFovs: [28, 12], moveSpeedMult: 0.96, killReward: 300,
    stats: { dmg: 86, rate: 28, acc: 98 }
  },
  awp: {
    id: 'awp', name: 'AWP', category: 'rifles', slot: 1, price: 4750,
    damage: 118, headMult: 3.0, rpm: 44, auto: false, magSize: 5, reserveMax: 30,
    reloadTime: 2.6, spread: 0.0007, unscopedSpread: 0.068, moveSpread: 0.085,
    recoilPitch: 0.072, recoilYaw: 0.014, range: 170, hasScope: true, scopeFovs: [24, 10],
    moveSpeedMult: 0.83, killReward: 100,
    stats: { dmg: 100, rate: 20, acc: 100 }
  },
  scar20: {
    id: 'scar20', name: 'SCAR-20 Auto', category: 'rifles', slot: 1, price: 4200,
    damage: 64, headMult: 2.8, rpm: 240, auto: true, magSize: 20, reserveMax: 90,
    reloadTime: 2.4, spread: 0.0022, unscopedSpread: 0.042, moveSpread: 0.052,
    recoilPitch: 0.028, recoilYaw: 0.010, range: 165, hasScope: true, scopeFovs: [32, 14],
    moveSpeedMult: 0.85, killReward: 250,
    stats: { dmg: 92, rate: 54, acc: 98 }
  },
  zeus: {
    id: 'zeus', name: 'Zeus x27', category: 'gear', slot: 2, price: 200,
    damage: 250, headMult: 1.0, rpm: 60, auto: false, magSize: 1, reserveMax: 0,
    reloadTime: 0, spread: 0.005, moveSpread: 0.005, recoilPitch: 0.025, recoilYaw: 0.005,
    range: 6.2, isZeus: true, moveSpeedMult: 0.96, killReward: 100,
    stats: { dmg: 100, rate: 15, acc: 95 }
  },
  knife: {
    id: 'knife', name: 'Karambit', category: 'melee', slot: 3, price: 0,
    damage: 45, altDamage: 88, backstabDamage: 180, headMult: 1.5, rpm: 145, auto: true,
    magSize: Infinity, reserveMax: Infinity, reloadTime: 0, spread: 0, moveSpread: 0,
    recoilPitch: 0.01, recoilYaw: 0.01, range: 2.9, isMelee: true, moveSpeedMult: 1.15, killReward: 1500,
    stats: { dmg: 65, rate: 55, acc: 100 }
  }
};

export const GRENADES = {
  he:      { id: 'he',      name: 'HE Grenade', price: 300, color: 0x45633c, band: 0xef4444, icon: '💣' },
  flash:   { id: 'flash',   name: 'Flashbang',  price: 200, color: 0xc2cbd4, band: 0x38bdf8, icon: '⚡' },
  smoke:   { id: 'smoke',   name: 'Smoke',      price: 300, color: 0x5d6770, band: 0x94a3b8, icon: '💨' },
  molotov: { id: 'molotov', name: 'Molotov',    price: 400, color: 0x8f4719, band: 0xff6a00, icon: '🔥' }
};

export const SKINS = [
  { id: 'default', name: 'Tactical' },
  { id: 'asiimov', name: 'Asiimov' },
  { id: 'dragon',  name: 'Dragon Gold' },
  { id: 'neon',    name: 'Hyper Neon' },
  { id: 'crimson', name: 'Crimson Web' }
];

export const KNIVES = [
  { id: 'karambit',  name: 'Karambit',      icon: '🌙', price: 0, damage: 46, altDamage: 90,  range: 2.9, rpm: 155, desc: 'Κυρτή λεπίδα • Αστραπιαίο Backstab',   stats: { dmg: 68, rate: 82, acc: 72 } },
  { id: 'butterfly', name: 'Butterfly',     icon: '🦋', price: 0, damage: 44, altDamage: 88,  range: 2.9, rpm: 165, desc: 'Πεταλούδα • Διπλές κινούμενες λαβές', stats: { dmg: 64, rate: 90, acc: 72 } },
  { id: 'm9',        name: 'M9 Bayonet',    icon: '⚔️', price: 0, damage: 50, altDamage: 95,  range: 3.1, rpm: 140, desc: 'Στρατιωτική ξιφολόγχη με πριόνι',      stats: { dmg: 74, rate: 72, acc: 78 } },
  { id: 'huntsman',  name: 'Huntsman',      icon: '🗡', price: 0, damage: 50, altDamage: 95,  range: 3.0, rpm: 145, desc: 'Τακτικό μαχαίρι Tanto',                stats: { dmg: 74, rate: 75, acc: 76 } },
  { id: 'axe',       name: 'Tactical Axe',  icon: '🪓', price: 0, damage: 64, altDamage: 120, range: 3.3, rpm: 115, desc: 'Βαρύ Τσεκούρι Tomahawk • Μεγάλο DMG',  stats: { dmg: 94, rate: 56, acc: 84 } },
  { id: 'katana',    name: 'Katana',        icon: '⚔️', price: 0, damage: 58, altDamage: 110, range: 3.8, rpm: 135, desc: 'Σπαθί Κατάνα • Τεράστια εμβέλεια',     stats: { dmg: 86, rate: 70, acc: 98 } },
  { id: 'machete',   name: 'Machete',       icon: '🔪', price: 0, damage: 56, altDamage: 105, range: 3.4, rpm: 130, desc: 'Ματσέτα μάχης με πριονωτή ράχη',       stats: { dmg: 82, rate: 66, acc: 86 } },
  { id: 'crowbar',   name: 'Crowbar',       icon: '🔧', price: 0, damage: 60, altDamage: 115, range: 3.2, rpm: 122, desc: 'Ατσάλινος Λοστός • Συντριπτικό χτύπημα', stats: { dmg: 88, rate: 60, acc: 82 } }
];

// Clean 8-Category Organized CS2 Buy Menu Structure (20 Firearms + 8 Melee + Permanent Upgrades!)
export const BUY_WHEEL_CATEGORIES = [
  { id: 'pistols',  key: '1', icon: '🔫', label: 'PISTOLS',     items: ['p250', 'fiveseven', 'deagle', 'revolver', 'zeus'] },
  { id: 'heavy',    key: '2', icon: '💥', label: 'HEAVY',       items: ['nova', 'xm1014', 'negev'] },
  { id: 'smgs',     key: '3', icon: '⚡', label: 'SMGs',        items: ['mp9', 'mp5sd', 'vector', 'p90'] },
  { id: 'rifles',   key: '4', icon: '🎯', label: 'RIFLES',      items: ['famas', 'ak47', 'm4a1s', 'm4a4', 'aug', 'scout', 'scar20', 'awp'] },
  { id: 'melee',    key: '5', icon: '🪓', label: 'MELEE',       items: ['karambit', 'butterfly', 'm9', 'huntsman', 'axe', 'katana', 'machete', 'crowbar'] },
  { id: 'gear',     key: '6', icon: '🛡', label: 'GEAR',        items: ['kevlar', 'helmet', 'kit'] },
  { id: 'nades',    key: '7', icon: '💣', label: 'GRENADES',    items: ['he', 'flash', 'smoke', 'molotov'] },
  { id: 'upgrades', key: '8', icon: '⚡', label: 'UPGRADES',    items: ['hp', 'dmg', 'speed', 'reload', 'recoil'] }
];

const skinTex = createWeaponSkinTextures();
const charTex = createCharacterTextures();
const fxTex = createEffectTextures();

const SKIN_MATS = {
  asiimov: new THREE.MeshStandardMaterial({ map: skinTex.asiimov, normalMap: skinTex.metalNormal, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.30, metalness: 0.38, envMapIntensity: 1.4 }),
  dragon:  new THREE.MeshStandardMaterial({ map: skinTex.dragon,  normalMap: skinTex.metalNormal, normalScale: new THREE.Vector2(0.65, 0.65), roughness: 0.20, metalness: 0.80, envMapIntensity: 1.75 }),
  neon:    new THREE.MeshStandardMaterial({ map: skinTex.neon,    normalMap: skinTex.metalNormal, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.24, metalness: 0.52, emissive: 0x160a28, emissiveIntensity: 0.5, envMapIntensity: 1.5 }),
  crimson: new THREE.MeshStandardMaterial({ map: skinTex.crimson, normalMap: skinTex.metalNormal, normalScale: new THREE.Vector2(0.60, 0.60), roughness: 0.26, metalness: 0.58, envMapIntensity: 1.55 })
};

const MAT = {
  darkMetal:  new THREE.MeshStandardMaterial({ map: skinTex.brushedMetal, normalMap: skinTex.metalNormal, normalScale: new THREE.Vector2(0.85, 0.85), color: 0x3b434e, roughness: 0.30, metalness: 0.82, envMapIntensity: 1.55 }),
  gunmetal:   new THREE.MeshStandardMaterial({ map: skinTex.brushedMetal, normalMap: skinTex.metalNormal, normalScale: new THREE.Vector2(0.85, 0.85), color: 0x262c34, roughness: 0.26, metalness: 0.88, envMapIntensity: 1.65 }),
  steel:      new THREE.MeshStandardMaterial({ map: skinTex.brushedMetal, normalMap: skinTex.metalNormal, normalScale: new THREE.Vector2(0.75, 0.75), color: 0x9aa7b5, roughness: 0.18, metalness: 0.92, envMapIntensity: 1.80 }),
  chrome:     new THREE.MeshStandardMaterial({ normalMap: skinTex.metalNormal, normalScale: new THREE.Vector2(0.35, 0.35), color: 0xeaf1f8, roughness: 0.10, metalness: 0.96, envMapIntensity: 2.0 }),
  brass:      new THREE.MeshStandardMaterial({ color: 0xe5b84b, roughness: 0.18, metalness: 0.94, envMapIntensity: 1.75 }),
  copper:     new THREE.MeshStandardMaterial({ color: 0xc97336, roughness: 0.24, metalness: 0.90, envMapIntensity: 1.6 }),
  wood:       new THREE.MeshStandardMaterial({ map: skinTex.walnutWood, normalMap: skinTex.woodNormal, normalScale: new THREE.Vector2(1.0, 1.0), roughness: 0.50, metalness: 0.08, envMapIntensity: 1.1 }),
  bakelite:   new THREE.MeshStandardMaterial({ map: skinTex.walnutWood, normalMap: skinTex.woodNormal, normalScale: new THREE.Vector2(0.8, 0.8), color: 0xb65428, roughness: 0.38, metalness: 0.16, envMapIntensity: 1.2 }),
  olive:      new THREE.MeshStandardMaterial({ normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(0.45, 0.45), color: 0x4b6345, roughness: 0.44, metalness: 0.28, envMapIntensity: 1.2 }),
  tan:        new THREE.MeshStandardMaterial({ normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(0.45, 0.45), color: 0xa28f6e, roughness: 0.50, metalness: 0.18, envMapIntensity: 1.15 }),
  polymer:    new THREE.MeshStandardMaterial({ normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(0.65, 0.65), color: 0x20252c, roughness: 0.56, metalness: 0.26, envMapIntensity: 1.2 }),
  rubber:     new THREE.MeshStandardMaterial({ normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(1.15, 1.15), color: 0x15181d, roughness: 0.84, metalness: 0.08 }),
  amberMag:   new THREE.MeshStandardMaterial({ color: 0xc98a2c, roughness: 0.18, metalness: 0.14, transparent: true, opacity: 0.68 }),
  zeusYellow: new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.28, metalness: 0.32, envMapIntensity: 1.3 }),
  zeusCyan:   new THREE.MeshBasicMaterial({ color: 0x38e8ff }),
  glove:      new THREE.MeshStandardMaterial({ normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(0.75, 0.75), color: 0x222c3a, roughness: 0.82, metalness: 0.10 }),
  glovePalm:  new THREE.MeshStandardMaterial({ normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(0.90, 0.90), color: 0x2e3b4c, roughness: 0.88, metalness: 0.05 }),
  tGlove:     new THREE.MeshStandardMaterial({ normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(0.75, 0.75), color: 0x4f3a25, roughness: 0.84, metalness: 0.06 }),
  tGlovePalm: new THREE.MeshStandardMaterial({ normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(0.90, 0.90), color: 0x6b5034, roughness: 0.88, metalness: 0.05 }),
  knuckle:    new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.30, metalness: 0.60, envMapIntensity: 1.4 }),
  ctSleeve:   new THREE.MeshStandardMaterial({ map: charTex.ctCamo, normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.82, metalness: 0.06 }),
  tSleeve:    new THREE.MeshStandardMaterial({ map: charTex.tCamo, normalMap: skinTex.gripNormal, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.84, metalness: 0.05 }),
  watchFace:  new THREE.MeshBasicMaterial({ color: 0x26e68a }),
  tritium:    new THREE.MeshBasicMaterial({ color: 0x4eff7b }),
  fiberRed:   new THREE.MeshBasicMaterial({ color: 0xff3030 }),
  blade:      new THREE.MeshStandardMaterial({ normalMap: skinTex.metalNormal, normalScale: new THREE.Vector2(0.30, 0.30), color: 0xeaf2fa, roughness: 0.09, metalness: 0.98, envMapIntensity: 2.1 }),
  scopeGlass: new THREE.MeshStandardMaterial({ color: 0x2e94ea, roughness: 0.05, metalness: 0.96, emissive: 0x0a2e52 }),
  redDot:     new THREE.MeshBasicMaterial({ color: 0xff3b3b }),
  muzzle:     new THREE.MeshBasicMaterial({ color: 0xffdc78, transparent: true, opacity: 0.94, side: THREE.DoubleSide }),
  muzzleCore: new THREE.MeshBasicMaterial({ color: 0xfff8de, transparent: true, opacity: 0.98, side: THREE.DoubleSide })
};

function part(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
}

// Smoothly Rounded & Beveled 3D Geometry Helper so EVERY gun receiver, slide, stock & grip looks organically rounded & real!
function roundedBox(w, h, d, radius = null, curveSegs = 4) {
  const b = Math.min(w, h, d) * 0.16;
  const r = Math.min(radius !== null ? radius : Math.min(w, h) * 0.28, w * 0.44, h * 0.44);
  const hw = Math.max(0.001, w / 2 - b);
  const hh = Math.max(0.001, h / 2 - b);
  const rr = Math.min(r, hw * 0.9, hh * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + rr, -hh);
  s.lineTo(hw - rr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  s.lineTo(hw, hh - rr);
  s.quadraticCurveTo(hw, hh, hw - rr, hh);
  s.lineTo(-hw + rr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  s.lineTo(-hw, -hh + rr);
  s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
  const depth = Math.max(0.002, d - b * 2);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: curveSegs,
    curveSegments: curveSegs
  });
  geo.center();
  return geo;
}

// Sculpted Ergonomic Rounded Pistol/Rifle Grip (oval capsule contour instead of sharp box!)
function ergoGrip(w, h, d) {
  const geo = new THREE.CapsuleGeometry(Math.max(w, d) * 0.44, Math.max(0.01, h - Math.max(w, d) * 0.85), 6, 14);
  geo.scale(w / Math.max(w, d), 1.0, d / Math.max(w, d));
  return geo;
}

// Reusable Picatinny Rail strip with machined teeth
function addPicatinnyRail(parent, x, y, zStart, zEnd, width = 0.022, height = 0.007, teethCount = 10) {
  const len = Math.abs(zEnd - zStart);
  const zMid = (zStart + zEnd) * 0.5;
  parent.add(part(new THREE.BoxGeometry(width, height * 0.65, len), MAT.gunmetal, x, y, zMid));
  const toothGeo = new THREE.BoxGeometry(width * 1.08, height * 0.75, (len / teethCount) * 0.52);
  for (let i = 0; i < teethCount; i++) {
    const tz = zStart + ((i + 0.5) / teethCount) * (zEnd - zStart);
    parent.add(part(toothGeo, MAT.darkMetal, x, y + height * 0.45, tz));
  }
}

// Reusable trigger guard + curved trigger
function addTriggerGroup(parent, x, y, z) {
  parent.add(part(new THREE.BoxGeometry(0.010, 0.005, 0.056), MAT.gunmetal, x, y - 0.024, z));
  parent.add(part(new THREE.BoxGeometry(0.010, 0.028, 0.005), MAT.gunmetal, x, y - 0.010, z - 0.026, 0.25));
  parent.add(part(new THREE.BoxGeometry(0.006, 0.022, 0.007), MAT.steel, x, y - 0.008, z - 0.002, 0.35));
}

// Reusable sculpted brass cartridge sitting at top of removable magazine
function addBrassTopRound(magGroup, x, y, z, scale = 1.0) {
  magGroup.add(part(new THREE.CylinderGeometry(0.0045 * scale, 0.0048 * scale, 0.036 * scale, 8), MAT.brass, x, y, z + 0.004 * scale, Math.PI / 2));
  magGroup.add(part(new THREE.ConeGeometry(0.0044 * scale, 0.014 * scale, 8), MAT.copper, x, y, z - 0.020 * scale, -Math.PI / 2));
}

// Detailed Sculpted Rounded 1st-Person Right Firing Hand & Forearm (Team-matched CT Police Blue vs T Desert-Tan!)
function buildRightHand(isPistol = false, team = 'CT') {
  const g = new THREE.Group();
  const isCT = team === 'CT';
  const gloveMat = isCT ? MAT.glove : MAT.tGlove;
  const palmMat  = isCT ? MAT.glovePalm : MAT.tGlovePalm;
  const sleeveMat = isCT ? MAT.ctSleeve : MAT.tSleeve;
  const gy = isPistol ? -0.072 : -0.088;
  const gz = isPistol ? 0.038 : 0.068;
  g.add(part(roundedBox(0.066, 0.066, 0.088, 0.022), gloveMat, 0.006, gy, gz, 0.20));
  g.add(part(roundedBox(0.068, 0.016, 0.044, 0.008), MAT.knuckle, 0.006, gy + 0.033, gz - 0.010, 0.20));
  for (let i = 0; i < 3; i++) {
    g.add(part(new THREE.CapsuleGeometry(0.0085, 0.034, 5, 10), palmMat, -0.002, gy - 0.008 - i * 0.016, gz - 0.046, 0.15, 0, Math.PI / 2));
  }
  g.add(part(new THREE.CapsuleGeometry(0.008, 0.038, 5, 10), gloveMat, 0.024, gy + 0.014, gz - 0.052, Math.PI / 2 + 0.08));
  g.add(part(new THREE.CapsuleGeometry(0.0095, 0.038, 5, 10), gloveMat, -0.028, gy + 0.024, gz - 0.028, Math.PI / 2 - 0.15, 0.25));
  g.add(part(new THREE.CylinderGeometry(0.040, 0.043, 0.045, 16), MAT.knuckle, 0.022, gy - 0.022, gz + 0.058, Math.PI / 2 + 0.26, 0, 0.16));
  g.add(part(new THREE.CylinderGeometry(0.045, 0.056, 0.28, 18), sleeveMat, 0.056, gy - 0.072, gz + 0.195, Math.PI / 2 + 0.28, 0, 0.22));
  return g;
}

// Independently Rigged Sculpted Rounded 1st-Person Left Support Hand (Team-matched CT Police Blue vs T Desert-Tan!)
function buildLeftHand(withWatch = true, team = 'CT') {
  const g = new THREE.Group();
  const isCT = team === 'CT';
  const gloveMat = isCT ? MAT.glove : MAT.tGlove;
  const palmMat  = isCT ? MAT.glovePalm : MAT.tGlovePalm;
  const sleeveMat = isCT ? MAT.ctSleeve : MAT.tSleeve;
  g.add(part(roundedBox(0.068, 0.050, 0.090, 0.020), gloveMat, 0, 0, 0));
  g.add(part(roundedBox(0.018, 0.034, 0.054, 0.008), MAT.knuckle, -0.033, 0.004, -0.006));
  for (let i = 0; i < 4; i++) {
    g.add(part(new THREE.CapsuleGeometry(0.0085, 0.024, 5, 10), palmMat, 0.028, 0.020, -0.032 + i * 0.021, 0, 0, -0.25));
  }
  g.add(part(new THREE.CapsuleGeometry(0.0095, 0.040, 5, 10), gloveMat, -0.022, 0.028, -0.022, Math.PI / 2 - 0.15, -0.22));
  g.add(part(new THREE.CylinderGeometry(0.038, 0.041, 0.040, 16), MAT.knuckle, -0.032, -0.022, 0.055, 0.42, 0.52, 0.2));
  if (withWatch) {
    g.add(part(new THREE.CylinderGeometry(0.021, 0.021, 0.012, 16), MAT.knuckle, -0.042, 0.004, 0.052, 0.2, 0.45, 0.72));
    g.add(part(new THREE.CylinderGeometry(0.015, 0.015, 0.014, 16), MAT.watchFace, -0.043, 0.005, 0.052, 0.2, 0.45, 0.72));
  }
  g.add(part(new THREE.CylinderGeometry(0.044, 0.054, 0.30, 18), sleeveMat, -0.115, -0.088, 0.165, 1.18, 0.56, 0.32));
  return g;
}

export function createWeaponViewmodel(weaponId, skinId = 'default', forDrop = false, knifeId = 'karambit', team = 'CT') {
  const root = new THREE.Group();
  const gun = new THREE.Group();
  root.add(gun);

  const skinMat = skinId !== 'default' && SKIN_MATS[skinId] ? SKIN_MATS[skinId] : null;
  const wDef = WEAPONS[weaponId] || WEAPONS.m4a1s;
  const isPistol = wDef.slot === 2 && !wDef.isZeus;
  const isMelee = !!wDef.isMelee;
  let butterflyHandles = null;

  // Rigged moving sub-assemblies for true mechanical reload & live blowback!
  const magGroup = new THREE.Group();
  const boltGroup = new THREE.Group();
  gun.add(magGroup, boltGroup);

  let magOutOffset = new THREE.Vector3(0, -0.26, 0.04);
  let boltPullOffset = new THREE.Vector3(0, 0, 0.075);
  let boltType = 'bolt'; // 'bolt' | 'slide' | 'sniper' | 'pump' | 'none'
  let hasMag = true;

  let leftHandRestPos = new THREE.Vector3(-0.02, -0.058, -0.30);
  let leftHandRestRot = new THREE.Euler(0, 0, 0);
  let leftHandMagPos  = new THREE.Vector3(-0.025, -0.15, -0.15);
  let leftHandBoltPos = new THREE.Vector3(-0.045, 0.022, -0.04);

  let muzzleZ = -0.5;
  let muzzleY = 0.02;

  // ======================== AK-47 ========================
  if (weaponId === 'ak47') {
    const bodyMat = skinMat || MAT.darkMetal;
    const trimMat = skinMat || MAT.wood;
    const magMat  = skinMat || MAT.bakelite;

    // Sculpted Rounded Stamped Steel Receiver + Domed Cylindrical Ribbed Dust Cover!
    gun.add(part(roundedBox(0.052, 0.068, 0.34, 0.012), bodyMat, 0, -0.004, -0.04));
    const dustCover = part(new THREE.CylinderGeometry(0.023, 0.024, 0.29, 18), MAT.gunmetal, 0, 0.028, -0.02, Math.PI / 2);
    dustCover.scale.set(1.0, 1.0, 0.68);
    gun.add(dustCover);
    for (let i = 0; i < 4; i++) {
      gun.add(part(new THREE.TorusGeometry(0.022, 0.0025, 6, 14, Math.PI), MAT.steel, 0, 0.034, -0.10 + i * 0.05, 0, 0, 0));
    }
    // Recessed ejection port + selector lever
    gun.add(part(roundedBox(0.008, 0.024, 0.105, 0.003), MAT.rubber, 0.025, 0.016, -0.08));
    gun.add(part(roundedBox(0.008, 0.014, 0.085, 0.003), MAT.steel, 0.029, -0.010, -0.04, 0.08));
    // Rear tangent sight leaf with glowing tritium notches
    gun.add(part(roundedBox(0.026, 0.018, 0.060, 0.005), MAT.gunmetal, 0, 0.044, -0.19));
    gun.add(part(new THREE.SphereGeometry(0.0032, 8, 8), MAT.tritium, -0.009, 0.054, -0.16));
    gun.add(part(new THREE.SphereGeometry(0.0032, 8, 8), MAT.tritium,  0.009, 0.054, -0.16));

    // Rounded Sculpted Walnut Upper & Lower Handguard (cylindrical real AK wood curve!)
    const akLowerHg = part(new THREE.CylinderGeometry(0.027, 0.029, 0.24, 18), trimMat, 0, -0.010, -0.33, Math.PI / 2);
    akLowerHg.scale.set(1.02, 1.0, 0.80);
    gun.add(akLowerHg);
    const akUpperHg = part(new THREE.CylinderGeometry(0.020, 0.021, 0.21, 16), trimMat, 0, 0.028, -0.33, Math.PI / 2);
    gun.add(akUpperHg);
    gun.add(part(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 16), MAT.gunmetal, 0, 0.006, -0.44, Math.PI / 2));

    // Gas tube, gas block, high-segment barrel, hooded front sight & slant compensator
    gun.add(part(new THREE.CylinderGeometry(0.010, 0.010, 0.26, 16), MAT.gunmetal, 0, 0.036, -0.39, Math.PI / 2));
    gun.add(part(roundedBox(0.022, 0.042, 0.026, 0.006), MAT.gunmetal, 0, 0.022, -0.52));
    gun.add(part(new THREE.CylinderGeometry(0.011, 0.012, 0.46, 20), MAT.steel, 0, 0.008, -0.55, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.004, 0.004, 0.34, 10), MAT.gunmetal, 0, -0.010, -0.55, Math.PI / 2));
    gun.add(part(roundedBox(0.014, 0.050, 0.022, 0.004), MAT.gunmetal, 0, 0.036, -0.71));
    gun.add(part(new THREE.TorusGeometry(0.014, 0.003, 8, 18), MAT.gunmetal, 0, 0.054, -0.71));
    gun.add(part(new THREE.CylinderGeometry(0.014, 0.013, 0.055, 16), MAT.darkMetal, 0, 0.008, -0.79, Math.PI / 2));

    // Smooth Rounded Walnut Buttstock + Ergonomic Contoured Grip + Trigger
    gun.add(part(roundedBox(0.044, 0.088, 0.27, 0.016), trimMat, 0, -0.030, 0.25, -0.11));
    gun.add(part(roundedBox(0.046, 0.092, 0.014, 0.014), MAT.gunmetal, 0, -0.044, 0.38, -0.11));
    gun.add(part(ergoGrip(0.038, 0.120, 0.048), trimMat, 0, -0.086, 0.055, -0.26));
    addTriggerGroup(gun, 0, -0.042, -0.015);

    // Animated Chrome Bolt Carrier & Charging Handle (recoil blowback + reload rack!)
    boltGroup.position.set(0.026, 0.017, -0.09);
    boltGroup.add(part(roundedBox(0.012, 0.018, 0.092, 0.004), MAT.chrome, 0, 0, 0));
    boltGroup.add(part(new THREE.CylinderGeometry(0.005, 0.006, 0.034, 12), MAT.chrome, 0.016, 0.002, -0.024, 0, 0, Math.PI / 2));
    boltPullOffset.set(0, 0, 0.095);

    // Iconic Curved Rounded Ribbed AK-47 Bakelite Banana Magazine
    magGroup.position.set(0, -0.048, -0.155);
    magGroup.add(part(roundedBox(0.034, 0.135, 0.066, 0.010), magMat, 0, -0.055, -0.012, 0.24));
    magGroup.add(part(roundedBox(0.032, 0.115, 0.062, 0.010), magMat, 0, -0.155, -0.054, 0.46));
    magGroup.add(part(roundedBox(0.036, 0.012, 0.068, 0.005), MAT.gunmetal, 0, -0.205, -0.082, 0.46));
    for (let r = 0; r < 3; r++) {
      magGroup.add(part(roundedBox(0.037, 0.007, 0.064, 0.003), MAT.darkMetal, 0, -0.045 - r * 0.042, -0.010 - r * 0.012, 0.28));
    }
    addBrassTopRound(magGroup, 0, 0.014, -0.002, 1.05);
    magOutOffset.set(0, -0.27, -0.06);

    leftHandRestPos.set(-0.020, -0.052, -0.33);
    leftHandMagPos.set(-0.022, -0.17, -0.18);
    leftHandBoltPos.set(0.032, 0.022, -0.11);
    muzzleZ = -0.84; muzzleY = 0.008;

  // ======================== M4A1-S / M4A4 / FAMAS / AUG ========================
  } else if (weaponId === 'm4a4' || weaponId === 'm4a1s' || weaponId === 'famas' || weaponId === 'aug') {
    const isAug = weaponId === 'aug';
    const isFamas = weaponId === 'famas';
    const isM4S = weaponId === 'm4a1s';
    const bodyMat = skinMat || (isAug ? MAT.olive : MAT.polymer);
    const railMat = skinMat || MAT.darkMetal;

    // Sculpted Rounded Upper & Lower Receiver + Cylindrical Upper Tube!
    gun.add(part(roundedBox(0.054, 0.078, isAug ? 0.46 : 0.30, 0.015), bodyMat, 0, 0, -0.04));
    gun.add(part(new THREE.CylinderGeometry(0.024, 0.024, 0.26, 18), MAT.gunmetal, 0, 0.028, -0.04, Math.PI / 2));
    // Brass deflector + cylindrical forward assist + ejection port cutout
    gun.add(part(new THREE.CylinderGeometry(0.007, 0.008, 0.028, 12), MAT.gunmetal, 0.030, 0.012, 0.025, Math.PI / 2));
    gun.add(part(roundedBox(0.008, 0.022, 0.095, 0.003), MAT.rubber, 0.026, 0.016, -0.06));
    addTriggerGroup(gun, 0, -0.044, -0.005);
    gun.add(part(ergoGrip(0.038, 0.115, 0.048), MAT.rubber, 0, -0.086, 0.052, -0.24));

    // True Tubular Rounded Tactical Barrel Handguard with Ribbed Grip Rings & Picatinny Rail!
    gun.add(part(new THREE.CylinderGeometry(0.028, 0.031, 0.28, 20), railMat, 0, 0.006, -0.33, Math.PI / 2));
    addPicatinnyRail(gun, 0, 0.038, -0.45, -0.19, 0.022, 0.007, 10);
    for (let v = 0; v < 5; v++) {
      gun.add(part(new THREE.TorusGeometry(0.030, 0.0028, 8, 20), MAT.rubber, 0, 0.006, -0.23 - v * 0.048));
    }

    // High-Segment Precision Barrel + Baffled Cylindrical M4A1-S Suppressor!
    gun.add(part(new THREE.CylinderGeometry(0.011, 0.012, 0.32, 20), MAT.steel, 0, 0.008, -0.57, Math.PI / 2));
    if (isM4S) {
      gun.add(part(new THREE.CylinderGeometry(0.021, 0.021, 0.30, 22), MAT.gunmetal, 0, 0.008, -0.78, Math.PI / 2));
      gun.add(part(new THREE.CylinderGeometry(0.023, 0.023, 0.034, 22), MAT.darkMetal, 0, 0.008, -0.64, Math.PI / 2));
      gun.add(part(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 22), MAT.steel, 0, 0.008, -0.92, Math.PI / 2));
    } else {
      gun.add(part(new THREE.CylinderGeometry(0.015, 0.014, 0.065, 18), MAT.gunmetal, 0, 0.008, -0.74, Math.PI / 2));
      if (!isAug && !isFamas) {
        gun.add(part(roundedBox(0.014, 0.056, 0.026, 0.004), MAT.gunmetal, 0, 0.040, -0.52));
      }
    }

    if (isAug) {
      // Integrated AUG Optical Scope with adjustment turrets & blue sapphire lens + folding vertical grip
      addPicatinnyRail(gun, 0, 0.046, -0.22, 0.06, 0.022, 0.007, 9);
      gun.add(part(new THREE.CylinderGeometry(0.020, 0.020, 0.24, 12), MAT.gunmetal, 0, 0.082, -0.08, Math.PI / 2));
      gun.add(part(new THREE.CylinderGeometry(0.024, 0.021, 0.05, 12), MAT.darkMetal, 0, 0.082, -0.21, Math.PI / 2));
      gun.add(part(new THREE.CylinderGeometry(0.017, 0.017, 0.010, 12), MAT.scopeGlass, 0, 0.082, 0.04, Math.PI / 2));
      gun.add(part(new THREE.CylinderGeometry(0.008, 0.008, 0.016, 8), MAT.steel, 0, 0.104, -0.08));
      gun.add(part(new THREE.CylinderGeometry(0.014, 0.014, 0.11, 10), MAT.polymer, 0, -0.070, -0.34, 0.14));
      // Bullpup rear waffle magazine
      magGroup.position.set(0, -0.045, 0.14);
      magGroup.add(part(new THREE.BoxGeometry(0.036, 0.165, 0.062), MAT.amberMag, 0, -0.082, 0.008, 0.08));
      magGroup.add(part(new THREE.BoxGeometry(0.038, 0.012, 0.066), MAT.polymer, 0, -0.165, 0.014, 0.08));
      addBrassTopRound(magGroup, 0, 0.006, 0, 0.95);
      leftHandMagPos.set(-0.025, -0.14, 0.14);
    } else if (isFamas) {
      // Iconic FAMAS tall carry handle + front/rear sight posts + bullpup rear steel mag
      gun.add(part(new THREE.BoxGeometry(0.028, 0.016, 0.34), MAT.gunmetal, 0, 0.088, -0.09));
      gun.add(part(new THREE.BoxGeometry(0.026, 0.052, 0.028), MAT.gunmetal, 0, 0.060, 0.06));
      gun.add(part(new THREE.BoxGeometry(0.026, 0.052, 0.028), MAT.gunmetal, 0, 0.060, -0.24));
      gun.add(part(new THREE.BoxGeometry(0.005, 0.005, 0.005), MAT.tritium, -0.008, 0.098, 0.06));
      gun.add(part(new THREE.BoxGeometry(0.005, 0.005, 0.005), MAT.tritium,  0.008, 0.098, 0.06));
      magGroup.position.set(0, -0.045, 0.13);
      magGroup.add(part(new THREE.BoxGeometry(0.034, 0.165, 0.058), MAT.steel, 0, -0.082, 0));
      addBrassTopRound(magGroup, 0, 0.006, 0, 0.95);
      leftHandMagPos.set(-0.025, -0.14, 0.13);
    } else {
      // Rounded Tubular Tactical Red-Dot Reflex Optic (Aimpoint / EOTech curved hood + round sapphire lens!)
      addPicatinnyRail(gun, 0, 0.046, -0.16, 0.06, 0.022, 0.007, 8);
      gun.add(part(roundedBox(0.034, 0.018, 0.088, 0.006), MAT.gunmetal, 0, 0.058, -0.06));
      gun.add(part(new THREE.CylinderGeometry(0.021, 0.021, 0.095, 20, 1, true), MAT.darkMetal, 0, 0.084, -0.06, Math.PI / 2));
      gun.add(part(new THREE.TorusGeometry(0.021, 0.0032, 8, 20), MAT.gunmetal, 0, 0.084, -0.014));
      gun.add(part(new THREE.TorusGeometry(0.021, 0.0032, 8, 20), MAT.gunmetal, 0, 0.084, -0.106));
      gun.add(part(new THREE.CircleGeometry(0.018, 18), MAT.scopeGlass, 0, 0.084, -0.065));
      gun.add(part(new THREE.SphereGeometry(0.0034, 10, 10), MAT.redDot, 0, 0.084, -0.055));

      // Detachable Rounded STANAG Magazine with brass top round
      magGroup.position.set(0, -0.044, -0.135);
      magGroup.add(part(roundedBox(0.034, 0.185, 0.064, 0.009), skinMat || MAT.darkMetal, 0, -0.085, -0.008, 0.10));
      magGroup.add(part(roundedBox(0.038, 0.014, 0.068, 0.005), MAT.rubber, 0, -0.175, -0.018, 0.10));
      for (let r = 0; r < 3; r++) {
        magGroup.add(part(roundedBox(0.037, 0.008, 0.056, 0.003), MAT.steel, 0, -0.05 - r * 0.042, -0.004 - r * 0.004, 0.10));
      }
      addBrassTopRound(magGroup, 0, 0.008, -0.002, 0.95);
      leftHandMagPos.set(-0.024, -0.16, -0.14);
    }

    // Smooth Buffer Tube + Contoured Rounded Crane Buttstock + Rubber Buttpad
    gun.add(part(new THREE.CylinderGeometry(0.020, 0.020, 0.20, 18), MAT.gunmetal, 0, 0.008, 0.17, Math.PI / 2));
    gun.add(part(roundedBox(0.048, 0.095, 0.18, 0.018), bodyMat, 0, -0.016, 0.23));
    gun.add(part(roundedBox(0.050, 0.098, 0.020, 0.016), MAT.rubber, 0, -0.016, 0.32));

    // Animated Bolt Carrier + Charging Handle
    boltGroup.position.set(0.024, 0.016, -0.06);
    boltGroup.add(part(new THREE.BoxGeometry(0.010, 0.018, 0.088), MAT.steel, 0, 0, 0));
    boltGroup.add(part(new THREE.BoxGeometry(0.048, 0.010, 0.016), MAT.gunmetal, -0.024, 0.022, 0.135)); // rear T-handle
    boltPullOffset.set(0, 0, 0.085);

    leftHandRestPos.set(-0.020, -0.052, -0.32);
    leftHandBoltPos.set(-0.032, 0.038, 0.04);
    muzzleZ = isM4S ? -0.96 : -0.78; muzzleY = 0.008;

  // ======================== AWP / SSG 08 SCOUT / SCAR-20 AUTO-SNIPER ========================
  } else if (weaponId === 'awp' || weaponId === 'scout' || weaponId === 'scar20') {
    const isScout = weaponId === 'scout';
    const isScar = weaponId === 'scar20';
    const chassisMat = skinMat || (isScar ? MAT.tan : isScout ? MAT.tan : MAT.olive);

    // Sculpted Rounded Sniper Chassis + Contoured Cheek Rest + Rubber Buttpad
    gun.add(part(roundedBox(isScout ? 0.048 : 0.060, 0.072, 0.56, 0.018), chassisMat, 0, -0.012, -0.13));
    gun.add(part(roundedBox(0.052, 0.096, 0.27, 0.018), chassisMat, 0, -0.026, 0.25));
    gun.add(part(roundedBox(0.044, 0.026, 0.13, 0.010), MAT.rubber, 0, 0.030, 0.23));
    gun.add(part(roundedBox(0.054, 0.100, 0.022, 0.014), MAT.rubber, 0, -0.026, 0.39));
    addTriggerGroup(gun, 0, -0.048, 0.02);

    // High-Segment Heavy Fluted Barrel + Muzzle Brake + Twin Bipod Legs
    gun.add(part(new THREE.CylinderGeometry(0.013, 0.016, 0.58, 20), MAT.gunmetal, 0, 0.016, -0.64, Math.PI / 2));
    if (!isScout) {
      gun.add(part(roundedBox(0.038, 0.032, 0.090, 0.010), MAT.steel, 0, 0.016, -0.95));
      gun.add(part(roundedBox(0.042, 0.014, 0.018, 0.004), MAT.rubber, 0, 0.016, -0.93));
      gun.add(part(roundedBox(0.042, 0.014, 0.018, 0.004), MAT.rubber, 0, 0.016, -0.97));
    } else {
      gun.add(part(new THREE.CylinderGeometry(0.016, 0.015, 0.05, 18), MAT.steel, 0, 0.016, -0.94, Math.PI / 2));
    }
    gun.add(part(new THREE.CylinderGeometry(0.007, 0.007, 0.22, 12), MAT.gunmetal, -0.024, -0.046, -0.52, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.007, 0.007, 0.22, 12), MAT.gunmetal,  0.024, -0.046, -0.52, Math.PI / 2));

    // Smooth Multi-Ring Telescopic Sniper Scope (22-segment cylinders!)
    addPicatinnyRail(gun, 0, 0.032, -0.26, 0.02, 0.024, 0.007, 10);
    gun.add(part(new THREE.TorusGeometry(0.022, 0.004, 8, 20), MAT.steel, 0, 0.088, -0.04));
    gun.add(part(new THREE.TorusGeometry(0.022, 0.004, 8, 20), MAT.steel, 0, 0.088, -0.20));
    gun.add(part(roundedBox(0.022, 0.040, 0.024, 0.005), MAT.steel, 0, 0.056, -0.04));
    gun.add(part(roundedBox(0.022, 0.040, 0.024, 0.005), MAT.steel, 0, 0.056, -0.20));
    gun.add(part(new THREE.CylinderGeometry(0.019, 0.019, 0.32, 22), MAT.gunmetal, 0, 0.088, -0.12, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.029, 0.020, 0.10, 22), MAT.darkMetal, 0, 0.088, -0.32, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.022, 0.020, 0.055, 22), MAT.darkMetal, 0, 0.088, 0.04, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.019, 0.019, 0.008, 22), MAT.scopeGlass, 0, 0.088, 0.068, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.010, 0.010, 0.022, 10), MAT.steel, 0, 0.114, -0.12)); // elevation turret
    gun.add(part(new THREE.CylinderGeometry(0.009, 0.009, 0.020, 10), MAT.steel, 0.024, 0.088, -0.12, 0, 0, Math.PI / 2)); // windage turret

    // Animated Chrome Sniper Bolt Handle & Knob (rotates up + pulls back after EVERY shot & reload!)
    boltType = 'sniper';
    boltGroup.position.set(0.022, 0.020, -0.02);
    boltGroup.add(part(new THREE.CylinderGeometry(0.011, 0.011, 0.095, 10), MAT.chrome, -0.020, 0, 0, Math.PI / 2));
    boltGroup.add(part(new THREE.CylinderGeometry(0.005, 0.005, 0.048, 8), MAT.chrome, 0.018, -0.012, 0.028, 0, 0, 1.15));
    boltGroup.add(part(new THREE.SphereGeometry(0.013, 10, 10), MAT.gunmetal, 0.040, -0.024, 0.028));
    boltPullOffset.set(0, 0, 0.105);

    // Detachable Box Magazine
    magGroup.position.set(0, -0.048, -0.13);
    magGroup.add(part(new THREE.BoxGeometry(0.036, 0.120, 0.088), MAT.gunmetal, 0, -0.058, 0));
    magGroup.add(part(new THREE.BoxGeometry(0.040, 0.012, 0.094), MAT.rubber, 0, -0.118, 0));
    addBrassTopRound(magGroup, 0, 0.006, 0, 1.25);

    leftHandRestPos.set(-0.020, -0.056, -0.36);
    leftHandMagPos.set(-0.024, -0.14, -0.14);
    leftHandBoltPos.set(0.045, 0.028, 0.02);
    muzzleZ = -1.01; muzzleY = 0.016;

  // ======================== NOVA / XM1014 AUTO SHOTGUN ========================
  } else if (weaponId === 'nova' || weaponId === 'xm1014') {
    const isAutoShot = weaponId === 'xm1014';
    const bodyMat = skinMat || (isAutoShot ? MAT.darkMetal : MAT.gunmetal);
    // Rounded Sculpted Shotgun Receiver + Contoured Walnut Stock + High-Segment Fluted Barrel!
    gun.add(part(roundedBox(0.056, 0.072, 0.34, 0.020), bodyMat, 0, 0, -0.05));
    gun.add(part(roundedBox(0.008, 0.022, 0.085, 0.004), MAT.steel, 0.027, 0.010, -0.08));
    gun.add(part(roundedBox(0.046, 0.088, 0.28, 0.018), MAT.wood, 0, -0.030, 0.23, -0.12));
    gun.add(part(roundedBox(0.048, 0.092, 0.020, 0.016), MAT.rubber, 0, -0.045, 0.37, -0.12));
    addTriggerGroup(gun, 0, -0.042, 0.02);

    gun.add(part(new THREE.CylinderGeometry(0.016, 0.016, 0.58, 20), MAT.steel, 0, 0.022, -0.49, Math.PI / 2));
    gun.add(part(roundedBox(0.010, 0.009, 0.54, 0.003), MAT.gunmetal, 0, 0.040, -0.48));
    gun.add(part(new THREE.SphereGeometry(0.005, 12, 12), MAT.fiberRed, 0, 0.048, -0.76));
    gun.add(part(new THREE.CylinderGeometry(0.014, 0.014, 0.50, 20), MAT.darkMetal, 0, -0.010, -0.45, Math.PI / 2));

    // Animated Ribbed Cylindrical Walnut Pump Forend (20-segment smooth curve!)
    boltType = 'pump';
    boltGroup.position.set(0, -0.014, -0.38);
    boltGroup.add(part(new THREE.CylinderGeometry(0.028, 0.028, 0.21, 20), skinMat || MAT.wood, 0, 0, 0, Math.PI / 2));
    for (let r = 0; r < 6; r++) {
      boltGroup.add(part(new THREE.TorusGeometry(0.028, 0.0028, 8, 18), MAT.rubber, 0, 0, -0.075 + r * 0.030));
    }
    boltPullOffset.set(0, 0, 0.11);

    // 12-gauge Red Shotgun Shell visible during bottom-port reload!
    magGroup.position.set(0, -0.042, -0.12);
    magGroup.add(part(new THREE.CylinderGeometry(0.011, 0.011, 0.056, 10), MAT.fiberRed, 0, -0.012, 0, Math.PI / 2));
    magGroup.add(part(new THREE.CylinderGeometry(0.0115, 0.0115, 0.016, 10), MAT.brass, 0, -0.012, 0.032, Math.PI / 2));
    magOutOffset.set(-0.04, -0.22, 0.05);

    leftHandRestPos.set(-0.018, -0.052, -0.38);
    leftHandMagPos.set(-0.020, -0.095, -0.12);
    leftHandBoltPos.set(-0.018, -0.052, -0.38);
    muzzleZ = -0.80; muzzleY = 0.022;

  // ======================== NEGEV LMG ========================
  } else if (weaponId === 'negev') {
    const bodyMat = skinMat || MAT.gunmetal;
    // Heavy Rounded LMG Receiver + Cylindrical Heat Shroud + Rounded Ammo Drum!
    gun.add(part(roundedBox(0.088, 0.102, 0.46, 0.022), bodyMat, 0, 0.010, -0.10));
    addPicatinnyRail(gun, 0, 0.066, -0.28, 0.04, 0.026, 0.008, 11);
    gun.add(part(new THREE.CylinderGeometry(0.020, 0.020, 0.48, 20), MAT.steel, 0, 0.020, -0.54, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.032, 0.032, 0.30, 20), MAT.darkMetal, 0, 0.020, -0.45, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.022, 0.018, 0.065, 18), MAT.gunmetal, 0, 0.020, -0.79, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.009, 0.009, 0.28, 12), MAT.gunmetal, -0.036, -0.042, -0.48, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.009, 0.009, 0.28, 12), MAT.gunmetal,  0.036, -0.042, -0.48, Math.PI / 2));
    gun.add(part(roundedBox(0.056, 0.094, 0.24, 0.018), MAT.polymer, 0, -0.010, 0.22));
    addTriggerGroup(gun, 0, -0.048, 0.01);

    magGroup.position.set(-0.028, -0.055, -0.14);
    magGroup.add(part(new THREE.CylinderGeometry(0.068, 0.068, 0.138, 20), skinMat || MAT.olive, 0, -0.072, 0, Math.PI / 2));
    magGroup.add(part(roundedBox(0.118, 0.022, 0.138, 0.008), MAT.gunmetal, 0, -0.004, 0));
    for (let b = 0; b < 6; b++) {
      magGroup.add(part(new THREE.CylinderGeometry(0.0055, 0.0055, 0.045, 8), MAT.brass, -0.025 + b * 0.012, 0.022 + b * 0.008, 0.015, Math.PI / 2));
    }
    magOutOffset.set(-0.18, -0.22, 0.04);

    boltGroup.position.set(0.048, 0.024, -0.10);
    boltGroup.add(part(new THREE.BoxGeometry(0.022, 0.018, 0.032), MAT.chrome, 0, 0, 0));
    boltPullOffset.set(0, 0, 0.095);

    leftHandRestPos.set(-0.032, -0.060, -0.35);
    leftHandMagPos.set(-0.085, -0.14, -0.14);
    leftHandBoltPos.set(0.052, 0.028, -0.10);
    muzzleZ = -0.84; muzzleY = 0.02;

  // ======================== MP9 / MP5-SD / KRISS VECTOR / P90 ========================
  } else if (weaponId === 'mp9' || weaponId === 'p90' || weaponId === 'mp5sd' || weaponId === 'vector') {
    const isP90 = weaponId === 'p90';
    const isMp5 = weaponId === 'mp5sd';
    const isVec = weaponId === 'vector';
    const bodyMat = skinMat || (isVec ? MAT.tan : MAT.polymer);
    // Sculpted Rounded Futuristic P90 / MP9 Polymer Frame!
    gun.add(part(roundedBox(0.058, 0.088, isP90 ? 0.44 : 0.31, 0.022), bodyMat, 0, 0, -0.10));
    addTriggerGroup(gun, 0, -0.042, isP90 ? -0.04 : 0.01);

    if (isP90) {
      magGroup.position.set(0, 0.056, -0.11);
      magGroup.add(part(roundedBox(0.048, 0.028, 0.30, 0.010), MAT.amberMag, 0, 0, 0));
      magGroup.add(part(roundedBox(0.050, 0.030, 0.026, 0.008), MAT.polymer, 0, 0, -0.14));
      for (let i = 0; i < 8; i++) {
        magGroup.add(part(new THREE.CylinderGeometry(0.004, 0.004, 0.038, 10), MAT.brass, 0, -0.002, -0.10 + i * 0.028, 0, 0, Math.PI / 2));
      }
      magOutOffset.set(0, 0.16, -0.05);
      gun.add(part(new THREE.CylinderGeometry(0.018, 0.018, 0.085, 18, 1, true), MAT.gunmetal, 0, 0.076, -0.26, Math.PI / 2));
      gun.add(part(new THREE.CircleGeometry(0.015, 16), MAT.scopeGlass, 0, 0.076, -0.26));
      gun.add(part(new THREE.SphereGeometry(0.0034, 10, 10), MAT.redDot, 0, 0.076, -0.25));
      gun.add(part(new THREE.CylinderGeometry(0.013, 0.013, 0.15, 18), MAT.steel, 0, 0.010, -0.37, Math.PI / 2));
      boltGroup.position.set(-0.032, 0.020, -0.25);
      boltGroup.add(part(new THREE.BoxGeometry(0.016, 0.016, 0.024), MAT.steel, 0, 0, 0));
      boltPullOffset.set(0, 0, 0.065);
      leftHandRestPos.set(-0.022, -0.050, -0.24);
      leftHandMagPos.set(-0.028, 0.075, -0.12);
      leftHandBoltPos.set(-0.036, 0.024, -0.24);
      muzzleZ = -0.46;
    } else {
      // MP9: Top Picatinny rail + micro dot + vertical foregrip + folding stock + stick mag
      addPicatinnyRail(gun, 0, 0.048, -0.24, 0.04, 0.022, 0.006, 9);
      gun.add(part(new THREE.BoxGeometry(0.034, 0.030, 0.055), MAT.gunmetal, 0, 0.066, -0.06));
      gun.add(part(new THREE.SphereGeometry(0.0032, 8, 8), MAT.redDot, 0, 0.068, -0.05));
      gun.add(part(new THREE.BoxGeometry(0.032, 0.092, 0.034), MAT.rubber, 0, -0.072, -0.21, 0.14));
      if (isMp5) {
        // Iconic Cylindrical Integrally-Suppressed MP5-SD Ribbed Barrel Shroud!
        gun.add(part(new THREE.CylinderGeometry(0.023, 0.023, 0.28, 22), MAT.gunmetal, 0, 0.010, -0.34, Math.PI / 2));
        for (let r = 0; r < 6; r++) gun.add(part(new THREE.TorusGeometry(0.0235, 0.0022, 6, 18), MAT.rubber, 0, 0.010, -0.24 - r * 0.028));
      } else if (isVec) {
        // Futuristic KRISS Vector Super-V Angled Recoil Housing!
        gun.add(part(roundedBox(0.052, 0.105, 0.13, 0.014), bodyMat, 0, -0.038, -0.17, 0.30));
        gun.add(part(new THREE.CylinderGeometry(0.017, 0.017, 0.16, 18), MAT.darkMetal, 0, 0.002, -0.32, Math.PI / 2));
      } else {
        gun.add(part(new THREE.CylinderGeometry(0.016, 0.015, 0.15, 18), MAT.steel, 0, 0.010, -0.31, Math.PI / 2));
      }
      gun.add(part(new THREE.BoxGeometry(0.014, 0.068, 0.18), MAT.gunmetal, 0.034, -0.008, 0.06)); // folded stock bar

      magGroup.position.set(0, -0.042, -0.02);
      magGroup.add(part(new THREE.BoxGeometry(0.030, 0.20, 0.042), MAT.gunmetal, 0, -0.095, 0, -0.08));
      addBrassTopRound(magGroup, 0, 0.008, 0, 0.85);

      boltGroup.position.set(0, 0.034, 0.055);
      boltGroup.add(part(new THREE.BoxGeometry(0.042, 0.012, 0.018), MAT.steel, 0, 0, 0));
      boltPullOffset.set(0, 0, 0.065);

      leftHandRestPos.set(-0.018, -0.068, -0.21);
      leftHandMagPos.set(-0.022, -0.16, -0.02);
      leftHandBoltPos.set(-0.024, 0.042, 0.06);
      muzzleZ = -0.41;
    }
    muzzleY = 0.01;

  // ======================== DESERT EAGLE .50 AE ========================
  } else if (weaponId === 'deagle') {
    const slideMat = skinMat || MAT.chrome;
    boltType = 'slide';

    // Heavy Sculpted Chamfered Desert Eagle .50 Barrel + Rounded Frame & Ergonomic Grip!
    gun.add(part(roundedBox(0.046, 0.040, 0.20, 0.012), slideMat, 0, 0.022, -0.15));
    gun.add(part(roundedBox(0.042, 0.034, 0.25, 0.010), MAT.darkMetal, 0, -0.016, -0.06));
    addPicatinnyRail(gun, 0, 0.043, -0.23, -0.08, 0.020, 0.005, 6);
    gun.add(part(ergoGrip(0.044, 0.122, 0.060), MAT.rubber, 0, -0.076, 0.042, -0.22));
    gun.add(part(roundedBox(0.012, 0.022, 0.014, 0.004), MAT.chrome, 0, 0.026, 0.074, -0.45));
    addTriggerGroup(gun, 0, -0.036, -0.015);
    gun.add(part(new THREE.CylinderGeometry(0.011, 0.011, 0.03, 18), MAT.rubber, 0, 0.020, -0.252, Math.PI / 2));

    // Reciprocating Chamfered Rounded Blowback Slide with serrations & 3-dot tritium sights!
    boltGroup.position.set(0, 0.018, -0.015);
    boltGroup.add(part(roundedBox(0.050, 0.048, 0.16, 0.014), slideMat, 0, 0, 0));
    for (let s = 0; s < 5; s++) {
      boltGroup.add(part(new THREE.BoxGeometry(0.053, 0.032, 0.004), MAT.gunmetal, 0, 0, 0.025 + s * 0.010));
    }
    boltGroup.add(part(new THREE.BoxGeometry(0.005, 0.006, 0.005), MAT.tritium, -0.011, 0.028, 0.070));
    boltGroup.add(part(new THREE.BoxGeometry(0.005, 0.006, 0.005), MAT.tritium,  0.011, 0.028, 0.070));
    gun.add(part(new THREE.BoxGeometry(0.006, 0.010, 0.008), MAT.tritium, 0, 0.046, -0.24));
    boltPullOffset.set(0, 0, 0.062);

    // Detachable .50 AE Magazine dropping out of grip!
    magGroup.position.set(0, -0.088, 0.046);
    magGroup.add(part(new THREE.BoxGeometry(0.032, 0.110, 0.046), MAT.steel, 0, -0.005, 0, -0.22));
    magGroup.add(part(new THREE.BoxGeometry(0.038, 0.012, 0.054), MAT.chrome, 0, -0.060, 0.014, -0.22));
    addBrassTopRound(magGroup, 0, 0.052, -0.012, 1.1);
    magOutOffset.set(0, -0.22, 0.06);

    leftHandRestPos.set(-0.032, -0.082, 0.028);
    leftHandMagPos.set(-0.026, -0.155, 0.052);
    leftHandBoltPos.set(-0.028, 0.022, 0.010);
    muzzleZ = -0.28; muzzleY = 0.020;

  // ======================== ZEUS x27 ========================
  } else if (weaponId === 'zeus') {
    hasMag = false;
    boltType = 'none';
    gun.add(part(new THREE.BoxGeometry(0.054, 0.064, 0.23), MAT.zeusYellow, 0, 0.014, -0.06));
    gun.add(part(new THREE.BoxGeometry(0.056, 0.022, 0.17), MAT.polymer, 0, 0.038, -0.06));
    gun.add(part(new THREE.BoxGeometry(0.042, 0.105, 0.052), MAT.rubber, 0, -0.068, 0.02, -0.24));
    gun.add(part(new THREE.BoxGeometry(0.022, 0.010, 0.014), MAT.zeusCyan, 0, 0.050, 0.02)); // status LED
    gun.add(part(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 8), MAT.chrome, -0.015, 0.014, -0.20, Math.PI / 2));
    gun.add(part(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 8), MAT.chrome,  0.015, 0.014, -0.20, Math.PI / 2));
    addTriggerGroup(gun, 0, -0.028, -0.02);
    leftHandRestPos.set(-0.032, -0.080, 0.015);
    muzzleZ = -0.24; muzzleY = 0.015;

  // ======================== R8 MAGNUM REVOLVER (SPINNING 6-SHOT CYLINDER!) ========================
  } else if (weaponId === 'revolver') {
    const revMat = skinMat || MAT.chrome;
    boltType = 'none';
    gun.add(part(roundedBox(0.034, 0.044, 0.16, 0.010), revMat, 0, 0.006, -0.04));
    gun.add(part(ergoGrip(0.038, 0.115, 0.050), MAT.wood, 0, -0.072, 0.045, -0.32));
    // Heavy Fluted Cylindrical Magnum Barrel + Underlug + Red Front Sight!
    gun.add(part(new THREE.CylinderGeometry(0.013, 0.014, 0.24, 20), revMat, 0, 0.026, -0.19, Math.PI / 2));
    gun.add(part(roundedBox(0.020, 0.022, 0.20, 0.006), MAT.gunmetal, 0, 0.006, -0.17));
    gun.add(part(new THREE.SphereGeometry(0.004, 10, 10), MAT.fiberRed, 0, 0.042, -0.29));
    // Iconic 6-Shot Fluted Revolving Cylinder (detaches sideways on reload!)
    magGroup.position.set(0, 0.014, -0.048);
    magGroup.add(part(new THREE.CylinderGeometry(0.024, 0.024, 0.064, 18), MAT.steel, 0, 0, 0, Math.PI / 2));
    for (let c = 0; c < 6; c++) {
      const ang = (c / 6) * Math.PI * 2;
      magGroup.add(part(new THREE.CylinderGeometry(0.0055, 0.0055, 0.066, 8), MAT.brass, Math.cos(ang) * 0.014, Math.sin(ang) * 0.014, 0, Math.PI / 2));
    }
    magOutOffset.set(-0.08, -0.05, 0.02);
    addTriggerGroup(gun, 0, -0.032, -0.012);
    leftHandRestPos.set(-0.030, -0.076, 0.024);
    leftHandMagPos.set(-0.045, 0.01, -0.05);
    muzzleZ = -0.32; muzzleY = 0.026;

  // ======================== USP-S / GLOCK-18 / P250 / FIVE-SEVEN ========================
  } else if (weaponId === 'usp' || weaponId === 'glock' || weaponId === 'p250' || weaponId === 'fiveseven') {
    const isUsp = weaponId === 'usp';
    const isFive = weaponId === 'fiveseven';
    const slideMat = skinMat || (isFive ? MAT.darkMetal : isUsp ? MAT.gunmetal : MAT.steel);
    boltType = 'slide';

    // Sculpted Rounded Polymer Pistol Frame + Ergonomic Contoured Grip + Smooth Cylindrical Barrel!
    gun.add(part(roundedBox(0.038, 0.024, 0.22, 0.008), MAT.polymer, 0, -0.010, -0.05));
    gun.add(part(ergoGrip(0.040, 0.114, 0.052), MAT.rubber, 0, -0.070, 0.032, -0.22));
    gun.add(part(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 18), MAT.steel, 0, 0.014, -0.08, Math.PI / 2));
    addTriggerGroup(gun, 0, -0.028, -0.022);

    // Reciprocating Smoothly Rounded & Beveled Blowback Slide (catches realistic metal light!)
    boltGroup.position.set(0, 0.016, -0.052);
    boltGroup.add(part(roundedBox(0.042, 0.036, 0.225, 0.011), slideMat, 0, 0, 0));
    boltGroup.add(part(roundedBox(0.028, 0.016, 0.044, 0.005), MAT.chrome, 0.008, 0.012, -0.005));
    for (let s = 0; s < 5; s++) {
      boltGroup.add(part(roundedBox(0.044, 0.024, 0.004, 0.002), MAT.rubber, 0, 0, 0.062 + s * 0.009));
    }
    boltGroup.add(part(new THREE.SphereGeometry(0.0032, 8, 8), MAT.tritium, -0.010, 0.021, 0.104));
    boltGroup.add(part(new THREE.SphereGeometry(0.0032, 8, 8), MAT.tritium,  0.010, 0.021, 0.104));
    boltGroup.add(part(new THREE.SphereGeometry(0.0034, 8, 8), MAT.tritium,  0,     0.021, -0.104));
    boltPullOffset.set(0, 0, 0.056);

    if (isUsp) {
      // Iconic Smooth 22-Segment USP-S Knurled Suppressor
      gun.add(part(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 22), MAT.gunmetal, 0, 0.016, -0.26, Math.PI / 2));
      gun.add(part(new THREE.CylinderGeometry(0.020, 0.020, 0.024, 22), MAT.darkMetal, 0, 0.016, -0.16, Math.PI / 2));
      gun.add(part(new THREE.TorusGeometry(0.0185, 0.002, 8, 20), MAT.steel, 0, 0.016, -0.36));
      muzzleZ = -0.39;
    } else {
      muzzleZ = -0.20;
    }

    // Removable Pistol Magazine sliding straight out of grip!
    magGroup.position.set(0, -0.082, 0.036);
    magGroup.add(part(new THREE.BoxGeometry(0.028, 0.104, 0.042), MAT.darkMetal, 0, -0.005, 0, -0.22));
    magGroup.add(part(new THREE.BoxGeometry(0.036, 0.012, 0.050), MAT.polymer, 0, -0.058, 0.014, -0.22));
    addBrassTopRound(magGroup, 0, 0.048, -0.010, 0.85);
    magOutOffset.set(0, -0.21, 0.055);

    leftHandRestPos.set(-0.030, -0.076, 0.020);
    leftHandMagPos.set(-0.024, -0.150, 0.042);
    leftHandBoltPos.set(-0.026, 0.020, -0.02);
    muzzleY = 0.016;

  // ======================== 4 REALISTIC CS:GO KNIVES (KARAMBIT / BUTTERFLY / M9 BAYONET / HUNTSMAN) ========================
  } else if (weaponId === 'knife') {
    hasMag = false;
    boltType = 'none';
    const bladeMat = skinMat || MAT.blade;
    const edgeMat  = MAT.chrome;
    const gripMat  = MAT.rubber;
    const kGroup = new THREE.Group();
    gun.add(kGroup);

    if (knifeId === 'butterfly') {
      // Iconic CS:GO Butterfly Knife (Balisong) — sculpted clip-point blade + twin articulated skeleton handles!
      const bShape = new THREE.Shape();
      bShape.moveTo(0, -0.010);
      bShape.lineTo(0.165, -0.014);
      bShape.quadraticCurveTo(0.205, -0.008, 0.228, 0.012); // razor belly sweep
      bShape.lineTo(0.160, 0.016); // clip-point swedge
      bShape.lineTo(0, 0.014);
      bShape.closePath();
      const bGeo = new THREE.ExtrudeGeometry(bShape, { depth: 0.005, bevelEnabled: true, bevelThickness: 0.0022, bevelSize: 0.0020, bevelSegments: 2 });
      bGeo.center();
      const blade = new THREE.Mesh(bGeo, bladeMat);
      blade.rotation.y = Math.PI / 2;
      blade.position.set(0, 0.014, -0.155);
      kGroup.add(blade);
      // Tang pins & fuller cutout
      kGroup.add(part(new THREE.BoxGeometry(0.010, 0.006, 0.075), MAT.gunmetal, 0, 0.018, -0.12));
      kGroup.add(part(new THREE.CylinderGeometry(0.004, 0.004, 0.016, 8), MAT.chrome, 0, 0.014, -0.048, 0, 0, Math.PI / 2));

      // Twin pivoted skeletonized handles (animate open/flip on equip & inspect!)
      const hA = new THREE.Group();
      hA.position.set(0, 0.020, -0.042);
      hA.add(part(new THREE.BoxGeometry(0.014, 0.016, 0.145), MAT.gunmetal, 0, 0.006, 0.072));
      for (let i = 0; i < 4; i++) hA.add(part(new THREE.CylinderGeometry(0.004, 0.004, 0.016, 8), MAT.steel, 0, 0.006, 0.025 + i * 0.028, 0, 0, Math.PI / 2));

      const hB = new THREE.Group();
      hB.position.set(0, 0.004, -0.042);
      hB.add(part(new THREE.BoxGeometry(0.014, 0.016, 0.145), MAT.darkMetal, 0, -0.006, 0.072));
      for (let i = 0; i < 4; i++) hB.add(part(new THREE.CylinderGeometry(0.004, 0.004, 0.016, 8), MAT.steel, 0, -0.006, 0.025 + i * 0.028, 0, 0, Math.PI / 2));
      // Brass latch at handle end
      hB.add(part(new THREE.BoxGeometry(0.010, 0.012, 0.022), MAT.brass, 0, -0.006, 0.152));

      kGroup.add(hA, hB);
      kGroup.rotation.set(0.12, -0.18, -0.22);
      butterflyHandles = { hA, hB };

    } else if (knifeId === 'm9') {
      // Iconic CS:GO M9 Bayonet — heavy military combat blade, sawback spine teeth, fuller groove, oval guard ring!
      const bShape = new THREE.Shape();
      bShape.moveTo(0, -0.016);
      bShape.lineTo(0.185, -0.018);
      bShape.quadraticCurveTo(0.245, -0.014, 0.285, 0.014); // heavy curved belly to spear tip
      bShape.lineTo(0.215, 0.022); // clipped false edge
      bShape.lineTo(0, 0.020);
      bShape.closePath();
      const bGeo = new THREE.ExtrudeGeometry(bShape, { depth: 0.007, bevelEnabled: true, bevelThickness: 0.0026, bevelSize: 0.0025, bevelSegments: 2 });
      bGeo.center();
      const blade = new THREE.Mesh(bGeo, bladeMat);
      blade.rotation.y = Math.PI / 2;
      blade.position.set(0, 0.012, -0.185);
      kGroup.add(blade);
      // Deep fuller blood groove + wire-cutter slot + 7 sawback spine teeth!
      kGroup.add(part(new THREE.BoxGeometry(0.012, 0.008, 0.135), MAT.gunmetal, 0, 0.014, -0.145));
      kGroup.add(part(new THREE.BoxGeometry(0.013, 0.009, 0.024), MAT.rubber, 0, 0.004, -0.235));
      for (let t = 0; t < 7; t++) {
        kGroup.add(part(new THREE.BoxGeometry(0.007, 0.009, 0.009), edgeMat, 0, 0.036, -0.085 - t * 0.017, 0.45));
      }
      // Crossguard with barrel muzzle ring + ribbed tactical olive/black handle + steel pommel
      kGroup.add(part(new THREE.BoxGeometry(0.018, 0.072, 0.012), MAT.gunmetal, 0, 0.010, -0.042));
      kGroup.add(part(new THREE.TorusGeometry(0.015, 0.0035, 8, 14), MAT.gunmetal, 0, 0.052, -0.042));
      kGroup.add(part(new THREE.CylinderGeometry(0.017, 0.018, 0.140, 12), MAT.olive, 0, 0.004, 0.032, Math.PI / 2));
      for (let r = 0; r < 6; r++) {
        kGroup.add(part(new THREE.TorusGeometry(0.018, 0.0022, 6, 12), gripMat, 0, 0.004, -0.020 + r * 0.020));
      }
      kGroup.add(part(new THREE.CylinderGeometry(0.020, 0.018, 0.022, 12), MAT.steel, 0, 0.004, 0.108, Math.PI / 2));
      kGroup.rotation.set(0.08, -0.15, -0.18);

    } else if (knifeId === 'huntsman') {
      // Iconic CS:GO Huntsman Knife — aggressive tactical tanto blade, cutouts, serrated spine & contoured grip!
      const bShape = new THREE.Shape();
      bShape.moveTo(0, -0.020);
      bShape.lineTo(0.175, -0.024);
      bShape.lineTo(0.255, 0.008); // razor sharp angular tanto front bevel!
      bShape.lineTo(0.195, 0.028); // aggressive spine step
      bShape.lineTo(0.055, 0.026);
      bShape.lineTo(0, 0.018);
      bShape.closePath();
      const bGeo = new THREE.ExtrudeGeometry(bShape, { depth: 0.007, bevelEnabled: true, bevelThickness: 0.0028, bevelSize: 0.0024, bevelSegments: 2 });
      bGeo.center();
      const blade = new THREE.Mesh(bGeo, bladeMat);
      blade.rotation.y = Math.PI / 2;
      blade.position.set(0, 0.010, -0.172);
      kGroup.add(blade);
      // Signature Huntsman blade cutout holes + top spine serrations
      for (let h = 0; h < 3; h++) {
        kGroup.add(part(new THREE.CylinderGeometry(0.0055, 0.0055, 0.014, 10), MAT.rubber, 0, 0.018, -0.110 - h * 0.026, 0, 0, Math.PI / 2));
      }
      for (let t = 0; t < 5; t++) {
        kGroup.add(part(new THREE.BoxGeometry(0.007, 0.008, 0.010), edgeMat, 0, 0.036, -0.165 - t * 0.015, 0.55));
      }
      // Sculpted finger-grooved handle + steel bolts
      kGroup.add(part(new THREE.BoxGeometry(0.022, 0.044, 0.145), gripMat, 0, 0.002, 0.028));
      kGroup.add(part(new THREE.BoxGeometry(0.024, 0.018, 0.022), MAT.gunmetal, 0, -0.018, -0.035)); // finger guard
      kGroup.add(part(new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 8), MAT.chrome, 0, 0.002, -0.005, 0, 0, Math.PI / 2));
      kGroup.add(part(new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 8), MAT.chrome, 0, 0.002,  0.068, 0, 0, Math.PI / 2));
      kGroup.rotation.set(0.10, -0.16, -0.18);

    } else if (knifeId === 'axe') {
      // Tactical Tomahawk Axe — bearded steel axe head locked solidly onto top of tactical shaft!
      const axeHead = new THREE.Shape();
      axeHead.moveTo(-0.025, -0.024);
      axeHead.lineTo(0.055, -0.020);
      axeHead.quadraticCurveTo(0.095, -0.068, 0.125, -0.092);
      axeHead.quadraticCurveTo(0.142, 0.005, 0.122, 0.072);
      axeHead.lineTo(0.045, 0.032);
      axeHead.lineTo(-0.088, 0.014);
      axeHead.lineTo(-0.025, -0.012);
      axeHead.closePath();
      const headGeo = new THREE.ExtrudeGeometry(axeHead, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0028, bevelSegments: 2 });
      headGeo.translate(0, 0, -0.008);
      // Local handle runs straight up +Y inside axeRig, then axeRig tilts forward cleanly!
      const axeRig = new THREE.Group();
      axeRig.position.set(0, -0.04, -0.06);
      axeRig.rotation.set(-0.55, -0.18, -0.14);
      const shaft = part(new THREE.BoxGeometry(0.022, 0.36, 0.032), MAT.wood, 0, 0.12, 0);
      axeRig.add(shaft);
      for (let w = 0; w < 7; w++) {
        axeRig.add(part(new THREE.BoxGeometry(0.026, 0.015, 0.036), gripMat, 0, -0.04 + w * 0.024, 0));
      }
      // Steel head socket collar gripping the top of the wooden shaft + bearded axe head bolted right through!
      axeRig.add(part(new THREE.BoxGeometry(0.028, 0.068, 0.044), MAT.gunmetal, 0, 0.255, 0));
      const head = new THREE.Mesh(headGeo, skinMat || MAT.gunmetal);
      head.rotation.y = Math.PI / 2;
      head.position.set(0, 0.260, -0.012);
      axeRig.add(head);
      axeRig.add(part(new THREE.BoxGeometry(0.007, 0.148, 0.014), edgeMat, 0, 0.254, -0.142, 0.06));
      axeRig.add(part(new THREE.CylinderGeometry(0.006, 0.006, 0.032, 8), MAT.brass, 0, 0.260, 0, 0, 0, Math.PI / 2));
      kGroup.add(axeRig);

    } else if (knifeId === 'katana') {
      // Sleek Japanese Samurai Katana — long curved beveled blade, gold tsuba guard & diamond tsuka wrap!
      const kBlade = new THREE.Shape();
      kBlade.moveTo(0, -0.012);
      kBlade.quadraticCurveTo(0.26, -0.006, 0.52, 0.022);
      kBlade.lineTo(0.56, 0.038);
      kBlade.quadraticCurveTo(0.28, 0.016, 0, 0.012);
      kBlade.closePath();
      const bGeo = new THREE.ExtrudeGeometry(kBlade, { depth: 0.005, bevelEnabled: true, bevelThickness: 0.0022, bevelSize: 0.0018, bevelSegments: 2 });
      bGeo.translate(0, 0, -0.0025);
      const blade = new THREE.Mesh(bGeo, bladeMat);
      blade.rotation.y = Math.PI / 2;
      blade.position.set(0, 0.018, -0.055);
      kGroup.add(blade);
      kGroup.add(part(new THREE.CylinderGeometry(0.038, 0.038, 0.008, 16), MAT.brass, 0, 0.018, -0.050, Math.PI / 2));
      kGroup.add(part(new THREE.BoxGeometry(0.014, 0.028, 0.024), MAT.brass, 0, 0.018, -0.066));
      kGroup.add(part(new THREE.BoxGeometry(0.020, 0.030, 0.19), gripMat, 0, 0.016, 0.048));
      for (let d = 0; d < 6; d++) {
        kGroup.add(part(new THREE.BoxGeometry(0.023, 0.016, 0.014), MAT.fiberRed, 0, 0.016, -0.025 + d * 0.028, Math.PI / 4));
      }
      kGroup.add(part(new THREE.BoxGeometry(0.022, 0.032, 0.018), MAT.brass, 0, 0.016, 0.148));
      kGroup.rotation.set(0.10, -0.18, -0.22);

    } else if (knifeId === 'machete') {
      // Broad Forward-Weighted Combat Machete with Sawback Spine & Riveted Wood Grip!
      const mBlade = new THREE.Shape();
      mBlade.moveTo(0, -0.016);
      mBlade.lineTo(0.28, -0.026);
      mBlade.quadraticCurveTo(0.35, -0.022, 0.39, 0.016);
      mBlade.lineTo(0.31, 0.026);
      mBlade.lineTo(0, 0.018);
      mBlade.closePath();
      const bGeo = new THREE.ExtrudeGeometry(mBlade, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0024, bevelSize: 0.0022, bevelSegments: 2 });
      bGeo.translate(0, 0, -0.003);
      const blade = new THREE.Mesh(bGeo, skinMat || MAT.darkMetal);
      blade.rotation.y = Math.PI / 2;
      blade.position.set(0, 0.015, -0.045);
      kGroup.add(blade);
      for (let s = 0; s < 8; s++) {
        kGroup.add(part(new THREE.BoxGeometry(0.006, 0.009, 0.012), edgeMat, 0, 0.040, -0.095 - s * 0.024, 0.5));
      }
      kGroup.add(part(new THREE.BoxGeometry(0.022, 0.038, 0.145), MAT.wood, 0, 0.012, 0.030));
      kGroup.add(part(new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 8), MAT.brass, 0, 0.012, -0.005, 0, 0, Math.PI / 2));
      kGroup.add(part(new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 8), MAT.brass, 0, 0.012,  0.068, 0, 0, Math.PI / 2));
      kGroup.rotation.set(0.12, -0.16, -0.18);

    } else if (knifeId === 'crowbar') {
      // Iconic Forged Steel Tactical Breacher Crowbar (crimson shaft + polished hooked claw!)
      const barMat = skinMat || new THREE.MeshStandardMaterial({ color: 0xb82424, roughness: 0.36, metalness: 0.65 });
      kGroup.add(part(new THREE.CylinderGeometry(0.012, 0.012, 0.40, 6), barMat, 0, 0.020, -0.10, Math.PI / 2));
      const clawArc = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 8, 14, Math.PI * 0.85), edgeMat);
      clawArc.rotation.y = Math.PI / 2;
      clawArc.rotation.z = -0.3;
      clawArc.position.set(0, -0.024, -0.295);
      kGroup.add(clawArc);
      kGroup.add(part(new THREE.BoxGeometry(0.008, 0.016, 0.038), edgeMat, -0.007, -0.064, -0.275, 0.5));
      kGroup.add(part(new THREE.BoxGeometry(0.008, 0.016, 0.038), edgeMat,  0.007, -0.064, -0.275, 0.5));
      kGroup.add(part(new THREE.BoxGeometry(0.022, 0.009, 0.055), edgeMat, 0, 0.020, 0.115, 0.25));
      kGroup.add(part(new THREE.CylinderGeometry(0.015, 0.015, 0.13, 8), gripMat, 0, 0.020, 0.020, Math.PI / 2));
      kGroup.rotation.set(0.16, -0.15, -0.18);

    } else {
      // ULTRA-REALISTIC SCULPTED CS:GO KARAMBIT — true curved tiger-claw ExtrudeGeometry blade, beveled spine, contoured G10 handle, brass Torx screws & steel retention ring!
      const claw = new THREE.Shape();
      claw.moveTo(0.00, 0.024);
      // Outer sweeping convex spine curve
      claw.bezierCurveTo(0.09, 0.055, 0.195, 0.038, 0.250, -0.052);
      // Razor-sharp curved inner concave edge
      claw.bezierCurveTo(0.175, 0.002, 0.095, 0.006, 0.00, -0.018);
      claw.closePath();
      const clawGeo = new THREE.ExtrudeGeometry(claw, {
        depth: 0.006,
        bevelEnabled: true,
        bevelThickness: 0.0026,
        bevelSize: 0.0022,
        bevelSegments: 3
      });
      clawGeo.translate(0, 0, -0.003);
      const blade = new THREE.Mesh(clawGeo, bladeMat);
      blade.rotation.y = Math.PI / 2; // extend cleanly forward along -Z with dramatic downward talon hook!
      blade.position.set(0, 0.012, -0.032);
      kGroup.add(blade);

      // Gleaming sharpened inner bevel accent + spine jimping ribs
      const innerEdge = new THREE.Mesh(
        new THREE.TorusGeometry(0.125, 0.0024, 6, 20, 1.35),
        edgeMat
      );
      innerEdge.rotation.y = Math.PI / 2;
      innerEdge.rotation.z = 0.65;
      innerEdge.position.set(0, -0.088, -0.135);
      kGroup.add(innerEdge);

      // Contoured Ergonomic Curved G10 Handle Scales with Finger Choil & Brass Torx Screws!
      const handleShape = new THREE.Shape();
      handleShape.moveTo(0.010, 0.022);
      handleShape.quadraticCurveTo(-0.055, 0.026, -0.118, -0.010);
      handleShape.lineTo(-0.118, -0.044);
      handleShape.quadraticCurveTo(-0.080, -0.026, -0.055, -0.032);
      handleShape.quadraticCurveTo(-0.025, -0.018, 0.010, -0.022);
      handleShape.closePath();
      const handleGeo = new THREE.ExtrudeGeometry(handleShape, {
        depth: 0.018,
        bevelEnabled: true,
        bevelThickness: 0.003,
        bevelSize: 0.0025,
        bevelSegments: 2
      });
      handleGeo.translate(0, 0, -0.009);
      const handle = new THREE.Mesh(handleGeo, gripMat);
      handle.rotation.y = Math.PI / 2;
      handle.position.set(0, 0.010, -0.028);
      kGroup.add(handle);

      // Brass Torx grip screws + steel backspacer spine
      kGroup.add(part(new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 8), MAT.brass, 0, 0.010, 0.002, 0, 0, Math.PI / 2));
      kGroup.add(part(new THREE.CylinderGeometry(0.0045, 0.0045, 0.026, 8), MAT.brass, 0, 0.002, 0.052, 0, 0, Math.PI / 2));
      // Iconic Machined Steel Safety Retention Ring at pommel!
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0062, 12, 22), MAT.gunmetal);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(0, -0.020, 0.106);
      kGroup.add(ring);
      const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.002, 8, 20), MAT.chrome);
      ringInner.rotation.y = Math.PI / 2;
      ringInner.position.set(0, -0.020, 0.106);
      kGroup.add(ringInner);

      // Classic CS:GO Karambit angle so the full gleaming curved talon is showcased!
      kGroup.rotation.set(0.18, -0.26, -0.28);
    }
    muzzleZ = -0.32;
  }

  if (forDrop) {
    root.scale.setScalar(1.45);
    return root;
  }

  // Attach Detailed 1st-Person Right Hand & Independently Rigged Left Hand matching your Team!
  const rightHandGroup = buildRightHand(isPistol || weaponId === 'zeus', team);
  gun.add(rightHandGroup);

  let leftHandGroup = null;
  if (!isMelee) {
    leftHandGroup = buildLeftHand(wDef.slot === 1, team);
    leftHandGroup.position.copy(leftHandRestPos);
    leftHandGroup.rotation.copy(leftHandRestRot);
    gun.add(leftHandGroup);
  }

  // Attach Side-Mounted Tactical PEQ-15 Laser Sight & Flashlight Module on Primary Rifles/SMGs!
  if (!forDrop && wDef.slot === 1 && !isMelee) {
    const peq = new THREE.Group();
    peq.position.set(0.036, 0.012, -0.34);
    peq.add(part(roundedBox(0.022, 0.020, 0.082, 0.005), MAT.tan, 0, 0, 0));
    peq.add(part(new THREE.CylinderGeometry(0.0055, 0.0055, 0.014, 12), MAT.darkMetal, 0, 0, -0.044, Math.PI / 2));
    peq.add(part(new THREE.SphereGeometry(0.0032, 8, 8), MAT.fiberRed, 0, 0, -0.051));
    // Subtle translucent tactical laser aiming beam extending from the PEQ-15!
    const laserBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0014, 0.0014, 2.4, 6),
      new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    laserBeam.rotation.x = Math.PI / 2;
    laserBeam.position.set(0, 0, -1.25);
    peq.add(laserBeam);
    gun.add(peq);
  }

  // Realistic Volumetric Additive Starburst Muzzle Flash (flameTex sprites + glowing blast jet!)
  const flashGroup = new THREE.Group();
  flashGroup.position.set(0, muzzleY, muzzleZ);
  const flameSpriteMat = new THREE.SpriteMaterial({
    map: fxTex.flameTex,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.95,
    depthWrite: false
  });
  const mSp = new THREE.Sprite(flameSpriteMat);
  mSp.scale.set(0.28, 0.28, 1);
  flashGroup.add(mSp);
  for (let i = 0; i < 3; i++) {
    const petal = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.08), MAT.muzzle);
    petal.rotation.z = (i * Math.PI) / 3;
    flashGroup.add(petal);
  }
  const jetCone = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 8), MAT.muzzleCore);
  jetCone.rotation.x = -Math.PI / 2;
  jetCone.position.z = -0.11;
  flashGroup.add(jetCone);
  flashGroup.visible = false;
  gun.add(flashGroup);

  const flashLight = new THREE.PointLight(0xffb44c, 0, 9.5);
  flashLight.position.set(0, muzzleY + 0.05, muzzleZ - 0.1);
  gun.add(flashLight);

  root.position.set(0.24, -0.22, -0.40);
  root.userData = {
    gun,
    flashGroup,
    flashLight,
    basePos: root.position.clone(),
    magGroup,
    magRestPos: magGroup.position.clone(),
    magRestRot: magGroup.rotation.clone(),
    magOutOffset,
    hasMag,
    boltGroup,
    boltRestPos: boltGroup.position.clone(),
    boltRestRot: boltGroup.rotation.clone(),
    boltPullOffset,
    boltType,
    leftHandGroup,
    leftHandRestPos: leftHandRestPos.clone(),
    leftHandRestRot: leftHandRestRot.clone(),
    leftHandMagPos: leftHandMagPos.clone(),
    leftHandBoltPos: leftHandBoltPos.clone(),
    knifeId,
    butterflyHandles
  };
  return root;
}

export function createC4Mesh() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.12, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x6b604a, roughness: 0.78 })
  );
  body.castShadow = true;
  g.add(body);

  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.02, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x1a3a22 })
  );
  screen.position.set(-0.04, 0.065, -0.04);
  g.add(screen);

  const ledMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), ledMat);
  led.position.set(0.10, 0.075, -0.04);
  g.add(led);

  const ledLight = new THREE.PointLight(0xff1a1a, 2.5, 5.5);
  ledLight.position.set(0.10, 0.16, -0.04);
  g.add(ledLight);

  g.userData = { led, ledMat, ledLight };
  return g;
}
