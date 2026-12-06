import * as THREE from '../vendor/three.module.min.js';
import { createAudioEngine } from './audio.js?v=33';
import { buildMap, MAP_HALF, MAP_LIST } from './map.js?v=33';
import { createEnvironmentMap, createEffectTextures } from './textures.js?v=33';
import { WEAPONS, GRENADES, SKINS, KNIVES, BUY_WHEEL_CATEGORIES, createWeaponViewmodel, createC4Mesh } from './weapons.js?v=33';
import { BotManager, createRealisticSoldierMesh, animateSoldierRig } from './bots.js?v=33';
import { createControls } from './controls.js?v=33';
import { MultiplayerManager } from './multiplayer.js?v=33';
import { SeaAirBattle, VEHICLES, VEHICLE_LIST, HOTBAR_VEHICLES, getModeVehicles } from './vehicles.js?v=33';

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js?v=33').then((reg) => {
    reg.update().catch(() => {});
  }).catch(() => {});
}

// ===== DOM REFERENCES =====
const canvas = document.getElementById('game-canvas');
const hud = document.getElementById('hud');
const mainMenu = document.getElementById('main-menu');
const buyMenu = document.getElementById('buy-menu');
const scoreboard = document.getElementById('scoreboard');
const matchEnd = document.getElementById('match-end');
const scopeOverlay = document.getElementById('scope-overlay');
const crosshair = document.getElementById('crosshair');
const hitmarker = document.getElementById('hitmarker');
const damageFlash = document.getElementById('damage-flash');
const flashOverlay = document.getElementById('flashbang-overlay');
const hitDirWrap = document.getElementById('hit-dir-wrap');
const calloutBadge = document.getElementById('callout-badge');
const roundBanner = document.getElementById('round-banner');
const bannerTitle = document.getElementById('banner-title');
const bannerSub = document.getElementById('banner-sub');
const bannerMvp = document.getElementById('banner-mvp');
const reloadWrap = document.getElementById('reload-bar-wrap');
const reloadFill = document.getElementById('reload-fill');
const c4Prompt = document.getElementById('c4-prompt');
const c4PromptText = document.getElementById('c4-prompt-text');
const c4Track = document.getElementById('c4-track');
const c4Fill = document.getElementById('c4-fill');
const bombAlert = document.getElementById('bomb-alert');
const timerPill = document.getElementById('timer-pill');
const centerPrompt = document.getElementById('center-prompt');
const spectatorBar = document.getElementById('spectator-bar');
const spectatorText = document.getElementById('spectator-text');
const killFeed = document.getElementById('kill-feed');
const radioChat = document.getElementById('radio-chat');
const radioMenu = document.getElementById('radio-menu');
const deathCard = document.getElementById('death-card');
const killCardsEl = document.getElementById('kill-cards');
const armsRaceBar = document.getElementById('arms-race-bar');
const careerStatsEl = document.getElementById('career-stats');
const inpName = document.getElementById('inp-name');
const radarCanvas = document.getElementById('radar');
const radarCtx = radarCanvas.getContext('2d');
const btnTouchUse = document.getElementById('btn-touch-use');

const elScoreCT = document.getElementById('score-ct');
const elScoreT = document.getElementById('score-t');
const elAliveCT = document.getElementById('alive-ct');
const elAliveT = document.getElementById('alive-t');
const elTimer = document.getElementById('round-timer');
const elRoundInfo = document.getElementById('round-info');
const elMoney = document.getElementById('hud-money');
const elGearTags = document.getElementById('hud-gear-tags');
const elHP = document.getElementById('hud-hp');
const elArmor = document.getElementById('hud-armor');
const elWeapon = document.getElementById('hud-weapon');
const elAmmoMag = document.getElementById('hud-ammo-mag');
const elAmmoRes = document.getElementById('hud-ammo-res');
const elZoneLabel = document.getElementById('zone-label');

// ===== THREE.JS SETUP =====
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
// Real PBR Sky Reflections on every metallic gun, scope lens, door, visor, warship & jet!
scene.environment = createEnvironmentMap(renderer);
const fxTex = createEffectTextures();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.08, 420);
camera.rotation.order = 'YXZ';
// Dual Studio-Grade Key + Rim Viewmodel Lighting so every metallic bevel, knurled grip & chrome bolt shines!
const viewmodelLight = new THREE.PointLight(0xfff1d6, 1.85, 4.2);
viewmodelLight.position.set(0.42, 0.52, 0.28);
const viewmodelRimLight = new THREE.PointLight(0x88ccff, 1.15, 3.8);
viewmodelRimLight.position.set(-0.48, 0.25, -0.35);
camera.add(viewmodelLight, viewmodelRimLight);
scene.add(camera);

const audio = createAudioEngine();
const initialMapId = MAP_LIST[Math.floor(Math.random() * MAP_LIST.length)];
let map = buildMap(scene, initialMapId);
const botManager = new BotManager(scene, map, audio);

// Combined-Arms Sea (Warships) & Air (Fighter Jets & Helicopters) Battle Engine!
const vehHudEl = document.getElementById('veh-hud');
const vehLockBox = document.getElementById('veh-lock-box');
const vlLabel = document.getElementById('vl-label');
let vehAltFireQueued = false;
function isVehicleMode(m = config.gameMode) {
  return m === 'openworld' || m === 'naval' || m === 'air' || m === 'combined';
}
const seaAir = new SeaAirBattle(scene, camera, audio, {
  onBanner: (title, sub, dur) => showBanner(title, sub, dur),
  onHitMarker: (heavy) => showHitmarker(heavy),
  onPlayerDamaged: () => { player.damageFlashVal = 0.72; },
  onFootStateChanged: (onFoot, parachuting, swimming) => {
    const br = document.querySelector('.hud-bottom-right');
    if (onFoot) {
      br?.classList.remove('hidden');
      vehHudEl?.classList.add('hidden');
      vehLockBox?.classList.add('hidden');
      setADS(false);
      setScope(0);
      camera.fov = 75;
      camera.updateProjectionMatrix();
      rebuildViewmodel();
      updateWeaponHUD();
    } else {
      br?.classList.add('hidden');
      vehHudEl?.classList.remove('hidden');
      if (player.viewmodel) { camera.remove(player.viewmodel); player.viewmodel = null; }
      setADS(false);
      setScope(0);
      c4Prompt.classList.add('hidden');
      btnTouchUse.classList.add('hidden');
      updateVehicleHotbarState();
    }
  },
  onKill: (info, ctS, tS) => {
    match.ctScore = ctS; match.tScore = tS;
    updateScoreHUD();
    handleKillEvent(info);
  },
  onPlayerScoreKill: (victimType, reward = 850) => {
    player.kills++; player.roundKills++;
    player.money = Math.min(16000, player.money + reward);
    updateVitalsHUD();
    career.kills++; saveCareer();
    triggerKillCallout(false, `💥 ${victimType.toUpperCase()} (+$${reward})!`);
  },
  onRemoteHit: (targetId, dmg, isHead, weaponName) => {
    if (mpPlayMode !== 'solo') {
      mp.sendEvent('hit', {
        targetId, dmg, isHead,
        attackerName: career.name || 'Operator',
        attackerTeam: player.team,
        weaponName: weaponName || 'Fire'
      });
    }
  },
  onMatchEnd: (ctS, tS) => {
    match.ctScore = ctS; match.tScore = tS;
    updateScoreHUD();
    showMatchEnd();
  }
});

// Hybrid Multiplayer Remote Friends (Online Room Code + Wi-Fi LAN!)
const lanPeers = new Map(); // id -> { id, name, team, alive, hp, meshObj, nameSprite, hitboxes, targetPos, targetYaw, walkPhase, weapon, firing, kills, deaths }
let mpPlayMode = 'solo'; // 'solo' | 'online' | 'lan'
let mpWithBots = true;

function createPeerNameSprite(name, isAlly) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = isAlly ? 'rgba(14, 42, 74, 0.85)' : 'rgba(74, 18, 18, 0.85)';
  g.fillRect(10, 12, 236, 40);
  g.strokeStyle = isAlly ? '#38bdf8' : '#ef4444';
  g.lineWidth = 3;
  g.strokeRect(10, 12, 236, 40);
  g.fillStyle = '#ffffff';
  g.font = 'bold 24px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText((name || 'Friend').slice(0, 14), 128, 33);
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.25, 0.32, 1);
  sp.position.set(0, 2.22, 0);
  return sp;
}

const mp = new MultiplayerManager({
  getLocalLobbyState: () => ({
    name: career.name || 'Player',
    team: match.started ? player.team : config.team,
    x: player.pos.x,
    y: player.pos.y,
    z: player.pos.z,
    yaw: player.yaw,
    hp: player.hp,
    alive: player.alive,
    weapon: getActiveWeaponDef().id,
    firing: player.flashTimer > 0,
    inMatch: match.started
  }),
  onStatus: (connected, text, mode, roomCode) => {
    const elStatus = document.getElementById('mp-status');
    const elCodePill = document.getElementById('mp-code-pill');
    const elCodeVal = document.getElementById('mp-code-val');
    if (elStatus) elStatus.textContent = text;
    if (elCodePill && elCodeVal) {
      const showCode = mode === 'online' && !!roomCode;
      elCodePill.classList.toggle('hidden', !showCode);
      if (showCode) elCodeVal.textContent = roomCode;
    }
    renderMpRoster();
  },
  onPeersChanged: () => {
    renderMpRoster();
    if (match.started) updateAliveIndicators();
  },
  onRoomConfig: (cfg) => {
    if (!cfg) return;
    if (cfg.gameMode) {
      config.gameMode = cfg.gameMode;
      document.querySelectorAll('#opt-mode .seg').forEach((b) => b.classList.toggle('active', b.dataset.val === cfg.gameMode));
    }
    if (cfg.mapId && cfg.mapId !== config.mapId) {
      config.mapMode = cfg.mapId;
      document.querySelectorAll('#opt-map .seg').forEach((b) => b.classList.toggle('active', b.dataset.val === cfg.mapId));
      switchMap(cfg.mapId);
    }
    if (typeof cfg.withBots === 'boolean') {
      mpWithBots = cfg.withBots;
      document.querySelectorAll('#opt-mp-bots .seg').forEach((b) => b.classList.toggle('active', (b.dataset.val === '1') === mpWithBots));
    }
  },
  onEvent: (ev, data) => {
    if (ev === 'start' && data) {
      config.gameMode = data.gameMode || config.gameMode;
      config.mapMode = data.mapId || config.mapMode;
      if (data.vehicle && VEHICLES[data.vehicle]) config.vehicle = data.vehicle;
      if (typeof data.withBots === 'boolean') mpWithBots = data.withBots;
      if (data.teamSize) config.teamSize = data.teamSize;
      syncMenuForMode(config.gameMode);
      startNewMatch(true);
    } else if (ev === 'hit' && data && data.targetId === mp.myId) {
      if (seaAir.active) {
        seaAir.takeRemoteDamage(data.dmg || 25, data.attackerName || 'Friend', data.attackerTeam || 'T', data.weaponName || 'Fire');
      } else {
        const srcPos = data.pos ? new THREE.Vector3(data.pos.x, data.pos.y, data.pos.z) : null;
        handlePlayerHit(data.dmg || 25, !!data.isHead, data.attackerName || 'Friend', data.attackerTeam || 'T', data.weaponName || 'Rifle', srcPos);
      }
    } else if (ev === 'kill' && data) {
      handleKillEvent(data);
    } else if (ev === 'plant' && data && !bomb.planted) {
      plantBombAt(data.site || 'A', new THREE.Vector3(data.x || 0, data.y || 0, data.z || 0), data.planter || 'Friend', true);
    } else if (ev === 'defuse' && data && bomb.planted) {
      defuseBombBy(data.defuser || 'Friend', true);
    }
  }
});

function renderMpRoster() {
  const roster = document.getElementById('mp-roster');
  const countEl = document.getElementById('mp-count');
  if (!roster) return;
  const peers = mp.getPeerList();
  const me = {
    name: career.name || 'Player',
    team: match.started ? player.team : config.team,
    isHost: mp.isHost,
    isMe: true,
    inMatch: match.started
  };
  const all = [me, ...peers];
  if (countEl) countEl.textContent = String(all.length);
  roster.innerHTML = all.map((p) => {
    const tCls = p.team === 'T' ? 't' : 'ct';
    const tIcon = p.team === 'T' ? '🔥 T' : '🛡 CT';
    const hostBadge = p.isHost ? '👑 ' : '';
    const meTag = p.isMe ? ' (Εσύ)' : '';
    const liveTag = p.inMatch ? ' • ⚔️' : '';
    return `<span class="mp-chip ${tCls} ${p.isMe ? 'me' : ''}">${hostBadge}${p.name}${meTag} • ${tIcon}${liveTag}</span>`;
  }).join('');
}

// Persistent Career Stats saved in localStorage
const career = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem('cs3d_career_v1') || 'null');
    if (saved) return saved;
  } catch (_) {}
  return { name: 'Player', kills: 0, headshots: 0, wins: 0 };
})();
function saveCareer() {
  try { localStorage.setItem('cs3d_career_v1', JSON.stringify(career)); } catch (_) {}
  if (careerStatsEl) careerStatsEl.textContent = `🏆 ${career.wins} Νίκες • 💀 ${career.kills} Kills • ⌖ ${career.headshots} HS`;
}
if (inpName) {
  inpName.value = career.name || 'Player';
  inpName.addEventListener('input', () => {
    career.name = inpName.value.trim() || 'Player';
    saveCareer();
    renderMpRoster();
  });
}
saveCareer();

const ARMS_RACE_LADDER = ['m4a1s', 'ak47', 'aug', 'p90', 'mp9', 'nova', 'deagle', 'scout', 'awp', 'knife'];

// ===== FX & WORLD POOLS =====
const raycaster = new THREE.Raycaster();
const tracers = [];
const decals = [];
const particles = [];
const casings = [];
const grenades = [];
const smokeZones = [];
const fireZones = [];
const explosions = [];
const droppedWeapons = []; // { weaponId, mag, reserve, pos, group, ring }

const decalGeo = new THREE.PlaneGeometry(0.22, 0.22);
const decalMat = new THREE.MeshBasicMaterial({ map: fxTex.bulletHoleTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
const bloodDecalGeo = new THREE.PlaneGeometry(1.15, 1.15);
const bloodDecalMat = new THREE.MeshBasicMaterial({ map: fxTex.bloodSplatterTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
const sparkGeo = new THREE.BoxGeometry(0.055, 0.055, 0.055);
const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
const bloodMat = new THREE.MeshBasicMaterial({ color: 0xaa1414 });
const hsSparkMat = new THREE.MeshBasicMaterial({ color: 0xfff07a });
const dustPuffs = []; // Realistic sandy dust & barrel smoke puffs!
const casingGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.032, 6);
const casingMat = new THREE.MeshStandardMaterial({ color: 0xe6b84c, roughness: 0.25, metalness: 0.9 });
const magDropGeo = new THREE.BoxGeometry(0.036, 0.14, 0.062);
const magDropMat = new THREE.MeshStandardMaterial({ color: 0x252a30, roughness: 0.45, metalness: 0.7 });
const dropRingMat = new THREE.MeshBasicMaterial({ color: 0xf5a623, transparent: true, opacity: 0.55, side: THREE.DoubleSide });

// ===== GAME & MATCH STATE =====
const config = {
  gameMode: 'competitive', // 'competitive' | 'deathmatch' | 'armsrace'
  mapMode: 'random',
  mapId: initialMapId,
  teamSize: 5,
  team: 'CT',
  difficulty: 'normal',
  winScore: 5,
  halftimeRound: 4,
  skin: 'asiimov',
  knife: 'karambit',
  vehicle: 'car',
  crosshair: 'classic'
};

function pickRandomMap(excludeId = null) {
  const pool = MAP_LIST.filter((m) => m !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)];
}

const match = {
  started: false,
  paused: true,
  buyOpen: false,
  radioOpen: false,
  buyCategory: 'rifles',
  vehBuyCategory: 'land',
  phase: 'MENU',
  phaseTimer: 0,
  round: 1,
  swappedSides: false,
  ctScore: 0,
  tScore: 0,
  ctLossStreak: 0,
  tLossStreak: 0,
  buyTimeLeft: 0,
  roundPlanter: null,
  roundDefuser: null
};

const bomb = {
  planted: false,
  site: null,
  pos: new THREE.Vector3(),
  timer: 35,
  beepAcc: 0,
  mesh: null
};

const player = {
  team: 'CT',
  alive: true,
  hp: 100,
  armor: 0,
  helmet: false,
  defuseKit: false,
  hasC4: false,
  money: 800,
  kills: 0,
  deaths: 0,
  roundKills: 0,
  mvps: 0,
  respawnTimer: 0,
  armsLevel: 0,
  armsLevelKills: 0,
  pos: new THREE.Vector3(0, 0, -37),
  velX: 0,
  velZ: 0,
  velY: 0,
  grounded: true,
  damageGiven: new Map(), // botName -> { dmg, hits }
  damageTaken: new Map(), // attackerName -> { dmg, hits }
  yaw: 0,
  pitch: 0,
  eyeHeight: 1.65,
  landingDip: 0,
  camRoll: 0,
  // Classic 3 CS:GO Weapon Slots: 1 = Primary (starts equipped with M4A1-S / AK-47!), 2 = Pistol, 3 = Karambit Knife
  slots: { 1: null, 2: null, 3: null },
  savedLoadout: { 1: null, 2: null },
  grenades: { he: 1, flash: 1, smoke: 1, molotov: 1 },
  activeSlot: 1,
  lastSlot: 2,
  scopeStage: 0,
  adsActive: false,
  adsBlend: 0,
  fireCooldown: 0,
  shotsInBurst: 0,
  burstResetTimer: 0,
  reloading: false,
  reloadTimer: 0,
  reloadDuration: 1.5,
  upgrades: { hpLvl: 0, dmgLvl: 0, speedLvl: 0, reloadLvl: 0, recoilLvl: 0 },
  reloadStageFlags: { magOut: false, magIn: false, bolt: false },
  inspectTimer: 0,
  equipAnim: 0,
  knifeSwingTimer: 0,
  knifeSwingType: 'slash',
  boltAnimTimer: 0,
  throwAnimTimer: 0,
  recoilKick: 0,
  recoilHeat: 0,
  swayX: 0,
  swayY: 0,
  bobPhase: 0,
  stepTimer: 0,
  flashTimer: 0,
  bannerTimer: 0,
  calloutTimer: 0,
  hitmarkerTimer: 0,
  damageFlashVal: 0,
  timeSinceDamaged: 99,
  regenAcc: 0,
  blindVal: 0,
  shakeIntensity: 0,
  hitDirTimer: 0,
  hitSourcePos: null,
  c4HoldTimer: 0,
  c4BeepKeyAcc: 0,
  viewmodel: null,
  spectateIndex: 0
};

function switchMap(mapId, forceRebuild = false) {
  config.mapId = mapId;
  if (!forceRebuild && map && map.mapId === mapId) return;
  if (map) map.dispose();
  map = buildMap(scene, mapId);
  botManager.setMap(map);
  elZoneLabel.textContent = map.name;
}

function makeWeaponInstance(weaponId) {
  const def = WEAPONS[weaponId];
  return { id: weaponId, mag: def.magSize, reserve: def.reserveMax };
}

function getActiveWeaponInst() { return player.slots[player.activeSlot]; }
function getActiveWeaponDef() {
  const inst = getActiveWeaponInst();
  return inst ? WEAPONS[inst.id] : WEAPONS.knife;
}

function getPlayerRank() {
  const score = player.kills * 2 + player.mvps * 5 - player.deaths;
  if (score >= 38) return '👑 The Global Elite';
  if (score >= 28) return '🦅 Legendary Eagle Master';
  if (score >= 20) return '⚔ Master Guardian Elite';
  if (score >= 12) return '⭐ Gold Nova Master';
  if (score >= 6)  return '⭐ Gold Nova II';
  return '🛡 Silver Elite';
}

function addRadioLine(sender, text, speak = false) {
  const line = document.createElement('div');
  line.className = 'radio-line';
  line.innerHTML = `<strong>(RADIO) ${sender}:</strong> ${text}`;
  radioChat.appendChild(line);
  while (radioChat.children.length > 4) radioChat.removeChild(radioChat.firstChild);
  setTimeout(() => line.remove(), 5200);
  if (speak) audio.playRadioAnnounce(text);
}

// ===== CONTROLS =====
const controls = createControls(canvas, {
  isGameplayActive: () => match.started && !match.paused && !match.buyOpen && match.phase !== 'MATCH_END',
  onToggleBuy: () => {
    if (!match.started || match.paused || match.phase === 'MATCH_END') return;
    if (match.buyOpen) closeBuyMenu();
    else openBuyMenu();
  },
  onToggleRadio: () => {
    if (!match.started || match.paused || match.buyOpen || !player.alive || seaAir.active) return;
    match.radioOpen = !match.radioOpen;
    radioMenu.classList.toggle('hidden', !match.radioOpen);
  },
  onReload: () => {
    if (seaAir.active && !seaAir.onFoot) seaAir.triggerRepair();
    else startReload();
  },
  onToggleCamera: () => {
    if (seaAir.active && !seaAir.onFoot) seaAir.toggleCamera();
    else {
      const def = getActiveWeaponDef();
      if (def.hasScope) toggleScope();
      else if (!def.isMelee) toggleADS();
    }
  },
  onInspect: () => { if (!seaAir.active || seaAir.onFoot) startInspect(); },
  onDropWeapon: () => { if (!seaAir.active) dropPlayerActiveWeapon(); },
  onUseTap: () => {
    if (seaAir.active) {
      if (seaAir.onFoot) {
        if (!seaAir.tryEnterNearbyVehicle()) {
          showBanner('🚗 ΚΑΝΕΝΑ ΟΧΗΜΑ ΚΟΝΤΑ', 'Πλησίασε ένα παρκαρισμένο Αμάξι, Τανκ, Αεροπλάνο, Ελικόπτερο ή Πλοίο!', 1.8);
        }
      } else {
        seaAir.ejectToFoot();
      }
      return;
    }
    tryInteractOrPickup();
  },
  onNumberKey: (num) => {
    if (seaAir.active) {
      if (match.buyOpen) {
        if (seaAir.onFoot) {
          const cat = BUY_WHEEL_CATEGORIES[num - 1];
          if (cat) { match.buyCategory = cat.id; renderBuyWheel(); }
        } else {
          const vCats = getAllowedVehCategories(config.gameMode);
          if (vCats[num - 1]) { match.vehBuyCategory = vCats[num - 1]; renderBuyWheel(); }
        }
        return;
      }
      if (seaAir.onFoot) {
        if (num >= 1 && num <= 3) equipSlot(num);
        return;
      }
      const modeHotbar = getModeVehicles(config.gameMode).slice(0, 10);
      const vId = modeHotbar[num - 1];
      if (vId) {
        if (!seaAir.switchPlayerVehicle(vId)) openBuyMenu();
        else updateVehicleHotbarState();
      }
      return;
    }
    if (match.radioOpen && num >= 1 && num <= 5) {
      const cmds = ['a', 'b', 'mid', 'follow', 'nice'];
      executeRadioCommand(cmds[num - 1]);
      return;
    }
    // Classic CS:GO Buy Wheel hotkeys when Buy Wheel is open!
    if (match.buyOpen) {
      const cat = BUY_WHEEL_CATEGORIES[num - 1];
      if (cat) {
        match.buyCategory = cat.id;
        renderBuyWheel();
      }
      return;
    }
    if (num >= 1 && num <= 3) equipSlot(num);
    else if (num === 4) throwGrenade('he');
    else if (num === 5) throwGrenade('flash');
    else if (num === 6) throwGrenade('smoke');
    else if (num === 7) throwGrenade('molotov');
  },
  onQuickSwitch: () => { if (!seaAir.active || seaAir.onFoot) equipSlot(player.lastSlot); },
  onCycleWeapon: (dir) => {
    if (seaAir.active && !seaAir.onFoot) return;
    const owned = [1, 2, 3].filter((s) => player.slots[s]);
    if (owned.length < 2) return;
    const idx = owned.indexOf(player.activeSlot);
    equipSlot(owned[(idx + dir + owned.length) % owned.length]);
  },
  onAltFire: () => {
    if (seaAir.active && !seaAir.onFoot) { vehAltFireQueued = true; return; }
    if (!player.alive || match.phase !== 'LIVE') return;
    const def = getActiveWeaponDef();
    if (def.isMelee) {
      if (seaAir.active && seaAir.onFoot) playerShootOpenWorld(true);
      else playerShoot(true); // Heavy right-click Knife Stab / 1-shot Backstab!
    } else if (def.hasScope) {
      toggleScope();
    } else {
      toggleADS(); // Universal Ground ADS aiming on EVERY firearm!
    }
  },
  onToggleScope: () => {
    if (seaAir.active && !seaAir.onFoot) { vehAltFireQueued = true; return; }
    const def = getActiveWeaponDef();
    if (def.hasScope) toggleScope();
    else if (!def.isMelee) toggleADS();
  },
  onThrowGrenade: (type) => throwGrenade(type),
  onThrowAnyGrenade: () => {
    if (player.grenades.he > 0) throwGrenade('he');
    else if (player.grenades.molotov > 0) throwGrenade('molotov');
    else if (player.grenades.flash > 0) throwGrenade('flash');
    else if (player.grenades.smoke > 0) throwGrenade('smoke');
  },
  onScoreboard: (show) => {
    if (!match.started || match.paused) return;
    if (show) { renderScoreboard(); scoreboard.classList.remove('hidden'); }
    else scoreboard.classList.add('hidden');
  },
  onEscape: () => {
    if (match.buyOpen) closeBuyMenu();
    else if (!scoreboard.classList.contains('hidden')) scoreboard.classList.add('hidden');
    else if (match.started && !match.paused) pauseGame();
  },
  onPointerLockChange: (locked) => updateCenterPrompt(locked)
});

const chkTouch = document.getElementById('chk-touch');
chkTouch.checked = controls.state.touchMode;
chkTouch.addEventListener('change', () => {
  controls.setTouchMode(chkTouch.checked);
  updateCenterPrompt(controls.state.pointerLocked);
});
document.getElementById('chk-sound').addEventListener('change', (e) => audio.setMuted(!e.target.checked));
document.getElementById('rng-sens').addEventListener('input', (e) => {
  const v = parseFloat(e.target.value);
  controls.setSensitivity(v);
  const sv = document.getElementById('sens-val');
  if (sv) sv.textContent = v.toFixed(1);
});

// ===== DROPPED 3D GROUND WEAPONS ([G] DROP / [E] PICKUP) =====
function spawnDroppedWeapon(weaponId, pos, mag = null, reserve = null) {
  const def = WEAPONS[weaponId];
  if (!def || def.isMelee) return;
  const g = new THREE.Group();
  const wMesh = createWeaponViewmodel(weaponId, config.skin, true);
  wMesh.rotation.z = Math.PI / 2;
  wMesh.position.y = 0.22;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.56, 20), dropRingMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  const groundY = map.getTerrainHeight(pos.x, pos.z);
  g.add(wMesh, ring);
  g.position.set(pos.x, groundY, pos.z);
  scene.add(g);

  droppedWeapons.push({
    weaponId,
    mag: mag !== null ? mag : def.magSize,
    reserve: reserve !== null ? reserve : def.reserveMax,
    pos: new THREE.Vector3(pos.x, groundY, pos.z),
    group: g,
    mesh: wMesh
  });
  if (droppedWeapons.length > 14) {
    const old = droppedWeapons.shift();
    scene.remove(old.group);
  }
}

// Classic 3 CS:GO Slots: 1 = Primary, 2 = Pistol/Zeus, 3 = Karambit Knife
function resolveWeaponTargetSlot(weaponId) {
  return WEAPONS[weaponId].slot;
}

function dropPlayerActiveWeapon() {
  if (!player.alive || match.buyOpen || match.phase === 'MATCH_END') return;
  const inst = getActiveWeaponInst();
  if (!inst || player.activeSlot === 3) return; // Can't drop knife!
  const dropPos = player.pos.clone().add(new THREE.Vector3(-Math.sin(player.yaw) * 1.6, 0, -Math.cos(player.yaw) * 1.6));
  spawnDroppedWeapon(inst.id, dropPos, inst.mag, inst.reserve);
  addRadioLine('You', `Dropped ${WEAPONS[inst.id].name}`);
  player.slots[player.activeSlot] = null;
  audio.playPickup();
  const fallback = [1, 2, 3].find((s) => player.slots[s]);
  if (fallback) equipSlot(fallback, true);
  updateWeaponHUD();
}

function findNearestDrop(maxDist = 2.6) {
  let best = null, bestIdx = -1, bestD = maxDist;
  for (let i = 0; i < droppedWeapons.length; i++) {
    const d = player.pos.distanceTo(droppedWeapons[i].pos);
    if (d < bestD) { bestD = d; best = droppedWeapons[i]; bestIdx = i; }
  }
  return best ? { drop: best, index: bestIdx } : null;
}

function pickupDrop(drop, index) {
  const targetSlot = resolveWeaponTargetSlot(drop.weaponId);
  if (player.slots[targetSlot]) {
    const old = player.slots[targetSlot];
    spawnDroppedWeapon(old.id, player.pos.clone(), old.mag, old.reserve);
  }
  player.slots[targetSlot] = { id: drop.weaponId, mag: drop.mag, reserve: drop.reserve };
  if (targetSlot === 1 || targetSlot === 2) player.savedLoadout[targetSlot] = drop.weaponId;
  scene.remove(drop.group);
  droppedWeapons.splice(index, 1);
  audio.playPickup();
  equipSlot(targetSlot, true);
  updateWeaponHUD();
}

function findNearestDoor(maxDist = 3.1) {
  let best = null, bestD = maxDist;
  for (const d of (map.doors || [])) {
    const dist = Math.hypot(player.pos.x - d.pos.x, player.pos.z - d.pos.z);
    if (dist < bestD) { bestD = dist; best = d; }
  }
  return best;
}

function findNearestChest(maxDist = 2.6) {
  let best = null, bestD = maxDist;
  for (const ch of (map.chests || [])) {
    if (ch.opened) continue;
    const dist = Math.hypot(player.pos.x - ch.pos.x, player.pos.z - ch.pos.z);
    if (dist < bestD) { bestD = dist; best = ch; }
  }
  return best;
}

function findNearestClinic(maxDist = 2.9) {
  let best = null, bestD = maxDist;
  for (const cl of (map.clinics || [])) {
    const dist = Math.hypot(player.pos.x - cl.pos.x, player.pos.z - cl.pos.z);
    if (dist < bestD) { bestD = dist; best = cl; }
  }
  return best;
}

function openChestAndReward(chest) {
  if (!map.openChest(chest)) return;
  audio.playChestLoot();
  spawnImpactParticles(chest.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), new THREE.Vector3(0, 1, 0), sparkMat, 14);

  // Give exciting combo loot: Money + Extra Health (up to 150 HP) + Better High-Tier Weapon!
  const cashBonus = [900, 1250, 1600, 2000][Math.floor(Math.random() * 4)];
  player.money = Math.min(16000, player.money + cashBonus);

  const hpGain = 35;
  player.hp = Math.min(150, player.hp + hpGain);
  player.armor = Math.min(100, player.armor + 35);

  const elitePool = ['awp', 'ak47', 'm4a4', 'aug', 'p90', 'negev', 'deagle'].filter(
    (id) => id !== player.slots[1]?.id && id !== player.slots[2]?.id
  );
  const rewardWpnId = elitePool[Math.floor(Math.random() * elitePool.length)] || 'awp';
  const wDef = WEAPONS[rewardWpnId];
  const slot = wDef.slot;
  player.slots[slot] = makeWeaponInstance(rewardWpnId);
  if (slot === 1 || slot === 2) player.savedLoadout[slot] = rewardWpnId;
  equipSlot(slot, true);

  updateVitalsHUD();
  updateWeaponHUD();
  updateAliveIndicators();

  const summary = `🧰 ΣΕΝΤΟΥΚΙ: +$${cashBonus} • +${hpGain} HP • ${wDef.name}!`;
  showBanner('🧰 ΒΡΗΚΕΣ ΣΕΝΤΟΥΚΙ!', `+$${cashBonus} • ❤️ ${player.hp} HP • Νέο Όπλο: ${wDef.name}`, 3.2);
  addRadioLine('LOOT', summary);
}

