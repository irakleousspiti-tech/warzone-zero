import * as THREE from '../vendor/three.module.min.js';
import { WEAPONS, createWeaponViewmodel } from './weapons.js?v=33';
import { createCharacterTextures, createWeaponSkinTextures } from './textures.js?v=33';

const CT_NAMES = ['Viktor', 'Ares', 'Kosta', 'Nikos', 'Leon', 'Marcus', 'Stefan', 'Dante', 'Alex', 'Orion'];
const T_NAMES  = ['Rico', 'Kadir', 'Drago', 'Viper', 'Zane', 'Tariq', 'Boris', 'Marek', 'Ghost', 'Cobra'];

export const DIFFICULTY = {
  easy:   { reaction: 0.72, spread: 0.135, fireRateMult: 0.56, dmgMult: 0.42, speed: 4.3 },
  normal: { reaction: 0.44, spread: 0.082, fireRateMult: 0.72, dmgMult: 0.58, speed: 4.9 },
  hard:   { reaction: 0.22, spread: 0.042, fireRateMult: 0.90, dmgMult: 0.82, speed: 5.5 }
};

let CHAR_MATS = null;
function getCharMats() {
  if (CHAR_MATS) return CHAR_MATS;
  const t = createCharacterTextures();
  const wt = createWeaponSkinTextures();
  CHAR_MATS = {
    ctSuit:    new THREE.MeshStandardMaterial({ map: t.ctCamo, normalMap: wt.gripNormal, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.78, metalness: 0.08 }),
    ctVest:    new THREE.MeshStandardMaterial({ map: t.ctVest, normalMap: wt.gripNormal, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.66, metalness: 0.14, envMapIntensity: 1.2 }),
    ctHelmet:  new THREE.MeshStandardMaterial({ color: 0x203142, normalMap: wt.metalNormal, normalScale: new THREE.Vector2(0.3, 0.3), roughness: 0.34, metalness: 0.42, envMapIntensity: 1.5 }),
    ctGoggles: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.06, metalness: 0.94, emissive: 0x0b3554, envMapIntensity: 1.9 }),
    ctFace:    new THREE.MeshStandardMaterial({ map: t.ctFace, roughness: 0.72 }),

    tSuit:     new THREE.MeshStandardMaterial({ map: t.tCamo, normalMap: wt.gripNormal, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.82, metalness: 0.06 }),
    tVest:     new THREE.MeshStandardMaterial({ map: t.tVest, normalMap: wt.gripNormal, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.74, metalness: 0.10 }),
    tShemagh:  new THREE.MeshStandardMaterial({ map: t.shemagh, normalMap: wt.gripNormal, normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.84 }),
    tFace:     new THREE.MeshStandardMaterial({ map: t.tFace, roughness: 0.72 }),

    skin:      new THREE.MeshStandardMaterial({ color: 0xd4a17c, roughness: 0.68 }),
    gearDark:  new THREE.MeshStandardMaterial({ color: 0x1b1e23, normalMap: wt.gripNormal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.68, metalness: 0.28, envMapIntensity: 1.2 }),
    glove:     new THREE.MeshStandardMaterial({ color: 0x23272e, normalMap: wt.gripNormal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.82 }),
    metal:     new THREE.MeshStandardMaterial({ color: 0x5c6673, normalMap: wt.metalNormal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.26, metalness: 0.86, envMapIntensity: 1.6 }),
    flash:     new THREE.MeshBasicMaterial({ color: 0xffd25a }),
    allyTag:   new THREE.MeshBasicMaterial({ color: 0x4de1ff, side: THREE.DoubleSide }),
    blindTag:  new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  };
  return CHAR_MATS;
}

