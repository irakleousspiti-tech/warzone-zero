// Unified PC (Pointer Lock + Keyboard) & Android Mobile Multi-Touch Controller (with Grenades, C4 Use & Inspect!)

export function createControls(canvas, callbacks) {
  const state = {
    forward: 0,
    right: 0,
    jump: false,
    crouch: false,
    walk: false,
    useHeld: false,
    firing: false,
    fireJustPressed: false,
    lookDeltaX: 0,
    lookDeltaY: 0,
    pointerLocked: false,
    touchMode: false,
    sensitivity: 1.0
  };

  const keys = new Set();
  const hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  state.touchMode = hasTouch;

  // ===== PC KEYBOARD =====
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys.add(e.code);

    if (e.code === 'KeyB') callbacks.onToggleBuy();
    else if (e.code === 'KeyZ') callbacks.onToggleRadio?.();
    else if (e.code === 'KeyR') callbacks.onReload();
    else if (e.code === 'KeyF') callbacks.onInspect();
    else if (e.code === 'KeyG') callbacks.onDropWeapon();
    else if (e.code === 'KeyE') {
      state.useHeld = true;
      callbacks.onUseTap?.();
    }
    else if (e.code === 'Digit1') callbacks.onNumberKey(1);
    else if (e.code === 'Digit2') callbacks.onNumberKey(2);
    else if (e.code === 'Digit3') callbacks.onNumberKey(3);
    else if (e.code === 'Digit4') callbacks.onNumberKey(4);
    else if (e.code === 'Digit5') callbacks.onNumberKey(5);
    else if (e.code === 'Digit6') callbacks.onNumberKey(6);
    else if (e.code === 'Digit7') callbacks.onNumberKey(7);
    else if (e.code === 'Digit8') callbacks.onNumberKey(8);
    else if (e.code === 'Digit9') callbacks.onNumberKey(9);
    else if (e.code === 'Digit0') callbacks.onNumberKey(10);
    else if (e.code === 'KeyQ') callbacks.onQuickSwitch();
    else if (e.code === 'KeyV') callbacks.onToggleCamera?.();
    else if (e.code === 'Space') { state.jump = true; state.jumpHeld = true; }
    else if (e.code === 'Tab') {
      e.preventDefault();
      callbacks.onScoreboard(true);
    } else if (e.code === 'Escape') {
      callbacks.onEscape();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === 'KeyE') state.useHeld = false;
    if (e.code === 'Space') state.jumpHeld = false;
    if (e.code === 'Tab') {
      e.preventDefault();
      callbacks.onScoreboard(false);
    }
  });

  // ===== PC MOUSE & POINTER LOCK =====
  canvas.addEventListener('mousedown', (e) => {
    if (state.touchMode) return;
    if (!callbacks.isGameplayActive()) return;

    // Right-click (ADS / Scope / Backstab / Missile) works immediately even before pointer lock!
    if (e.button === 2) {
      callbacks.onAltFire();
      if (document.pointerLockElement !== canvas) {
        Promise.resolve(canvas.requestPointerLock?.()).catch(() => {});
      }
      return;
    }
    if (document.pointerLockElement !== canvas) {
      Promise.resolve(canvas.requestPointerLock?.()).catch(() => {});
      return;
    }
    if (e.button === 0) {
      state.firing = true;
      state.fireJustPressed = true;
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) state.firing = false;
  });

  window.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('wheel', (e) => {
    if (!callbacks.isGameplayActive() || state.touchMode) return;
    callbacks.onCycleWeapon(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === canvas && callbacks.isGameplayActive()) {
      const s = 0.0022 * state.sensitivity;
      state.lookDeltaX -= e.movementX * s;
      state.lookDeltaY -= e.movementY * s;
    }
  });

  document.addEventListener('pointerlockchange', () => {
    state.pointerLocked = document.pointerLockElement === canvas;
    callbacks.onPointerLockChange(state.pointerLocked);
  });

  // ===== ANDROID MULTI-TOUCH CONTROLS =====
  const touchRoot = document.getElementById('touch-controls');
  const joyZone   = document.getElementById('touch-move-zone');
  const joyBase   = document.getElementById('joy-base');
  const joyNub    = document.getElementById('joy-nub');
  const aimZone   = document.getElementById('touch-aim-zone');
  const btnFire   = document.getElementById('btn-touch-fire');
  const btnScope  = document.getElementById('btn-touch-scope');
  const btnReload = document.getElementById('btn-touch-reload');
  const btnJump   = document.getElementById('btn-touch-jump');
  const btnCrouch = document.getElementById('btn-touch-crouch');
  const btnSwap   = document.getElementById('btn-touch-swap');
  const btnBuy    = document.getElementById('btn-touch-buy');
  const btnNade   = document.getElementById('btn-touch-nade');
  const btnUse    = document.getElementById('btn-touch-use');
  const btnInsp   = document.getElementById('btn-touch-inspect');

  let joyTouchId = null;
  let joyOriginX = 0;
  let joyOriginY = 0;
  let touchMoveX = 0;
  let touchMoveY = 0;

  let aimTouchId = null;
  let lastAimX = 0;
  let lastAimY = 0;

  let fireTouchId = null;
  let lastFireX = 0;
  let lastFireY = 0;

  const MAX_JOY_RADIUS = 52;

  joyZone?.addEventListener('touchstart', (e) => {
    if (!callbacks.isGameplayActive()) return;
    e.preventDefault();
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    joyOriginX = t.clientX;
    joyOriginY = t.clientY;
    joyBase.style.left = `${joyOriginX}px`;
    joyBase.style.top = `${joyOriginY}px`;
    joyBase.classList.add('active');
    joyNub.style.transform = 'translate(-50%, -50%)';
  }, { passive: false });

  joyZone?.addEventListener('touchmove', (e) => {
    if (joyTouchId === null) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        let dx = t.clientX - joyOriginX;
        let dy = t.clientY - joyOriginY;
        const dist = Math.hypot(dx, dy);
        if (dist > MAX_JOY_RADIUS) {
          dx = (dx / dist) * MAX_JOY_RADIUS;
          dy = (dy / dist) * MAX_JOY_RADIUS;
        }
        touchMoveX = dx / MAX_JOY_RADIUS;
        touchMoveY = -dy / MAX_JOY_RADIUS;
        joyNub.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      }
    }
  }, { passive: false });

  function endJoy(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        joyTouchId = null;
        touchMoveX = 0;
        touchMoveY = 0;
        joyBase.classList.remove('active');
        joyNub.style.transform = 'translate(-50%, -50%)';
      }
    }
  }
  joyZone?.addEventListener('touchend', endJoy);
  joyZone?.addEventListener('touchcancel', endJoy);

  aimZone?.addEventListener('touchstart', (e) => {
    if (!callbacks.isGameplayActive()) return;
    e.preventDefault();
    if (aimTouchId === null) {
      const t = e.changedTouches[0];
      aimTouchId = t.identifier;
      lastAimX = t.clientX;
      lastAimY = t.clientY;
    }
  }, { passive: false });

  aimZone?.addEventListener('touchmove', (e) => {
    if (aimTouchId === null) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === aimTouchId) {
        const s = 0.0046 * state.sensitivity;
        state.lookDeltaX -= (t.clientX - lastAimX) * s;
        state.lookDeltaY -= (t.clientY - lastAimY) * s;
        lastAimX = t.clientX;
        lastAimY = t.clientY;
      }
    }
  }, { passive: false });

  function endAim(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === aimTouchId) aimTouchId = null;
    }
  }
  aimZone?.addEventListener('touchend', endAim);
  aimZone?.addEventListener('touchcancel', endAim);

  btnFire?.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const t = e.changedTouches[0];
    fireTouchId = t.identifier;
    lastFireX = t.clientX;
    lastFireY = t.clientY;
    state.firing = true;
    state.fireJustPressed = true;
    btnFire.classList.add('pressed');
  }, { passive: false });

  btnFire?.addEventListener('touchmove', (e) => {
    e.preventDefault();
    e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === fireTouchId) {
        const s = 0.0040 * state.sensitivity;
        state.lookDeltaX -= (t.clientX - lastFireX) * s;
        state.lookDeltaY -= (t.clientY - lastFireY) * s;
        lastFireX = t.clientX;
        lastFireY = t.clientY;
      }
    }
  }, { passive: false });

  function endFire(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === fireTouchId) {
        fireTouchId = null;
        state.firing = false;
        btnFire.classList.remove('pressed');
      }
    }
  }
  btnFire?.addEventListener('touchend', endFire);
  btnFire?.addEventListener('touchcancel', endFire);

  btnFire?.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    state.firing = true;
    state.fireJustPressed = true;
  });

  // Hold button for Plant / Defuse C4 AND Tap for Doors, Chests, Clinic & Weapon Pickups on Android!
  btnUse?.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); state.useHeld = true; btnUse.classList.add('active'); callbacks.onUseTap?.(); }, { passive: false });
  btnUse?.addEventListener('touchend', () => { state.useHeld = false; btnUse.classList.remove('active'); });
  btnUse?.addEventListener('mousedown', (e) => { e.stopPropagation(); state.useHeld = true; btnUse.classList.add('active'); callbacks.onUseTap?.(); });
  btnUse?.addEventListener('mouseup', () => { state.useHeld = false; btnUse.classList.remove('active'); });

  function bindTap(el, fn) {
    el?.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); fn(); }, { passive: false });
    el?.addEventListener('click', (e) => { e.stopPropagation(); if (!hasTouch) fn(); });
  }

  bindTap(btnScope, () => callbacks.onToggleScope());
  bindTap(btnReload, () => callbacks.onReload());
  bindTap(btnJump, () => { state.jump = true; });
  bindTap(btnCrouch, () => {
    state.crouch = !state.crouch;
    btnCrouch.classList.toggle('active', state.crouch);
  });
  bindTap(btnSwap, () => callbacks.onCycleWeapon(1));
  bindTap(btnBuy, () => callbacks.onToggleBuy());
  bindTap(btnNade, () => callbacks.onThrowAnyGrenade());
  bindTap(btnInsp, () => callbacks.onInspect());

  function setTouchMode(enabled) {
    state.touchMode = enabled;
    if (touchRoot) touchRoot.classList.toggle('hidden', !enabled);
  }
  setTouchMode(state.touchMode);

  function pollMovement() {
    let f = 0;
    let r = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) r += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) r -= 1;

    if (Math.abs(touchMoveY) > 0.08 || Math.abs(touchMoveX) > 0.08) {
      f = touchMoveY;
      r = touchMoveX;
    }

    const len = Math.hypot(f, r);
    if (len > 1) { f /= len; r /= len; }

    state.forward = f;
    state.right = r;
    state.walk = keys.has('ShiftLeft') || keys.has('ShiftRight');
    if (!state.touchMode) {
      state.crouch = keys.has('ControlLeft') || keys.has('KeyC');
    }
  }

  function consumeLook() {
    const dx = state.lookDeltaX;
    const dy = state.lookDeltaY;
    state.lookDeltaX = 0;
    state.lookDeltaY = 0;
    return { dx, dy };
  }

  function consumeJump() {
    const j = state.jump;
    state.jump = false;
    return j;
  }

  function consumeFireJustPressed() {
    const p = state.fireJustPressed;
    state.fireJustPressed = false;
    return p;
  }

  return {
    state,
    pollMovement,
    consumeLook,
    consumeJump,
    consumeFireJustPressed,
    setTouchMode,
    setSensitivity: (v) => { state.sensitivity = v; },
    requestLock: () => {
      if (!state.touchMode) {
        Promise.resolve(canvas.requestPointerLock?.()).catch(() => {});
      }
    },
    exitLock: () => { if (document.pointerLockElement) document.exitPointerLock?.(); }
  };
}