function useMedicalClinic(clinic) {
  if (player.hp >= clinic.maxHp) {
    showBanner('🏥 ΙΑΤΡΕΙΟ', `Έχεις ήδη τη μέγιστη ζωή (${clinic.maxHp} HP)!`, 1.8);
    return;
  }
  if (player.money < clinic.cost) {
    showBanner('🏥 ΙΑΤΡΕΙΟ', `Χρειάζεσαι $${clinic.cost} για +${clinic.healAmount} HP (Έχεις $${player.money})`, 2.0);
    audio.playEmptyClick();
    return;
  }
  player.money -= clinic.cost;
  player.hp = Math.min(clinic.maxHp, player.hp + clinic.healAmount);
  audio.playHeal();
  updateVitalsHUD();
  updateAliveIndicators();
  showBanner('🏥 ΘΕΡΑΠΕΙΑ ΙΑΤΡΕΙΟΥ', `+${clinic.healAmount} HP • Ζωή τώρα: ${player.hp}/${clinic.maxHp} HP (-$${clinic.cost})`, 2.2);
}

function tryInteractOrPickup() {
  if (!player.alive || match.buyOpen || match.phase === 'MATCH_END') return;
  const clinic = findNearestClinic(2.9);
  if (clinic) { useMedicalClinic(clinic); return; }
  const chest = findNearestChest(2.6);
  if (chest) { openChestAndReward(chest); return; }
  const door = findNearestDoor(3.1);
  if (door) {
    const opened = map.toggleDoor(door);
    audio.playDoor(opened);
    return;
  }
  if (match.phase === 'LIVE') {
    const found = findNearestDrop(2.7);
    if (found) pickupDrop(found.drop, found.index);
  }
}

// ===== VIEWMODEL, SKINS, KNIVES, CROSSHAIR & INSPECT =====
function rebuildViewmodel() {
  if (player.viewmodel) { camera.remove(player.viewmodel); player.viewmodel = null; }
  const inst = getActiveWeaponInst();
  if (!inst || !player.alive) return;
  player.viewmodel = createWeaponViewmodel(inst.id, config.skin, false, config.knife, player.team);
  camera.add(player.viewmodel);
  player.equipAnim = 1.0;
}

function updateLoadoutSummary() {
  const el = document.getElementById('loadout-summary');
  if (!el) return;
  const kName = (KNIVES.find((k) => k.id === config.knife) || KNIVES[0]).name;
  const sName = (SKINS.find((s) => s.id === config.skin) || SKINS[0]).name;
  el.textContent = `🔪 ${kName} • 🎨 ${sName}`;
}

function setWeaponSkin(skinId) {
  config.skin = skinId;
  document.querySelectorAll('#opt-skin .seg').forEach((b) => b.classList.toggle('active', b.dataset.val === skinId));
  document.querySelectorAll('#buy-skin-pills .skin-pill').forEach((b) => b.classList.toggle('active', b.dataset.val === skinId));
  updateLoadoutSummary();
  if (player.alive && match.started) { rebuildViewmodel(); audio.playInspect(); }
}

function setKnifeModel(knifeId) {
  config.knife = knifeId;
  const kObj = KNIVES.find((k) => k.id === knifeId) || KNIVES[0];
  WEAPONS.knife.name = kObj.name;
  WEAPONS.knife.damage = kObj.damage;
  WEAPONS.knife.altDamage = kObj.altDamage;
  WEAPONS.knife.range = kObj.range;
  WEAPONS.knife.rpm = kObj.rpm;
  document.querySelectorAll('#opt-knife .seg').forEach((b) => b.classList.toggle('active', b.dataset.val === knifeId));
  updateLoadoutSummary();
  updateWeaponHUD();
  if (player.alive && match.started) {
    if (player.activeSlot === 3) {
      rebuildViewmodel();
      player.inspectTimer = 1.1;
    }
    audio.playInspect();
  }
}

function setCrosshairStyle(style) {
  config.crosshair = style;
  crosshair.className = `ch-${style}`;
}

function startInspect() {
  if (!player.alive || player.reloading || player.scopeStage > 0) return;
  player.inspectTimer = 1.35;
  audio.playInspect();
}

function equipSlot(slot, force = false) {
  if (!player.alive || !player.slots[slot]) return;
  if (!force && slot === player.activeSlot && player.viewmodel) return;
  player.lastSlot = player.activeSlot;
  player.activeSlot = slot;
  player.reloading = false;
  player.reloadTimer = 0;
  player.inspectTimer = 0;
  player.shotsInBurst = 0;
  reloadWrap.classList.add('hidden');
  setADS(false);
  setScope(0);
  rebuildViewmodel();
  updateWeaponHUD();
}

function setADS(active) {
  player.adsActive = !!active;
  crosshair.classList.toggle('ads-active', player.adsActive);
}

function toggleADS() {
  if (!player.alive || match.phase !== 'LIVE' || player.reloading || match.buyOpen) return;
  const def = getActiveWeaponDef();
  if (def.isMelee || def.hasScope) return;
  audio.playScope();
  setADS(!player.adsActive);
}

function setScope(stage) {
  const def = getActiveWeaponDef();
  const fovs = def.scopeFovs || [26, 12];
  player.scopeStage = stage;
  if (stage === 0) {
    camera.fov = 75;
    scopeOverlay.classList.add('hidden');
    crosshair.classList.remove('hidden');
    if (player.viewmodel) player.viewmodel.visible = true;
  } else {
    setADS(false);
    camera.fov = fovs[Math.min(stage - 1, fovs.length - 1)];
    scopeOverlay.classList.remove('hidden');
    crosshair.classList.add('hidden');
    if (player.viewmodel) player.viewmodel.visible = false;
  }
  camera.updateProjectionMatrix();
}

function toggleScope() {
  if (!player.alive || match.phase !== 'LIVE') return;
  const def = getActiveWeaponDef();
  if (!def.hasScope) return;
  const maxStages = (def.scopeFovs || [26, 12]).length;
  audio.playScope();
  setScope((player.scopeStage + 1) % (maxStages + 1));
}

function dropEmptyMag3D() {
  const magMesh = new THREE.Mesh(magDropGeo, magDropMat);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  magMesh.position.copy(camera.position).addScaledVector(right, 0.16).addScaledVector(up, -0.26).addScaledVector(fwd, 0.34);
  scene.add(magMesh);
  const vel = right.multiplyScalar(0.55).addScaledVector(up, -0.9).addScaledVector(fwd, 0.45);
  casings.push({ mesh: magMesh, vel, life: 2.4 });
}

function startReload() {
  if (!player.alive || player.reloading) return;
  const inst = getActiveWeaponInst();
  const def = getActiveWeaponDef();
  if (!inst || def.isMelee || def.reloadTime === 0 || inst.mag >= def.magSize || inst.reserve <= 0) return;

  setADS(false);
  setScope(0);
  player.inspectTimer = 0;
  player.reloading = true;
  player.reloadDuration = def.reloadTime * Math.pow(0.80, player.upgrades.reloadLvl);
  player.reloadTimer = player.reloadDuration;
  player.reloadStageFlags = { magOut: false, magIn: false, bolt: false };
  reloadWrap.classList.remove('hidden');
  audio.playReload();
}

// ===== GRENADES (HE, FLASH, SMOKE, MOLOTOV) =====
function throwGrenade(type) {
  if (!player.alive || match.phase !== 'LIVE' || match.buyOpen) return;
  if (!player.grenades[type] || player.grenades[type] <= 0) return;

  player.grenades[type]--;
  updateNadeHUD();
  player.throwAnimTimer = 0.36;
  audio.playGrenadeThrow();

  const callouts = {
    he: 'Fire in the hole!',
    flash: 'Throwing flashbang!',
    smoke: 'Laying down smoke!',
    molotov: 'Throwing incendiary!'
  };
  addRadioLine('You', callouts[type] || 'Grenade out!', true);

  const gInfo = GRENADES[type];
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.17, 10),
    new THREE.MeshStandardMaterial({ color: gInfo.color, roughness: 0.45, metalness: 0.4 })
  );
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.069, 0.069, 0.04, 10),
    new THREE.MeshBasicMaterial({ color: gInfo.band })
  );
  group.add(body, band);

  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const startPos = camera.position.clone().addScaledVector(forward, 0.7);
  group.position.copy(startPos);
  scene.add(group);

  const vel = forward.multiplyScalar(19.5);
  vel.y += 4.2;

  grenades.push({
    type, mesh: group, pos: startPos, vel,
    fuse: type === 'he' ? 1.55 : type === 'flash' ? 1.25 : 1.15,
    bounces: 0
  });
}

function detonateGrenade(g) {
  scene.remove(g.mesh);
  const pos = g.pos.clone();

  if (g.type === 'he') {
    spawnExplosionFX(pos, 1.0);
    const distP = pos.distanceTo(player.pos);
    audio.playExplosion(Math.max(0.25, 1.1 - distP / 45));
    player.shakeIntensity = Math.max(player.shakeIntensity, Math.max(0, 1 - distP / 28) * 0.45);
    const kills = botManager.damageBotsInRadius(pos, 9.5, 110, 'You', player.team, 'HE Grenade', {
      onKill: handleKillEvent, onDropWeapon: spawnDroppedWeapon
    });
    if (kills > 0) {
      player.kills += kills; player.roundKills += kills;
      player.money = Math.min(16000, player.money + kills * 300);
      triggerKillCallout(false); updateVitalsHUD();
    }
    if (distP < 7.5 && player.alive) {
      handlePlayerHit(Math.round(55 * (1 - distP / 8.5)), false, 'HE Grenade', player.team, 'HE Grenade', pos);
    }
  } else if (g.type === 'flash') {
    spawnExplosionFX(pos, 0.45, 0xffffff);
    botManager.blindBotsNear(pos, 18);
    const eye = camera.position.clone();
    const toFlash = pos.clone().sub(eye);
    const dist = toFlash.length();
    const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const facing = camDir.dot(toFlash.normalize());
    let blindStr = 0;
    if (dist < 22 && facing > 0.25 && map.hasLineOfSight(eye, pos)) {
      blindStr = Math.min(1, (1 - dist / 25) * (0.5 + facing * 0.6));
      player.blindVal = Math.max(player.blindVal, blindStr * 1.4);
    }
    audio.playFlashbang(blindStr);
  } else if (g.type === 'molotov') {
    for (const sm of smokeZones) {
      if (sm.pos.distanceTo(pos) < sm.radius + 1.2) {
        audio.playFireExtinguish();
        spawnDustPuff(pos, 0xe2e8f0, 2.2);
        return;
      }
    }
    audio.playMolotovShatter();
    const fireGroup = new THREE.Group();
    const gy = map.getTerrainHeight(pos.x, pos.z);
    fireGroup.position.set(pos.x, gy + 0.04, pos.z);

    // Scorched charred floor decal under realistic flames!
    const scorch = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 7.6),
      new THREE.MeshBasicMaterial({ map: fxTex.scorchTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
    );
    scorch.rotation.x = -Math.PI / 2;
    fireGroup.add(scorch);

    // Realistic glowing additive flame billboard sprites + rising dark fire smoke!
    const flames = [];
    for (let i = 0; i < 26; i++) {
      const ang = (i / 26) * Math.PI * 2 + Math.random() * 0.45;
      const rad = i < 6 ? Math.random() * 1.1 : 1.0 + Math.random() * 2.5;
      const baseScale = 1.25 + Math.random() * 1.15;
      const mat = new THREE.SpriteMaterial({
        map: fxTex.flameTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(Math.cos(ang) * rad, baseScale * 0.48, Math.sin(ang) * rad);
      sprite.scale.set(baseScale * 0.85, baseScale * 1.15, 1);
      fireGroup.add(sprite);
      flames.push({ mesh: sprite, baseScale, phase: Math.random() * 10 });
    }
    const fireLight = new THREE.PointLight(0xff6b00, 6.5, 13);
    fireLight.position.set(0, 1.3, 0);
    fireGroup.add(fireLight);
    scene.add(fireGroup);
    fireZones.push({
      pos: new THREE.Vector3(pos.x, gy + 0.2, pos.z),
      radius: 3.8, group: fireGroup, flames, light: fireLight, life: 7.0, tickAcc: 0
    });
  } else if (g.type === 'smoke') {
    for (let fi = fireZones.length - 1; fi >= 0; fi--) {
      if (fireZones[fi].pos.distanceTo(pos) < 6.2) {
        scene.remove(fireZones[fi].group);
        fireZones.splice(fi, 1);
        audio.playFireExtinguish();
      }
    }
    audio.playSmokePop();
    const cloudGroup = new THREE.Group();
    const gy = map.getTerrainHeight(pos.x, pos.z);
    cloudGroup.position.set(pos.x, gy, pos.z);
    // Realistic soft billowing volumetric smoke sprites!
    const puffs = [];
    for (let i = 0; i < 20; i++) {
      const sc = 3.8 + Math.random() * 2.6;
      const mat = new THREE.SpriteMaterial({
        map: fxTex.smokeTex,
        color: i % 2 === 0 ? 0xdde4ec : 0xc2ccd6,
        transparent: true,
        opacity: 0.82,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set((Math.random() - 0.5) * 5.0, 1.1 + Math.random() * 2.5, (Math.random() - 0.5) * 5.0);
      sp.scale.set(sc, sc, 1);
      cloudGroup.add(sp);
      puffs.push({ sprite: sp, baseScale: sc, phase: Math.random() * 6 });
    }
    scene.add(cloudGroup);
    smokeZones.push({
      pos: new THREE.Vector3(pos.x, gy + 1.6, pos.z),
      radius: 4.5, group: cloudGroup, puffs, life: 14.0, maxLife: 14.0
    });
  }
}

function spawnExplosionFX(pos, scale = 1.0, color = 0xff7b1c) {
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.6 * scale, 14, 12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 }));
  sphere.position.copy(pos);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.4 * scale, 0.9 * scale, 24), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(pos.x, Math.max(0.08, pos.y), pos.z);
  const light = new THREE.PointLight(color, 12 * scale, 22 * scale);
  light.position.copy(pos);
  scene.add(sphere, ring, light);
  explosions.push({ sphere, ring, light, scale, life: 0.45, maxLife: 0.45 });
  for (let i = 0; i < Math.round(16 * scale); i++) {
    const p = new THREE.Mesh(sparkGeo, sparkMat);
    p.position.copy(pos);
    const vel = new THREE.Vector3((Math.random() - 0.5) * 14, 3 + Math.random() * 9, (Math.random() - 0.5) * 14);
    scene.add(p);
    particles.push({ mesh: p, vel, life: 0.55 });
  }
}

// ===== C4 BOMB PLANT & DEFUSE =====
function resetBomb() {
  if (bomb.mesh) { scene.remove(bomb.mesh); bomb.mesh = null; }
  bomb.planted = false; bomb.site = null; bomb.timer = 35; bomb.beepAcc = 0;
  bombAlert.classList.add('hidden');
  timerPill.classList.remove('planted');
  c4Prompt.classList.add('hidden');
  btnTouchUse.classList.add('hidden');
  player.c4HoldTimer = 0;
}

function plantBombAt(siteKey, pos, planterName, fromRemote = false) {
  if (bomb.planted || match.phase !== 'LIVE') return;
  bomb.planted = true;
  bomb.site = siteKey;
  const by = map.getTerrainHeight(pos.x, pos.z) + 0.08;
  bomb.pos.set(pos.x, by, pos.z);
  bomb.timer = 35.0;
  bomb.beepAcc = 0;
  match.roundPlanter = planterName;

  bomb.mesh = createC4Mesh();
  bomb.mesh.position.copy(bomb.pos);
  scene.add(bomb.mesh);

  player.hasC4 = false;
  updateGearTags();

  bombAlert.textContent = `💣 BOMB PLANTED — SITE ${siteKey}`;
  bombAlert.classList.remove('hidden');
  timerPill.classList.add('planted');
  audio.playC4Beep(true);
  addRadioLine('HQ', `Bomb has been planted at Site ${siteKey}!`, true);
  showBanner('BOMB HAS BEEN PLANTED', `Site ${siteKey} (από ${planterName}) — 35s!`, 3.0);
  if (!fromRemote && mpPlayMode !== 'solo') {
    mp.sendEvent('plant', { site: siteKey, x: bomb.pos.x, y: bomb.pos.y, z: bomb.pos.z, planter: planterName });
  }
}

function defuseBombBy(defuserName, fromRemote = false) {
  if (!bomb.planted || match.phase !== 'LIVE') return;
  match.roundDefuser = defuserName;
  resetBomb();
  addRadioLine('HQ', 'Bomb has been defused!', true);
  if (!fromRemote && mpPlayMode !== 'solo') {
    mp.sendEvent('defuse', { defuser: defuserName });
  }
  finishRound('CT', `Η C4 απενεργοποιήθηκε από ${defuserName}`);
}

function detonateC4() {
  const pos = bomb.pos.clone();
  resetBomb();
  spawnExplosionFX(pos, 4.2, 0xff5500);
  audio.playExplosion(1.2);
  player.shakeIntensity = 0.95;
  finishRound('T', 'Η βόμβα C4 εξερράγη!');
}

// ===== SHOOTING (MULTI-PELLET SHOTGUN, SPRAY PATTERNS, ZEUS, KNIFE BACKSTAB) =====
function spawnTracer(start, end, color = 0xffe49a) {
  const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 });
  const line = new THREE.Line(geo, mat);
  scene.add(line);
  tracers.push({ line, life: color === 0x38e8ff ? 0.16 : 0.08 });
}

function ejectShellCasing() {
  const m = new THREE.Mesh(casingGeo, casingMat);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  m.position.copy(camera.position).addScaledVector(right, 0.28).addScaledVector(up, -0.14).addScaledVector(fwd, 0.32);
  scene.add(m);
  const vel = right.multiplyScalar(2.4 + Math.random() * 1.2).addScaledVector(up, 1.3 + Math.random() * 0.7).addScaledVector(fwd, -0.6);
  casings.push({ mesh: m, vel, life: 0.75 });
}

function spawnImpactParticles(point, normal, mat, count = 6) {
  for (let i = 0; i < count; i++) {
    const sp = new THREE.Mesh(sparkGeo, mat);
    sp.position.copy(point);
    const vel = normal.clone().multiplyScalar(1.8 + Math.random() * 3.0);
    vel.x += (Math.random() - 0.5) * 4; vel.y += Math.random() * 3.0; vel.z += (Math.random() - 0.5) * 4;
    scene.add(sp);
    particles.push({ mesh: sp, vel, life: 0.28 + Math.random() * 0.14 });
  }
}