// ===== REALISTIC ANATOMICAL 3D SOLDIER WITH FULL SKELETAL ANIMATION RIG =====
export function createRealisticSoldierMesh(team, isAlly, weaponId) {
  const M = getCharMats();
  const group = new THREE.Group();
  const isCT = team === 'CT';

  const suitMat = isCT ? M.ctSuit : M.tSuit;
  const vestMat = isCT ? M.ctVest : M.tVest;

  // Grounded contact shadow beneath boots
  const footShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.60, 18),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.40, depthWrite: false })
  );
  footShadow.rotation.x = -Math.PI / 2;
  footShadow.position.y = 0.03;
  group.add(footShadow);

  // Skeleton Root (drops down smoothly when crouching or collapsing!)
  const rigRoot = new THREE.Group();
  group.add(rigRoot);

  function makeArticulatedLeg(xOff) {
    const hip = new THREE.Group();
    hip.position.set(xOff, 0.88, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.092, 0.42, 12), suitMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    if (xOff > 0) {
      const holster = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.12), M.gearDark);
      holster.position.set(0.10, -0.20, 0.01);
      hip.add(holster);
    }

    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), M.gearDark);
    kneeCap.scale.set(1.05, 1.0, 1.15);
    kneeCap.position.set(0, 0, 0.03);
    knee.add(kneeCap);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.36, 12), suitMat);
    shin.position.y = -0.19;
    shin.castShadow = true;
    knee.add(shin);

    // Articulated Ankle Pivot so boots stay flat when crouching & point naturally when running/jumping!
    const ankle = new THREE.Group();
    ankle.position.set(0, -0.39, 0);
    knee.add(ankle);

    const bootAnkle = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.082, 0.12, 10), M.gearDark);
    bootAnkle.position.set(0, 0, 0);
    const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.10, 0.27), M.gearDark);
    bootFoot.position.set(0, -0.03, 0.06);
    bootFoot.castShadow = true;
    ankle.add(bootAnkle, bootFoot);

    return { hip, knee, ankle, thigh, shin };
  }

  const L = makeArticulatedLeg(-0.135);
  const R = makeArticulatedLeg( 0.135);
  rigRoot.add(L.hip, R.hip);

  // Upper Body Spine Pivot (supports lean, breathing, hit-flinch, recoil, ragdoll slump!)
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.88, 0);
  rigRoot.add(upperBody);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.18, 14), suitMat);
  pelvis.scale.set(1.18, 1, 0.78);
  pelvis.position.y = 0.07;
  upperBody.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.075, 14), M.gearDark);
  belt.scale.set(1.18, 1, 0.80);
  belt.position.y = 0.14;
  upperBody.add(belt);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.20, 0.50, 14), vestMat);
  torso.scale.set(1.15, 1, 0.74);
  torso.position.y = 0.40;
  torso.castShadow = true;
  torso.receiveShadow = true;
  upperBody.add(torso);

  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.06), vestMat);
  frontPlate.position.set(0, 0.42, 0.17);
  const backPack = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.38, 0.15), M.gearDark);
  backPack.position.set(0, 0.42, -0.21);
  backPack.castShadow = true;
  upperBody.add(frontPlate, backPack);

  if (isCT) {
    const radio = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.05), M.gearDark);
    radio.position.set(-0.20, 0.52, -0.14);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.38, 6), M.metal);
    antenna.position.set(-0.21, 0.74, -0.14);
    upperBody.add(radio, antenna);
  } else {
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.055, 8, 16), M.tShemagh);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.set(0, 0.65, 0.01);
    upperBody.add(scarf);
  }

  // Head Pivot (looks around subtly, jerks on hit, slumps on death!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.68, 0.01);
  upperBody.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.12, 10), M.skin);
  neck.position.set(0, 0.02, 0);
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), isCT ? M.ctFace : M.tFace);
  head.scale.set(0.92, 1.12, 0.98);
  head.position.set(0, 0.16, 0.01);
  head.rotation.y = -Math.PI / 2;
  head.castShadow = true;
  headPivot.add(head);

  if (isCT) {
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), M.ctHelmet);
    helmet.scale.set(0.96, 1.08, 1.04); helmet.position.set(0, 0.18, 0);
    const nvgMount = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.065, 0.04), M.metal);
    nvgMount.position.set(0, 0.27, 0.155);
    const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.072, 0.065), M.ctGoggles);
    goggles.position.set(0, 0.18, 0.125);
    const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.045, 10), M.gearDark);
    earL.rotation.z = Math.PI / 2; earL.position.set(-0.155, 0.15, 0);
    const earR = earL.clone(); earR.position.x = 0.155;
    const mask = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.09, 10), M.gearDark);
    mask.rotation.x = Math.PI / 2; mask.position.set(0, 0.08, 0.135);
    headPivot.add(helmet, nvgMount, goggles, earL, earR, mask);
  } else {
    const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.158, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.44), M.tShemagh);
    wrap.scale.set(0.96, 1.05, 1.02); wrap.position.set(0, 0.20, 0);
    const shades = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.055, 0.05), M.gearDark);
    shades.position.set(0, 0.26, 0.125);
    headPivot.add(wrap, shades);
  }

  // Articulated Shoulder/Arm Pivots (animates reload, recoil, flashbang blind cover, ragdoll splay!)
  function makeArmPivot(side) {
    const shPivot = new THREE.Group();
    shPivot.position.set(side * 0.30, 0.58, 0);
    upperBody.add(shPivot);

    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), suitMat);
    shPivot.add(sh);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.29, 10), suitMat);
    upper.position.set(0, -0.12, 0.09);
    upper.rotation.set(-0.75, 0, side * 0.12);
    upper.castShadow = true;
    shPivot.add(upper);

    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.28, 10), suitMat);
    if (side > 0) {
      fore.position.set(-0.06, -0.19, 0.26);
      fore.rotation.set(-1.38, -0.25, 0);
    } else {
      fore.position.set(0.22, -0.18, 0.36);
      fore.rotation.set(-1.42, 0.65, 0);
    }
    fore.castShadow = true;
    shPivot.add(fore);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), M.glove);
    hand.position.set(side > 0 ? -0.11 : 0.44, -0.19, side > 0 ? 0.36 : 0.50);
    shPivot.add(hand);

    return { pivot: shPivot, upper };
  }
  const armL = makeArmPivot(-1);
  const armR = makeArmPivot( 1);

  // Weapon Mount (recoils on shot & tilts during reload!)
  const weaponHolder = new THREE.Group();
  weaponHolder.position.set(0.18, 0.42, 0.42);
  upperBody.add(weaponHolder);

  function setHeldWeapon(wId) {
    while (weaponHolder.children.length > 0) weaponHolder.remove(weaponHolder.children[0]);
    const wm = createWeaponViewmodel(wId, 'default', true);
    wm.scale.setScalar(0.95);
    wm.rotation.y = Math.PI;
    weaponHolder.add(wm);
  }
  setHeldWeapon(weaponId);

  const muzzleFlash = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), M.flash);
  muzzleFlash.position.set(0.18, 0.44, 1.02);
  muzzleFlash.visible = false;
  upperBody.add(muzzleFlash);

  const blindMarker = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), M.blindTag);
  blindMarker.position.set(0, 2.15, 0);
  blindMarker.visible = false;
  group.add(blindMarker);

  let allyMarker = null;
  if (isAlly) {
    allyMarker = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), M.allyTag);
    allyMarker.position.set(0, 2.14, 0);
    group.add(allyMarker);
  }

  return {
    group,
    rigRoot,
    upperBody,
    headPivot,
    leftArmPivot: armL.pivot,
    rightArmPivot: armR.pivot,
    weaponHolder,
    setHeldWeapon,
    hitboxes: [
      { mesh: head, zone: 'head' },
      { mesh: torso, zone: 'body' },
      { mesh: pelvis, zone: 'body' },
      { mesh: armL.upper, zone: 'body' },
      { mesh: armR.upper, zone: 'body' },
      { mesh: L.thigh, zone: 'legs' },
      { mesh: R.thigh, zone: 'legs' },
      { mesh: L.shin, zone: 'legs' },
      { mesh: R.shin, zone: 'legs' }
    ],
    leftHip: L.hip,
    leftKnee: L.knee,
    leftAnkle: L.ankle,
    rightHip: R.hip,
    rightKnee: R.knee,
    rightAnkle: R.ankle,
    footShadow,
    muzzleFlash,
    allyMarker,
    blindMarker
  };
}

