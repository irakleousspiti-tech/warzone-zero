// Upgraded Procedural Web Audio Engine — punchy layered firearms, shell casings, grenades, C4 beeps & kill stingers!

export function createAudioEngine() {
  let ctx = null;
  let noiseBuffer = null;
  let muted = false;
  let windGain = null;

  function startAmbience() {
    const c = ensureCtx();
    if (!c || !noiseBuffer || windGain) return;
    // Ultra-subtle atmospheric desert wind loop!
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, c.currentTime);
    windGain = c.createGain();
    windGain.gain.setValueAtTime(muted ? 0 : 0.022, c.currentTime);
    src.connect(filter);
    filter.connect(windGain);
    windGain.connect(c.destination);
    src.start();
  }

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const sr = ctx.sampleRate;
      noiseBuffer = ctx.createBuffer(1, sr * 2.0, sr);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playNoise(duration, filterFreq, q, volume, delay = 0, filterType = 'bandpass') {
    const c = ensureCtx();
    if (!c || !noiseBuffer) return;
    const now = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = c.createGain();
    gain.gain.setValueAtTime(Math.max(0.001, volume), now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.03);
  }

  function playTone(freqStart, freqEnd, duration, type = 'sine', volume = 0.2, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    const gain = c.createGain();
    gain.gain.setValueAtTime(Math.max(0.001, volume), now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playShot(weaponId, distanceFactor = 1.0) {
    const v = Math.max(0.04, Math.min(1, distanceFactor));
    if (v < 0.05) return;

    switch (weaponId) {
      case 'awp':
        // Thunderous booming sniper crack + bolt cycle click
        playTone(130, 24, 0.42, 'sawtooth', 0.52 * v);
        playNoise(0.55, 680, 0.5, 0.62 * v, 0, 'lowpass');
        playNoise(0.22, 2700, 0.9, 0.40 * v, 0, 'bandpass');
        if (v > 0.7) {
          // Bolt cycle click-clack
          playTone(620, 420, 0.05, 'square', 0.09, 0.48);
          playTone(440, 690, 0.06, 'square', 0.10, 0.62);
        }
        break;
      case 'ak47':
        // Heavy iconic AK punch + metallic bark + outdoor canyon echo tail!
        playTone(165, 38, 0.16, 'sawtooth', 0.36 * v);
        playNoise(0.20, 1050, 0.75, 0.46 * v, 0, 'bandpass');
        playNoise(0.09, 3200, 1.1, 0.25 * v, 0, 'highpass');
        playNoise(0.28, 720, 0.6, 0.14 * v, 0.12, 'lowpass');
        break;
      case 'nova':
        // Booming pump-action shotgun blast + pump rack!
        playTone(115, 32, 0.28, 'sawtooth', 0.48 * v);
        playNoise(0.32, 850, 0.6, 0.56 * v, 0, 'lowpass');
        playNoise(0.14, 2400, 1.0, 0.30 * v, 0, 'bandpass');
        if (v > 0.7) {
          playNoise(0.07, 2100, 1.8, 0.14, 0.30);
          playNoise(0.07, 2700, 1.8, 0.15, 0.44);
        }
        break;
      case 'zeus':
        // Electric lightning taser crackle!
        playTone(1400, 320, 0.18, 'sawtooth', 0.36 * v);
        playNoise(0.20, 4200, 1.2, 0.44 * v, 0, 'highpass');
        break;
      case 'scout':
        playTone(175, 40, 0.28, 'sawtooth', 0.42 * v);
        playNoise(0.32, 1200, 0.7, 0.48 * v, 0, 'bandpass');
        if (v > 0.7) {
          playTone(680, 460, 0.05, 'square', 0.08, 0.42);
          playTone(460, 720, 0.05, 'square', 0.09, 0.54);
        }
        break;
      case 'negev':
        playTone(195, 50, 0.10, 'sawtooth', 0.28 * v);
        playNoise(0.11, 1450, 0.9, 0.34 * v, 0, 'bandpass');
        break;
      case 'm4a1s':
        // Silenced M4A1-S crisp whisper-punch!
        playTone(280, 95, 0.085, 'sine', 0.18 * v);
        playNoise(0.095, 2500, 1.5, 0.20 * v, 0, 'bandpass');
        break;
      case 'famas':
      case 'aug':
      case 'm4a4':
        playTone(230, 56, 0.12, 'triangle', 0.30 * v);
        playNoise(0.15, 1850, 0.95, 0.38 * v, 0, 'bandpass');
        playNoise(0.06, 3600, 1.4, 0.16 * v, 0, 'highpass');
        break;
      case 'deagle':
        playTone(185, 42, 0.22, 'sawtooth', 0.40 * v);
        playNoise(0.26, 1250, 0.65, 0.50 * v, 0, 'bandpass');
        break;
      case 'usp':
        playTone(340, 115, 0.075, 'sine', 0.16 * v);
        playNoise(0.08, 3000, 1.8, 0.18 * v, 0, 'bandpass');
        break;
      case 'p250':
      case 'glock':
        playTone(265, 76, 0.09, 'triangle', 0.24 * v);
        playNoise(0.10, 2100, 1.2, 0.26 * v, 0, 'bandpass');
        break;
      case 'mp9':
      case 'p90':
        playTone(300, 92, 0.075, 'square', 0.17 * v);
        playNoise(0.085, 2300, 1.25, 0.28 * v, 0, 'bandpass');
        break;
      case 'knife':
        playNoise(0.11, 2600, 1.5, 0.20 * v, 0, 'highpass');
        playTone(520, 140, 0.09, 'sine', 0.14 * v);
        break;
      default:
        playNoise(0.12, 1500, 1.0, 0.3 * v);
    }

    // Subtle brass shell clink on stone floor for player shots
    if (v > 0.85 && weaponId !== 'knife') {
      const f = 3200 + Math.random() * 900;
      playTone(f, f * 0.92, 0.035, 'sine', 0.035, 0.28 + Math.random() * 0.08);
      playTone(f * 1.1, f, 0.025, 'sine', 0.025, 0.38 + Math.random() * 0.06);
    }
  }

  function playReload() {
    // Soft cloth/grip shift at reload start; mechanical stages fire in sync via playReloadStage!
    playNoise(0.05, 1100, 1.4, 0.08, 0, 'bandpass');
  }

  function playReloadStage(stage, weaponId = '') {
    if (stage === 'magout') {
      // Crisp mag-release click + metallic mag pull slide
      playTone(520, 240, 0.045, 'square', 0.13, 0.0);
      playNoise(0.09, 2100, 2.2, 0.14, 0.03, 'bandpass');
      playTone(220, 130, 0.06, 'triangle', 0.10, 0.05);
    } else if (stage === 'magin') {
      // Solid magwell insertion thump + positive locking click
      playTone(150, 72, 0.075, 'triangle', 0.22, 0.0);
      playNoise(0.06, 1500, 1.8, 0.16, 0.02, 'bandpass');
      playTone(680, 980, 0.04, 'square', 0.14, 0.055);
    } else if (stage === 'bolt') {
      if (weaponId === 'nova') {
        // Iconic double-action shotgun pump CHK-CHK!
        playNoise(0.08, 1800, 1.9, 0.20, 0.0, 'bandpass');
        playTone(320, 210, 0.06, 'sawtooth', 0.14, 0.01);
        playNoise(0.08, 2500, 2.2, 0.22, 0.11, 'bandpass');
        playTone(460, 620, 0.06, 'square', 0.15, 0.12);
      } else if (weaponId === 'awp' || weaponId === 'scout') {
        // Heavy sniper bolt lift -> pull -> lock
        playTone(420, 640, 0.05, 'triangle', 0.15, 0.0);
        playNoise(0.09, 2800, 2.4, 0.18, 0.04, 'bandpass');
        playTone(580, 310, 0.06, 'square', 0.16, 0.13);
      } else {
        // Crisp rifle/pistol charging handle / slide rack CH-CLACK!
        playNoise(0.065, 2700, 2.3, 0.17, 0.0, 'bandpass');
        playTone(560, 390, 0.045, 'square', 0.13, 0.01);
        playNoise(0.055, 3400, 2.6, 0.20, 0.09, 'bandpass');
        playTone(760, 460, 0.045, 'triangle', 0.17, 0.095);
      }
    }
  }

  function playEmptyClick() {
    playTone(950, 520, 0.03, 'square', 0.11);
  }

  function playHit(isHeadshot) {
    if (isHeadshot) {
      // Iconic CS helmet metallic DINK + crunch!
      playTone(1580, 1220, 0.12, 'triangle', 0.32, 0);
      playTone(2850, 1950, 0.10, 'sine', 0.28, 0.01);
      playNoise(0.07, 3800, 2.0, 0.26, 0);
    } else {
      playTone(620, 250, 0.05, 'triangle', 0.16, 0);
    }
  }

  function playDamageTaken() {
    playTone(130, 52, 0.15, 'sawtooth', 0.28);
    playNoise(0.11, 620, 1.0, 0.24, 0, 'lowpass');
  }

  function playFootstep() {
    playNoise(0.045, 560 + Math.random() * 190, 1.2, 0.065, 0, 'bandpass');
  }

  function playBuy() {
    playTone(740, 740, 0.06, 'sine', 0.14, 0);
    playTone(1110, 1110, 0.11, 'sine', 0.16, 0.06);
  }

  function playScope() {
    playTone(1250, 840, 0.04, 'sine', 0.11);
  }

  function playInspect() {
    playTone(580, 880, 0.07, 'triangle', 0.08, 0);
    playNoise(0.06, 3000, 2.0, 0.07, 0.06);
  }

  function playGrenadeThrow() {
    playNoise(0.14, 1400, 1.2, 0.18, 0, 'bandpass');
    playTone(340, 180, 0.12, 'sine', 0.10, 0);
  }

  function playGrenadeBounce(vol = 0.2) {
    playTone(920, 620, 0.04, 'triangle', vol);
  }

  function playExplosion(intensity = 1.0) {
    const v = Math.max(0.15, Math.min(1.2, intensity));
    playTone(95, 22, 0.75, 'sawtooth', 0.55 * v);
    playTone(65, 18, 0.95, 'sine', 0.50 * v);
    playNoise(1.05, 420, 0.45, 0.68 * v, 0, 'lowpass');
    playNoise(0.42, 1600, 0.7, 0.35 * v, 0.02, 'bandpass');
  }

  function playFlashbang(blindStrength = 1.0) {
    playNoise(0.32, 3200, 0.7, 0.55, 0, 'highpass');
    playTone(140, 35, 0.25, 'sawtooth', 0.35);
    if (blindStrength > 0.35) {
      // Classic flashbang ear ringing
      playTone(3650, 3580, 1.8 * blindStrength, 'sine', 0.16 * blindStrength, 0.04);
    }
  }

  function playSmokePop() {
    playTone(280, 120, 0.12, 'triangle', 0.22);
    playNoise(0.95, 1450, 0.8, 0.28, 0.03, 'bandpass');
  }

  function playMolotovShatter() {
    // Glass bottle shatter + roaring flame ignition whoosh
    playNoise(0.14, 4800, 1.8, 0.35, 0, 'highpass');
    playTone(2400, 1200, 0.07, 'triangle', 0.18, 0);
    playTone(1850, 950, 0.06, 'sine', 0.14, 0.03);
    playNoise(1.15, 620, 0.55, 0.42, 0.04, 'bandpass');
    playTone(120, 52, 0.45, 'sawtooth', 0.22, 0.04);
  }

  function playFireExtinguish() {
    // Classic CS2 smoke-extinguishes-molotov steam hiss!
    playNoise(0.85, 2900, 1.1, 0.32, 0, 'bandpass');
    playNoise(0.55, 5200, 1.4, 0.22, 0.05, 'highpass');
  }

  function playC4Beep(urgent = false) {
    playTone(urgent ? 3150 : 2850, urgent ? 3150 : 2850, urgent ? 0.07 : 0.10, 'square', urgent ? 0.20 : 0.15);
  }

  function playC4Key() {
    playTone(1700 + Math.random() * 500, 1700, 0.045, 'sine', 0.11);
  }

  function playDefuseStart() {
    playTone(640, 960, 0.09, 'triangle', 0.15);
    playNoise(0.08, 2800, 2.0, 0.12, 0.05);
  }

  function playKillStreak(count) {
    const base = 440 + Math.min(4, count) * 90;
    playTone(base, base * 1.25, 0.12, 'triangle', 0.16, 0);
    playTone(base * 1.5, base * 1.5, 0.22, 'triangle', 0.18, 0.10);
  }

  function playPickup() {
    playTone(540, 820, 0.06, 'triangle', 0.14, 0);
    playNoise(0.04, 2600, 2.0, 0.10, 0.03);
  }

  function playDoor(opening = true) {
    playTone(opening ? 190 : 240, opening ? 140 : 120, 0.09, 'triangle', 0.18, 0);
    playNoise(0.18, opening ? 720 : 580, 2.8, 0.14, 0.03, 'bandpass');
    playTone(opening ? 320 : 210, opening ? 420 : 150, 0.14, 'sawtooth', 0.05, 0.06);
  }

  function playChestLoot() {
    playTone(440, 440, 0.08, 'triangle', 0.18, 0.00);
    playTone(554, 554, 0.09, 'triangle', 0.18, 0.07);
    playTone(659, 659, 0.10, 'triangle', 0.20, 0.14);
    playTone(880, 920, 0.22, 'sine',     0.22, 0.22);
  }

  function playHeal() {
    playNoise(0.14, 2800, 1.8, 0.12, 0.0, 'highpass');
    playTone(523, 659, 0.12, 'sine', 0.18, 0.04);
    playTone(659, 1046, 0.22, 'sine', 0.20, 0.14);
  }

  function playRadioAnnounce() {
    if (muted) return;
    // Crisp authentic CS:GO radio squelch click ONLY (zero robotic AI TTS voice!)
    playNoise(0.055, 2400, 2.4, 0.14, 0, 'bandpass');
    playTone(1260, 960, 0.032, 'square', 0.055, 0.02);
    playNoise(0.035, 3100, 2.0, 0.08, 0.05, 'highpass');
  }
  function playRoundStart() {
    playTone(440, 440, 0.12, 'triangle', 0.18, 0);
    playTone(660, 660, 0.22, 'triangle', 0.2, 0.13);
  }

  function playNavalCannon(vol = 1.0) {
    const v = Math.max(0.15, Math.min(1.2, vol));
    playTone(115, 28, 0.55, 'sawtooth', 0.48 * v, 0);
    playTone(72, 22, 0.72, 'sine', 0.45 * v, 0);
    playNoise(0.65, 520, 0.65, 0.58 * v, 0, 'lowpass');
    playNoise(0.24, 1800, 1.1, 0.30 * v, 0.02, 'bandpass');
  }

  function playWaterSplash(vol = 0.8) {
    const v = Math.max(0.1, Math.min(1.0, vol));
    playNoise(0.55, 950, 0.6, 0.36 * v, 0, 'bandpass');
    playNoise(0.45, 2600, 0.9, 0.22 * v, 0.04, 'highpass');
    playTone(180, 75, 0.18, 'sine', 0.16 * v, 0);
  }

  function playMissileLaunch(vol = 1.0) {
    const v = Math.max(0.15, Math.min(1.2, vol));
    playNoise(0.55, 1600, 0.85, 0.40 * v, 0, 'bandpass');
    playNoise(0.35, 3400, 1.2, 0.25 * v, 0.03, 'highpass');
    playTone(420, 140, 0.38, 'sawtooth', 0.18 * v, 0);
  }

  function playMinigun(vol = 0.9) {
    const v = Math.max(0.1, Math.min(1.1, vol));
    playTone(210, 75, 0.055, 'sawtooth', 0.24 * v, 0);
    playNoise(0.065, 2200, 1.3, 0.30 * v, 0, 'bandpass');
  }

  function playLockBeep(locked = false) {
    playTone(locked ? 1680 : 1080, locked ? 1720 : 1080, locked ? 0.075 : 0.05, 'sine', locked ? 0.11 : 0.07, 0);
  }

  function playRoundEnd(won) {
    if (won) {
      playTone(523, 523, 0.14, 'triangle', 0.18, 0.0);
      playTone(659, 659, 0.14, 'triangle', 0.18, 0.13);
      playTone(784, 784, 0.34, 'triangle', 0.22, 0.26);
    } else {
      playTone(392, 370, 0.18, 'sawtooth', 0.14, 0.0);
      playTone(330, 260, 0.36, 'sawtooth', 0.14, 0.18);
    }
  }

  return {
    unlock: () => { ensureCtx(); startAmbience(); },
    setMuted: (m) => {
      muted = m;
      if (windGain && ctx) windGain.gain.setValueAtTime(m ? 0 : 0.022, ctx.currentTime);
    },
    isMuted: () => muted,
    playShot,
    playReload,
    playReloadStage,
    playEmptyClick,
    playHit,
    playDamageTaken,
    playFootstep,
    playBuy,
    playScope,
    playInspect,
    playGrenadeThrow,
    playGrenadeBounce,
    playExplosion,
    playFlashbang,
    playSmokePop,
    playMolotovShatter,
    playFireExtinguish,
    playC4Beep,
    playC4Key,
    playDefuseStart,
    playKillStreak,
    playPickup,
    playDoor,
    playChestLoot,
    playHeal,
    playNavalCannon,
    playWaterSplash,
    playMissileLaunch,
    playMinigun,
    playLockBeep,
    playRadioAnnounce,
    playRoundStart,
    playRoundEnd
  };
}