function spawnDustPuff(point, colorHex = 0xd8c39e, size = 0.65) {
  const mat = new THREE.SpriteMaterial({
    map: fxTex.smokeTex,
    color: colorHex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.position.copy(point);
  sp.scale.set(size * 0.5, size * 0.5, 1);
  scene.add(sp);
  dustPuffs.push({ sprite: sp, maxSize: size, life: 0.48, maxLife: 0.48 });
}

function spawnWallDecal(point, normal) {
  const decal = new THREE.Mesh(decalGeo, decalMat);
  decal.position.copy(point).addScaledVector(normal, 0.018);
  decal.lookAt(point.clone().add(normal));
  decal.rotation.z = Math.random() * Math.PI * 2;
  scene.add(decal);
  decals.push(decal);
  if (decals.length > 56) scene.remove(decals.shift());
  spawnDustPuff(point.clone().addScaledVector(normal, 0.14), 0xd8c29a, 0.72);
}

function addKillCardSkull(isHeadshot) {
  if (!killCardsEl) return;
  const card = document.createElement('div');
  card.className = `kill-card ${isHeadshot ? 'hs' : ''}`;
  card.innerHTML = isHeadshot ? '<span>⌖</span>' : '<span>💀</span>';
  killCardsEl.appendChild(card);
  while (killCardsEl.children.length > 5) killCardsEl.removeChild(killCardsEl.firstChild);
}

function onPlayerScoredKill(isHeadshot, def, customBanner = '') {
  player.kills++;
  player.roundKills++;
  career.kills++;
  if (isHeadshot) career.headshots++;
  saveCareer();

  addKillCardSkull(isHeadshot);
  player.money = Math.min(16000, player.money + def.killReward);
  triggerKillCallout(isHeadshot, customBanner);

  // Deathmatch: instant HP boost + ammo refill + team score + 30-kill victory check!
  if (config.gameMode === 'deathmatch') {
    player.hp = Math.min(100, player.hp + 35);
    const inst = getActiveWeaponInst();
    if (inst && !def.isMelee) inst.mag = def.magSize;
    if (player.team === 'CT') match.ctScore++;
    else match.tScore++;
    updateScoreHUD();
    updateWeaponHUD();
    if (match.ctScore >= 30 || match.tScore >= 30) showMatchEnd();
  }

  // Arms Race (Gun Game): every 2 kills upgrades weapon along the CS:GO ladder!
  if (config.gameMode === 'armsrace') {
    player.hp = 100;
    const isFinalKnife = player.armsLevel >= ARMS_RACE_LADDER.length - 1;
    if (isFinalKnife) {
      if (player.team === 'CT') match.ctScore = config.winScore;
      else match.tScore = config.winScore;
      updateScoreHUD();
      showMatchEnd();
      return;
    }
    player.armsLevelKills++;
    if (player.armsLevelKills >= 2) {
      player.armsLevelKills = 0;
      player.armsLevel = Math.min(ARMS_RACE_LADDER.length - 1, player.armsLevel + 1);
      applyArmsRaceWeapon();
      audio.playKillStreak(4);
      showBanner('🎯 LEVEL UP!', `Νέο Όπλο: ${WEAPONS[ARMS_RACE_LADDER[player.armsLevel]].name}!`, 2.2);
    }
  }
  updateVitalsHUD();
}

function applyArmsRaceWeapon() {
  const wId = ARMS_RACE_LADDER[player.armsLevel];
  const def = WEAPONS[wId];
  player.slots[1] = def.slot === 1 ? makeWeaponInstance(wId) : null;
  player.slots[2] = def.slot === 2 ? makeWeaponInstance(wId) : makeWeaponInstance(player.team === 'CT' ? 'usp' : 'glock');
  player.slots[3] = makeWeaponInstance('knife');
  equipSlot(def.slot, true);
  if (armsRaceBar) {
    armsRaceBar.textContent = `🎯 ARMS RACE • LEVEL ${player.armsLevel + 1}/${ARMS_RACE_LADDER.length} (${def.name})`;
  }
}
function triggerKillCallout(isHeadshot, customText = '') {
  let text = customText;
  if (!text) {
    if (player.roundKills >= 5) text = '★ ACE! ★';
    else if (player.roundKills === 4) text = 'QUADRA KILL!';
    else if (player.roundKills === 3) text = 'TRIPLE KILL!';
    else if (player.roundKills === 2) text = 'DOUBLE KILL!';
    else if (isHeadshot) text = '⌖ HEADSHOT!';
  }
  if (text) {
    calloutBadge.textContent = text;
    calloutBadge.classList.remove('hidden');
    player.calloutTimer = 1.65;
    if (player.roundKills >= 2) audio.playKillStreak(player.roundKills);
  }
}

function playerShoot(isAltFire = false) {
  if (!player.alive || match.phase !== 'LIVE' || player.reloading) return;
  if (player.fireCooldown > 0) return;

  const inst = getActiveWeaponInst();
  const def = getActiveWeaponDef();
  if (!inst) return;

  if (!def.isMelee && inst.mag <= 0) {
    audio.playEmptyClick();
    player.fireCooldown = 0.25;
    if (inst.reserve > 0) startReload();
    return;
  }

  player.inspectTimer = 0;
  player.fireCooldown = isAltFire && def.isMelee ? 0.65 : (60 / def.rpm);
  player.shotsInBurst++;
  player.burstResetTimer = 0.32;

  if (!def.isMelee) {
    inst.mag--;
    updateWeaponHUD();
    if (!def.isZeus) ejectShellCasing();
  }

  audio.playShot(def.id, 1.0);
  if (def.isMelee) {
    player.knifeSwingTimer = isAltFire ? 0.38 : 0.28;
    player.knifeSwingType = isAltFire ? 'stab' : 'slash';
  }
  if (def.id === 'awp' || def.id === 'scout' || def.id === 'nova') {
    player.boltAnimTimer = 0.65;
    setTimeout(() => { if (player.alive && !player.reloading) audio.playReloadStage('bolt', def.id); }, 180);
  }
  if (def.id === 'awp' || def.id === 'nova' || def.id === 'xm1014' || def.id === 'revolver') player.shakeIntensity = Math.max(player.shakeIntensity, 0.16);
  if (!def.isMelee) player.camRoll += (Math.random() - 0.5) * 0.016;

  if (player.viewmodel && !def.isMelee) {
    const { flashGroup, flashLight } = player.viewmodel.userData;
    flashGroup.visible = true;
    flashGroup.rotation.z = Math.random() * Math.PI;
    flashLight.intensity = 3.8;
    player.flashTimer = 0.048;
  }
  player.recoilKick = Math.min(1, player.recoilKick + (def.id === 'awp' || def.id === 'nova' ? 0.95 : 0.36));

  const moveMag = Math.hypot(controls.state.forward, controls.state.right);
  let baseSpread = def.spread;
  // Negev CS:GO Laser Beam lock-in after 9 shots!
  if (def.laserAfter && player.shotsInBurst >= def.laserAfter) baseSpread = 0.006;
  if (def.hasScope && def.unscopedSpread && player.scopeStage === 0) baseSpread = def.unscopedSpread;
  if (moveMag > 0.1) baseSpread += def.moveSpread * (controls.state.walk || controls.state.crouch ? 0.32 : 1.0);
  if (!player.grounded && !def.jumpAccurate) baseSpread += 0.058;
  baseSpread += player.recoilHeat * 0.014;
  baseSpread *= Math.pow(0.75, player.upgrades.recoilLvl);
  if (player.adsActive && !def.isMelee) baseSpread *= 0.42; // Crisp pinpoint ADS accuracy!

  const origin = camera.position.clone();
  const lanEnemyMeshes = [];
  for (const peer of lanPeers.values()) {
    if (peer.alive && peer.team !== player.team && peer.hitboxes) {
      lanEnemyMeshes.push(...peer.hitboxes);
    }
  }
  const enemyMeshes = [
    ...botManager.hitboxMeshes.filter((m) => m.userData.bot.alive && m.userData.bot.team !== player.team),
    ...lanEnemyMeshes
  ];
  const pelletCount = def.pellets || 1;
  let anyHit = false, anyHS = false;

  // Gentle Smart Magnetic Aim-Assist on Ground so aiming feels super smooth & easy!
  let assistDir = null;
  if (!def.isMelee && pelletCount === 1) {
    const camFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    let bestDot = 0.9962; // Tight ~5° cone around crosshair
    for (const bot of botManager.bots) {
      if (!bot.alive || bot.team === player.team) continue;
      const aimPt = new THREE.Vector3(bot.pos.x, bot.pos.y + 1.32, bot.pos.z);
      const toBot = aimPt.clone().sub(origin);
      const dist = toBot.length();
      if (dist > def.range || dist < 1.2) continue;
      const dNorm = toBot.normalize();
      const dot = camFwd.dot(dNorm);
      if (dot > bestDot && map.hasLineOfSight(origin, aimPt, smokeZones)) {
        bestDot = dot;
        assistDir = dNorm;
      }
    }
  }

  for (let p = 0; p < pelletCount; p++) {
    const dir = new THREE.Vector3(0, 0, -1);
    const sp = baseSpread + (def.pelletSpread || 0);
    dir.x += (Math.random() - 0.5) * sp * 2;
    dir.y += (Math.random() - 0.5) * sp * 2;
    dir.normalize().applyQuaternion(camera.quaternion);
    if (assistDir) dir.lerp(assistDir, player.adsActive ? 0.85 : 0.68).normalize();

    raycaster.set(origin, dir);
    raycaster.far = def.range;

    const mapHits = raycaster.intersectObjects(map.mapMeshes, false);
    const closestMap = mapHits.length > 0 ? mapHits[0] : null;
    // Authentic CS:GO Wallbang: penetrate thin wooden crates & Mid Double Doors!
    let solidDist = def.range;
    let wallbangBarrier = null;
    if (closestMap) {
      if (closestMap.object.userData.penetrable && !def.isMelee && !def.isZeus) {
        wallbangBarrier = closestMap;
        // Find next non-penetrable wall behind the door/crate
        const solidHit = mapHits.find((h) => !h.object.userData.penetrable);
        solidDist = solidHit ? solidHit.distance : def.range;
      } else {
        solidDist = closestMap.distance;
      }
    }

    const botHits = raycaster.intersectObjects(enemyMeshes, false);
    const closestBotHit = botHits.length > 0 && botHits[0].distance < solidDist ? botHits[0] : null;
    const isWallbang = !!(closestBotHit && wallbangBarrier && closestBotHit.distance > wallbangBarrier.distance);
    let endPoint = origin.clone().addScaledVector(dir, closestMap ? closestMap.distance : def.range);

    // Always put bullet hole on Mid Door / Crate AND knock over Wooden Crates (ONLY Crates fall!)
    if (wallbangBarrier && wallbangBarrier.face) {
      const wn = wallbangBarrier.face.normal.clone().transformDirection(wallbangBarrier.object.matrixWorld);
      spawnWallDecal(wallbangBarrier.point, wn);
      if (p < 2) spawnImpactParticles(wallbangBarrier.point, wn, sparkMat, 3);
      if (wallbangBarrier.object.userData.crateObj && map?.damageCrate) {
        const fell = map.damageCrate(wallbangBarrier.object, def.damage, dir);
        if (fell) { anyHit = true; spawnDustPuff(wallbangBarrier.point, 0xc29b61, 1.4); }
      }
    }

    if (closestBotHit) {
      endPoint = closestBotHit.point.clone();
      // Check if we hit a REAL ONLINE / WI-FI LAN FRIEND!
      if (closestBotHit.object.userData.lanPeer) {
        const peer = closestBotHit.object.userData.lanPeer;
        if (peer.team === player.team) continue; // Friendly fire protection in Co-op!
        const zone = closestBotHit.object.userData.hitZone;
        const isHead = zone === 'head' && !def.isZeus;
        const dmg = Math.round(def.damage * (isHead ? def.headMult : 1.0));
        anyHit = true;
        if (isHead) anyHS = true;
        spawnImpactParticles(endPoint, dir.clone().negate(), isHead ? hsSparkMat : bloodMat, isHead ? 10 : 6);
        mp.sendEvent('hit', {
          targetId: peer.id,
          dmg,
          isHead,
          attackerName: career.name || 'Player',
          attackerTeam: player.team,
          weaponName: def.name,
          pos: { x: +player.pos.x.toFixed(1), y: +player.pos.y.toFixed(1), z: +player.pos.z.toFixed(1) }
        });
        // Optimistically award kill if this shot drops friend HP <= 0
        peer.hp = Math.max(0, (peer.hp ?? 100) - dmg);
        if (peer.hp <= 0 && peer.alive) {
          peer.alive = false;
          const killInfo = {
            killerName: career.name || 'You', killerTeam: player.team,
            victimName: peer.name, victimTeam: peer.team,
            weaponName: def.name, isHeadshot: isHead
          };
          handleKillEvent(killInfo);
          mp.sendEvent('kill', killInfo);
          onPlayerScoredKill(isHead, def, isHead ? '⌖ FRIEND HEADSHOT!' : '');
        }
        continue;
      }

      const bot = closestBotHit.object.userData.bot;
      const zone = closestBotHit.object.userData.hitZone;
      const isHead = zone === 'head' && !def.isZeus;
      let dmg = def.damage;
      let backstab = false;

      if (def.isMelee && isAltFire) {
        const botFwd = new THREE.Vector3(Math.sin(bot.yaw), 0, Math.cos(bot.yaw));
        const toBot = bot.pos.clone().sub(player.pos).normalize();
        backstab = botFwd.dot(toBot) > 0.45;
        dmg = backstab ? def.backstabDamage : def.altDamage;
      } else {
        const mult = isHead ? def.headMult : zone === 'legs' ? 0.78 : 1.0;
        const dmgUp = 1 + player.upgrades.dmgLvl * 0.20;
        dmg = Math.round(def.damage * mult * dmgUp * (isWallbang ? 0.56 : 1.0));
      }

      // Check CS:GO Pro Kill Feed Conditions: Through-Smoke & Sniper No-Scope!
      const isNoScope = !!(def.hasScope && (def.id === 'awp' || def.id === 'scout') && player.scopeStage === 0);
      let isThroughSmoke = false;
      for (const sm of smokeZones) {
        const seg = endPoint.clone().sub(origin);
        const lenSq = seg.lengthSq();
        if (lenSq > 0.01) {
          const t = Math.max(0, Math.min(1, sm.pos.clone().sub(origin).dot(seg) / lenSq));
          if (origin.clone().addScaledVector(seg, t).distanceTo(sm.pos) < sm.radius) {
            isThroughSmoke = true; break;
          }
        }
      }

      // Record Damage Given for CS:GO Death Summary Card
      const dg = player.damageGiven.get(bot.name) || { dmg: 0, hits: 0 };
      dg.dmg += dmg; dg.hits++;
      player.damageGiven.set(bot.name, dg);

      anyHit = true;
      if (isHead || backstab) anyHS = true;
      spawnImpactParticles(endPoint, dir.clone().negate(), isHead ? hsSparkMat : bloodMat, pelletCount > 1 ? 3 : (isHead ? 10 : 6));
      // Realistic blood splatter decal on the ground beneath the hit soldier!
      const bd = new THREE.Mesh(bloodDecalGeo, bloodDecalMat);
      bd.rotation.x = -Math.PI / 2;
      bd.rotation.z = Math.random() * Math.PI * 2;
      bd.position.set(bot.pos.x + (Math.random() - 0.5) * 0.6, map.getTerrainHeight(bot.pos.x, bot.pos.z) + 0.04, bot.pos.z + (Math.random() - 0.5) * 0.6);
      scene.add(bd);
      decals.push(bd);
      if (decals.length > 64) scene.remove(decals.shift());

      const killed = botManager.damageBot(bot, dmg, isHead, career.name || 'You', player.team, def.name, {
        onKill: handleKillEvent, onDropWeapon: spawnDroppedWeapon
      }, { isWallbang, isNoScope, isThroughSmoke });
      if (killed) {
        onPlayerScoredKill(
          isHead,
          def,
          backstab ? '🔪 BACKSTAB!' :
          isWallbang ? '🧱 WALLBANG!' :
          isNoScope ? '⚡ NO-SCOPE!' :
          def.isZeus ? '⚡ ZAPPED!' : ''
        );
      }
    } else if (closestMap && !wallbangBarrier) {
      endPoint = closestMap.point.clone();
      if (closestMap.object.userData.crateObj && map?.damageCrate) {
        const fell = map.damageCrate(closestMap.object, def.damage, dir);
        if (fell) { anyHit = true; spawnDustPuff(endPoint, 0xc29b61, 1.4); }
      }
      if (!def.isMelee && closestMap.face) {
        const worldNormal = closestMap.face.normal.clone().transformDirection(closestMap.object.matrixWorld);
        spawnWallDecal(endPoint, worldNormal);
        if (p < 3) spawnImpactParticles(endPoint, worldNormal, sparkMat, 4);
      }
    }

    if (!def.isMelee) {
      const barrelStart = origin.clone()
        .addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), 0.14)
        .addScaledVector(new THREE.Vector3(0, -1, 0).applyQuaternion(camera.quaternion), 0.10)
        .addScaledVector(dir, 0.65);
      spawnTracer(barrelStart, endPoint, def.isZeus ? 0x38e8ff : 0xffe49a);
      // Realistic subtle gunpowder smoke wisp rising from barrel!
      if (p === 0 && Math.random() < 0.7) spawnDustPuff(barrelStart, 0xcbd5e1, 0.34);
    }
  }

  if (anyHit) { showHitmarker(anyHS); audio.playHit(anyHS); }

  // Authentic CS:GO Spray Pattern Recoil Climb (steadier with ADS + Recoil Upgrade!)
  const adsRec = (player.adsActive ? 0.62 : 1.0) * Math.pow(0.75, player.upgrades.recoilLvl);
  if (def.sprayPattern) {
    const idx = Math.min(player.shotsInBurst - 1, def.sprayPattern.length - 1);
    const [syaw, spitch] = def.sprayPattern[idx];
    player.pitch = Math.min(Math.PI / 2 - 0.05, player.pitch + spitch * adsRec);
    player.yaw += syaw * adsRec;
  } else {
    player.pitch = Math.min(Math.PI / 2 - 0.05, player.pitch + def.recoilPitch * adsRec);
    player.yaw += (Math.random() - 0.5) * def.recoilYaw * 2 * adsRec;
  }
  player.recoilHeat = Math.min(1.5, player.recoilHeat + 0.28);

  if ((def.id === 'awp' || def.id === 'scout') && player.scopeStage > 0) setScope(0);
  if (def.isZeus && inst.mag === 0) {
    player.slots[2] = makeWeaponInstance(player.team === 'CT' ? 'usp' : 'glock');
    setTimeout(() => equipSlot(2, true), 350);
  } else if (!def.isMelee && inst.mag === 0 && inst.reserve > 0) {
    setTimeout(() => startReload(), 160);
  }
}

// ===== ON-FOOT / MID-PARACHUTE 1ST-PERSON SHOOTING IN OPEN WORLD! =====
function playerShootOpenWorld(isAltFire = false) {
  if (!seaAir.active || !seaAir.onFoot || !player.alive || player.reloading || match.buyOpen || player.fireCooldown > 0) return;
  const inst = getActiveWeaponInst();
  const def = getActiveWeaponDef();
  if (!inst) return;
  if (!def.isMelee && inst.mag <= 0) {
    audio.playEmptyClick();
    if (inst.reserve > 0) startReload();
    return;
  }

  player.fireCooldown = 60 / def.rpm;
  player.recoilKick = 1.0;
  player.recoilHeat = Math.min(1.4, player.recoilHeat + 0.24);
  player.inspectTimer = 0;

  if (def.isMelee) {
    player.knifeSwingTimer = isAltFire ? 0.38 : 0.28;
    player.knifeSwingType = isAltFire ? 'stab' : 'slash';
    audio.playKnifeSwing(isAltFire);
  } else {
    inst.mag--;
    updateWeaponHUD();
    player.flashTimer = 0.055;
    if (player.viewmodel?.userData?.flashGroup) {
      player.viewmodel.userData.flashGroup.visible = true;
      player.viewmodel.userData.flashGroup.rotation.z = Math.random() * Math.PI * 2;
      player.viewmodel.userData.flashLight.intensity = 6.5;
    }
    audio.playGunshot(def.id);
    if (def.id === 'awp' || def.id === 'scout' || def.id === 'nova') player.boltAnimTimer = 0.65;
  }

  const origin = camera.position.clone();
  const pellets = def.pellets || 1;
  const adsMult = player.adsActive || player.scopeStage > 0 ? 0.25 : 1.0;
  const dmgUp = 1 + player.upgrades.dmgLvl * 0.20;
  const dmg = Math.round((def.isMelee && isAltFire ? def.altDamage : def.damage) * dmgUp);

  for (let p = 0; p < pellets; p++) {
    const dir = new THREE.Vector3(0, 0, -1);
    const sp = (def.spread + (def.pelletSpread || 0)) * adsMult;
    dir.x += (Math.random() - 0.5) * sp * 2;
    dir.y += (Math.random() - 0.5) * sp * 2;
    dir.normalize().applyQuaternion(camera.quaternion);

    const res = seaAir.handleFootShot(origin, dir, dmg, Math.max(def.range, 160), def.isMelee);
    if (!def.isMelee) {
      const barrelStart = origin.clone()
        .addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), 0.14)
        .addScaledVector(new THREE.Vector3(0, -1, 0).applyQuaternion(camera.quaternion), 0.10)
        .addScaledVector(dir, 0.65);
      spawnTracer(barrelStart, res.point, def.isZeus ? 0x38e8ff : 0xffe49a);
      if (res.hit && p < 3) spawnImpactParticles(res.point, dir.clone().negate(), sparkMat, 5);
    }
  }

  // Crisp recoil kick on camera pitch!
  const adsRec = (player.adsActive ? 0.58 : 1.0) * Math.pow(0.75, player.upgrades.recoilLvl);
  seaAir.footPitch = Math.min(Math.PI / 2 - 0.08, seaAir.footPitch + def.recoilPitch * adsRec);
  if ((def.id === 'awp' || def.id === 'scout') && player.scopeStage > 0) setScope(0);
  if (!def.isMelee && inst.mag === 0 && inst.reserve > 0) setTimeout(() => startReload(), 160);
}

function showHitmarker(isHeadshot) {
  hitmarker.classList.remove('hidden');
  hitmarker.classList.toggle('headshot', isHeadshot);
  player.hitmarkerTimer = isHeadshot ? 0.26 : 0.14;
}

function handlePlayerHit(dmg, isHead, attackerName, attackerTeam, weaponName, sourcePos) {
  if (!player.alive || match.phase !== 'LIVE') return;

  let finalDmg = dmg;
  if (player.armor > 0 && weaponName !== 'AWP' && weaponName !== 'HE Grenade') {
    const headProtected = isHead && player.helmet;
    const absorbRatio = isHead ? (headProtected ? 0.22 : 0) : 0.38;
    const absorbed = Math.min(player.armor, Math.round(dmg * absorbRatio));
    player.armor -= absorbed;
    finalDmg = Math.max(4, Math.round(dmg - absorbed * 0.75));
  }

  player.hp = Math.max(0, player.hp - finalDmg);
  const dtLog = player.damageTaken.get(attackerName) || { dmg: 0, hits: 0 };
  dtLog.dmg += finalDmg; dtLog.hits++;
  player.damageTaken.set(attackerName, dtLog);

  player.damageFlashVal = 0.85;
  player.timeSinceDamaged = 0;
  player.shakeIntensity = Math.max(player.shakeIntensity, 0.14);
  if (sourcePos) { player.hitSourcePos = sourcePos.clone(); player.hitDirTimer = 0.75; }
  audio.playDamageTaken();
  updateVitalsHUD();
  updateAliveIndicators();

  if (player.hp <= 0) {
    player.alive = false;
    player.deaths++;
    if (player.slots[1]) spawnDroppedWeapon(player.slots[1].id, player.pos.clone());
    setADS(false);
    setScope(0);
    if (player.viewmodel) player.viewmodel.visible = false;
    handleKillEvent({
      killerName: attackerName, killerTeam: attackerTeam,
      victimName: 'You', victimTeam: player.team, weaponName, isHeadshot: isHead
    });

    // Show Authentic CS:GO Death Damage Summary Card!
    const given = player.damageGiven.get(attackerName) || { dmg: 0, hits: 0 };
    const taken = player.damageTaken.get(attackerName) || { dmg: finalDmg, hits: 1 };
    document.getElementById('dc-killer').textContent = `KILLED BY ${attackerName.toUpperCase()} • ${weaponName}${isHead ? ' ⌖ HS' : ''}`;
    document.getElementById('dc-given').textContent = `Damage Given to ${attackerName}: ${given.dmg} in ${given.hits} hit${given.hits === 1 ? '' : 's'}`;
    document.getElementById('dc-taken').textContent = `Damage Taken from ${attackerName}: ${taken.dmg} in ${taken.hits} hit${taken.hits === 1 ? '' : 's'}`;
    deathCard.classList.remove('hidden');

    // Deathmatch / Arms Race: Instant 2.2s Respawn instead of waiting for round end!
    if (config.gameMode !== 'competitive') {
      player.respawnTimer = 2.2;
      if (killCardsEl) killCardsEl.innerHTML = '';
      player.roundKills = 0;
      if (attackerTeam === 'CT' && config.gameMode === 'deathmatch') match.ctScore++;
      else if (attackerTeam === 'T' && config.gameMode === 'deathmatch') match.tScore++;
      updateScoreHUD();
    } else {
      spectatorBar.classList.remove('hidden');
      checkRoundWinCondition();
    }
  }
}