// ===== SHARED PROCEDURAL SOLDIER ANIMATOR (WALK / RUN / JUMP / LAND / CROUCH / COMBAT) =====
// Used by BOTH all AI Bots AND all Online/Wi-Fi LAN Friends!
export function animateSoldierRig(model, st, dt, nowSec) {
  const blend = Math.min(1, dt * 13);
  const fastBlend = Math.min(1, dt * 18);

  const isAirborne = !st.grounded;
  st.airBlend = THREE.MathUtils.lerp(st.airBlend || 0, isAirborne ? 1 : 0, Math.min(1, dt * 14));
  st.crouchAnim = THREE.MathUtils.lerp(st.crouchAnim || 0, (st.wantsCrouch && st.grounded) ? 1 : 0, Math.min(1, dt * 10));
  st.runBlend = THREE.MathUtils.lerp(st.runBlend || 0, (st.moveMode === 'run' && st.grounded && !st.wantsCrouch) ? 1 : 0, Math.min(1, dt * 9));
  st.landSquash = Math.max(0, (st.landSquash || 0) - dt * 4.5);

  const air = st.airBlend;
  const cr = st.crouchAnim;
  const run = st.runBlend;
  const squash = st.landSquash;
  const moving = st.moveMode === 'walk' || st.moveMode === 'run' || st.moveMode === 'crouch_walk';

  // Dynamic ground contact shadow shrinks & fades naturally when jumping!
  if (model.footShadow) {
    const hAbove = Math.max(0, st.airHeight || 0);
    const shScale = Math.max(0.45, 1 - hAbove * 0.22);
    model.footShadow.scale.setScalar(shScale);
    model.footShadow.position.y = 0.03 - hAbove;
    model.footShadow.material.opacity = Math.max(0.12, 0.40 - hAbove * 0.12);
  }

  // Advance locomotion stride phase at authentic distinct cadences:
  // Crouch-Walk (6.4) < Tactical Walk (8.2) < Full Athletic Run/Sprint (14.2)!
  if (moving && st.grounded) {
    const cadence = cr > 0.35 ? 6.4 : THREE.MathUtils.lerp(8.2, 14.2, run);
    st.walkPhase = (st.walkPhase || 0) + dt * cadence;
  }

  const ph = st.walkPhase || 0;
  const sL = Math.sin(ph);
  const sR = -sL;
  const cBob = Math.abs(Math.cos(ph));

  // 1. Base Grounded Pose (Idle / Walk / Run / Crouch / Crouch-Walk)
  let tLHip = 0, tRHip = 0, tLKnee = 0, tRKnee = 0, tLAnk = 0, tRAnk = 0;
  let tTorsoY = 0.88, tTorsoTwist = 0, tTorsoRoll = 0, tSpineLean = 0.03;

  if (moving) {
    // Distinct Walk vs Run stride amplitude!
    const hipAmp = cr > 0.35 ? 0.38 : THREE.MathUtils.lerp(0.44, 0.88, run);
    const kneeAmp = cr > 0.35 ? 0.45 : THREE.MathUtils.lerp(0.56, 1.04, run);
    const bobAmp = cr > 0.35 ? 0.022 : THREE.MathUtils.lerp(0.028, 0.072, run);
    const twistAmp = cr > 0.35 ? 0.07 : THREE.MathUtils.lerp(0.06, 0.18, run);

    tLHip = -sL * hipAmp - cr * 0.72;
    tRHip = -sR * hipAmp - cr * 0.72;
    tLKnee = Math.max(0, sL) * kneeAmp + (sL < 0 ? 0.10 : 0) + cr * 1.24;
    tRKnee = Math.max(0, sR) * kneeAmp + (sR < 0 ? 0.10 : 0) + cr * 1.24;
    // Expressive ankle push-off during run/walk, flat-footed compensation during crouch
    tLAnk = sL * THREE.MathUtils.lerp(0.18, 0.38, run) * (1 - cr) - cr * 0.48;
    tRAnk = sR * THREE.MathUtils.lerp(0.18, 0.38, run) * (1 - cr) - cr * 0.48;
    tTorsoY = 0.88 + cBob * bobAmp;
    tTorsoTwist = sL * twistAmp;
    tTorsoRoll = sL * THREE.MathUtils.lerp(0.02, 0.065, run) + cr * sL * 0.045;
    tSpineLean = THREE.MathUtils.lerp(0.07, 0.26, run) + cr * 0.22;
  } else {
    // Idle or Deep Tactical Crouch Idle
    tLHip = -cr * 0.76;
    tRHip = -cr * 0.76;
    tLKnee = cr * 1.28;
    tRKnee = cr * 1.28;
    tLAnk = -cr * 0.48;
    tRAnk = -cr * 0.48;
    tTorsoY = 0.88 + Math.sin(nowSec * 2.4 + (st.seed || 0)) * 0.015;
    tSpineLean = 0.02 + cr * 0.24;
  }

  // 2. Airborne Jump Pose (blended smoothly over grounded pose!)
  if (air > 0.01) {
    const rising = (st.velY || 0) > 0 ? 1 : -1;
    // Asymmetric athletic tucked knee jump pose (front knee tucked high, rear leg trailing!)
    const jLHip = -0.82 - rising * 0.12;
    const jRHip = 0.28 - rising * 0.10;
    const jLKnee = 1.38;
    const jRKnee = 0.76;
    const jAnk = 0.42;

    tLHip = THREE.MathUtils.lerp(tLHip, jLHip, air);
    tRHip = THREE.MathUtils.lerp(tRHip, jRHip, air);
    tLKnee = THREE.MathUtils.lerp(tLKnee, jLKnee, air);
    tRKnee = THREE.MathUtils.lerp(tRKnee, jRKnee, air);
    tLAnk = THREE.MathUtils.lerp(tLAnk, jAnk, air);
    tRAnk = THREE.MathUtils.lerp(tRAnk, jAnk, air);
    tTorsoY = THREE.MathUtils.lerp(tTorsoY, 0.90 + (rising > 0 ? 0.04 : -0.02), air);
    tSpineLean = THREE.MathUtils.lerp(tSpineLean, rising > 0 ? 0.14 : 0.22, air);
  }

  // 3. Cushioned Landing Squash (brief knee-bend absorption on touchdown!)
  if (squash > 0.01) {
    tLHip -= squash * 0.42;
    tRHip -= squash * 0.42;
    tLKnee += squash * 0.78;
    tRKnee += squash * 0.78;
    tLAnk -= squash * 0.30;
    tRAnk -= squash * 0.30;
    tSpineLean += squash * 0.18;
  }

  // Skeleton Root vertical offset (crouch drop + landing compression)
  const targetRootY = -(cr * 0.30 + squash * 0.15);
  model.rigRoot.position.y = THREE.MathUtils.lerp(model.rigRoot.position.y, targetRootY, fastBlend);

  model.leftHip.rotation.x  = THREE.MathUtils.lerp(model.leftHip.rotation.x, tLHip, blend);
  model.rightHip.rotation.x = THREE.MathUtils.lerp(model.rightHip.rotation.x, tRHip, blend);
  model.leftKnee.rotation.x  = THREE.MathUtils.lerp(model.leftKnee.rotation.x, tLKnee, blend);
  model.rightKnee.rotation.x = THREE.MathUtils.lerp(model.rightKnee.rotation.x, tRKnee, blend);
  if (model.leftAnkle)  model.leftAnkle.rotation.x  = THREE.MathUtils.lerp(model.leftAnkle.rotation.x, tLAnk, blend);
  if (model.rightAnkle) model.rightAnkle.rotation.x = THREE.MathUtils.lerp(model.rightAnkle.rotation.x, tRAnk, blend);

  model.upperBody.position.y = THREE.MathUtils.lerp(model.upperBody.position.y, tTorsoY, blend);
  model.upperBody.rotation.y = THREE.MathUtils.lerp(model.upperBody.rotation.y, tTorsoTwist, blend);
  model.upperBody.rotation.z = THREE.MathUtils.lerp(model.upperBody.rotation.z, tTorsoRoll, blend);

  const flinch = st.flinchAnim || 0;
  const recoil = st.recoilAnim || 0;
  const targetSpineX = tSpineLean - flinch * 0.34 - recoil * 0.11;
  model.upperBody.rotation.x = THREE.MathUtils.lerp(model.upperBody.rotation.x, targetSpineX, blend);

  // Counter-pitch head so eyes always stay level & locked forward even when crouching or sprinting!
  const targetHeadX = -tSpineLean * 0.72 - flinch * 0.25;
  const targetHeadY = st.hasTarget ? 0 : Math.sin(nowSec * 1.3 + (st.seed || 0)) * 0.24;
  model.headPivot.rotation.x = THREE.MathUtils.lerp(model.headPivot.rotation.x, targetHeadX, blend);
  model.headPivot.rotation.y = THREE.MathUtils.lerp(model.headPivot.rotation.y, targetHeadY, blend);

  // 4. Arms & Weapon Pose: Reload vs Athletic Sprint Carry vs Airborne Balance vs Combat Aim
  const sprintSwing = moving ? Math.sin(ph) * run : 0;
  let tWpnX = -recoil * 0.26 - run * 0.18 + air * 0.12 - cr * 0.06;
  let tWpnY = run * 0.34 + sprintSwing * 0.10;
  let tWpnZ = run * 0.22;
  let tWpnPosZ = 0.42 - recoil * 0.09 - run * 0.04;
  let tLArmX = -recoil * 0.20 + run * 0.18 + sprintSwing * 0.22 - air * 0.28;
  let tLArmY = run * 0.16;
  let tRArmX = -recoil * 0.24 + run * 0.14 - sprintSwing * 0.22 - air * 0.22;

  if (st.reloading) {
    const rp = Math.sin(st.reloadPhase || 0);
    tWpnX = -0.32; tWpnY = 0.25; tWpnZ = 0.52; tWpnPosZ = 0.38;
    tLArmX = 0.48 + rp * 0.42; tLArmY = 0.22;
    tRArmX = -0.15;
  }

  model.weaponHolder.rotation.x = THREE.MathUtils.lerp(model.weaponHolder.rotation.x, tWpnX, blend);
  model.weaponHolder.rotation.y = THREE.MathUtils.lerp(model.weaponHolder.rotation.y, tWpnY, blend);
  model.weaponHolder.rotation.z = THREE.MathUtils.lerp(model.weaponHolder.rotation.z, tWpnZ, blend);
  model.weaponHolder.position.z = THREE.MathUtils.lerp(model.weaponHolder.position.z, tWpnPosZ, blend);
  model.leftArmPivot.rotation.x = THREE.MathUtils.lerp(model.leftArmPivot.rotation.x, tLArmX, blend);
  model.leftArmPivot.rotation.y = THREE.MathUtils.lerp(model.leftArmPivot.rotation.y, tLArmY, blend);
  model.rightArmPivot.rotation.x = THREE.MathUtils.lerp(model.rightArmPivot.rotation.x, tRArmX, blend);

  if (model.allyMarker) model.allyMarker.rotation.y += dt * 2.5;
}