function handleKillEvent({ killerName, killerTeam, victimName, victimTeam, weaponName, isHeadshot, isWallbang, isNoScope, isThroughSmoke }) {
  const item = document.createElement('div');
  item.className = 'kf-item';
  item.innerHTML = `
    <span class="${killerTeam === 'CT' ? 'kf-ct' : 'kf-t'}">${killerName}</span>
    <span class="kf-wpn">${weaponName}</span>
    ${isNoScope ? '<span class="kf-hs" title="No-Scope">⚡</span>' : ''}
    ${isThroughSmoke ? '<span class="kf-wpn" title="Through Smoke">💨</span>' : ''}
    ${isWallbang ? '<span class="kf-wpn" title="Wallbang">🧱</span>' : ''}
    ${isHeadshot ? '<span class="kf-hs" title="Headshot">⌖</span>' : ''}
    <span class="${victimTeam === 'CT' ? 'kf-ct' : 'kf-t'}">${victimName}</span>
  `;
  killFeed.prepend(item);
  while (killFeed.children.length > 5) killFeed.removeChild(killFeed.lastChild);
  setTimeout(() => item.remove(), 5500);
  updateAliveIndicators();
  checkRoundWinCondition();
}

// ===== ROUND, HALFTIME SIDE-SWAP & MVP SYSTEM =====
function startNewMatch(fromRemoteHost = false) {
  audio.unlock();
  match.started = true;
  match.paused = false;
  match.buyOpen = false;
  match.round = 1;
  match.swappedSides = false;
  match.ctScore = 0;
  match.tScore = 0;
  match.ctLossStreak = 0;
  match.tLossStreak = 0;

  player.team = config.team;
  player.money = 5000;
  player.armor = 0;
  player.upgrades = { hpLvl: 0, dmgLvl: 0, speedLvl: 0, reloadLvl: 0, recoilLvl: 0 };
  player.helmet = false;
  player.defuseKit = false;
  player.kills = 0;
  player.deaths = 0;
  player.mvps = 0;
  player.respawnTimer = 0;
  player.armsLevel = 0;
  player.armsLevelKills = 0;
  if (killCardsEl) killCardsEl.innerHTML = '';
  armsRaceBar?.classList.toggle('hidden', config.gameMode !== 'armsrace');
  player.slots = {
    1: makeWeaponInstance(player.team === 'CT' ? 'm4a1s' : 'ak47'),
    2: makeWeaponInstance(player.team === 'CT' ? 'usp' : 'glock'),
    3: makeWeaponInstance('knife')
  };
  player.savedLoadout = { 1: null, 2: null };
  player.grenades = { he: 1, flash: 1, smoke: 1, molotov: 1 };
  player.activeSlot = 1;

  // ===== SEA & AIR VEHICLE WARFARE MODE (AIRPORT RUNWAY, WARSHIPS, JETS & HELICOPTERS!) =====
  if (isVehicleMode(config.gameMode)) {
    if (map) { map.dispose(); map = null; }
    botManager.clear();
    clearDynamicWorldObjects();
    if (player.viewmodel) { camera.remove(player.viewmodel); player.viewmodel = null; }
    setADS(false);
    setScope(0);
    player.alive = true;
    player.money = 2500; // Generous $2500 starting cash to buy Cars, Tanks, Ships, Submarines, Jets & Upgrades in [B]!

    camera.far = 2200;
    camera.updateProjectionMatrix();

    mainMenu.classList.add('hidden');
    matchEnd.classList.add('hidden');
    hud.classList.remove('hidden');
    spectatorBar.classList.add('hidden');
    deathCard.classList.add('hidden');
    c4Prompt.classList.add('hidden');
    vehHudEl?.classList.remove('hidden');
    document.querySelector('.hud-bottom-right')?.classList.add('hidden');

    match.phase = 'LIVE';
    match.phaseTimer = 300;
    const startVeh = config.gameMode === 'openworld'
      ? (VEHICLES[config.vehicle] ? config.vehicle : 'car')
      : config.gameMode === 'air'
        ? (VEHICLES[config.vehicle]?.domain === 'air' ? config.vehicle : 'jet')
        : config.gameMode === 'naval'
          ? (VEHICLES[config.vehicle]?.domain === 'sea' ? config.vehicle : 'gunboat')
          : config.vehicle;

    seaAir.start(config.gameMode, player.team, startVeh, config.difficulty);
    if (!fromRemoteHost && mpPlayMode !== 'solo' && mp.isHost) {
      mp.broadcastMatchStart({
        mapId: config.mapId,
        gameMode: config.gameMode,
        vehicle: startVeh,
        withBots: mpWithBots,
        teamSize: config.teamSize
      });
    }
    updateVehicleHotbarState();
    updateVitalsHUD();
    elZoneLabel.textContent = config.gameMode === 'openworld'
      ? '🌍 OPEN WORLD — ΑΕΡΟΔΡΟΜΙΟ & 3 ΠΟΛΕΙΣ'
      : config.gameMode === 'naval'
        ? '⚓ NAVAL HARBOR & SEA'
        : config.gameMode === 'air'
          ? '🛫 MILITARY AIRPORT & SKY'
          : '🛫⚓ AIRPORT, SEA & SKY';
    elRoundInfo.textContent = 'FIRST TO 25';
    updateScoreHUD();
    showBanner(
      config.gameMode === 'openworld'
        ? '🌍 OPEN WORLD: ΠΟΛΕΙΣ, ΑΜΑΞΙΑ, ΤΑΝΚΣ & ΑΕΡΟΠΛΑΝΑ!'
        : config.gameMode === 'naval'
          ? '⚓ ΝΑΥΜΑΧΙΑ ΑΠΟ ΤΟ ΛΙΜΑΝΙ!'
          : config.gameMode === 'air'
            ? '🛫 ΑΠΟΓΕΙΩΣΗ ΑΠΟ ΤΟ ΑΕΡΟΔΡΟΜΙΟ!'
            : '🛫⚓ ΑΕΡΟΔΡΟΜΙΟ, ΘΑΛΑΣΣΑ & ΑΕΡΑΣ!',
      '[E]: Έξοδος από Όχημα / 🪂 Αλεξίπτωτο (πυροβολείς στον αέρα!) • 🏊 Κολύμπι • Μπες σε όλα τα κτίρια • [B]: Κατάστημα',
      4.6
    );
    audio.playRoundStart();
    controls.requestLock();
    return;
  }

  // Standard Infantry Mode — clean up any active Sea/Air arena & restore ground map!
  if (seaAir.active) seaAir.dispose();
  vehHudEl?.classList.add('hidden');
  vehLockBox?.classList.add('hidden');
  document.querySelector('.hud-bottom-right')?.classList.remove('hidden');
  camera.far = 420;
  camera.updateProjectionMatrix();

  const chosenMap = config.mapMode === 'random' ? pickRandomMap(map?.mapId) : config.mapMode;
  switchMap(chosenMap, true); // Rebuild so the Medical Clinic & Loot Houses spawn in fresh RANDOM spots!

  const effectiveTeamSize = (mpPlayMode !== 'solo' && !mpWithBots) ? 0 : config.teamSize;
  botManager.initMatch(player.team, config.difficulty, effectiveTeamSize);

  // If we are the Host in Online/LAN mode, launch ALL friends in the room onto the same map & mode!
  if (!fromRemoteHost && mpPlayMode !== 'solo' && mp.isHost) {
    mp.broadcastMatchStart({
      mapId: chosenMap,
      gameMode: config.gameMode,
      withBots: mpWithBots,
      teamSize: config.teamSize
    });
  }

  mainMenu.classList.add('hidden');
  matchEnd.classList.add('hidden');
  hud.classList.remove('hidden');

  startRound(true);
  controls.requestLock();
}

function clearDynamicWorldObjects() {
  for (const g of grenades) scene.remove(g.mesh);
  grenades.length = 0;
  for (const s of smokeZones) scene.remove(s.group);
  smokeZones.length = 0;
  for (const f of fireZones) scene.remove(f.group);
  fireZones.length = 0;
  for (const e of explosions) scene.remove(e.sphere, e.ring, e.light);
  explosions.length = 0;
  for (const d of droppedWeapons) scene.remove(d.group);
  droppedWeapons.length = 0;
  resetBomb();
}

function performHalftimeSwap() {
  match.swappedSides = true;
  // Swap CT <-> T scores & sides!
  const prevCT = match.ctScore;
  match.ctScore = match.tScore;
  match.tScore = prevCT;
  match.ctLossStreak = 0;
  match.tLossStreak = 0;

  player.team = player.team === 'CT' ? 'T' : 'CT';
  player.money = Math.max(player.money, 4500);
  // KEEP YOUR BOUGHT WEAPONS EVEN ACROSS HALFTIME!
  if (!player.savedLoadout[1]) {
    player.slots[1] = makeWeaponInstance(player.team === 'CT' ? 'm4a1s' : 'ak47');
  }
  if (!player.savedLoadout[2]) {
    player.slots[2] = makeWeaponInstance(player.team === 'CT' ? 'usp' : 'glock');
  }
  player.slots[3] = makeWeaponInstance('knife');
  player.grenades = { he: 1, flash: 1, smoke: 1, molotov: 1 };
  player.activeSlot = 1;

  // Rebuild bots on swapped sides preserving total score feeling
  botManager.initMatch(player.team, config.difficulty, config.teamSize);
  addRadioLine('HQ', 'HALFTIME! Switching sides!', true);
  showBanner('HALFTIME — SWITCHING SIDES!', `Τώρα παίζεις ως ${player.team === 'CT' ? 'COUNTER-TERRORIST' : 'TERRORIST'}!`, 4.0);
}

function startRound(isMatchOrHalfStart = false) {
  clearDynamicWorldObjects();
  map.resetInteractables?.();
  match.phase = 'FREEZE';
  match.phaseTimer = 5.0;
  match.buyTimeLeft = 22;
  match.roundPlanter = null;
  match.roundDefuser = null;
  player.roundKills = 0;

  const spawns = player.team === 'CT' ? map.ctSpawns : map.tSpawns;
  player.pos.copy(spawns[0]);
  player.velX = 0; player.velZ = 0; player.velY = 0;
  player.damageGiven.clear();
  player.damageTaken.clear();
  deathCard.classList.add('hidden');
  match.radioOpen = false;
  radioMenu.classList.add('hidden');
  player.yaw = player.team === 'CT' ? Math.PI : 0;
  player.pitch = 0;
  player.hp = 100 + player.upgrades.hpLvl * 25;
  player.hasC4 = (player.team === 'T');

  // ALWAYS GUARANTEE YOUR BOUGHT WEAPONS SURVIVE EVERY ROUND CHANGE (EVEN AFTER DEATH OR HALFTIME!)
  if (player.savedLoadout[1]) {
    player.slots[1] = makeWeaponInstance(player.savedLoadout[1]);
  } else if (!player.slots[1]) {
    player.slots[1] = makeWeaponInstance(player.team === 'CT' ? 'm4a1s' : 'ak47');
  }
  if (player.savedLoadout[2]) {
    player.slots[2] = makeWeaponInstance(player.savedLoadout[2]);
  } else if (!player.slots[2]) {
    player.slots[2] = makeWeaponInstance(player.team === 'CT' ? 'usp' : 'glock');
  }
  player.slots[3] = makeWeaponInstance('knife');

  if (isMatchOrHalfStart) {
    player.armor = Math.max(50, player.armor);
    player.grenades = { he: 1, flash: 1, smoke: 1, molotov: 1 };
  }
  // Always refill magazines cleanly for your kept weapons!
  for (const s of [1, 2]) {
    if (player.slots[s]) {
      const def = WEAPONS[player.slots[s].id];
      player.slots[s].mag = def.magSize;
      player.slots[s].reserve = def.reserveMax;
    }
  }
  if (!player.slots[player.activeSlot]) player.activeSlot = player.slots[1] ? 1 : 2;

  player.alive = true;
  player.reloading = false;
  player.blindVal = 0;
  flashOverlay.style.opacity = '0';
  setADS(false);
  setScope(0);
  rebuildViewmodel();
  spectatorBar.classList.add('hidden');

  if (killCardsEl) killCardsEl.innerHTML = '';
  if (config.gameMode === 'armsrace') {
    applyArmsRaceWeapon();
  }

  botManager.resetForRound(isMatchOrHalfStart ? 1 : match.round, player.team);

  updateScoreHUD();
  updateVitalsHUD();
  updateWeaponHUD();
  updateNadeHUD();
  updateGearTags();
  updateAliveIndicators();

  if (config.gameMode !== 'competitive') {
    // Deathmatch & Arms Race skip Buy Freeze and jump straight into 3-minute LIVE action!
    match.phase = 'LIVE';
    match.phaseTimer = 180;
    match.buyTimeLeft = 9999;
    const modeTitle = config.gameMode === 'deathmatch' ? '⚡ TEAM DEATHMATCH (30 KILLS)' : '🎯 ARMS RACE (GUN GAME)';
    showBanner(`${map.name} — ${modeTitle}`, config.gameMode === 'deathmatch' ? 'Όλα τα όπλα ΔΩΡΕΑΝ στο [B] • Άμεσο Respawn!' : 'Κάθε 2 Kills νέο όπλο — Κέρδισε με Golden Karambit!', 3.2);
  } else if (!match.swappedSides || match.round !== config.halftimeRound + 1) {
    showBanner(
      `${map.name} — ROUND ${match.round}`,
      `${config.teamSize}v${config.teamSize} • Πάτα [B] Buy Wheel • [Z] Radio • Τα όπλα σου διατηρούνται!`,
      3.4
    );
  }
  audio.playRoundStart();
}

function beginLivePhase() {
  match.phase = 'LIVE';
  match.phaseTimer = 105;
  addRadioLine('HQ', "Let's move out!", true);
  showBanner('GO! GO! GO!', '4: HE • 5: Flash • 6: Smoke • 7: Molotov • G: Drop', 2.0);
}

function checkRoundWinCondition() {
  if (match.phase !== 'LIVE' || config.gameMode !== 'competitive') return;
  const peers = mpPlayMode !== 'solo' ? Array.from(lanPeers.values()) : [];
  const ctAlive = (player.team === 'CT' && player.alive ? 1 : 0)
    + botManager.bots.filter((b) => b.team === 'CT' && b.alive).length
    + peers.filter((p) => p.team === 'CT' && p.alive).length;
  const tAlive = (player.team === 'T' && player.alive ? 1 : 0)
    + botManager.bots.filter((b) => b.team === 'T' && b.alive).length
    + peers.filter((p) => p.team === 'T' && p.alive).length;
  // Don't end round immediately in Friends-Only 1v1 if no opponent has joined yet
  if (botManager.bots.length === 0 && peers.length === 0) return;
  if (ctAlive === 0) finishRound('T', 'Όλοι οι Counter-Terrorists εξουδετερώθηκαν');
  else if (tAlive === 0 && !bomb.planted) finishRound('CT', 'Όλοι οι Terrorists εξουδετερώθηκαν');
}

function pickRoundMVP(winnerTeam) {
  if (winnerTeam === 'CT' && match.roundDefuser) {
    if (match.roundDefuser === 'You') { player.mvps++; return '★ MVP: You — For Defusing the Bomb'; }
    const b = botManager.bots.find((x) => x.name === match.roundDefuser);
    if (b) { b.mvps++; return `★ MVP: ${b.name} — For Defusing the Bomb`; }
  }
  if (winnerTeam === 'T' && match.roundPlanter) {
    if (match.roundPlanter === 'You') { player.mvps++; return '★ MVP: You — For Planting the Bomb'; }
    const b = botManager.bots.find((x) => x.name === match.roundPlanter);
    if (b) { b.mvps++; return `★ MVP: ${b.name} — For Planting the Bomb`; }
  }
  // Otherwise highest round kills on winning team
  let bestName = null, bestKills = -1, bestBot = null;
  if (player.team === winnerTeam) { bestName = 'You'; bestKills = player.roundKills; }
  for (const b of botManager.bots) {
    if (b.team === winnerTeam && b.roundKills > bestKills) {
      bestKills = b.roundKills; bestName = b.name; bestBot = b;
    }
  }
  if (bestName === 'You') player.mvps++;
  else if (bestBot) bestBot.mvps++;
  return bestName ? `★ MVP: ${bestName} — Most Eliminations (${Math.max(0, bestKills)} Kills)` : '';
}

function finishRound(winnerTeam, reason) {
  if (match.phase === 'ROUND_END' || match.phase === 'MATCH_END') return;
  match.phase = 'ROUND_END';
  match.phaseTimer = 4.5;
  closeBuyMenu();
  spectatorBar.classList.add('hidden');
  c4Prompt.classList.add('hidden');

  if (winnerTeam === 'CT') {
    match.ctScore++;
    match.ctLossStreak = 0;
    match.tLossStreak = Math.min(4, match.tLossStreak + 1);
  } else {
    match.tScore++;
    match.tLossStreak = 0;
    match.ctLossStreak = Math.min(4, match.ctLossStreak + 1);
  }

  const mvpText = pickRoundMVP(winnerTeam);
  const winBonus = 3250;
  const loserTeam = winnerTeam === 'CT' ? 'T' : 'CT';
  const lossStreak = loserTeam === 'CT' ? match.ctLossStreak : match.tLossStreak;
  const lossBonus = 1400 + (lossStreak - 1) * 500;

  botManager.awardTeamMoney(winnerTeam, winBonus);
  botManager.awardTeamMoney(loserTeam, lossBonus);
  player.money = Math.min(16000, player.money + (player.team === winnerTeam ? winBonus : lossBonus));

  updateScoreHUD();
  updateVitalsHUD();

  const playerWon = winnerTeam === player.team;
  audio.playRoundEnd(playerWon);
  audio.playRadioAnnounce(winnerTeam === 'CT' ? 'Counter-Terrorists win!' : 'Terrorists win!');

  showBanner(
    winnerTeam === 'CT' ? 'COUNTER-TERRORISTS WIN' : 'TERRORISTS WIN',
    `${reason} • +$${playerWon ? winBonus : lossBonus}`,
    4.0,
    mvpText
  );

  if (match.ctScore >= config.winScore || match.tScore >= config.winScore) {
    setTimeout(() => showMatchEnd(), 3800);
  }
}

function showMatchEnd() {
  match.phase = 'MATCH_END';
  controls.exitLock();
  const winner = match.ctScore >= match.tScore ? 'CT' : 'T';
  const playerWon = winner === player.team;
  if (playerWon) { career.wins++; saveCareer(); }
  document.getElementById('end-winner-title').textContent = playerWon ? '🏆 VICTORY!' : 'DEFEAT';
  document.getElementById('end-ct').textContent = match.ctScore;
  document.getElementById('end-t').textContent = match.tScore;
  document.getElementById('end-rank-badge').textContent = `Skill Group: ${getPlayerRank()}`;
  document.getElementById('end-stats').textContent = `Kills: ${player.kills}  •  Deaths: ${player.deaths}  •  ★ MVPs: ${player.mvps}  •  K/D: ${(player.kills / Math.max(1, player.deaths)).toFixed(2)}`;
  matchEnd.classList.remove('hidden');
}

function showBanner(title, sub, duration = 2.6, mvpText = '') {
  bannerTitle.textContent = title;
  bannerSub.textContent = sub;
  if (mvpText) {
    bannerMvp.textContent = mvpText;
    bannerMvp.classList.remove('hidden');
  } else {
    bannerMvp.classList.add('hidden');
  }
  roundBanner.classList.remove('hidden');
  player.bannerTimer = duration;
}

// ===== AUTHENTIC CS2 BUY MENU (8 INFANTRY CATEGORIES + 4 ORGANIZED FLEET/SUB/AIR/UPGRADES CATEGORIES!) =====
const VEH_UPGRADES = [
  { id: 'armor',  icon: '🛡', name: 'Ενίσχυση Θωράκισης (+100 Max HP)', desc: 'Αυξάνει μόνιμα τη μέγιστη αντοχή όλων των πλοίων, υποβρυχίων & αεροσκαφών!', price: 750, maxLvl: 4, getLvl: () => seaAir.upgrades.armorLvl },
  { id: 'dmg',    icon: '🔥', name: 'Βαρέα Κανόνια & Πύραυλοι (+30% DMG)', desc: 'Όλες οι βολές, οι τορπίλες & οι πύραυλοί σου κάνουν +30% μεγαλύτερη ζημιά!', price: 1000, maxLvl: 4, getLvl: () => seaAir.upgrades.dmgLvl },
  { id: 'reload', icon: '⚡', name: 'Γρήγορη Φόρτιση Πυραύλων (-25% CD)', desc: 'Ρίχνεις κατευθυνόμενους πυραύλους & τορπίλες πολύ πιο γρήγορα!', price: 900, maxLvl: 3, getLvl: () => seaAir.upgrades.reloadLvl },
  { id: 'speed',  icon: '🚀', name: 'Turbo Κινητήρες (+18% Ταχύτητα)', desc: 'Πιο γρήγορα πλοία, υποβρύχια, ελικόπτερα & μαχητικά!', price: 800, maxLvl: 3, getLvl: () => seaAir.upgrades.speedLvl },
  { id: 'regen',  icon: '🔧', name: 'Αυτόματη Επισκευή (+12 HP/s)', desc: 'Το όχημά σου επισκευάζεται αυτόματα κατά τη διάρκεια της μάχης!', price: 1100, maxLvl: 3, getLvl: () => seaAir.upgrades.regenLvl },
  { id: 'radar',  icon: '🎯', name: 'Υπερ-Ραντάρ Lock-On (+50% Range)', desc: 'Κλειδώνει στόχους από πολύ μεγαλύτερη απόσταση & πιο γρήγορα!', price: 700, maxLvl: 2, getLvl: () => seaAir.upgrades.radarLvl }
];

const GROUND_UPGRADES = [
  { id: 'hp',     icon: '❤️', name: 'Ενίσχυση Ζωής (+25 Max HP)', desc: 'Αυξάνει μόνιμα τη μέγιστη ζωή σου έως 175 HP!', price: 800, maxLvl: 3, key: 'hpLvl' },
  { id: 'dmg',    icon: '🔥', name: 'Ισχυρότερες Σφαίρες (+20% DMG)', desc: 'Κάθε όπλο σου κάνει +20% παραπάνω ζημιά στους αντιπάλους!', price: 1200, maxLvl: 3, key: 'dmgLvl' },
  { id: 'speed',  icon: '👟', name: 'Ταχύτητα Sprint (+12% Speed)', desc: 'Κινείσαι πολύ πιο γρήγορα στους μεγάλους χάρτες 200m!', price: 700, maxLvl: 3, key: 'speedLvl' },
  { id: 'reload', icon: '⚡', name: 'Γρήγορο Reload (-20% Χρόνος)', desc: 'Αλλάζεις γεμιστήρα αστραπιαία σε όλα τα όπλα!', price: 900, maxLvl: 3, key: 'reloadLvl' },
  { id: 'recoil', icon: '🎯', name: 'Σταθερό Κράτημα (-25% Recoil)', desc: 'Πολύ λιγότερη ανάκρουση & μεγαλύτερη ακρίβεια σε κάθε όπλο!', price: 850, maxLvl: 3, key: 'recoilLvl' }
];

const INFANTRY_SIDEBAR_HTML = `
  <button class="buy-cat-btn" data-cat="pistols" type="button"><kbd>1</kbd><span>🔫 Pistols</span></button>
  <button class="buy-cat-btn" data-cat="heavy" type="button"><kbd>2</kbd><span>💥 Heavy</span></button>
  <button class="buy-cat-btn" data-cat="smgs" type="button"><kbd>3</kbd><span>⚡ SMGs</span></button>
  <button class="buy-cat-btn active" data-cat="rifles" type="button"><kbd>4</kbd><span>🎯 Rifles</span></button>
  <button class="buy-cat-btn melee-tab" data-cat="melee" type="button"><kbd>5</kbd><span>🪓 Μαχαίρια &amp; Τσεκούρια</span></button>
  <button class="buy-cat-btn" data-cat="gear" type="button"><kbd>6</kbd><span>🛡 Εξοπλισμός</span></button>
  <button class="buy-cat-btn" data-cat="nades" type="button"><kbd>7</kbd><span>💣 Χειροβομβίδες</span></button>
  <button class="buy-cat-btn melee-tab" data-cat="upgrades" type="button"><kbd>8</kbd><span>⚡ Αναβαθμίσεις</span></button>
`;

function getAllowedVehCategories(mode) {
  if (mode === 'air') return ['air', 'upgrades'];
  if (mode === 'naval') return ['sea', 'sub', 'upgrades'];
  if (mode === 'combined') return ['sea', 'sub', 'air', 'upgrades'];
  return ['land', 'sea', 'sub', 'air', 'upgrades'];
}

const VEH_CAT_META = {
  land:     { label: '🚗 Αμάξια &amp; Τανκς', cls: '' },
  sea:      { label: '🚢 Πολεμικά Πλοία', cls: '' },
  sub:      { label: '🤿 Υποβρύχια', cls: '' },
  air:      { label: '✈️ Αεροπλάνα &amp; Ελικόπτερα', cls: '' },
  upgrades: { label: '⚡ Αναβαθμίσεις Στόλου', cls: 'melee-tab' }
};

function updateVehicleHotbarState() {
  const allowed = getModeVehicles(config.gameMode);
  let visibleIdx = 0;
  document.querySelectorAll('#veh-hotbar .vh-slot').forEach((b) => {
    const vId = b.dataset.veh;
    const def = VEHICLES[vId];
    if (!def || !allowed.includes(vId) || visibleIdx >= 10) {
      b.classList.add('hidden');
      return;
    }
    b.classList.remove('hidden');
    visibleIdx++;
    const owned = seaAir.ownedVehicles.has(vId);
    const keyLbl = visibleIdx === 10 ? '0' : String(visibleIdx);
    b.classList.toggle('locked', !owned);
    b.classList.toggle('active', seaAir.player?.vehicleId === vId);
    b.innerHTML = owned
      ? `<b>${keyLbl}</b> ${def.icon} ${def.name.split(' ')[0]}`
      : `<b>${keyLbl}</b> 🔒 ${def.name.split(' ')[0]} ($${def.price})`;
  });
}