export class BotManager {
  constructor(scene, map, audio) {
    this.scene = scene;
    this.map = map;
    this.audio = audio;
    this.bots = [];
    this.hitboxMeshes = [];
    this.difficulty = 'normal';
    this.teamSize = 5;
  }

  setMap(newMap) { this.map = newMap; }

  orderAllies(goalId, playerPos) {
    let count = 0;
    for (const b of this.bots) {
      if (!b.alive || !b.isAlly) continue;
      if (goalId === 'follow' && playerPos) { b.path = [playerPos.clone()]; b.pathIndex = 0; }
      else { b.path = this.map.findPath(b.pos, goalId); b.pathIndex = 0; }
      count++;
    }
    return count;
  }

  initMatch(playerTeam, difficulty = 'normal', teamSize = 5) {
    this.clear();
    this.difficulty = difficulty;
    if (teamSize <= 0) {
      this.teamSize = 0;
      return; // Friends-Only (1v1 / PvP) mode: 0 bots!
    }
    this.teamSize = Math.max(2, Math.min(10, teamSize));
    const ctCount = playerTeam === 'CT' ? this.teamSize - 1 : this.teamSize;
    const tCount  = playerTeam === 'T'  ? this.teamSize - 1 : this.teamSize;

    let idCounter = 1;
    for (let i = 0; i < ctCount; i++) {
      this._createBot(idCounter++, CT_NAMES[i % CT_NAMES.length], 'CT', playerTeam === 'CT', i + (playerTeam === 'CT' ? 1 : 0));
    }
    for (let i = 0; i < tCount; i++) {
      this._createBot(idCounter++, T_NAMES[i % T_NAMES.length], 'T', playerTeam === 'T', i + (playerTeam === 'T' ? 1 : 0));
    }
  }

  _createBot(id, name, team, isAlly, spawnIndex) {
    const startWpn = team === 'CT' ? 'm4a1s' : 'ak47';
    const model = createRealisticSoldierMesh(team, isAlly, startWpn);
    this.scene.add(model.group);

    const bot = {
      id, name, team, isAlly, spawnIndex,
      alive: true, hp: 100, armor: 0, money: 2500, kills: 0, deaths: 0, roundKills: 0, mvps: 0,
      weaponId: startWpn,
      ammo: WEAPONS[startWpn].magSize,
      reloading: false, reloadTimer: 0,
      pos: new THREE.Vector3(),
      yaw: team === 'CT' ? 0 : Math.PI,
      walkPhase: Math.random() * 6,
      path: [], pathIndex: 0,
      strafeDir: Math.random() > 0.5 ? 1 : -1,
      strafeTimer: 0.8 + Math.random() * 1.2,
      fireCooldown: 0, reactionTimer: 0, flashTimer: 0, spottedTimer: 0,
      blindTimer: 0, deathTilt: 0, c4ActionTimer: 0, isCarrier: false,
      // Rich character locomotion & combat animation state!
      recoilAnim: 0,
      flinchAnim: 0,
      crouchAnim: 0,
      runBlend: 0,
      airBlend: 0,
      landSquash: 0,
      velY: 0,
      grounded: true,
      jumpCooldown: 1.5 + Math.random() * 3.5,
      moveMode: 'idle',
      wantsCrouch: false,
      reloadPhase: 0,
      targetEntity: null,
      model
    };

    for (const hb of model.hitboxes) {
      hb.mesh.userData.bot = bot;
      hb.mesh.userData.hitZone = hb.zone;
      this.hitboxMeshes.push(hb.mesh);
    }
    this.bots.push(bot);
  }

  clear() {
    for (const b of this.bots) this.scene.remove(b.model.group);
    this.bots = [];
    this.hitboxMeshes = [];
  }

  resetForRound(roundNum, playerTeam) {
    const goals = ['a_site', 'b_site', 'mid_center', 'a_north', 'b_north'];
    let assignedCarrier = false;

    for (const b of this.bots) {
      const spawns = b.team === 'CT' ? this.map.ctSpawns : this.map.tSpawns;
      const sp = spawns[b.spawnIndex % spawns.length];

      b.alive = true; b.hp = 100; b.roundKills = 0; b.deathTilt = 0;
      b.reloading = false; b.reloadTimer = 0; b.fireCooldown = 0.25;
      b.reactionTimer = 0; b.spottedTimer = 0; b.blindTimer = 0;
      b.c4ActionTimer = 0; b.targetEntity = null; b.isCarrier = false;
      b.recoilAnim = 0; b.flinchAnim = 0; b.crouchAnim = 0; b.wantsCrouch = false;
      b.runBlend = 0; b.airBlend = 0; b.landSquash = 0; b.velY = 0; b.grounded = true;
      b.moveMode = 'idle'; b.jumpCooldown = 1.5 + Math.random() * 3.5;

      if (playerTeam === 'CT' && b.team === 'T' && !assignedCarrier) {
        b.isCarrier = true; assignedCarrier = true;
      }

      if (roundNum === 1) {
        b.weaponId = b.team === 'CT' ? 'm4a1s' : 'ak47';
        b.armor = 50;
      } else {
        this._autoBuy(b);
      }
      b.ammo = WEAPONS[b.weaponId].magSize;
      b.model.setHeldWeapon(b.weaponId);

      b.pos.copy(sp);
      b.yaw = b.team === 'CT' ? 0 : Math.PI;
      // Reset skeletal pose cleanly
      b.model.group.position.copy(b.pos);
      b.model.group.rotation.set(0, b.yaw, 0);
      b.model.rigRoot.position.set(0, 0, 0);
      b.model.rigRoot.rotation.set(0, 0, 0);
      b.model.upperBody.rotation.set(0, 0, 0);
      b.model.headPivot.rotation.set(0, 0, 0);
      b.model.leftArmPivot.rotation.set(0, 0, 0);
      b.model.rightArmPivot.rotation.set(0, 0, 0);
      b.model.weaponHolder.rotation.set(0, 0, 0);
      b.model.group.visible = true;
      b.model.muzzleFlash.visible = false;
      b.model.blindMarker.visible = false;
      if (b.model.allyMarker) b.model.allyMarker.visible = true;

      const goalId = b.isCarrier ? (Math.random() > 0.5 ? 'a_site' : 'b_site') : goals[Math.floor(Math.random() * goals.length)];
      b.path = this.map.findPath(b.pos, goalId);
      b.pathIndex = 0;
    }
  }

  _autoBuy(b) {
    const hasPrimary = WEAPONS[b.weaponId].slot === 1;
    if (b.armor < 50 && b.money >= 1000) { b.money -= 1000; b.armor = 100; }
    if (!hasPrimary) {
      if (b.money >= 4750 && Math.random() < 0.22) { b.money -= 4750; b.weaponId = 'awp'; }
      else if (b.money >= 3300 && b.team === 'CT' && Math.random() < 0.3) { b.money -= 3300; b.weaponId = 'aug'; }
      else if (b.money >= 2900 && b.team === 'CT') { b.money -= 2900; b.weaponId = 'm4a1s'; }
      else if (b.money >= 2700 && b.team === 'T')  { b.money -= 2700; b.weaponId = 'ak47'; }
      else if (b.money >= 2350) { b.money -= 2350; b.weaponId = 'p90'; }
      else if (b.money >= 2050) { b.money -= 2050; b.weaponId = 'famas'; }
      else if (b.money >= 1700 && Math.random() < 0.4) { b.money -= 1700; b.weaponId = 'scout'; }
      else if (b.money >= 1250) { b.money -= 1250; b.weaponId = 'mp9'; }
      else if (b.money >= 1050) { b.money -= 1050; b.weaponId = 'nova'; }
      else if (b.money >= 700 && Math.random() < 0.5) { b.money -= 700; b.weaponId = 'deagle'; }
    }
  }