function openBuyMenu() {
  if (!seaAir.active && !player.alive) return;
  setADS(false);
  match.buyOpen = true;
  controls.exitLock();
  const allowedCats = getAllowedVehCategories(config.gameMode);
  if (seaAir.active && !seaAir.onFoot && !allowedCats.includes(match.vehBuyCategory)) {
    match.vehBuyCategory = allowedCats[0];
  }
  renderBuyWheel();
  buyMenu.classList.remove('hidden');
}

function closeBuyMenu() {
  match.buyOpen = false;
  buyMenu.classList.add('hidden');
  if (match.started && !match.paused && !controls.state.touchMode) controls.requestLock();
}

function renderVehicleBuyStore() {
  const allowedCats = getAllowedVehCategories(config.gameMode);
  if (!allowedCats.includes(match.vehBuyCategory)) match.vehBuyCategory = allowedCats[0];

  const titleEl = document.getElementById('buy-menu-title');
  if (titleEl) {
    titleEl.textContent = config.gameMode === 'air'
      ? '✈️ WARZONE ZERO — AIRCRAFT ARMORY'
      : config.gameMode === 'naval'
        ? '⚓ WARZONE ZERO — NAVAL FLEET ARMORY'
        : '⚔️ WARZONE ZERO — VEHICLE & FLEET ARMORY';
  }
  const cashEl = document.getElementById('buy-cash');
  if (cashEl) cashEl.textContent = `$${player.money}`;
  const stripEl = document.getElementById('buy-loadout-strip');
  if (stripEl && seaAir.player) {
    const u = seaAir.upgrades;
    stripEl.textContent = `Τώρα: ${seaAir.player.def.icon} ${seaAir.player.def.greek} • 🛡 Lv.${u.armorLvl} • 🔥 Lv.${u.dmgLvl} • ⚡ Lv.${u.reloadLvl}`;
  }
  document.getElementById('buy-timer-note').textContent = `Πάτα 1-${allowedCats.length} για κατηγορίες • Κερδίζεις χρήματα με κάθε Kill • [E] για Έξοδο / Αλεξίπτωτο!`;

  const ring = document.getElementById('wheel-ring');
  const modeKey = `vehicle_${config.gameMode}`;
  if (ring && ring.dataset.mode !== modeKey) {
    ring.innerHTML = allowedCats.map((c, i) => `
      <button class="buy-cat-btn ${VEH_CAT_META[c].cls}" data-vcat="${c}" type="button"><kbd>${i + 1}</kbd><span>${VEH_CAT_META[c].label}</span></button>
    `).join('');
    ring.dataset.mode = modeKey;
    ring.querySelectorAll('.buy-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        match.vehBuyCategory = btn.dataset.vcat;
        renderBuyWheel();
      });
    });
  }
  ring?.querySelectorAll('.buy-cat-btn').forEach((w) => {
    w.classList.toggle('active', w.dataset.vcat === match.vehBuyCategory);
  });

  const skinBarWrap = document.getElementById('buy-skin-bar');
  if (skinBarWrap) skinBarWrap.classList.add('hidden');

  const catTitles = {
    land: '🚗 ΑΜΑΞΙΑ & 🪖 ΤΑΝΚΣ (ΟΔΗΓΗΣΗ ΣΕ ΠΟΛΕΙΣ & ΓΕΦΥΡΕΣ)',
    sea: '🚢 ΠΟΛΕΜΙΚΑ ΠΛΟΙΑ & ΑΕΡΟΠΛΑΝΟΦΟΡΟ',
    sub: '🤿 ΥΠΟΒΡΥΧΙΑ (ΚΑΤΑΔΥΣΗ [C/Ctrl] • ΑΝΑΔΥΣΗ [Space])',
    air: '✈️ ΑΕΡΟΠΛΑΝΑ & ΕΛΙΚΟΠΤΕΡΑ ([E] ΣΤΟΝ ΑΕΡΑ = 🪂 ΑΛΕΞΙΠΤΩΤΟ!)',
    upgrades: '⚡ 6 ΜΟΝΙΜΕΣ ΑΝΑΒΑΘΜΙΣΕΙΣ ΣΤΟΛΟΥ'
  };
  document.getElementById('wheel-cat-title').textContent = catTitles[match.vehBuyCategory] || catTitles.air;

  const grid = document.getElementById('buy-grid');
  grid.innerHTML = '';

  if (match.vehBuyCategory === 'upgrades') {
    for (const up of VEH_UPGRADES) {
      const lvl = up.getLvl();
      const maxed = lvl >= up.maxLvl;
      const btn = document.createElement('button');
      btn.className = 'buy-item';
      btn.classList.toggle('owned', maxed);
      btn.disabled = maxed || player.money < up.price;
      btn.innerHTML = `
        <div class="bi-top">
          <span class="bi-name">${up.icon} ${up.name}</span>
          <strong class="price">${maxed ? 'MAX' : '$' + up.price}</strong>
        </div>
        <div class="bi-cat">${up.desc}</div>
        <div class="bi-stats">
          <div class="stat-row"><span>LVL</span><div class="stat-bar"><div class="stat-fill" style="width:${Math.round((lvl / up.maxLvl) * 100)}%"></div></div><strong>${lvl}/${up.maxLvl}</strong></div>
        </div>
      `;
      btn.addEventListener('click', () => {
        if (maxed || player.money < up.price) return;
        if (seaAir.applyUpgrade(up.id)) {
          player.money -= up.price;
          audio.playBuy();
          updateVitalsHUD();
          renderBuyWheel();
        }
      });
      grid.appendChild(btn);
    }
    return;
  }

  for (const vId of VEHICLE_LIST) {
    const v = VEHICLES[vId];
    if (!v) continue;
    if (match.vehBuyCategory === 'land' && v.domain !== 'land') continue;
    if (match.vehBuyCategory === 'sub' && !v.isSub) continue;
    if (match.vehBuyCategory === 'sea' && (v.domain !== 'sea' || v.isSub)) continue;
    if (match.vehBuyCategory === 'air' && v.domain !== 'air') continue;
    const owned = seaAir.ownedVehicles.has(v.id);
    const active = seaAir.player?.vehicleId === v.id;
    const btn = document.createElement('button');
    btn.className = 'buy-item';
    btn.classList.toggle('owned', owned);
    btn.disabled = !owned && player.money < v.price;
    const hpPct = Math.min(100, Math.round((v.maxHp / 640) * 100));
    const spdPct = Math.min(100, Math.round(((v.boostSpeed || v.maxSpeed) / 105) * 100));
    const pwrPct = Math.min(100, Math.round((((v.mainDmg * (v.mainSalvo || 1)) + v.secDmg * 0.5) / 340) * 100));
    btn.innerHTML = `
      <div class="bi-top">
        <span class="bi-name">${v.icon} ${v.greek} (${v.name})</span>
        <strong class="price">${active ? 'ΕΝΕΡΓΟ' : owned ? 'ΕΠΙΛΟΓΗ' : (v.price === 0 ? 'FREE' : '$' + v.price)}</strong>
      </div>
      <div class="bi-cat">${v.desc} • ${v.maxHp} HP • ${v.secName}</div>
      <div class="bi-stats">
        <div class="stat-row"><span>HP</span><div class="stat-bar"><div class="stat-fill" style="width:${hpPct}%"></div></div></div>
        <div class="stat-row"><span>SPD</span><div class="stat-bar"><div class="stat-fill" style="width:${spdPct}%"></div></div></div>
        <div class="stat-row"><span>PWR</span><div class="stat-bar"><div class="stat-fill" style="width:${pwrPct}%"></div></div></div>
      </div>
    `;
    btn.addEventListener('click', () => {
      if (owned) {
        seaAir.switchPlayerVehicle(v.id);
        updateVehicleHotbarState();
        closeBuyMenu();
        return;
      }
      if (player.money < v.price) return;
      player.money -= v.price;
      seaAir.unlockVehicle(v.id);
      updateVitalsHUD();
      updateVehicleHotbarState();
      closeBuyMenu();
    });
    grid.appendChild(btn);
  }
}

function renderBuyWheel() {
  if (seaAir.active && !seaAir.onFoot) {
    renderVehicleBuyStore();
    return;
  }

  const titleEl = document.getElementById('buy-menu-title');
  if (titleEl) titleEl.textContent = '⚔️ WARZONE ZERO — TACTICAL ARMORY';
  const skinBarWrap = document.getElementById('buy-skin-bar');
  if (skinBarWrap) skinBarWrap.classList.remove('hidden');

  const ring = document.getElementById('wheel-ring');
  if (ring && ring.dataset.mode !== 'infantry') {
    ring.innerHTML = INFANTRY_SIDEBAR_HTML;
    ring.dataset.mode = 'infantry';
    ring.querySelectorAll('.buy-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        match.buyCategory = btn.dataset.cat;
        renderBuyWheel();
      });
    });
  }

  const cashEl = document.getElementById('buy-cash');
  if (cashEl) cashEl.textContent = `$${player.money}`;
  const stripEl = document.getElementById('buy-loadout-strip');
  if (stripEl) {
    const p1 = player.slots[1] ? WEAPONS[player.slots[1].id].name : '—';
    const p2 = player.slots[2] ? WEAPONS[player.slots[2].id].name : '—';
    const p3 = WEAPONS.knife.name;
    stripEl.textContent = `1: ${p1} • 2: ${p2} • 3: ${p3} • 🛡 ${player.armor}`;
  }

  const isDM = config.gameMode === 'deathmatch';
  const canBuyNow = isDM || seaAir.active || (config.gameMode === 'competitive' && (match.phase === 'FREEZE' || match.buyTimeLeft > 0));
  document.getElementById('buy-timer-note').textContent = seaAir.active
    ? 'OPEN WORLD ΠΕΖΙΚΟ — Αγόρασε όπλα, μαχαίρια/τσεκούρια & αναβαθμίσεις (Πάτα [E] σε όχημα για το Κατάστημα Οχημάτων!)'
    : isDM
      ? 'DEATHMATCH — Όλα τα όπλα ΔΩΡΕΑΝ • Πάτα 1-8 για κατηγορίες'
      : config.gameMode === 'armsrace'
        ? 'ARMS RACE — Τα όπλα αναβαθμίζονται με Kills • Κατηγορία 5: Μαχαίρια & Τσεκούρια!'
        : canBuyNow
          ? `Χρόνος αγορών ανοιχτός (${Math.ceil(match.buyTimeLeft)}s) • Πάτα 1-8 για κατηγορίες`
          : 'Ο χρόνος αγορών έληξε • Μπορείς πάντα να αλλάζεις Μαχαίρι/Τσεκούρι (5)!';

  // Highlight active sidebar category button
  document.querySelectorAll('#wheel-ring .buy-cat-btn').forEach((w) => {
    w.classList.toggle('active', w.dataset.cat === match.buyCategory);
  });

  const catObj = BUY_WHEEL_CATEGORIES.find((c) => c.id === match.buyCategory) || BUY_WHEEL_CATEGORIES[3];
  document.getElementById('wheel-cat-title').textContent = `${catObj.key} • ${catObj.icon || ''} ${catObj.label}`;

  // Free Skin Strip
  const skinBar = document.getElementById('buy-skin-pills');
  skinBar.innerHTML = '';
  for (const sk of SKINS) {
    const p = document.createElement('button');
    p.className = `skin-pill ${config.skin === sk.id ? 'active' : ''}`;
    p.dataset.val = sk.id;
    p.textContent = sk.name;
    p.addEventListener('click', () => setWeaponSkin(sk.id));
    skinBar.appendChild(p);
  }

  const grid = document.getElementById('buy-grid');
  grid.innerHTML = '';

  for (const id of catObj.items) {
    const btn = document.createElement('button');
    btn.className = 'buy-item';

    if (catObj.id === 'melee') {
      const m = KNIVES.find((k) => k.id === id);
      if (!m) continue;
      const owned = config.knife === m.id;
      btn.classList.toggle('owned', owned);
      btn.innerHTML = `
        <div class="bi-top">
          <span class="bi-name">${m.icon} ${m.name}</span>
          <strong class="price">${owned ? 'EQUIPPED' : 'FREE'}</strong>
        </div>
        <div class="bi-cat">${m.desc}</div>
        <div class="bi-stats">
          <div class="stat-row"><span>DMG</span><div class="stat-bar"><div class="stat-fill" style="width:${m.stats.dmg}%"></div></div></div>
          <div class="stat-row"><span>SPD</span><div class="stat-bar"><div class="stat-fill" style="width:${m.stats.rate}%"></div></div></div>
          <div class="stat-row"><span>RNG</span><div class="stat-bar"><div class="stat-fill" style="width:${m.stats.acc}%"></div></div></div>
        </div>
      `;
      btn.addEventListener('click', () => {
        setKnifeModel(m.id);
        equipSlot(3, true);
        renderBuyWheel();
      });
    } else if (catObj.id === 'gear') {
      if (id === 'kevlar') {
        const owned = player.armor >= 100;
        btn.disabled = !canBuyNow || owned || player.money < 650;
        btn.classList.toggle('owned', owned);
        btn.innerHTML = `<div class="bi-top"><span class="bi-name">🛡 Kevlar Vest</span><strong class="price">${owned ? 'OWNED' : '$650'}</strong></div><div class="bi-cat">Body Armor 100</div>`;
        btn.addEventListener('click', () => {
          if (!canBuyNow || player.money < 650 || player.armor >= 100) return;
          player.money -= 650; player.armor = 100; audio.playBuy(); updateVitalsHUD(); renderBuyWheel();
        });
      } else if (id === 'helmet') {
        const owned = player.armor >= 100 && player.helmet;
        const cost = player.armor >= 100 ? 350 : 1000;
        btn.disabled = !canBuyNow || owned || player.money < cost;
        btn.classList.toggle('owned', owned);
        btn.innerHTML = `<div class="bi-top"><span class="bi-name">🪖 Kevlar + Helmet</span><strong class="price">${owned ? 'OWNED' : '$' + cost}</strong></div><div class="bi-cat">Full Body &amp; Head Protection</div>`;
        btn.addEventListener('click', () => {
          if (!canBuyNow || player.money < cost || owned) return;
          player.money -= cost; player.armor = 100; player.helmet = true; audio.playBuy(); updateVitalsHUD(); renderBuyWheel();
        });
      } else if (id === 'kit') {
        if (player.team !== 'CT') continue;
        const owned = player.defuseKit;
        btn.disabled = !canBuyNow || owned || player.money < 400;
        btn.classList.toggle('owned', owned);
        btn.innerHTML = `<div class="bi-top"><span class="bi-name">🔧 Defuse Kit</span><strong class="price">${owned ? 'OWNED' : '$400'}</strong></div><div class="bi-cat">Fast 2s C4 Defuse</div>`;
        btn.addEventListener('click', () => {
          if (!canBuyNow || player.money < 400 || owned) return;
          player.money -= 400; player.defuseKit = true; audio.playBuy(); updateVitalsHUD(); updateGearTags(); renderBuyWheel();
        });
      }
    } else if (catObj.id === 'upgrades') {
      const up = GROUND_UPGRADES.find((u) => u.id === id);
      if (!up) continue;
      const lvl = player.upgrades[up.key] || 0;
      const maxed = lvl >= up.maxLvl;
      btn.disabled = maxed || player.money < up.price;
      btn.classList.toggle('owned', maxed);
      btn.innerHTML = `
        <div class="bi-top">
          <span class="bi-name">${up.icon} ${up.name}</span>
          <strong class="price">${maxed ? 'MAX' : '$' + up.price}</strong>
        </div>
        <div class="bi-cat">${up.desc}</div>
        <div class="bi-stats">
          <div class="stat-row"><span>LVL</span><div class="stat-bar"><div class="stat-fill" style="width:${Math.round((lvl / up.maxLvl) * 100)}%"></div></div><strong>${lvl}/${up.maxLvl}</strong></div>
        </div>
      `;
      btn.addEventListener('click', () => {
        if (maxed || player.money < up.price) return;
        player.money -= up.price;
        player.upgrades[up.key] = lvl + 1;
        if (up.id === 'hp') player.hp = Math.min(100 + player.upgrades.hpLvl * 25, player.hp + 25);
        audio.playBuy();
        updateVitalsHUD();
        renderBuyWheel();
      });
    } else if (catObj.id === 'nades') {
      const g = GRENADES[id];
      const count = player.grenades[id] || 0;
      const maxed = count >= 2;
      btn.disabled = !canBuyNow || maxed || player.money < g.price;
      btn.classList.toggle('owned', maxed);
      btn.innerHTML = `<div class="bi-top"><span class="bi-name">${g.icon} ${g.name}</span><strong class="price">${maxed ? 'MAX (2)' : '$' + g.price}</strong></div><div class="bi-cat">Owned: ${count} / 2</div>`;
      btn.addEventListener('click', () => {
        if (!canBuyNow || player.money < g.price || maxed) return;
        player.money -= g.price; player.grenades[id]++; audio.playBuy(); updateVitalsHUD(); updateNadeHUD(); renderBuyWheel();
      });
    } else {
      const w = WEAPONS[id];
      if (!w) continue;
      const owned = player.slots[w.slot]?.id === w.id;
      const cost = isDM ? 0 : w.price;
      btn.disabled = !canBuyNow || (!owned && player.money < cost);
      btn.classList.toggle('owned', owned);
      btn.innerHTML = `
        <div class="bi-top">
          <span class="bi-name">${w.name}</span>
          <strong class="price">${owned ? 'OWNED' : (cost === 0 ? 'FREE' : '$' + cost)}</strong>
        </div>
        <div class="bi-cat">Mag ${w.magSize}/${w.reserveMax} • Kill +$${w.killReward}</div>
        <div class="bi-stats">
          <div class="stat-row"><span>DMG</span><div class="stat-bar"><div class="stat-fill" style="width:${w.stats.dmg}%"></div></div></div>
          <div class="stat-row"><span>RPM</span><div class="stat-bar"><div class="stat-fill" style="width:${w.stats.rate}%"></div></div></div>
          <div class="stat-row"><span>ACC</span><div class="stat-bar"><div class="stat-fill" style="width:${w.stats.acc}%"></div></div></div>
        </div>
      `;
      btn.addEventListener('click', () => {
        if (!canBuyNow || player.money < cost || owned) return;
        const targetSlot = resolveWeaponTargetSlot(w.id);
        player.money -= cost;
        player.slots[targetSlot] = makeWeaponInstance(w.id);
        if (targetSlot === 1 || targetSlot === 2) {
          player.savedLoadout[targetSlot] = w.id; // Persist across EVERY round!
        }
        audio.playBuy();
        equipSlot(targetSlot, true);
        updateVitalsHUD();
        renderBuyWheel();
      });
    }
    grid.appendChild(btn);
  }
}

document.querySelectorAll('#wheel-ring .buy-cat-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    match.buyCategory = btn.dataset.cat;
    renderBuyWheel();
  });
});
document.getElementById('btn-close-buy').addEventListener('click', closeBuyMenu);

// ===== SCOREBOARD & HUD UPDATERS =====
function renderScoreboard() {
  const modeLbl = document.getElementById('sb-mode-label');
  if (modeLbl) modeLbl.textContent = `${config.teamSize}v${config.teamSize}`;
  document.getElementById('sb-map-name').textContent = map?.name || 'OPEN WORLD ISLANDS';
  document.getElementById('sb-rank-badge').textContent = `Rank: ${getPlayerRank()}`;
  document.getElementById('sb-ct-score').textContent = match.ctScore;
  document.getElementById('sb-t-score').textContent = match.tScore;
  const remoteFriends = mpPlayMode !== 'solo'
    ? Array.from(lanPeers.values()).map((p) => ({
        name: `👤 ${p.name}`, team: p.team, alive: p.alive,
        weapon: WEAPONS[p.weapon]?.name || 'Rifle', kills: p.kills || 0, deaths: p.deaths || 0, mvps: 0, money: 4500, isPlayer: false
      }))
    : [];
  const all = [
    { name: career.name || 'You', team: player.team, alive: player.alive, weapon: getActiveWeaponDef().name, kills: player.kills, deaths: player.deaths, mvps: player.mvps, money: player.money, isPlayer: true },
    ...remoteFriends,
    ...botManager.bots.map((b) => ({ name: b.name, team: b.team, alive: b.alive, weapon: WEAPONS[b.weaponId].name, kills: b.kills, deaths: b.deaths, mvps: b.mvps || 0, money: b.money, isPlayer: false }))
  ];
  for (const [tbodyId, team] of [['sb-ct-body', 'CT'], ['sb-t-body', 'T']]) {
    const tb = document.getElementById(tbodyId);
    tb.innerHTML = '';
    for (const p of all.filter((x) => x.team === team).sort((a, b) => b.kills - a.kills)) {
      const tr = document.createElement('tr');
      if (!p.alive) tr.classList.add('dead');
      if (p.isPlayer) tr.classList.add('is-player');
      tr.innerHTML = `<td>${p.alive ? '● ' : '✕ '}${p.name}</td><td>${p.weapon}</td><td>${p.kills}</td><td>${p.deaths}</td><td style="color:#ffd166">${p.mvps > 0 ? '★' + p.mvps : '—'}</td><td>$${p.money}</td>`;
      tb.appendChild(tr);
    }
  }
}

function updateScoreHUD() {
  elScoreCT.textContent = match.ctScore;
  elScoreT.textContent = match.tScore;
  elRoundInfo.textContent = `ROUND ${match.round}`;
}

function updateAliveIndicators() {
  const peers = mpPlayMode !== 'solo' ? Array.from(lanPeers.values()) : [];
  const ctMembers = [
    ...(player.team === 'CT' ? [{ alive: player.alive, hp: player.hp, isAlly: true }] : []),
    ...peers.filter((p) => p.team === 'CT').map((p) => ({ alive: p.alive, hp: p.hp ?? 100, isAlly: player.team === 'CT' })),
    ...botManager.bots.filter((b) => b.team === 'CT').map((b) => ({ alive: b.alive, hp: b.hp, isAlly: player.team === 'CT' }))
  ];
  const tMembers = [
    ...(player.team === 'T' ? [{ alive: player.alive, hp: player.hp, isAlly: true }] : []),
    ...peers.filter((p) => p.team === 'T').map((p) => ({ alive: p.alive, hp: p.hp ?? 100, isAlly: player.team === 'T' })),
    ...botManager.bots.filter((b) => b.team === 'T').map((b) => ({ alive: b.alive, hp: b.hp, isAlly: player.team === 'T' }))
  ];
  function renderTiles(list, cls, icon) {
    return list.map((m) => `
      <div class="avatar-tile ${cls} ${m.alive ? '' : 'dead'}">
        <span>${m.alive ? icon : '💀'}</span>
        ${m.isAlly && m.alive ? `<div class="avatar-hp"><div class="avatar-hp-fill" style="width:${Math.max(0, m.hp)}%"></div></div>` : ''}
      </div>
    `).join('');
  }
  elAliveCT.innerHTML = renderTiles(ctMembers, 'ct', '🛡');
  elAliveT.innerHTML = renderTiles(tMembers, 't', '🔥');
}

function executeRadioCommand(cmd) {
  match.radioOpen = false;
  radioMenu.classList.add('hidden');
  if (!player.alive) return;

  if (cmd === 'a') {
    addRadioLine('You', 'Rush Site A! Go, go, go!', true);
    const n = botManager.orderAllies('a_site', player.pos);
    if (n > 0) setTimeout(() => addRadioLine('Team', 'Affirmative! Heading to Bombsite A.'), 450);
  } else if (cmd === 'b') {
    addRadioLine('You', 'Rush Site B! Do not stop!', true);
    const n = botManager.orderAllies('b_site', player.pos);
    if (n > 0) setTimeout(() => addRadioLine('Team', 'Roger that! Pushing Bombsite B.'), 450);
  } else if (cmd === 'mid') {
    addRadioLine('You', 'Take Mid control!', true);
    const n = botManager.orderAllies('mid_center', player.pos);
    if (n > 0) setTimeout(() => addRadioLine('Team', 'Copy! Moving to Mid.'), 450);
  } else if (cmd === 'follow') {
    addRadioLine('You', 'Follow me! Stick together team!', true);
    const n = botManager.orderAllies('follow', player.pos);
    if (n > 0) setTimeout(() => addRadioLine('Team', 'Right behind you!'), 450);
  } else if (cmd === 'nice') {
    addRadioLine('You', 'Nice shot!', true);
  }
}

function updateVitalsHUD() {
  elHP.textContent = player.hp;
  elArmor.textContent = player.helmet ? `${player.armor}🪖` : `${player.armor}`;
  elMoney.textContent = `$${player.money}`;
}

function updateGearTags() {
  const tags = [];
  if (player.hasC4) tags.push('<span class="gear-badge">💣 C4</span>');
  if (player.defuseKit) tags.push('<span class="gear-badge">🔧 KIT</span>');
  elGearTags.innerHTML = tags.join('');
}

function updateNadeHUD() {
  for (const key of ['he', 'flash', 'smoke', 'molotov']) {
    const el = document.getElementById(`nade-${key}`);
    if (!el) continue;
    el.querySelector('span').textContent = player.grenades[key];
    el.classList.toggle('empty', player.grenades[key] <= 0);
  }
}

function updateWeaponHUD() {
  const inst = getActiveWeaponInst();
  const def = getActiveWeaponDef();
  elWeapon.textContent = def.name;
  elAmmoMag.textContent = def.isMelee ? '∞' : inst.mag;
  elAmmoRes.textContent = def.isMelee ? '∞' : inst.reserve;
  for (const s of [1, 2, 3]) {
    const pill = document.getElementById(`slot-${s}`);
    if (!pill) continue;
    const item = player.slots[s];
    pill.textContent = item ? `${s}: ${WEAPONS[item.id].name}` : `${s}: —`;
    pill.classList.toggle('active', s === player.activeSlot);
  }
}

function updateCenterPrompt(locked) {
  const show = match.started && !match.paused && !match.buyOpen && !controls.state.touchMode && !locked && match.phase !== 'MATCH_END';
  centerPrompt.classList.toggle('hidden', !show);
}

// ===== AUTHENTIC ROTATING PLAYER-CENTERED CS:GO RADAR =====
function drawRadar() {
  const w = radarCanvas.width;
  const h = radarCanvas.height;
  const cx = w / 2, cy = h / 2;
  const scale = 1.12; // Zoomed radar scale tuned for the MASSIVE 200m x 200m maps!

  radarCtx.fillStyle = '#121b24';
  radarCtx.fillRect(0, 0, w, h);

  radarCtx.save();
  radarCtx.translate(cx, cy);
  // Rotate world around player so "ahead" is ALWAYS straight UP on the radar!
  radarCtx.rotate(player.yaw);
  radarCtx.translate(-player.pos.x * scale, -player.pos.z * scale);

  // Arena floor boundary
  radarCtx.fillStyle = '#1c2733';
  radarCtx.fillRect(-MAP_HALF * scale, -MAP_HALF * scale, MAP_HALF * 2 * scale, MAP_HALF * 2 * scale);

  for (const rw of map.radarWalls) {
    radarCtx.fillStyle = rw.color;
    radarCtx.fillRect((rw.x - rw.w / 2) * scale, (rw.z - rw.d / 2) * scale, rw.w * scale, rw.d * scale);
  }

  for (const fz of fireZones) {
    radarCtx.beginPath();
    radarCtx.arc(fz.pos.x * scale, fz.pos.z * scale, fz.radius * scale, 0, Math.PI * 2);
    radarCtx.fillStyle = 'rgba(255, 110, 20, 0.65)';
    radarCtx.fill();
  }
  for (const sm of smokeZones) {
    radarCtx.beginPath();
    radarCtx.arc(sm.pos.x * scale, sm.pos.z * scale, sm.radius * scale, 0, Math.PI * 2);
    radarCtx.fillStyle = 'rgba(215, 225, 235, 0.58)';
    radarCtx.fill();
  }

  // Dropped weapons on radar (tiny gold squares)
  radarCtx.fillStyle = '#f5a623';
  for (const d of droppedWeapons) {
    radarCtx.fillRect(d.pos.x * scale - 2, d.pos.z * scale - 2, 4, 4);
  }

  // Site A & B labels
  radarCtx.font = 'bold 13px sans-serif';
  radarCtx.textAlign = 'center';
  radarCtx.fillStyle = '#ef4444';
  radarCtx.fillText('A', 28.5 * scale, -12.5 * scale);
  radarCtx.fillText('B', -28.5 * scale, -12.5 * scale);

  // Small Medical Clinic (+) & Unopened House Loot Chests (gold diamond) on Radar!
  for (const cl of (map.clinics || [])) {
    const cxR = cl.center.x * scale, czR = cl.center.z * scale;
    radarCtx.fillStyle = '#ffffff';
    radarCtx.fillRect(cxR - 6, czR - 6, 12, 12);
    radarCtx.fillStyle = '#ef4444';
    radarCtx.fillRect(cxR - 4.5, czR - 1.5, 9, 3);
    radarCtx.fillRect(cxR - 1.5, czR - 4.5, 3, 9);
  }
  for (const ch of (map.chests || [])) {
    if (ch.opened) continue;
    const xR = ch.pos.x * scale, zR = ch.pos.z * scale;
    radarCtx.fillStyle = '#ffd166';
    radarCtx.beginPath();
    radarCtx.moveTo(xR, zR - 4.5); radarCtx.lineTo(xR + 4.5, zR);
    radarCtx.lineTo(xR, zR + 4.5); radarCtx.lineTo(xR - 4.5, zR);
    radarCtx.closePath();
    radarCtx.fill();
  }

  // Blinking planted C4
  if (bomb.planted && Math.floor(performance.now() / 240) % 2 === 0) {
    radarCtx.beginPath();
    radarCtx.arc(bomb.pos.x * scale, bomb.pos.z * scale, 6, 0, Math.PI * 2);
    radarCtx.fillStyle = '#ff2222';
    radarCtx.fill();
  }

  // Teammates, Remote Friends & Spotted Enemies
  for (const b of botManager.bots) {
    if (!b.alive) continue;
    const isAlly = b.team === player.team;
    if (!isAlly && b.spottedTimer <= 0 && b.pos.distanceTo(player.pos) > 16) continue;
    radarCtx.beginPath();
    radarCtx.arc(b.pos.x * scale, b.pos.z * scale, 4.2, 0, Math.PI * 2);
    radarCtx.fillStyle = isAlly ? '#38bdf8' : '#ef4444';
    radarCtx.fill();
  }
  if (mpPlayMode !== 'solo') {
    for (const p of lanPeers.values()) {
      if (!p.alive) continue;
      const isAlly = p.team === player.team;
      if (!isAlly && !p.firing && p.meshObj.group.position.distanceTo(player.pos) > 18) continue;
      const rx = p.meshObj.group.position.x * scale;
      const rz = p.meshObj.group.position.z * scale;
      radarCtx.beginPath();
      radarCtx.arc(rx, rz, 5.2, 0, Math.PI * 2);
      radarCtx.fillStyle = isAlly ? '#4ade80' : '#ff3b3b';
      radarCtx.fill();
      radarCtx.strokeStyle = '#ffffff';
      radarCtx.lineWidth = 1.4;
      radarCtx.stroke();
    }
  }
  radarCtx.restore();

  // Player centered indicator + forward FOV cone pointing UP!
  if (player.alive) {
    radarCtx.fillStyle = 'rgba(245, 166, 35, 0.25)';
    radarCtx.beginPath();
    radarCtx.moveTo(cx, cy);
    radarCtx.arc(cx, cy, 32, -Math.PI / 2 - 0.48, -Math.PI / 2 + 0.48);
    radarCtx.closePath();
    radarCtx.fill();

    radarCtx.fillStyle = '#ffd166';
    radarCtx.beginPath();
    radarCtx.moveTo(cx, cy - 6);
    radarCtx.lineTo(cx - 4.5, cy + 5);
    radarCtx.lineTo(cx + 4.5, cy + 5);
    radarCtx.closePath();
    radarCtx.fill();
  }

  // Always show a clamped Medical Cross (+) pointer on the radar edge if the randomized Clinic is far away!
  for (const cl of (map.clinics || [])) {
    const dx = (cl.center.x - player.pos.x) * scale;
    const dz = (cl.center.z - player.pos.z) * scale;
    const cosY = Math.cos(player.yaw), sinY = Math.sin(player.yaw);
    const rx = dx * cosY - dz * sinY;
    const rz = dx * sinY + dz * cosY;
    const maxR = Math.min(cx, cy) - 10;
    if (Math.abs(rx) > maxR || Math.abs(rz) > maxR) {
      const k = maxR / Math.max(Math.abs(rx), Math.abs(rz));
      const ex = cx + rx * k, ey = cy + rz * k;
      radarCtx.fillStyle = '#ffffff';
      radarCtx.fillRect(ex - 6, ey - 6, 12, 12);
      radarCtx.fillStyle = '#ef4444';
      radarCtx.fillRect(ex - 4.5, ey - 1.5, 9, 3);
      radarCtx.fillRect(ex - 1.5, ey - 4.5, 3, 9);
    }
  }
}

// ===== UI WIRING =====
function wireSegmented(groupId, onChange) {
  const btns = document.querySelectorAll(`#${groupId} .seg`);
  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      onChange(b.dataset.val);
    });
  });
}
// Strictly synchronize Step 03 & Step 04 menu visibility & thematic vehicles for the chosen battle mode!
function syncMenuForMode(v) {
  const secVeh = document.getElementById('sec-vehicle-pick');
  const secMap = document.getElementById('sec-map-pick');
  const sizeWrap = document.getElementById('opt-size-wrap');
  const lblVeh = document.getElementById('lbl-vehicle-step');
  const isVeh = isVehicleMode(v);

  if (secVeh) secVeh.classList.toggle('hidden', !isVeh);
  if (secMap) secMap.classList.toggle('hidden', isVeh);
  if (sizeWrap) sizeWrap.classList.toggle('hidden', isVeh);

  if (isVeh) {
    const allowed = getModeVehicles(v);
    if (lblVeh) {
      lblVeh.textContent = v === 'air'
        ? 'ΕΠΙΛΟΓΗ ΑΕΡΟΣΚΑΦΟΥΣ — ΑΕΡΟΜΑΧΙΑ (ΜΟΝΟ ΑΕΡΟΠΛΑΝΑ & ΕΛΙΚΟΠΤΕΡΑ)'
        : v === 'naval'
          ? 'ΕΠΙΛΟΓΗ ΠΛΟΙΟΥ / ΥΠΟΒΡΥΧΙΟΥ — ΝΑΥΜΑΧΙΑ'
          : v === 'combined'
            ? 'ΕΠΙΛΟΓΗ ΠΛΟΙΟΥ Ή ΑΕΡΟΣΚΑΦΟΥΣ — ΘΑΛΑΣΣΑ & ΑΕΡΑΣ'
            : 'ΑΡΧΙΚΟ ΟΧΗΜΑ OPEN WORLD (ΑΜΑΞΙΑ, ΤΑΝΚΣ, ΠΛΟΙΑ & ΑΕΡΟΠΛΑΝΑ)';
    }
    document.querySelectorAll('#opt-vehicle .seg').forEach((b) => {
      const ok = allowed.includes(b.dataset.val);
      b.classList.toggle('hidden', !ok);
    });
    if (!allowed.includes(config.vehicle)) {
      config.vehicle = v === 'air' ? 'jet' : v === 'naval' ? 'gunboat' : v === 'combined' ? 'gunboat' : 'car';
    }
    document.querySelectorAll('#opt-vehicle .seg').forEach((b) => {
      b.classList.toggle('active', b.dataset.val === config.vehicle);
    });
  }
}

wireSegmented('opt-mode', (v) => {
  config.gameMode = v;
  syncMenuForMode(v);
  mp.broadcastRoomConfig({ gameMode: v });
});
syncMenuForMode(config.gameMode);
wireSegmented('opt-vehicle', (v) => { config.vehicle = v; });
document.getElementById('btn-veh-shop')?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (match.buyOpen) closeBuyMenu();
  else openBuyMenu();
});
document.getElementById('btn-veh-exit')?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (seaAir.active && !seaAir.onFoot) seaAir.ejectToFoot();
});
document.getElementById('btn-veh-cam')?.addEventListener('click', (e) => { e.stopPropagation(); seaAir.toggleCamera(); });
document.querySelectorAll('#veh-hotbar .vh-slot').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const vId = btn.dataset.veh;
    if (!seaAir.switchPlayerVehicle(vId)) {
      match.vehBuyCategory = VEHICLES[vId]?.domain === 'land' ? 'land' : VEHICLES[vId]?.isSub ? 'sub' : VEHICLES[vId]?.domain === 'air' ? 'air' : 'sea';
      openBuyMenu();
    } else {
      updateVehicleHotbarState();
    }
  });
});
wireSegmented('opt-map', (v) => {
  config.mapMode = v;
  if (v !== 'random') switchMap(v);
  else switchMap(pickRandomMap(map?.mapId));
  mp.broadcastRoomConfig({ mapId: config.mapId });
});
wireSegmented('opt-size', (v) => { config.teamSize = parseInt(v, 10); mp.broadcastRoomConfig({ teamSize: config.teamSize }); });
wireSegmented('opt-team', (v) => { config.team = v; renderMpRoster(); });
wireSegmented('opt-diff', (v) => { config.difficulty = v; });
wireSegmented('opt-skin', (v) => setWeaponSkin(v));
wireSegmented('opt-knife', (v) => setKnifeModel(v));
wireSegmented('opt-ch', (v) => setCrosshairStyle(v));
wireSegmented('opt-mp-bots', (v) => {
  mpWithBots = v === '1';
  mp.broadcastRoomConfig({ withBots: mpWithBots });
});

// Clean 3-Tab Main Menu Navigation (Match | Loadout | Settings)
function switchMenuTab(tabName) {
  document.querySelectorAll('#menu-nav-tabs .mnav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
  document.querySelectorAll('#main-menu .menu-pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${tabName}`));
}
document.querySelectorAll('#menu-nav-tabs .mnav-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchMenuTab(btn.dataset.tab));
});
updateLoadoutSummary();

// Hybrid Play Mode Switcher: Solo (Offline) | Online Room Code | Wi-Fi LAN
const mpLobbyEl = document.getElementById('mp-lobby');
const mpOnlineControls = document.getElementById('mp-online-controls');
const btnPlayMain = document.getElementById('btn-play');
document.querySelectorAll('#opt-playmode .pm-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#opt-playmode .pm-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    switchMenuTab('match');
    mpPlayMode = tab.dataset.val;
    if (mpPlayMode === 'solo') {
      mpLobbyEl?.classList.add('hidden');
      mp.setSoloMode();
      for (const peer of lanPeers.values()) scene.remove(peer.meshObj.group);
      lanPeers.clear();
      if (btnPlayMain) btnPlayMain.textContent = '▶ DEPLOY TO WARZONE';
    } else if (mpPlayMode === 'online') {
      mpLobbyEl?.classList.remove('hidden');
      mpOnlineControls?.classList.remove('hidden');
      if (btnPlayMain) btnPlayMain.textContent = '▶ ΕΝΑΡΞΗ ONLINE ΑΓΩΝΑ';
      if (mp.mode !== 'online' || !mp.roomCode) {
        mp.createOnlineRoom();
      }
      renderMpRoster();
    } else if (mpPlayMode === 'lan') {
      mpLobbyEl?.classList.remove('hidden');
      mpOnlineControls?.classList.add('hidden');
      if (btnPlayMain) btnPlayMain.textContent = '▶ ΕΝΑΡΞΗ WI-FI LAN ΑΓΩΝΑ';
      mp.connectLan();
      renderMpRoster();
    }
  });
});

document.getElementById('btn-mp-create')?.addEventListener('click', () => {
  mp.createOnlineRoom();
  renderMpRoster();
});
document.getElementById('btn-mp-join')?.addEventListener('click', () => {
  const code = document.getElementById('inp-room-code')?.value || '';
  if (code.trim().length >= 3) {
    mp.joinOnlineRoom(code, false);
    renderMpRoster();
  }
});
document.getElementById('btn-copy-code')?.addEventListener('click', () => {
  if (!mp.roomCode) return;
  navigator.clipboard?.writeText(mp.roomCode).catch(() => {});
  const btn = document.getElementById('btn-copy-code');
  if (btn) {
    btn.textContent = '✅ Αντιγράφηκε!';
    setTimeout(() => { btn.textContent = '📋 Αντιγραφή'; }, 1800);
  }
});

document.getElementById('btn-play').addEventListener('click', () => startNewMatch(false));
document.getElementById('btn-resume').addEventListener('click', () => {
  match.paused = false; mainMenu.classList.add('hidden'); controls.requestLock();
});
document.getElementById('btn-fullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.().catch(() => {});
});
document.getElementById('btn-hud-buy').addEventListener('click', (e) => { e.stopPropagation(); openBuyMenu(); });
document.getElementById('btn-hud-radio').addEventListener('click', (e) => {
  e.stopPropagation();
  match.radioOpen = !match.radioOpen;
  radioMenu.classList.toggle('hidden', !match.radioOpen);
});
document.querySelectorAll('#radio-menu .rm-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => { e.stopPropagation(); executeRadioCommand(btn.dataset.cmd); });
});
document.getElementById('btn-hud-drop').addEventListener('click', (e) => { e.stopPropagation(); dropPlayerActiveWeapon(); });
document.getElementById('btn-hud-inspect').addEventListener('click', (e) => { e.stopPropagation(); startInspect(); });
document.getElementById('btn-hud-score').addEventListener('click', (e) => { e.stopPropagation(); renderScoreboard(); scoreboard.classList.toggle('hidden'); });
document.getElementById('btn-close-score').addEventListener('click', () => scoreboard.classList.add('hidden'));
document.getElementById('btn-hud-pause').addEventListener('click', (e) => { e.stopPropagation(); pauseGame(); });
document.getElementById('btn-play-again').addEventListener('click', () => startNewMatch(false));
document.getElementById('btn-back-menu').addEventListener('click', () => {
  matchEnd.classList.add('hidden'); hud.classList.add('hidden');
  vehHudEl?.classList.add('hidden'); vehLockBox?.classList.add('hidden');
  match.started = false; match.paused = true;
  document.getElementById('btn-resume').classList.add('hidden');
  mainMenu.classList.remove('hidden');
});
document.getElementById('btn-skip-round').addEventListener('click', () => {
  if (match.phase !== 'LIVE' || player.alive) return;
  const ctAlive = botManager.bots.filter((b) => b.team === 'CT' && b.alive).length;
  const tAlive = botManager.bots.filter((b) => b.team === 'T' && b.alive).length;
  finishRound(ctAlive >= tAlive ? 'CT' : 'T', 'Ο γύρος ολοκληρώθηκε γρήγορα');
});

for (const s of [1, 2, 3]) {
  document.getElementById(`slot-${s}`)?.addEventListener('click', (e) => { e.stopPropagation(); equipSlot(s); });
}
for (const key of ['he', 'flash', 'smoke', 'molotov']) {
  document.getElementById(`nade-${key}`).addEventListener('click', (e) => { e.stopPropagation(); throwGrenade(key); });
}

function pauseGame() {
  match.paused = true;
  controls.exitLock();
  document.getElementById('btn-resume').classList.remove('hidden');
  mainMenu.classList.remove('hidden');
}