  awardTeamMoney(team, amount) {
    for (const b of this.bots) {
      if (b.team === team) b.money = Math.min(16000, b.money + amount);
    }
  }

  // Instant respawn for Deathmatch & Arms Race modes!
  respawnDeadBots(dt) {
    const goals = ['a_site', 'b_site', 'mid_center', 'a_north', 'b_north'];
    for (const b of this.bots) {
      if (b.alive) { b.respawnTimer = 0; continue; }
      b.respawnTimer = (b.respawnTimer || 0) + dt;
      if (b.respawnTimer >= 2.6) {
        b.respawnTimer = 0;
        const spawns = b.team === 'CT' ? this.map.ctSpawns : this.map.tSpawns;
        const sp = spawns[Math.floor(Math.random() * spawns.length)];
        b.alive = true; b.hp = 100; b.armor = 50; b.deathTilt = 0;
        b.reloading = false; b.blindTimer = 0; b.recoilAnim = 0; b.flinchAnim = 0;
        b.ammo = WEAPONS[b.weaponId].magSize;
        b.pos.copy(sp);
        b.yaw = b.team === 'CT' ? 0 : Math.PI;
        b.model.rigRoot.position.set(0, 0, 0);
        b.model.rigRoot.rotation.set(0, 0, 0);
        b.model.upperBody.rotation.set(0, 0, 0);
        b.model.headPivot.rotation.set(0, 0, 0);
        b.model.leftArmPivot.rotation.set(0, 0, 0);
        b.model.rightArmPivot.rotation.set(0, 0, 0);
        b.model.group.position.copy(b.pos);
        if (b.model.allyMarker) b.model.allyMarker.visible = true;
        b.path = this.map.findPath(b.pos, goals[Math.floor(Math.random() * goals.length)]);
        b.pathIndex = 0;
      }
    }
  }

  blindBotsNear(pos, radius = 16) {
    for (const b of this.bots) {
      if (!b.alive) continue;
      const dist = b.pos.distanceTo(pos);
      if (dist < radius && this.map.hasLineOfSight(new THREE.Vector3(b.pos.x, b.pos.y + 1.5, b.pos.z), pos)) {
        b.blindTimer = Math.max(b.blindTimer, 2.8 * (1 - dist / (radius * 1.2)));
      }
    }
  }

  damageBotsInRadius(pos, radius, maxDmg, attackerName, attackerTeam, weaponName, callbacks) {
    let kills = 0;
    for (const b of this.bots) {
      if (!b.alive) continue;
      const dist = b.pos.distanceTo(pos);
      if (dist < radius) {
        const dmg = Math.round(maxDmg * (1 - (dist / radius) * 0.72));
        const killed = this.damageBot(b, dmg, false, attackerName, attackerTeam, weaponName, callbacks);
        if (killed && b.team !== attackerTeam) kills++;
      }
    }
    return kills;
  }

  damageBot(bot, amount, isHeadshot, attackerName, attackerTeam, weaponName, callbacks, extraFlags = {}) {
    if (!bot.alive) return false;
    let finalDmg = amount;
    if (bot.armor > 0 && weaponName !== 'AWP' && weaponName !== 'HE Grenade') {
      const absorbed = Math.min(bot.armor, Math.round(amount * (isHeadshot ? 0.18 : 0.35)));
      bot.armor -= absorbed;
      finalDmg = Math.max(5, Math.round(amount - absorbed * 0.75));
    }
    bot.hp -= finalDmg;
    bot.spottedTimer = 3.0;
    bot.flinchAnim = 1.0; // Trigger visible hit-flinch animation!

    if (bot.hp <= 0) {
      bot.hp = 0; bot.alive = false; bot.deaths++;
      bot.model.muzzleFlash.visible = false;
      bot.model.blindMarker.visible = false;
      if (bot.model.allyMarker) bot.model.allyMarker.visible = false;
      if (callbacks?.onDropWeapon && WEAPONS[bot.weaponId]?.slot === 1) {
        callbacks.onDropWeapon(bot.weaponId, bot.pos.clone());
      }
      callbacks?.onKill?.({
        killerName: attackerName, killerTeam: attackerTeam,
        victimName: bot.name, victimTeam: bot.team,
        weaponName, isHeadshot, ...extraFlags
      });
      return true;
    }
    return false;
  }

  update(dt, isLive, playerState, worldCtx, callbacks) {
    const cfg = DIFFICULTY[this.difficulty] || DIFFICULTY.normal;
    const smokeZones = worldCtx.smokeZones || [];
    const bomb = worldCtx.bomb;
    const eyeA = new THREE.Vector3();
    const eyeB = new THREE.Vector3();
    const nowSec = performance.now() * 0.001;

    for (const b of this.bots) {
      // ===== MULTI-JOINT RAGDOLL DEATH COLLAPSE ANIMATION =====
      if (!b.alive) {
        if (b.deathTilt < 1.0) {
          b.deathTilt = Math.min(1.0, b.deathTilt + dt * 3.4);
          const t = b.deathTilt;
          const ease = 1 - Math.pow(1 - t, 3);
          b.model.rigRoot.rotation.x = -ease * (Math.PI / 2);
          b.model.rigRoot.position.y = ease * 0.18;
          // Buckled knees, splayed arms, slumped head!
          b.model.leftHip.rotation.x = ease * 0.45;
          b.model.rightHip.rotation.x = ease * 0.25;
          b.model.leftKnee.rotation.x = ease * 0.85;
          b.model.rightKnee.rotation.x = ease * 0.55;
          b.model.leftArmPivot.rotation.set(ease * 0.6, 0, -ease * 0.85);
          b.model.rightArmPivot.rotation.set(ease * 0.4, 0, ease * 0.75);
          b.model.headPivot.rotation.set(ease * 0.45, ease * 0.3, 0);
        }
        continue;
      }

      if (b.flashTimer > 0) { b.flashTimer -= dt; if (b.flashTimer <= 0) b.model.muzzleFlash.visible = false; }
      if (b.spottedTimer > 0) b.spottedTimer -= dt;
      if (b.fireCooldown > 0) b.fireCooldown -= dt;
      if (b.recoilAnim > 0) b.recoilAnim = Math.max(0, b.recoilAnim - dt * 6.5);
      if (b.flinchAnim > 0) b.flinchAnim = Math.max(0, b.flinchAnim - dt * 5.2);

      if (b.blindTimer > 0) {
        b.blindTimer -= dt;
        b.model.blindMarker.visible = true;
        b.model.blindMarker.rotation.y += dt * 6;
      } else {
        b.model.blindMarker.visible = false;
      }

      if (b.reloading) {
        b.reloadTimer -= dt;
        b.reloadPhase += dt * 5.0;
        if (b.reloadTimer <= 0) { b.reloading = false; b.ammo = WEAPONS[b.weaponId].magSize; }
      }

      if (!isLive) {
        b.model.group.position.copy(b.pos);
        b.model.upperBody.position.y = 0.88 + Math.sin(nowSec * 2.4 + b.id) * 0.015;
        b.model.headPivot.rotation.y = Math.sin(nowSec * 1.1 + b.id * 2) * 0.28;
        continue;
      }

      if (b.blindTimer > 0) {
        b.yaw += dt * 2.2 * b.strafeDir;
        b.pos.x += Math.sin(b.yaw) * 1.8 * dt;
        b.pos.z += Math.cos(b.yaw) * 1.8 * dt;
        this.map.resolveMovement(b.pos, 0.48, 1.8, 0);
        b.model.group.position.copy(b.pos);
        b.model.group.rotation.set(0, b.yaw, 0);
        // Flashbang blind animation: raise left arm up over eyes!
        b.model.leftArmPivot.rotation.set(-1.35, 0.35, 0.25);
        b.model.headPivot.rotation.x = 0.25;
        continue;
      }

      eyeA.set(b.pos.x, b.pos.y + 1.58, b.pos.z);
      let bestTarget = null, bestDistSq = 68 * 68;

      if (playerState.alive && playerState.team !== b.team) {
        eyeB.set(playerState.pos.x, playerState.pos.y + 1.48, playerState.pos.z);
        const dSq = eyeA.distanceToSquared(eyeB);
        if (dSq < bestDistSq && this.map.hasLineOfSight(eyeA, eyeB, smokeZones)) {
          bestDistSq = dSq;
          bestTarget = { isPlayer: true, pos: playerState.pos, entity: playerState };
        }
      }

      for (const other of this.bots) {
        if (!other.alive || other.team === b.team) continue;
        eyeB.set(other.pos.x, other.pos.y + 1.48, other.pos.z);
        const dSq = eyeA.distanceToSquared(eyeB);
        if (dSq < bestDistSq && this.map.hasLineOfSight(eyeA, eyeB, smokeZones)) {
          bestDistSq = dSq;
          bestTarget = { isPlayer: false, pos: other.pos, entity: other };
        }
      }

      let moveMode = 'idle';
      if (b.jumpCooldown > 0) b.jumpCooldown -= dt;

      if (bestTarget) {
        b.c4ActionTimer = 0;
        const dx = bestTarget.pos.x - b.pos.x, dz = bestTarget.pos.z - b.pos.z;
        b.yaw = this._lerpAngle(b.yaw, Math.atan2(dx, dz), Math.min(1, dt * 12));

        b.strafeTimer -= dt;
        if (b.strafeTimer <= 0) {
          b.strafeDir = -b.strafeDir;
          b.wantsCrouch = Math.random() < 0.44; // Tactical crouch peeking during combat!
          // Occasional tactical jump-peek / evasive hop during gunfights!
          if (!b.wantsCrouch && b.grounded && b.jumpCooldown <= 0 && Math.random() < 0.24) {
            b.velY = 6.8;
            b.grounded = false;
            b.jumpCooldown = 3.2 + Math.random() * 3.0;
          }
          b.strafeTimer = 0.55 + Math.random() * 0.85;
        }
        const strafeSpeed = cfg.speed * (b.wantsCrouch ? 0.34 : 0.62);
        b.pos.x += Math.cos(b.yaw) * b.strafeDir * strafeSpeed * dt;
        b.pos.z -= Math.sin(b.yaw) * b.strafeDir * strafeSpeed * dt;
        moveMode = b.wantsCrouch ? 'crouch_walk' : 'walk';

        if (b.targetEntity !== bestTarget.entity) {
          b.targetEntity = bestTarget.entity;
          b.reactionTimer = cfg.reaction * (0.75 + Math.random() * 0.5);
        }
        if (b.reactionTimer > 0) b.reactionTimer -= dt;
        else if (!b.reloading && b.fireCooldown <= 0) this._botFire(b, bestTarget, cfg, playerState.pos, callbacks);
      } else {
        b.targetEntity = null;
        b.wantsCrouch = false;

        if (b.team === 'T' && b.isCarrier && !bomb.planted) {
          const siteKey = this.map.isInBombsite(b.pos);
          if (siteKey) {
            b.c4ActionTimer += dt;
            b.wantsCrouch = true; // Crouch down while planting C4!
            if (b.c4ActionTimer >= 2.8) {
              b.c4ActionTimer = 0; b.isCarrier = false;
              callbacks.onBotPlantBomb?.(siteKey, b.pos.clone(), b.name);
            }
          }
        }

        if (b.team === 'CT' && bomb.planted && bomb.mesh) {
          if (b.pos.distanceTo(bomb.pos) < 3.2) {
            b.c4ActionTimer += dt;
            b.wantsCrouch = true; // Crouch down while defusing C4!
            if (b.c4ActionTimer >= 4.2) { b.c4ActionTimer = 0; callbacks.onBotDefuseBomb?.(b.name); }
          } else if (!b.path || b.pathIndex >= b.path.length || Math.random() < 0.015) {
            b.path = this.map.findPath(b.pos, bomb.site === 'A' ? 'a_site' : 'b_site');
            b.pathIndex = 0;
          }
        }

        if (b.c4ActionTimer === 0) {
          if (!b.path || b.pathIndex >= b.path.length) {
            const goalId = bomb.planted
              ? (bomb.site === 'A' ? 'a_site' : 'b_site')
              : b.isCarrier
                ? (Math.random() > 0.5 ? 'a_site' : 'b_site')
                : this.map.waypoints[Math.floor(Math.random() * this.map.waypoints.length)].id;
            b.path = this.map.findPath(b.pos, goalId);
            b.pathIndex = 0;
          }

          const wp = b.path[b.pathIndex];
          const dx = wp.x - b.pos.x, dz = wp.z - b.pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 1.6) b.pathIndex++;
          else {
            // Sprint (run) when rotating / rushing long distances, tactical walk when close to corners!
            const shouldSprint = dist > 4.2 || bomb.planted;
            const speed = cfg.speed * (shouldSprint ? 1.18 : 0.68);
            b.yaw = this._lerpAngle(b.yaw, Math.atan2(dx, dz), Math.min(1, dt * 7.5));
            b.pos.x += (dx / dist) * speed * dt;
            b.pos.z += (dz / dist) * speed * dt;
            moveMode = shouldSprint ? 'run' : 'walk';

            // Occasional athletic bunny-hop / jump while sprinting!
            if (shouldSprint && b.grounded && b.jumpCooldown <= 0 && Math.random() < dt * 0.45) {
              b.velY = 7.0;
              b.grounded = false;
              b.jumpCooldown = 4.0 + Math.random() * 4.5;
            }
          }
        }
      }

      // Real Bot Vertical Jump Physics & Cushioned Landing Detection!
      const wasGrounded = b.grounded;
      b.velY -= 21 * dt;
      b.pos.y += b.velY * dt;
      this.map.resolveMovement(b.pos, 0.48, 1.8, 0);
      const terrainY = this.map.getTerrainHeight(b.pos.x, b.pos.z);
      if (b.pos.y <= terrainY + 0.02) {
        b.pos.y = terrainY;
        if (!wasGrounded && b.velY < -2.5) {
          b.landSquash = 1.0; // Trigger smooth cushioned landing knee squash!
        }
        b.velY = 0;
        b.grounded = true;
      } else {
        b.grounded = false;
      }

      for (const other of this.bots) {
        if (other === b || !other.alive) continue;
        const sx = b.pos.x - other.pos.x, sz = b.pos.z - other.pos.z;
        const dSq = sx * sx + sz * sz;
        if (dSq > 0.001 && dSq < 1.0) {
          const d = Math.sqrt(dSq), push = (1.0 - d) * 0.5;
          b.pos.x += (sx / d) * push; b.pos.z += (sz / d) * push;
        }
      }

      b.model.group.position.copy(b.pos);
      b.model.group.rotation.set(0, b.yaw, 0);

      // Drive Unified Walk / Run / Jump / Crouch / Combat Character Animator!
      b.moveMode = moveMode;
      b.airHeight = Math.max(0, b.pos.y - terrainY);
      b.hasTarget = !!bestTarget;
      b.seed = b.id;
      animateSoldierRig(b.model, b, dt, nowSec);
    }
  }

  _botFire(bot, target, cfg, playerPos, callbacks) {
    const w = WEAPONS[bot.weaponId];
    bot.fireCooldown = (60 / w.rpm) / cfg.fireRateMult * (0.9 + Math.random() * 0.35);
    bot.ammo--;
    if (bot.ammo <= 0) { bot.reloading = true; bot.reloadTimer = w.reloadTime; bot.reloadPhase = 0; }

    bot.model.muzzleFlash.visible = true;
    bot.flashTimer = 0.055;
    bot.spottedTimer = 3.0;
    bot.recoilAnim = 1.0; // Trigger visible firing recoil animation!

    const distToPlayer = bot.pos.distanceTo(playerPos);
    const vol = Math.max(0, 1 - distToPlayer / 58);
    this.audio.playShot(bot.weaponId, vol * 0.65);

    const start = new THREE.Vector3(bot.pos.x, bot.pos.y + 1.45 - bot.crouchAnim * 0.28, bot.pos.z);
    const end = new THREE.Vector3(target.pos.x, target.pos.y + 1.25, target.pos.z);
    const dist = start.distanceTo(end);

    const spreadRad = cfg.spread + w.spread;
    end.x += (Math.random() - 0.5) * dist * spreadRad * 2;
    end.y += (Math.random() - 0.5) * dist * spreadRad * 1.4;
    end.z += (Math.random() - 0.5) * dist * spreadRad * 2;

    callbacks?.onTracer?.(start, end, bot.team === 'CT' ? 0x80d4ff : 0xffaa44);

    const missOffset = Math.hypot(end.x - target.pos.x, end.z - target.pos.z);
    const hitRadius = target.isPlayer ? 0.56 : 0.64;
    if (missOffset <= hitRadius) {
      const isHead = Math.random() < (this.difficulty === 'hard' ? 0.22 : this.difficulty === 'normal' ? 0.12 : 0.06);
      const dmg = Math.round(w.damage * (isHead ? 1.85 : 1.0) * cfg.dmgMult);
      if (target.isPlayer) {
        callbacks.onPlayerHit?.(dmg, isHead, bot.name, bot.team, w.name, bot.pos);
      } else {
        const killed = this.damageBot(target.entity, dmg, isHead, bot.name, bot.team, w.name, callbacks);
        if (killed) {
          bot.kills++; bot.roundKills++;
          bot.money = Math.min(16000, bot.money + w.killReward);
        }
      }
    }
  }

  _lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }
}