// ===== MAIN GAME LOOP =====
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // ===== OPEN WORLD / SEA & AIR REAL-TIME LOOP (CARS, TANKS, CITIES, PARACHUTE, SWIMMING, SHIPS & JETS!) =====
  if (seaAir.active) {
    if (!match.started || match.paused) {
      renderer.render(scene, camera);
      return;
    }
    controls.pollMovement();
    const { dx, dy } = controls.consumeLook();
    const jumpTap = controls.consumeJump();
    const fireJustPressed = controls.consumeFireJustPressed();
    const altNow = match.buyOpen ? false : vehAltFireQueued;
    vehAltFireQueued = false;

    const tel = seaAir.update(
      dt,
      controls,
      match.buyOpen ? 0 : dx,
      match.buyOpen ? 0 : dy,
      match.buyOpen || seaAir.onFoot ? false : controls.state.firing,
      seaAir.onFoot ? false : altNow,
      match.buyOpen ? false : (controls.state.jumpHeld || jumpTap)
    );
    if (tel) {
      elHP.textContent = tel.hp;
      elArmor.textContent = tel.maxHp;
      elMoney.textContent = `$${player.money}`;
      if (tel.zoneLabel) elZoneLabel.textContent = tel.zoneLabel;

      if (tel.onFoot) {
        const def = getActiveWeaponDef();
        elTimer.textContent = tel.parachuting ? `🪂 ΠΤΩΣΗ ${Math.max(0, tel.altM)}M` : tel.swimming ? '🏊 ΚΟΛΥΜΠΙ' : '🪖 ΠΕΖΙΚΟ';

        // Contextual Prompt for Parachute / Swimming / Enter Parked Vehicle!
        if (tel.nearVehicle) {
          c4Prompt.classList.remove('hidden');
          c4Track.classList.add('hidden');
          c4PromptText.textContent = `${tel.nearVehicle.def.icon} Πάτα [E] για να μπεις: ${tel.nearVehicle.def.greek}`;
          btnTouchUse.classList.remove('hidden');
          btnTouchUse.textContent = `${tel.nearVehicle.def.icon} ΕΙΣΟΔΟΣ [E]`;
        } else if (tel.parachuting) {
          c4Prompt.classList.remove('hidden');
          c4Track.classList.add('hidden');
          c4PromptText.textContent = `🪂 ΑΛΕΞΙΠΤΩΤΟ (${Math.max(0, tel.altM)}m) — Στόχευσε & Πυροβόλησε στον αέρα! (WASD για κατεύθυνση)`;
          btnTouchUse.classList.add('hidden');
        } else if (tel.swimming) {
          c4Prompt.classList.remove('hidden');
          c4Track.classList.add('hidden');
          c4PromptText.textContent = '🏊 ΚΟΛΥΜΠΙ ΣΤΗ ΘΑΛΑΣΣΑ — Κολύμπησε προς οποιοδήποτε νησί-πόλη ή πλοίο!';
          btnTouchUse.classList.add('hidden');
        } else {
          c4Prompt.classList.add('hidden');
          btnTouchUse.classList.add('hidden');
        }

        // Smooth On-Foot / Mid-Parachute ADS FOV & Reload & Firing!
        const targetAds = (player.adsActive && !player.reloading && player.scopeStage === 0) ? 1 : 0;
        player.adsBlend = THREE.MathUtils.lerp(player.adsBlend, targetAds, Math.min(1, dt * 14));
        if (player.scopeStage === 0) {
          const desiredFov = THREE.MathUtils.lerp(75, 50, player.adsBlend);
          if (Math.abs(camera.fov - desiredFov) > 0.02) {
            camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, Math.min(1, dt * 10));
            camera.updateProjectionMatrix();
          }
        }
        if (player.reloading) {
          player.reloadTimer -= dt;
          const rDur = Math.max(0.2, player.reloadDuration || def.reloadTime);
          reloadFill.style.width = `${Math.round((1 - Math.max(0, player.reloadTimer / rDur)) * 100)}%`;
          if (player.reloadTimer <= 0) {
            player.reloading = false; reloadWrap.classList.add('hidden');
            const inst = getActiveWeaponInst();
            const take = Math.min(def.magSize - inst.mag, inst.reserve);
            inst.mag += take; inst.reserve -= take;
            updateWeaponHUD();
          }
        }
        if (player.fireCooldown > 0) player.fireCooldown -= dt;
        if (!match.buyOpen && (def.auto ? controls.state.firing : fireJustPressed)) playerShootOpenWorld(false);

        player.recoilKick = Math.max(0, player.recoilKick - dt * 6.2);
        player.recoilHeat = Math.max(0, player.recoilHeat - dt * 2.8);
        player.equipAnim = Math.max(0, player.equipAnim - dt * 4.2);
        if (player.inspectTimer > 0) player.inspectTimer = Math.max(0, player.inspectTimer - dt);
        if (player.knifeSwingTimer > 0) player.knifeSwingTimer = Math.max(0, player.knifeSwingTimer - dt);
        if (player.boltAnimTimer > 0) player.boltAnimTimer = Math.max(0, player.boltAnimTimer - dt);

        if (player.viewmodel) {
          const ud = player.viewmodel.userData;
          const { basePos, flashGroup, flashLight } = ud;
          const moving = Math.hypot(controls.state.forward, controls.state.right) > 0.1;
          if (moving) player.bobPhase += dt * (tel.swimming ? 6.5 : 10.0);
          const adsDamp = THREE.MathUtils.lerp(1.0, 0.22, player.adsBlend);
          const bobX = moving ? Math.cos(player.bobPhase) * 0.010 * adsDamp : 0;
          const bobY = moving ? Math.abs(Math.sin(player.bobPhase)) * 0.012 * adsDamp : 0;
          const adsY = def.slot === 2 ? -0.070 : -0.086;
          const adsZ = basePos.z + (def.slot === 2 ? 0.06 : 0.085);
          let tx = THREE.MathUtils.lerp(basePos.x + bobX, bobX * 0.3, player.adsBlend);
          let ty = THREE.MathUtils.lerp(basePos.y - bobY - player.equipAnim * 0.22, adsY - bobY * 0.3, player.adsBlend);
          let tz = THREE.MathUtils.lerp(basePos.z + player.recoilKick * 0.09, adsZ + player.recoilKick * 0.05, player.adsBlend);
          let rx = player.recoilKick * 0.20 - player.equipAnim * 0.40;
          let ry = 0, rz = player.reloading ? 0.38 : 0;
          if (player.knifeSwingTimer > 0 && def.isMelee) {
            const sw = Math.sin((1 - player.knifeSwingTimer / 0.28) * Math.PI);
            tx -= sw * 0.22; tz -= sw * 0.14; ry += sw * 1.1; rz += sw * 0.8;
          }
          if (player.inspectTimer > 0 && !player.reloading) {
            const p = 1 - player.inspectTimer / 1.35;
            ry += Math.sin(p * Math.PI) * 0.9; rz += Math.sin(p * Math.PI) * 0.45;
          }
          const lrp = Math.min(1, dt * 18);
          player.viewmodel.position.x = THREE.MathUtils.lerp(player.viewmodel.position.x, tx, lrp);
          player.viewmodel.position.y = THREE.MathUtils.lerp(player.viewmodel.position.y, ty, lrp);
          player.viewmodel.position.z = THREE.MathUtils.lerp(player.viewmodel.position.z, tz, lrp);
          player.viewmodel.rotation.x = THREE.MathUtils.lerp(player.viewmodel.rotation.x, rx, lrp);
          player.viewmodel.rotation.y = THREE.MathUtils.lerp(player.viewmodel.rotation.y, ry, lrp);
          player.viewmodel.rotation.z = THREE.MathUtils.lerp(player.viewmodel.rotation.z, rz, lrp);
          if (player.flashTimer > 0) { player.flashTimer -= dt; if (player.flashTimer <= 0 && flashGroup) { flashGroup.visible = false; flashLight.intensity = 0; } }
        }
      } else {
        c4Prompt.classList.add('hidden');
        btnTouchUse.classList.add('hidden');
        elTimer.textContent = `${tel.vehicle.icon} ${tel.vehicle.name.toUpperCase()}`;
        const vtSpeed = document.getElementById('vt-speed');
        const vtAlt = document.getElementById('vt-alt');
        const vtSec = document.getElementById('vt-sec');
        const vtRep = document.getElementById('vt-rep');
        if (vtSpeed) vtSpeed.textContent = tel.vehicle.domain === 'land' ? `${Math.round(tel.speedKts * 1.15)} KM/H` : `${tel.speedKts} KTS`;
        if (vtAlt) vtAlt.textContent = tel.isSub && tel.altM < 0 ? `ΒΑΘΟΣ ${tel.altM}M` : `${Math.max(0, tel.altM)} M`;
        if (vtSec) vtSec.textContent = tel.secCd > 0.05 ? `${tel.secCd.toFixed(1)}s` : 'READY';
        if (vtRep) vtRep.textContent = tel.repairCd > 0.05 ? `${Math.ceil(tel.repairCd)}s` : 'READY';

        document.querySelectorAll('#veh-hotbar .vh-slot').forEach((b) => {
          b.classList.toggle('active', b.dataset.veh === tel.vehicle.id);
        });

        if (vehLockBox) {
          if (tel.lockScreen) {
            vehLockBox.classList.remove('hidden');
            vehLockBox.classList.toggle('locked', tel.lockScreen.locked);
            vehLockBox.style.left = `${tel.lockScreen.x}px`;
            vehLockBox.style.top = `${tel.lockScreen.y}px`;
            if (vlLabel) vlLabel.textContent = `${tel.lockScreen.locked ? 'LOCKED' : 'TRACKING'} • ${tel.lockScreen.name} (${tel.lockScreen.dist}m)`;
          } else {
            vehLockBox.classList.add('hidden');
          }
        }
      }
    }

    // Update Tracers & Impact Sparks fired while on-foot / parachuting!
    for (let i = tracers.length - 1; i >= 0; i--) {
      tracers[i].life -= dt;
      if (tracers[i].life <= 0) { scene.remove(tracers[i].line); tracers[i].line.geometry.dispose(); tracers[i].line.material.dispose(); tracers.splice(i, 1); }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt; p.vel.y -= 11.5 * dt; p.mesh.position.addScaledVector(p.vel, dt);
      if (p.life <= 0) { scene.remove(p.mesh); particles.splice(i, 1); }
    }

    if (player.bannerTimer > 0) { player.bannerTimer -= dt; if (player.bannerTimer <= 0) roundBanner.classList.add('hidden'); }
    if (player.calloutTimer > 0) { player.calloutTimer -= dt; if (player.calloutTimer <= 0) calloutBadge.classList.add('hidden'); }
    if (player.hitmarkerTimer > 0) { player.hitmarkerTimer -= dt; if (player.hitmarkerTimer <= 0) hitmarker.classList.add('hidden'); }
    if (player.damageFlashVal > 0) { player.damageFlashVal = Math.max(0, player.damageFlashVal - dt * 2.4); damageFlash.style.opacity = player.damageFlashVal.toFixed(2); }

    // REAL-TIME ONLINE & LAN FRIENDS SYNC IN OPEN WORLD / AIR / NAVAL MODES!
    if (mpPlayMode !== 'solo' && match.started) {
      const refP = seaAir.onFoot ? seaAir.footPos : (seaAir.player?.pos || seaAir.footPos);
      const refYaw = seaAir.onFoot ? seaAir.footYaw : (seaAir.player?.yaw || 0);
      const refPitch = seaAir.onFoot ? seaAir.footPitch : (seaAir.player?.pitch || 0);
      mp.tickGameplay(dt, {
        name: career.name || 'Operator',
        team: player.team,
        x: refP.x, y: refP.y, z: refP.z,
        yaw: refYaw, pitch: refPitch,
        hp: seaAir.onFoot ? seaAir.footHp : (seaAir.player?.hp || 100),
        alive: seaAir.onFoot ? true : !!seaAir.player?.alive,
        weapon: getActiveWeaponDef().id,
        onFoot: seaAir.onFoot,
        parachuting: seaAir.parachuting,
        vehicleId: seaAir.player?.vehicleId || 'car',
        inMatch: true
      });
      seaAir.syncRemotePeers(dt, mp.getPeerList());
    }

    seaAir.drawRadar(radarCtx, radarCanvas.width, radarCanvas.height);
    renderer.render(scene, camera);
    return;
  }

  map?.updateAmbient(dt);

  if (!match.started || match.paused) {
    if (!match.started) {
      const t = now * 0.00018;
      camera.position.set(Math.sin(t) * 26, 15.5, Math.cos(t) * 26);
      camera.lookAt(0, 2, -6);
    }
    renderer.render(scene, camera);
    return;
  }

  // ===== TIMERS, C4 & HALFTIME PROGRESSION =====
  if (match.phase === 'FREEZE') {
    match.phaseTimer -= dt;
    if (match.phaseTimer <= 0) beginLivePhase();
  } else if (match.phase === 'LIVE') {
    if (match.buyTimeLeft > 0) match.buyTimeLeft = Math.max(0, match.buyTimeLeft - dt);
    if (bomb.planted) {
      bomb.timer -= dt;
      const interval = Math.max(0.14, (bomb.timer / 35) * 0.95);
      bomb.beepAcc += dt;
      if (bomb.beepAcc >= interval) {
        bomb.beepAcc = 0;
        audio.playC4Beep(bomb.timer < 8);
        if (bomb.mesh) { bomb.mesh.userData.ledLight.intensity = 5.0; bomb.mesh.userData.ledMat.color.setHex(0xff3333); }
      } else if (bomb.mesh && bomb.beepAcc > 0.09) {
        bomb.mesh.userData.ledLight.intensity = 0.2; bomb.mesh.userData.ledMat.color.setHex(0x440808);
      }
      if (bomb.timer <= 0) detonateC4();
    } else {
      match.phaseTimer -= dt;
      if (match.phaseTimer <= 0) {
        if (config.gameMode !== 'competitive') showMatchEnd();
        else finishRound('CT', 'Έληξε ο χρόνος του γύρου');
      }
    }
    // Instant Respawn Loop for Deathmatch & Arms Race!
    if (config.gameMode !== 'competitive') {
      botManager.respawnDeadBots(dt);
      if (!player.alive && player.respawnTimer > 0) {
        player.respawnTimer -= dt;
        if (player.respawnTimer <= 0) {
          const spawns = player.team === 'CT' ? map.ctSpawns : map.tSpawns;
          player.pos.copy(spawns[Math.floor(Math.random() * spawns.length)]);
          player.velX = 0; player.velY = 0; player.velZ = 0;
          player.hp = 100; player.armor = 50; player.alive = true;
          deathCard.classList.add('hidden');
          for (const s of [1, 2]) {
            if (player.slots[s]) {
              const d = WEAPONS[player.slots[s].id];
              player.slots[s].mag = d.magSize; player.slots[s].reserve = d.reserveMax;
            }
          }
          rebuildViewmodel();
          updateVitalsHUD();
          updateWeaponHUD();
          updateAliveIndicators();
        }
      }
    }
  } else if (match.phase === 'ROUND_END') {
    match.phaseTimer -= dt;
    if (match.phaseTimer <= 0 && match.ctScore < config.winScore && match.tScore < config.winScore) {
      match.round++;
      if (!match.swappedSides && match.round === config.halftimeRound + 1) {
        performHalftimeSwap();
        startRound(true);
      } else {
        startRound(false);
      }
    }
  }

  const shownSecs = Math.max(0, Math.ceil(bomb.planted ? bomb.timer : match.phaseTimer));
  const mins = Math.floor(shownSecs / 60);
  const rem = shownSecs % 60;
  elTimer.textContent = match.phase === 'FREEZE'
    ? `BUY ${shownSecs}s`
    : bomb.planted ? `💣 0:${shownSecs.toString().padStart(2, '0')}` : `${mins}:${rem.toString().padStart(2, '0')}`;

  if (player.bannerTimer > 0) { player.bannerTimer -= dt; if (player.bannerTimer <= 0) roundBanner.classList.add('hidden'); }
  if (player.calloutTimer > 0) { player.calloutTimer -= dt; if (player.calloutTimer <= 0) calloutBadge.classList.add('hidden'); }
  if (player.hitmarkerTimer > 0) { player.hitmarkerTimer -= dt; if (player.hitmarkerTimer <= 0) hitmarker.classList.add('hidden'); }
  if (player.damageFlashVal > 0) { player.damageFlashVal = Math.max(0, player.damageFlashVal - dt * 2.4); damageFlash.style.opacity = player.damageFlashVal.toFixed(2); }
  if (player.blindVal > 0) { player.blindVal = Math.max(0, player.blindVal - dt * 0.55); flashOverlay.style.opacity = Math.min(1, player.blindVal).toFixed(2); }
  if (player.burstResetTimer > 0) { player.burstResetTimer -= dt; if (player.burstResetTimer <= 0) player.shotsInBurst = 0; }

  if (player.hitDirTimer > 0 && player.hitSourcePos) {
    player.hitDirTimer -= dt;
    hitDirWrap.style.opacity = Math.min(1, player.hitDirTimer * 2).toFixed(2);
    const toAttacker = Math.atan2(player.hitSourcePos.x - player.pos.x, player.hitSourcePos.z - player.pos.z);
    const playerForwardAngle = Math.atan2(-Math.sin(player.yaw), -Math.cos(player.yaw));
    hitDirWrap.style.transform = `translate(-50%, -50%) rotate(${(playerForwardAngle - toAttacker) * (180 / Math.PI)}deg)`;
  } else {
    hitDirWrap.style.opacity = '0';
  }

  // ===== PLAYER MOVEMENT, C4 & DROPPED WEAPON PICKUPS =====
  controls.pollMovement();
  const { dx, dy } = controls.consumeLook();
  const jumpPressed = controls.consumeJump();
  const fireJustPressed = controls.consumeFireJustPressed();

  if (player.alive && !match.buyOpen) {
    const targetAds = (player.adsActive && !player.reloading && player.scopeStage === 0) ? 1 : 0;
    player.adsBlend = THREE.MathUtils.lerp(player.adsBlend, targetAds, Math.min(1, dt * 14));
    if (player.scopeStage === 0) {
      const moveNow = Math.hypot(player.velX, player.velZ);
      const sprintFov = (!controls.state.walk && !controls.state.crouch && moveNow > 4.5) ? 79 : 75;
      const desiredFov = THREE.MathUtils.lerp(sprintFov, 50, player.adsBlend);
      if (Math.abs(camera.fov - desiredFov) > 0.02) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, Math.min(1, dt * 10));
        camera.updateProjectionMatrix();
      }
    }

    const adsSens = THREE.MathUtils.lerp(1.0, 0.72, player.adsBlend);
    const scopeSens = player.scopeStage === 2 ? 0.24 : player.scopeStage === 1 ? 0.48 : adsSens;
    player.yaw += dx * scopeSens;
    player.pitch = Math.max(-Math.PI / 2 + 0.08, Math.min(Math.PI / 2 - 0.08, player.pitch + dy * scopeSens));
    player.swayX = THREE.MathUtils.lerp(player.swayX, Math.max(-0.04, Math.min(0.04, dx * 0.45)), Math.min(1, dt * 10));
    player.swayY = THREE.MathUtils.lerp(player.swayY, Math.max(-0.03, Math.min(0.03, dy * 0.45)), Math.min(1, dt * 10));

    // Check C4 Plant / Defuse OR Nearby Dropped Weapon
    let c4Mode = null, plantSite = null;
    if (match.phase === 'LIVE') {
      if (player.team === 'T' && player.hasC4 && !bomb.planted) {
        plantSite = map.isInBombsite(player.pos);
        if (plantSite) c4Mode = 'plant';
      } else if (player.team === 'CT' && bomb.planted && player.pos.distanceTo(bomb.pos) < 3.4) {
        c4Mode = 'defuse';
      }
    }

    const nearClinic = !c4Mode ? findNearestClinic(2.9) : null;
    const nearChest  = !c4Mode && !nearClinic ? findNearestChest(2.6) : null;
    const nearDoor   = !c4Mode && !nearClinic && !nearChest ? findNearestDoor(3.1) : null;
    const nearDrop   = !c4Mode && !nearClinic && !nearChest && !nearDoor && match.phase === 'LIVE' ? findNearestDrop(2.4) : null;
    if (nearDrop && !player.slots[1] && WEAPONS[nearDrop.drop.weaponId].slot === 1) {
      pickupDrop(nearDrop.drop, nearDrop.index);
    }

    if (c4Mode) {
      c4Prompt.classList.remove('hidden');
      btnTouchUse.classList.remove('hidden');
      btnTouchUse.textContent = c4Mode === 'plant' ? `💣 PLANT C4 (${plantSite})` : '🔧 DEFUSE C4';
      const needed = c4Mode === 'plant' ? 2.4 : (player.defuseKit ? 2.0 : 3.6);

      if (controls.state.useHeld) {
        if (player.c4HoldTimer === 0 && c4Mode === 'defuse') audio.playDefuseStart();
        player.c4HoldTimer += dt;
        player.c4BeepKeyAcc += dt;
        if (c4Mode === 'plant' && player.c4BeepKeyAcc >= 0.32) { player.c4BeepKeyAcc = 0; audio.playC4Key(); }
        c4PromptText.textContent = c4Mode === 'plant' ? `Τοποθέτηση C4 στο Site ${plantSite}...` : 'Απενεργοποίηση C4...';
        c4Track.classList.remove('hidden');
        c4Fill.style.width = `${Math.min(100, Math.round((player.c4HoldTimer / needed) * 100))}%`;
        if (player.c4HoldTimer >= needed) {
          player.c4HoldTimer = 0; c4Prompt.classList.add('hidden'); btnTouchUse.classList.add('hidden');
          if (c4Mode === 'plant') plantBombAt(plantSite, player.pos, 'You');
          else defuseBombBy('You');
        }
      } else {
        player.c4HoldTimer = 0; c4Track.classList.add('hidden');
        c4PromptText.textContent = c4Mode === 'plant'
          ? `Κράτα [E] για τοποθέτηση C4 (SITE ${plantSite})`
          : `Κράτα [E] για απενεργοποίηση C4 ${player.defuseKit ? '(Kit: 2s)' : '(3.6s)'}`;
      }
    } else if (nearClinic) {
      player.c4HoldTimer = 0;
      c4Track.classList.add('hidden');
      c4Prompt.classList.remove('hidden');
      c4PromptText.textContent = `🏥 ΙΑΤΡΕΙΟ — Πάτα [E] για +${nearClinic.healAmount} HP (έως ${nearClinic.maxHp} HP) • Κόστος: $${nearClinic.cost}`;
      btnTouchUse.classList.remove('hidden');
      btnTouchUse.textContent = `🏥 +${nearClinic.healAmount} HP ($${nearClinic.cost})`;
    } else if (nearChest) {
      player.c4HoldTimer = 0;
      c4Track.classList.add('hidden');
      c4Prompt.classList.remove('hidden');
      c4PromptText.textContent = `🧰 Πάτα [E] για να ανοίξεις το Σεντούκι (Χρήματα • Καλύτερο Όπλο • Ζωή!)`;
      btnTouchUse.classList.remove('hidden');
      btnTouchUse.textContent = '🧰 ΑΝΟΙΞΕ ΣΕΝΤΟΥΚΙ';
    } else if (nearDoor) {
      player.c4HoldTimer = 0;
      c4Track.classList.add('hidden');
      c4Prompt.classList.remove('hidden');
      c4PromptText.textContent = `🚪 Πάτα [E] για να ${nearDoor.open ? 'κλείσεις' : 'ανοίξεις'}: ${nearDoor.label}`;
      btnTouchUse.classList.remove('hidden');
      btnTouchUse.textContent = nearDoor.open ? '🚪 ΚΛΕΙΣΕ ΠΟΡΤΑ' : '🚪 ΑΝΟΙΞΕ ΠΟΡΤΑ';
    } else if (nearDrop) {
      player.c4HoldTimer = 0;
      c4Track.classList.add('hidden');
      c4Prompt.classList.remove('hidden');
      c4PromptText.textContent = `Πάτα [E] για να πάρεις ${WEAPONS[nearDrop.drop.weaponId].name}`;
      btnTouchUse.classList.remove('hidden');
      btnTouchUse.textContent = `🔄 PICKUP ${WEAPONS[nearDrop.drop.weaponId].name}`;
    } else {
      player.c4HoldTimer = 0;
      c4Prompt.classList.add('hidden');
      btnTouchUse.classList.add('hidden');
    }

    const def = getActiveWeaponDef();
    const maxPlayerHp = 100 + player.upgrades.hpLvl * 25;
    // Gentle Out-of-Combat Auto-Health Regen (+4 HP/s up to maxPlayerHp after 5s without taking damage!)
    player.timeSinceDamaged += dt;
    if (match.phase === 'LIVE' && player.timeSinceDamaged > 5.0 && player.hp < maxPlayerHp) {
      player.regenAcc += dt * 4.0;
      if (player.regenAcc >= 1.0) {
        const gain = Math.floor(player.regenAcc);
        player.regenAcc -= gain;
        player.hp = Math.min(maxPlayerHp, player.hp + gain);
        updateVitalsHUD();
      }
    }

    if (match.phase !== 'FREEZE' && player.c4HoldTimer === 0) {
      let maxSpeed = 7.5 * def.moveSpeedMult * (1 + player.upgrades.speedLvl * 0.12);
      if (controls.state.walk) maxSpeed *= 0.54;
      if (controls.state.crouch) maxSpeed *= 0.50;
      if (player.scopeStage > 0) maxSpeed *= 0.54;

      const forwardX = -Math.sin(player.yaw), forwardZ = -Math.cos(player.yaw);
      const rightX = Math.cos(player.yaw), rightZ = -Math.sin(player.yaw);
      const wishX = forwardX * controls.state.forward + rightX * controls.state.right;
      const wishZ = forwardZ * controls.state.forward + rightZ * controls.state.right;

      // Authentic CS:GO Acceleration & Counter-Strafing Friction Physics!
      const accel = player.grounded ? 14.5 : 3.2;
      player.velX = THREE.MathUtils.lerp(player.velX, wishX * maxSpeed, Math.min(1, dt * accel));
      player.velZ = THREE.MathUtils.lerp(player.velZ, wishZ * maxSpeed, Math.min(1, dt * accel));
      player.pos.x += player.velX * dt;
      player.pos.z += player.velZ * dt;

      if (jumpPressed && player.grounded) { player.velY = 6.9; player.grounded = false; }
      player.velY -= 19.5 * dt;
      player.pos.y += player.velY * dt;

      const wasGrounded = player.grounded;
      const preFallVel = player.velY;
      const res = map.resolveMovement(player.pos, 0.46, controls.state.crouch ? 1.25 : 1.80, player.velY);
      player.grounded = res.grounded;
      if (res.grounded) {
        if (!wasGrounded && preFallVel < -3.8) {
          player.landingDip = Math.min(0.18, Math.abs(preFallVel) * 0.018);
          audio.playFootstep();
        }
        player.velY = 0;
      }

      const horizSpeed = Math.hypot(player.velX, player.velZ);
      if (horizSpeed > 1.2 && player.grounded) {
        player.bobPhase += dt * (controls.state.walk ? 6.5 : 10.5);
        player.stepTimer -= dt;
        if (player.stepTimer <= 0 && !controls.state.walk && !controls.state.crouch) {
          audio.playFootstep(); player.stepTimer = 0.36;
        }
      }
    }

    const targetEye = controls.state.crouch ? 1.15 : 1.65;
    player.eyeHeight += (targetEye - player.eyeHeight) * Math.min(1, dt * 14);
    player.landingDip = Math.max(0, player.landingDip - dt * 1.1);
    const breathY = Math.sin(now * 0.0022) * 0.008;
    let shakeX = 0, shakeY = 0;
    if (player.shakeIntensity > 0.005) {
      shakeX = (Math.random() - 0.5) * player.shakeIntensity * 0.25;
      shakeY = (Math.random() - 0.5) * player.shakeIntensity * 0.25;
      player.shakeIntensity = Math.max(0, player.shakeIntensity - dt * 2.2);
    }
    const targetRoll = -controls.state.right * 0.018;
    player.camRoll = THREE.MathUtils.lerp(player.camRoll, targetRoll, Math.min(1, dt * 10));
    camera.position.set(player.pos.x + shakeX, player.pos.y + player.eyeHeight - player.landingDip + breathY + shakeY, player.pos.z);
    camera.rotation.set(player.pitch + shakeY * 0.3, player.yaw + shakeX * 0.3, player.camRoll);

    if (player.reloading) {
      player.reloadTimer -= dt;
      const rDur = Math.max(0.2, player.reloadDuration || def.reloadTime);
      reloadFill.style.width = `${Math.round((1 - Math.max(0, player.reloadTimer / rDur)) * 100)}%`;
      if (player.reloadTimer <= 0) {
        player.reloading = false; reloadWrap.classList.add('hidden');
        const inst = getActiveWeaponInst();
        const take = Math.min(def.magSize - inst.mag, inst.reserve);
        inst.mag += take; inst.reserve -= take;
        updateWeaponHUD();
      }
    }

    if (player.fireCooldown > 0) player.fireCooldown -= dt;
    if (player.c4HoldTimer === 0 && (def.auto ? controls.state.firing : fireJustPressed)) playerShoot(false);

    player.recoilKick = Math.max(0, player.recoilKick - dt * 6.2);
    player.recoilHeat = Math.max(0, player.recoilHeat - dt * 2.8);
    player.equipAnim = Math.max(0, player.equipAnim - dt * 4.2);
    if (player.inspectTimer > 0) player.inspectTimer = Math.max(0, player.inspectTimer - dt);
    if (player.knifeSwingTimer > 0) player.knifeSwingTimer = Math.max(0, player.knifeSwingTimer - dt);
    if (player.boltAnimTimer > 0) player.boltAnimTimer = Math.max(0, player.boltAnimTimer - dt);
    if (player.throwAnimTimer > 0) player.throwAnimTimer = Math.max(0, player.throwAnimTimer - dt);

    const moveSpreadPx = Math.hypot(controls.state.forward, controls.state.right) * (controls.state.crouch ? 2 : 7);
    const adsTight = THREE.MathUtils.lerp(1.0, 0.28, player.adsBlend);
    const baseGap = THREE.MathUtils.lerp(5, 1.5, player.adsBlend);
    crosshair.style.setProperty('--gap', `${Math.round(baseGap + (moveSpreadPx + player.recoilHeat * 11) * adsTight)}px`);

    if (player.viewmodel) {
      const ud = player.viewmodel.userData;
      const {
        basePos, flashGroup, flashLight,
        magGroup, magRestPos, magRestRot, magOutOffset, hasMag,
        boltGroup, boltRestPos, boltRestRot, boltPullOffset, boltType,
        leftHandGroup, leftHandRestPos, leftHandMagPos, leftHandBoltPos
      } = ud;
      const vmLerp = Math.min(1, dt * 18);
      const partLerp = Math.min(1, dt * 22);
      const moveSpd = Math.hypot(player.velX, player.velZ);
      const isRunning = player.grounded && !controls.state.crouch && !controls.state.walk && moveSpd > 3.6;
      const isWalking = player.grounded && !controls.state.crouch && (controls.state.walk || (moveSpd > 0.6 && moveSpd <= 3.6));
      const isCrouching = controls.state.crouch;
      const adsDamp = THREE.MathUtils.lerp(1.0, 0.22, player.adsBlend);
      const bobMult = (isRunning ? 1.55 : isCrouching ? 0.55 : isWalking ? 0.85 : 0.12) * adsDamp;
      const bobX = Math.cos(player.bobPhase) * 0.010 * bobMult;
      const bobY = Math.abs(Math.sin(player.bobPhase)) * 0.013 * bobMult;
      const equipDip = -player.equipAnim * 0.22;
      const airOffset = !player.grounded ? THREE.MathUtils.clamp(-player.velY * 0.008, -0.055, 0.055) : 0;
      const landDipVm = -player.landingDip * 0.24;

      // Universal Ground ADS Eye-Level Iron-Sight / Rail Alignment for EVERY Firearm!
      const adsY = def.slot === 2 ? -0.070 : (def.id === 'm4a1s' || def.id === 'm4a4' || def.id === 'famas') ? -0.092 : -0.084;
      const adsZ = basePos.z + (def.slot === 2 ? 0.06 : 0.085);
      const hipPosX = basePos.x + bobX + player.swayX * adsDamp - (isCrouching ? 0.016 : 0);
      const hipPosY = basePos.y - bobY + equipDip + player.swayY * adsDamp + airOffset + landDipVm - (isCrouching ? 0.018 : 0);
      const hipPosZ = basePos.z + player.recoilKick * 0.095 * adsDamp + (isRunning ? 0.018 * adsDamp : 0);

      let targetPosX = THREE.MathUtils.lerp(hipPosX, 0.0 + bobX + player.swayX * 0.18, player.adsBlend);
      let targetPosY = THREE.MathUtils.lerp(hipPosY, adsY - bobY + equipDip + player.swayY * 0.18 + airOffset * 0.4 + landDipVm * 0.4, player.adsBlend);
      let targetPosZ = THREE.MathUtils.lerp(hipPosZ, adsZ + player.recoilKick * 0.055, player.adsBlend);
      let targetRotX = player.recoilKick * (0.24 * THREE.MathUtils.lerp(1.0, 0.52, player.adsBlend)) - player.equipAnim * 0.42 + (isRunning ? -0.055 * adsDamp : 0) + (!player.grounded ? -player.velY * 0.012 * adsDamp : 0);
      let targetRotY = isRunning ? 0.075 * adsDamp : 0;
      let targetRotZ = ((isCrouching ? 0.07 : 0) + (isRunning ? -0.045 : 0)) * adsDamp;

      // Default sub-assembly targets (magazine seated, bolt ready or blowback, left hand on forend)
      const instNow = getActiveWeaponInst();
      let magOffsetFactor = 0; // 0 = seated in magwell, 1 = fully pulled out
      let magTiltX = 0;
      let magVisible = true;
      let boltPullFactor = 0;  // 0 = closed, 1 = pulled back
      let boltLiftRotZ = 0;    // sniper bolt handle rotation
      const targetHandPos = leftHandRestPos ? leftHandRestPos.clone() : null;
      let targetHandRotZ = 0;

      // Live Blowback on EVERY shot (and pistol slide-lock when empty!)
      if (!player.reloading && boltGroup && boltType !== 'none') {
        if (boltType === 'slide') {
          const emptyLock = instNow && instNow.mag === 0 ? 0.92 : 0;
          boltPullFactor = Math.max(emptyLock, Math.min(1, player.recoilKick * 1.8));
        } else if (boltType === 'bolt') {
          boltPullFactor = Math.min(1, player.recoilKick * 1.45);
        }
      }

      // 1. TRUE 5-STAGE MECHANICAL CS2/CS:GO RELOAD ANIMATION!
      //    Left hand grabs magazine -> pulls empty mag out (drops 3D mag) -> slams fresh mag in -> racks bolt/slide -> returns!
      if (player.reloading && def.reloadTime > 0) {
        const rp = Math.max(0, Math.min(1, 1 - player.reloadTimer / Math.max(0.2, player.reloadDuration || def.reloadTime)));
        const smooth = (t) => t * t * (3 - 2 * t);

        if (rp < 0.20) {
          // Stage 1: Tilt weapon clearly into view + Left hand releases handguard and reaches to magazine
          const k = smooth(rp / 0.20);
          targetPosX -= k * 0.045;
          targetPosY -= k * 0.035;
          targetRotX += k * 0.22;
          targetRotY -= k * 0.16;
          targetRotZ += k * 0.42;
          if (targetHandPos && leftHandMagPos) {
            targetHandPos.lerp(leftHandMagPos, k);
            targetHandRotZ = -k * 0.35;
          }
        } else if (rp < 0.46) {
          // Stage 2: Pull empty magazine smoothly OUT of the magwell!
          const k = smooth((rp - 0.20) / 0.26);
          if (!player.reloadStageFlags.magOut && rp >= 0.24) {
            player.reloadStageFlags.magOut = true;
            audio.playReloadStage('magout', def.id);
            if (def.id !== 'nova') dropEmptyMag3D();
          }
          targetPosX -= 0.045;
          targetPosY -= 0.035 + Math.sin(k * Math.PI) * 0.025;
          targetRotX += 0.22 - k * 0.06;
          targetRotY -= 0.16;
          targetRotZ += 0.42 + k * 0.12;
          magOffsetFactor = k * 1.15;
          magTiltX = k * 0.38;
          if (rp > 0.42) magVisible = false;
          if (targetHandPos && leftHandMagPos && magOutOffset) {
            targetHandPos.copy(leftHandMagPos).addScaledVector(magOutOffset, k * 1.05);
            targetHandRotZ = -0.35 - k * 0.25;
          }
        } else if (rp < 0.70) {
          // Stage 3: Bring fresh magazine UP and SLAM it home into the magwell!
          const k = smooth((rp - 0.46) / 0.24);
          if (!player.reloadStageFlags.magIn && rp >= 0.64) {
            player.reloadStageFlags.magIn = true;
            audio.playReloadStage('magin', def.id);
          }
          // Tactile upward lock-in jolt right as mag seats!
          const slamImpulse = rp > 0.62 ? Math.sin(((rp - 0.62) / 0.08) * Math.PI) : 0;
          targetPosX -= 0.045;
          targetPosY -= 0.035 - slamImpulse * 0.038;
          targetRotX += 0.18 + slamImpulse * 0.12;
          targetRotY -= 0.16;
          targetRotZ += 0.50 - k * 0.08;
          magVisible = rp > 0.48;
          magOffsetFactor = (1 - k) * 1.15;
          magTiltX = (1 - k) * 0.30;
          if (targetHandPos && leftHandMagPos && magOutOffset) {
            targetHandPos.copy(leftHandMagPos).addScaledVector(magOutOffset, (1 - k) * 1.05);
            targetHandRotZ = -0.35;
          }
        } else if (rp < 0.90) {
          // Stage 4: Left hand moves to charging handle / pistol slide / sniper bolt / shotgun pump and RACKS IT!
          const k = (rp - 0.70) / 0.20;
          const rack = Math.sin(k * Math.PI);
          if (!player.reloadStageFlags.bolt && rp >= 0.74) {
            player.reloadStageFlags.bolt = true;
            audio.playReloadStage('bolt', def.id);
          }
          targetPosX -= 0.045 * (1 - k * 0.5);
          targetPosY -= 0.025 * (1 - k);
          targetPosZ += rack * 0.055;
          targetRotX += 0.14 + rack * 0.10;
          targetRotY -= 0.12 * (1 - k);
          targetRotZ += 0.38 * (1 - k * 0.7) - rack * 0.14;
          boltPullFactor = rack;
          if (boltType === 'sniper') boltLiftRotZ = -Math.sin(Math.min(1, k * 1.2) * Math.PI) * 0.85;
          if (targetHandPos && leftHandBoltPos && boltPullOffset) {
            targetHandPos.copy(leftHandBoltPos).addScaledVector(boltPullOffset, rack);
            targetHandRotZ = 0.18 * rack;
          }
        } else {
          // Stage 5: Smooth return to combat ready aim!
          const k = smooth((rp - 0.90) / 0.10);
          targetPosX -= 0.022 * (1 - k);
          targetRotX += 0.10 * (1 - k);
          targetRotZ += 0.12 * (1 - k);
          if (targetHandPos && leftHandBoltPos && leftHandRestPos) {
            targetHandPos.copy(leftHandBoltPos).lerp(leftHandRestPos, k);
          }
        }
      }

      // 2. Real Karambit Knife Slash & Heavy Stab Animation!
      if (player.knifeSwingTimer > 0 && def.isMelee) {
        const dur = player.knifeSwingType === 'stab' ? 0.38 : 0.28;
        const p = 1 - player.knifeSwingTimer / dur;
        const swing = Math.sin(p * Math.PI);
        if (player.knifeSwingType === 'stab') {
          targetPosZ -= swing * 0.22;
          targetPosY += swing * 0.04;
          targetRotX -= swing * 0.35;
        } else {
          targetPosX -= swing * 0.24;
          targetPosZ -= swing * 0.12;
          targetRotY += swing * 1.15;
          targetRotZ += swing * 0.85;
        }
      }

      // 3. AWP / Scout Live Sniper Bolt Cycle & Nova Shotgun Pump Animation!
      if (player.boltAnimTimer > 0 && !player.reloading) {
        const bp = 1 - player.boltAnimTimer / 0.65;
        const cycle = Math.sin(bp * Math.PI);
        targetRotZ += cycle * 0.32;
        targetRotX += cycle * 0.12;
        targetPosZ += cycle * 0.045;
        boltPullFactor = Math.max(boltPullFactor, cycle);
        if (boltType === 'sniper') {
          boltLiftRotZ = -Math.sin(Math.min(1, bp * 1.15) * Math.PI) * 0.85;
        }
        if (boltType === 'pump' && targetHandPos && leftHandRestPos && boltPullOffset) {
          targetHandPos.copy(leftHandRestPos).addScaledVector(boltPullOffset, cycle);
        }
      }

      // 4. Grenade Throw Dip Motion!
      if (player.throwAnimTimer > 0) {
        const tp = Math.sin((1 - player.throwAnimTimer / 0.36) * Math.PI);
        targetPosY -= tp * 0.18;
        targetRotX -= tp * 0.45;
      }

      // 5. CS:GO Weapon & Knife Inspect Flourish ([F]) + Butterfly Knife Twin-Handle Flip!
      if (player.inspectTimer > 0 && !player.reloading) {
        const p = 1 - player.inspectTimer / 1.35;
        if (def.isMelee) {
          if (ud.knifeId === 'karambit') {
            targetRotZ += Math.sin(p * Math.PI) * Math.PI * 2;
            targetRotX += Math.sin(p * Math.PI * 2) * 0.25;
          } else {
            targetRotY += Math.sin(p * Math.PI) * 1.15;
            targetRotZ += Math.sin(p * Math.PI * 2) * 0.65;
          }
        } else {
          targetRotY += Math.sin(p * Math.PI) * 0.85;
          targetRotZ += Math.sin(p * Math.PI) * 0.45;
        }
      }
      if (ud.butterflyHandles) {
        const flip = Math.max(
          player.equipAnim > 0 ? Math.sin(player.equipAnim * Math.PI) : 0,
          player.inspectTimer > 0 ? Math.abs(Math.sin((1 - player.inspectTimer / 1.35) * Math.PI * 2)) : 0
        );
        ud.butterflyHandles.hA.rotation.x = THREE.MathUtils.lerp(ud.butterflyHandles.hA.rotation.x, -flip * 1.65, partLerp);
        ud.butterflyHandles.hB.rotation.x = THREE.MathUtils.lerp(ud.butterflyHandles.hB.rotation.x,  flip * 1.65, partLerp);
      }

      // Apply smooth transforms to main weapon viewmodel
      player.viewmodel.position.x = THREE.MathUtils.lerp(player.viewmodel.position.x, targetPosX, vmLerp);
      player.viewmodel.position.y = THREE.MathUtils.lerp(player.viewmodel.position.y, targetPosY, vmLerp);
      player.viewmodel.position.z = THREE.MathUtils.lerp(player.viewmodel.position.z, targetPosZ, vmLerp);
      player.viewmodel.rotation.x = THREE.MathUtils.lerp(player.viewmodel.rotation.x, targetRotX, vmLerp);
      player.viewmodel.rotation.y = THREE.MathUtils.lerp(player.viewmodel.rotation.y, targetRotY, vmLerp);
      player.viewmodel.rotation.z = THREE.MathUtils.lerp(player.viewmodel.rotation.z, targetRotZ, vmLerp);

      // Apply live mechanical transforms to Magazine, Bolt/Slide/Pump, and Left Support Hand!
      if (magGroup && hasMag && magRestPos && magOutOffset) {
        magGroup.visible = magVisible;
        const tmx = magRestPos.x + magOutOffset.x * magOffsetFactor;
        const tmy = magRestPos.y + magOutOffset.y * magOffsetFactor;
        const tmz = magRestPos.z + magOutOffset.z * magOffsetFactor;
        magGroup.position.x = THREE.MathUtils.lerp(magGroup.position.x, tmx, partLerp);
        magGroup.position.y = THREE.MathUtils.lerp(magGroup.position.y, tmy, partLerp);
        magGroup.position.z = THREE.MathUtils.lerp(magGroup.position.z, tmz, partLerp);
        magGroup.rotation.x = THREE.MathUtils.lerp(magGroup.rotation.x, (magRestRot?.x || 0) + magTiltX, partLerp);
      }

      if (boltGroup && boltType !== 'none' && boltRestPos && boltPullOffset) {
        const tbx = boltRestPos.x + boltPullOffset.x * boltPullFactor;
        const tby = boltRestPos.y + boltPullOffset.y * boltPullFactor;
        const tbz = boltRestPos.z + boltPullOffset.z * boltPullFactor;
        boltGroup.position.x = THREE.MathUtils.lerp(boltGroup.position.x, tbx, Math.min(1, dt * 32));
        boltGroup.position.y = THREE.MathUtils.lerp(boltGroup.position.y, tby, Math.min(1, dt * 32));
        boltGroup.position.z = THREE.MathUtils.lerp(boltGroup.position.z, tbz, Math.min(1, dt * 32));
        boltGroup.rotation.z = THREE.MathUtils.lerp(boltGroup.rotation.z, (boltRestRot?.z || 0) + boltLiftRotZ, Math.min(1, dt * 26));
      }

      if (leftHandGroup && targetHandPos) {
        leftHandGroup.position.lerp(targetHandPos, partLerp);
        leftHandGroup.rotation.z = THREE.MathUtils.lerp(leftHandGroup.rotation.z, targetHandRotZ, partLerp);
      }

      if (player.flashTimer > 0) { player.flashTimer -= dt; if (player.flashTimer <= 0) { flashGroup.visible = false; flashLight.intensity = 0; } }
    }

    elZoneLabel.textContent = map.getZoneName(player.pos);
  } else if (!player.alive) {
    const allies = botManager.bots.filter((b) => b.alive && b.team === player.team);
    const target = allies.length > 0 ? allies[player.spectateIndex % allies.length] : botManager.bots.find((b) => b.alive);
    if (target) {
      spectatorText.textContent = `Παρακολουθείς: ${target.name} (${target.hp} HP)`;
      const backX = -Math.sin(target.yaw) * 4.2, backZ = -Math.cos(target.yaw) * 4.2;
      camera.position.lerp(new THREE.Vector3(target.pos.x + backX, target.pos.y + 3.2, target.pos.z + backZ), Math.min(1, dt * 6));
      camera.lookAt(target.pos.x, target.pos.y + 1.4, target.pos.z);
    }
  }

  // Slowly spin dropped ground weapons so they catch light like CS:GO pickups
  for (const d of droppedWeapons) {
    d.mesh.rotation.y += dt * 1.4;
  }

  // ===== UPDATE BOTS AI =====
  botManager.update(dt, match.phase === 'LIVE', player, { smokeZones, bomb }, {
    onTracer: spawnTracer,
    onPlayerHit: handlePlayerHit,
    onKill: handleKillEvent,
    onDropWeapon: spawnDroppedWeapon,
    onBotPlantBomb: (siteKey, pos, name) => plantBombAt(siteKey, pos, name),
    onBotDefuseBomb: (name) => defuseBombBy(name)
  });

  // ===== UPDATE GRENADES, FIRE, SMOKE, EXPLOSIONS, CASINGS, TRACERS & PARTICLES =====
  for (let i = grenades.length - 1; i >= 0; i--) {
    const g = grenades[i];
    g.fuse -= dt; g.vel.y -= 17.5 * dt;
    const prevX = g.pos.x, prevZ = g.pos.z;
    g.pos.addScaledVector(g.vel, dt);
    if (g.pos.y < 0.12) {
      g.pos.y = 0.12;
      if (g.type === 'molotov') { grenades.splice(i, 1); detonateGrenade(g); continue; }
      g.vel.y = Math.abs(g.vel.y) * 0.45; g.vel.x *= 0.72; g.vel.z *= 0.72;
      if (g.bounces < 3) { audio.playGrenadeBounce(0.18 / (g.bounces + 1)); g.bounces++; }
    }
    const preX = g.pos.x, preZ = g.pos.z;
    map.resolveMovement(g.pos, 0.14, 0.25, g.vel.y);
    if (Math.abs(g.pos.x - preX) > 0.01) { g.vel.x = -g.vel.x * 0.55; g.pos.x = prevX; audio.playGrenadeBounce(0.14); }
    if (Math.abs(g.pos.z - preZ) > 0.01) { g.vel.z = -g.vel.z * 0.55; g.pos.z = prevZ; audio.playGrenadeBounce(0.14); }
    g.mesh.position.copy(g.pos); g.mesh.rotation.x += dt * 9; g.mesh.rotation.z += dt * 6;
    if (g.fuse <= 0) { grenades.splice(i, 1); detonateGrenade(g); }
  }

  for (let i = fireZones.length - 1; i >= 0; i--) {
    const fz = fireZones[i];
    fz.life -= dt; fz.tickAcc += dt;
    const fade = fz.life < 1.3 ? Math.max(0, fz.life / 1.3) : 1;
    fz.light.intensity = (5.8 + Math.sin(now * 0.025 + i) * 1.6) * fade;
    for (const fl of fz.flames) {
      const flicker = 0.78 + Math.sin(now * 0.016 + fl.phase) * 0.28;
      fl.mesh.scale.set(fl.baseScale * 0.85, fl.baseScale * 1.2 * flicker * fade, 1);
      fl.mesh.material.opacity = 0.92 * fade;
    }
    if (fz.tickAcc >= 0.32 && match.phase === 'LIVE') {
      fz.tickAcc = 0;
      const kills = botManager.damageBotsInRadius(fz.pos, fz.radius, 11, 'You', player.team, 'Molotov', {
        onKill: handleKillEvent, onDropWeapon: spawnDroppedWeapon
      });
      if (kills > 0) {
        player.kills += kills; player.roundKills += kills;
        player.money = Math.min(16000, player.money + kills * 300);
        triggerKillCallout(false); updateVitalsHUD();
      }
      if (player.alive && player.pos.distanceTo(fz.pos) < fz.radius) {
        handlePlayerHit(9, false, 'Molotov', player.team, 'Molotov', fz.pos);
      }
    }
    if (fz.life <= 0) { scene.remove(fz.group); fireZones.splice(i, 1); }
  }

  for (let i = smokeZones.length - 1; i >= 0; i--) {
    const sm = smokeZones[i];
    sm.life -= dt;
    const fade = sm.life < 2.5 ? sm.life / 2.5 : Math.min(1, (sm.maxLife - sm.life) * 2.0);
    for (const p of sm.puffs) {
      const sc = p.baseScale * (0.65 + fade * 0.45 + Math.sin(now * 0.0015 + p.phase) * 0.08);
      p.sprite.scale.set(sc, sc, 1);
      p.sprite.material.opacity = 0.82 * fade;
    }
    if (sm.life <= 0) { scene.remove(sm.group); smokeZones.splice(i, 1); }
  }

  for (let i = dustPuffs.length - 1; i >= 0; i--) {
    const dp = dustPuffs[i];
    dp.life -= dt;
    const t = 1 - dp.life / dp.maxLife;
    const sc = dp.maxSize * (0.4 + t * 1.1);
    dp.sprite.scale.set(sc, sc, 1);
    dp.sprite.position.y += dt * 0.8;
    dp.sprite.material.opacity = Math.max(0, 0.65 * (1 - t));
    if (dp.life <= 0) { scene.remove(dp.sprite); dp.sprite.material.dispose(); dustPuffs.splice(i, 1); }
  }

  for (let i = explosions.length - 1; i >= 0; i--) {
    const ex = explosions[i];
    ex.life -= dt;
    const t = 1 - ex.life / ex.maxLife;
    ex.sphere.scale.setScalar(1 + t * 5.5); ex.sphere.material.opacity = Math.max(0, 0.95 * (1 - t));
    ex.ring.scale.setScalar(1 + t * 9.0); ex.ring.material.opacity = Math.max(0, 0.85 * (1 - t));
    ex.light.intensity = Math.max(0, 12 * ex.scale * (1 - t));
    if (ex.life <= 0) { scene.remove(ex.sphere, ex.ring, ex.light); explosions.splice(i, 1); }
  }

  for (let i = casings.length - 1; i >= 0; i--) {
    const c = casings[i]; c.life -= dt; c.vel.y -= 14 * dt; c.mesh.position.addScaledVector(c.vel, dt);
    if (c.mesh.position.y < 0.04) { c.mesh.position.y = 0.04; c.vel.y *= -0.35; c.vel.x *= 0.6; c.vel.z *= 0.6; }
    c.mesh.rotation.x += dt * 18; c.mesh.rotation.z += dt * 14;
    if (c.life <= 0) { scene.remove(c.mesh); casings.splice(i, 1); }
  }

  for (let i = tracers.length - 1; i >= 0; i--) {
    tracers[i].life -= dt;
    if (tracers[i].life <= 0) {
      scene.remove(tracers[i].line); tracers[i].line.geometry.dispose(); tracers[i].line.material.dispose();
      tracers.splice(i, 1);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt; p.vel.y -= 11.5 * dt; p.mesh.position.addScaledVector(p.vel, dt);
    if (p.life <= 0) { scene.remove(p.mesh); particles.splice(i, 1); }
  }

  // ===== HYBRID MULTIPLAYER SYNC (ONLINE ROOM CODE + WI-FI LAN FRIENDS!) =====
  if (mpPlayMode !== 'solo' && match.started) {
    const mySpeed = Math.hypot(player.velX, player.velZ);
    const myMoveMode = !player.grounded
      ? 'jump'
      : controls.state.crouch
        ? (mySpeed > 0.5 ? 'crouch_walk' : 'idle')
        : mySpeed > 3.6 && !controls.state.walk
          ? 'run'
          : mySpeed > 0.5
            ? 'walk'
            : 'idle';

    mp.tickGameplay(dt, {
      name: career.name || 'Player',
      team: player.team,
      x: player.pos.x,
      y: player.pos.y,
      z: player.pos.z,
      yaw: player.yaw,
      hp: player.hp,
      alive: player.alive,
      weapon: getActiveWeaponDef().id,
      firing: player.flashTimer > 0,
      crouch: controls.state.crouch,
      grounded: player.grounded,
      moveMode: myMoveMode,
      inMatch: true
    });

    const remoteList = mp.getPeerList();
    const activeIds = new Set();
    const nowSec = now * 0.001;
    for (const p of remoteList) {
      if (!p.id) continue;
      activeIds.add(p.id);
      let peer = lanPeers.get(p.id);
      const isAlly = (p.team || 'CT') === player.team;
      if (!peer || peer.team !== (p.team || 'CT') || peer.weapon !== (p.weapon || 'ak47')) {
        if (peer) scene.remove(peer.meshObj.group);
        const wId = WEAPONS[p.weapon] ? p.weapon : 'ak47';
        const meshObj = createRealisticSoldierMesh(p.team || 'CT', isAlly, wId);
        const nameSprite = createPeerNameSprite(p.name || 'Friend', isAlly);
        meshObj.group.add(nameSprite);
        scene.add(meshObj.group);
        const hbs = meshObj.hitboxes.map((hb) => {
          hb.mesh.userData.lanPeer = null;
          hb.mesh.userData.hitZone = hb.zone;
          return hb.mesh;
        });
        peer = {
          id: p.id, name: p.name || 'Friend', team: p.team || 'CT',
          alive: !!p.alive, hp: p.hp ?? 100, meshObj, nameSprite, hitboxes: hbs,
          targetPos: new THREE.Vector3(p.x || 0, p.y || 0, p.z || 0),
          targetYaw: (p.yaw || 0) + Math.PI, walkPhase: peer?.walkPhase || 0,
          weapon: wId, firing: false, kills: peer?.kills || 0, deaths: peer?.deaths || 0,
          wantsCrouch: false, grounded: true, moveMode: 'idle',
          crouchAnim: 0, runBlend: 0, airBlend: 0, landSquash: 0, velY: 0, airHeight: 0,
          seed: Math.random() * 10
        };
        meshObj.group.position.copy(peer.targetPos);
        for (const m of hbs) m.userData.lanPeer = peer;
        lanPeers.set(p.id, peer);
      }
      const prevGrounded = peer.grounded;
      peer.name = p.name || peer.name;
      peer.alive = !!p.alive;
      peer.hp = p.hp ?? peer.hp;
      peer.firing = !!p.firing;
      peer.wantsCrouch = !!p.crouch;
      peer.grounded = p.grounded !== false;
      if (!prevGrounded && peer.grounded) peer.landSquash = 1.0;
      peer.velY = ((p.y || 0) - peer.targetPos.y) * 10;
      peer.moveMode = p.moveMode || 'idle';
      peer.targetPos.set(p.x || 0, p.y || 0, p.z || 0);
      peer.targetYaw = (p.yaw || 0) + Math.PI;
      peer.meshObj.group.visible = !!p.alive && !!p.inMatch;
      peer.meshObj.muzzleFlash.visible = !!p.firing && !!p.alive;
    }

    for (const [id, peer] of lanPeers.entries()) {
      if (!activeIds.has(id)) {
        scene.remove(peer.meshObj.group);
        lanPeers.delete(id);
      }
    }

    for (const peer of lanPeers.values()) {
      if (!peer.meshObj.group.visible) continue;
      const moved = peer.meshObj.group.position.distanceTo(peer.targetPos);
      peer.meshObj.group.position.lerp(peer.targetPos, Math.min(1, dt * 12));
      peer.meshObj.group.rotation.y = peer.targetYaw;
      const gy = map.getTerrainHeight(peer.meshObj.group.position.x, peer.meshObj.group.position.z);
      peer.airHeight = Math.max(0, peer.meshObj.group.position.y - gy);
      if (peer.moveMode === 'idle' && moved > 0.04) {
        peer.moveMode = moved > 0.35 ? 'run' : 'walk';
      }
      peer.recoilAnim = peer.firing ? 0.85 : 0;
      animateSoldierRig(peer.meshObj, peer, dt, nowSec);
    }
  }

  drawRadar();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

requestAnimationFrame(animate);
