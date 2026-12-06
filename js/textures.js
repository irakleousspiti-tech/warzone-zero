import * as THREE from '../vendor/three.module.min.js';

function makeCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1, isColor = true, clamp = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (!clamp) tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Converts a grayscale height canvas into a true RGB Tangent-Space Normal Map (Sobel filter)!
function heightCanvasToNormalTex(srcCanvas, strength = 2.6, repeatX = 1, repeatY = 1) {
  const w = srcCanvas.width;
  const h = srcCanvas.height;
  const srcCtx = srcCanvas.getContext('2d');
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x, y) => {
    const xx = (x + w) % w;
    const yy = (y + h) % h;
    return srcData[(yy * w + xx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1), t = sample(x, y - 1), tr = sample(x + 1, y - 1);
      const l  = sample(x - 1, y),                           r  = sample(x + 1, y);
      const bl = sample(x - 1, y + 1), b = sample(x, y + 1), br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * w + x) * 4;
      dst[idx]     = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(( dz * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

export function createEnvironmentMap(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, '#163f78');
  g.addColorStop(0.35, '#599ad6');
  g.addColorStop(0.49, '#f5e0ba');
  g.addColorStop(0.51, '#b89462');
  g.addColorStop(0.78, '#735736');
  g.addColorStop(1.00, '#362717');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  const sun = ctx.createRadialGradient(140, 68, 4, 140, 68, 65);
  sun.addColorStop(0, 'rgba(255,255,248,1)');
  sun.addColorStop(0.32, 'rgba(255,242,200,0.82)');
  sun.addColorStop(1, 'rgba(255,242,200,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(75, 3, 130, 130);

  const eqTex = new THREE.CanvasTexture(canvas);
  eqTex.mapping = THREE.EquirectangularReflectionMapping;
  eqTex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(eqTex);
  eqTex.dispose();
  pmrem.dispose();
  return envRT.texture;
}

export function createEffectTextures() {
  const flameTex = makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.68, 4, w * 0.5, h * 0.52, w * 0.48);
    g.addColorStop(0.00, 'rgba(255, 255, 238, 1.0)');
    g.addColorStop(0.22, 'rgba(255, 212, 68, 0.96)');
    g.addColorStop(0.52, 'rgba(255, 96, 10, 0.80)');
    g.addColorStop(0.80, 'rgba(175, 24, 4, 0.28)');
    g.addColorStop(1.00, 'rgba(110, 8, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.04);
    ctx.bezierCurveTo(w * 0.88, h * 0.34, w * 0.92, h * 0.85, w * 0.5, h * 0.96);
    ctx.bezierCurveTo(w * 0.08, h * 0.85, w * 0.12, h * 0.34, w * 0.5, h * 0.04);
    ctx.fill();
  }, 1, 1, true, true);

  const smokeTex = makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const puffs = [
      [0.50, 0.50, 0.44, 0.58], [0.36, 0.44, 0.30, 0.42],
      [0.64, 0.46, 0.30, 0.42], [0.48, 0.34, 0.28, 0.40], [0.52, 0.64, 0.32, 0.44]
    ];
    for (const [px, py, pr, alpha] of puffs) {
      const g = ctx.createRadialGradient(w * px, h * py, 2, w * px, h * py, w * pr);
      g.addColorStop(0, `rgba(235, 240, 245, ${alpha})`);
      g.addColorStop(0.55, `rgba(195, 204, 212, ${alpha * 0.65})`);
      g.addColorStop(1, 'rgba(160, 170, 180, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(w * px, h * py, w * pr, 0, Math.PI * 2); ctx.fill();
    }
  }, 1, 1, true, true);

  const bulletHoleTex = makeCanvasTexture(64, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 26);
    g.addColorStop(0.0, 'rgba(8, 7, 6, 0.98)');
    g.addColorStop(0.32, 'rgba(24, 20, 16, 0.85)');
    g.addColorStop(0.65, 'rgba(65, 55, 42, 0.35)');
    g.addColorStop(1.0, 'rgba(65, 55, 42, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(32, 32, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20, 16, 12, 0.65)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(32 + Math.cos(a) * 8, 32 + Math.sin(a) * 8);
      ctx.lineTo(32 + Math.cos(a) * 23, 32 + Math.sin(a) * 23);
      ctx.stroke();
    }
  }, 1, 1, true, true);

  const scorchTex = makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(18, 10, 5, 0.88)');
    g.addColorStop(0.45, 'rgba(42, 22, 8, 0.62)');
    g.addColorStop(0.78, 'rgba(95, 38, 8, 0.25)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1, true, true);

  // Soft Ambient Occlusion gradient strip for wall bases
  const aoStripTex = makeCanvasTexture(64, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(18, 12, 6, 0.55)');
    g.addColorStop(0.45, 'rgba(18, 12, 6, 0.22)');
    g.addColorStop(1, 'rgba(18, 12, 6, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1, true, true);

  // Realistic crimson blood splatter decal for walls & ground
  const bloodSplatterTex = makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 48);
    g.addColorStop(0.0, 'rgba(128, 8, 8, 0.92)');
    g.addColorStop(0.55, 'rgba(98, 6, 6, 0.65)');
    g.addColorStop(1.0, 'rgba(80, 4, 4, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(64, 64, 46, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = 16 + Math.random() * 40;
      const r = 3 + Math.random() * 8;
      ctx.fillStyle = 'rgba(115, 8, 8, 0.82)';
      ctx.beginPath(); ctx.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r, 0, Math.PI * 2); ctx.fill();
    }
  }, 1, 1, true, true);

  // Soft golden volumetric sunbeam (God Ray) texture
  const sunbeamTex = makeCanvasTexture(128, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, 'rgba(255, 240, 195, 0.0)');
    g.addColorStop(0.25, 'rgba(255, 236, 185, 0.16)');
    g.addColorStop(0.75, 'rgba(255, 228, 170, 0.10)');
    g.addColorStop(1.0, 'rgba(255, 220, 155, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Soft horizontal falloff mask
    ctx.globalCompositeOperation = 'destination-in';
    const hg = ctx.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(0.5, 'rgba(0,0,0,1)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1, true, true);

  return { flameTex, smokeTex, bulletHoleTex, scorchTex, aoStripTex, bloodSplatterTex, sunbeamTex };
}

export function createMapTextures() {
  // ===== 1. PHOTOREALISTIC SANDSTONE WALL + TRUE RGB NORMAL MAP =====
  const wallHeightCanvas = document.createElement('canvas');
  wallHeightCanvas.width = 256; wallHeightCanvas.height = 256;
  const whCtx = wallHeightCanvas.getContext('2d');
  whCtx.fillStyle = '#c8c8c8'; whCtx.fillRect(0, 0, 256, 256);

  const wallTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cdb082';
    ctx.fillRect(0, 0, w, h);

    // Rich plaster grain & weathered ochre mottling
    for (let i = 0; i < 8500; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      ctx.fillStyle = Math.random() > 0.52 ? 'rgba(255,246,222,0.11)' : 'rgba(96,68,36,0.13)';
      ctx.fillRect(x, y, 2 + Math.random() * 8, 2 + Math.random() * 5);
    }

    // Irregular natural Mediterranean stone blocks
    const rows = 8, rowH = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const offset = (r % 2) * 58 + ((r * 17) % 24);
      for (let x = -128; x < w + 128; x += 116) {
        const shade = (Math.random() - 0.5) * 28;
        ctx.fillStyle = `rgba(${206 + shade}, ${178 + shade * 0.9}, ${134 + shade * 0.75}, 0.55)`;
        ctx.fillRect(x + offset + 3, y + 3, 110, rowH - 6);
        ctx.strokeStyle = 'rgba(78, 54, 30, 0.52)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + offset + 1, y + 1, 114, rowH - 2);
        // Matching heightmap depression for mortar joints!
        whCtx.fillStyle = `rgb(${180 + Math.round(shade)},${180 + Math.round(shade)},${180 + Math.round(shade)})`;
        whCtx.fillRect((x + offset + 2) / 2, (y + 2) / 2, 55, rowH / 2 - 2);
        whCtx.strokeStyle = '#282828';
        whCtx.lineWidth = 2;
        whCtx.strokeRect((x + offset) / 2, y / 2, 58, rowH / 2);
      }
    }

    // Exposed worn plaster patches & hairline cracks
    for (let p = 0; p < 8; p++) {
      const px = Math.random() * w, py = Math.random() * h, rad = 24 + Math.random() * 44;
      const g = ctx.createRadialGradient(px, py, 3, px, py, rad);
      g.addColorStop(0, 'rgba(132, 98, 58, 0.25)');
      g.addColorStop(1, 'rgba(132, 98, 58, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }

    // Deep Ambient Occlusion weathering at ground base & roof lip
    const botG = ctx.createLinearGradient(0, h * 0.62, 0, h);
    botG.addColorStop(0, 'rgba(42, 28, 14, 0)');
    botG.addColorStop(0.65, 'rgba(42, 28, 14, 0.30)');
    botG.addColorStop(1, 'rgba(28, 18, 8, 0.64)');
    ctx.fillStyle = botG;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    const topG = ctx.createLinearGradient(0, 0, 0, h * 0.14);
    topG.addColorStop(0, 'rgba(38, 26, 14, 0.35)');
    topG.addColorStop(1, 'rgba(38, 26, 14, 0)');
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, w, h * 0.14);
  });

  for (let i = 0; i < 3200; i++) {
    const v = 130 + Math.floor(Math.random() * 100);
    whCtx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    whCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const wallNormal = heightCanvasToNormalTex(wallHeightCanvas, 2.8);

  // ===== 2. 1024px NATURAL NON-REPEATING DESERT ROAD / SAND / STONE GROUND + NORMAL MAP =====
  const gHeightCanvas = document.createElement('canvas');
  gHeightCanvas.width = 256; gHeightCanvas.height = 256;
  const ghCtx = gHeightCanvas.getContext('2d');
  ghCtx.fillStyle = '#909090'; ghCtx.fillRect(0, 0, 256, 256);

  const groundTex = makeCanvasTexture(1024, 1024, (ctx, w, h) => {
    // Natural packed desert earth & dusty limestone base (NO obvious repeating grid!)
    ctx.fillStyle = '#c2a475';
    ctx.fillRect(0, 0, w, h);

    // Large organic patches of packed dust, worn stone, and warm sand drifts
    for (let i = 0; i < 140; i++) {
      const gx = Math.random() * w, gy = Math.random() * h;
      const rx = 40 + Math.random() * 140, ry = 30 + Math.random() * 110;
      const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, rx);
      const col = i % 3 === 0 ? '218, 192, 144' : i % 3 === 1 ? '156, 126, 84' : '188, 158, 112';
      g.addColorStop(0, `rgba(${col}, 0.38)`);
      g.addColorStop(1, `rgba(${col}, 0)`);
      ctx.save(); ctx.translate(gx, gy); ctx.scale(1, ry / rx);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Subtle weathered stone flagstones buried partially beneath wind-blown sand
    ctx.strokeStyle = 'rgba(92, 68, 38, 0.16)';
    ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 96) {
      const shift = ((y / 96) % 2) * 48;
      for (let x = -48; x < w + 48; x += 96) {
        if (Math.random() < 0.35) continue; // Sand covers some stones naturally!
        const s = (Math.random() - 0.5) * 18;
        ctx.fillStyle = `rgba(${190 + s}, ${162 + s}, ${118 + s}, 0.36)`;
        ctx.fillRect(x + shift + 4, y + 4, 88, 88);
        ctx.strokeRect(x + shift + 2, y + 2, 92, 92);
        ghCtx.fillStyle = '#c4c4c4';
        ghCtx.fillRect((x + shift + 4) / 4, (y + 4) / 4, 22, 22);
      }
    }

    // Fine pebbles, sand ripples & dirt specks
    for (let i = 0; i < 18000; i++) {
      const px = Math.random() * w, py = Math.random() * h;
      const bright = Math.random() > 0.52;
      ctx.fillStyle = bright ? 'rgba(255,244,218,0.22)' : 'rgba(72,50,24,0.22)';
      ctx.fillRect(px, py, 2, 2);
      if (i < 4500) {
        ghCtx.fillStyle = bright ? '#e0e0e0' : '#404040';
        ghCtx.fillRect(px / 4, py / 4, 1.5, 1.5);
      }
    }
  }, 7, 7);

  const groundNormal = heightCanvasToNormalTex(gHeightCanvas, 2.2, 7, 7);

  // ===== 3. WEATHERED WOODEN CRATE + NORMAL MAP =====
  const cHeightCanvas = document.createElement('canvas');
  cHeightCanvas.width = 256; cHeightCanvas.height = 256;
  const chCtx = cHeightCanvas.getContext('2d');
  chCtx.fillStyle = '#909090'; chCtx.fillRect(0, 0, 256, 256);

  const crateTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#966b3f';
    ctx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 56) {
      const tone = (Math.random() - 0.5) * 18;
      ctx.fillStyle = `rgb(${148 + tone}, ${106 + tone * 0.8}, ${64 + tone * 0.5})`;
      ctx.fillRect(0, y, w, 56);
      for (let g = 0; g < 30; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(48, 28, 10, 0.13)' : 'rgba(220, 184, 134, 0.08)';
        ctx.fillRect(0, y + Math.random() * 54, w, 1 + Math.random() * 2);
      }
      ctx.strokeStyle = 'rgba(32, 18, 6, 0.68)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      chCtx.strokeStyle = '#202020'; chCtx.lineWidth = 2;
      chCtx.beginPath(); chCtx.moveTo(0, y / 2); chCtx.lineTo(256, y / 2); chCtx.stroke();
    }

    ctx.strokeStyle = '#6c4724'; ctx.lineWidth = 48; ctx.strokeRect(24, 24, w - 48, h - 48);
    chCtx.strokeStyle = '#ebebeb'; chCtx.lineWidth = 24; chCtx.strokeRect(12, 12, 232, 232);

    ctx.strokeStyle = '#785028'; ctx.lineWidth = 36;
    ctx.beginPath(); ctx.moveTo(48, h - 48); ctx.lineTo(w - 48, 48); ctx.stroke();
    chCtx.strokeStyle = '#dcdcdc'; chCtx.lineWidth = 18;
    chCtx.beginPath(); chCtx.moveTo(24, 232); chCtx.lineTo(232, 24); chCtx.stroke();

    ctx.strokeStyle = 'rgba(24, 12, 4, 0.78)'; ctx.lineWidth = 6; ctx.strokeRect(48, 48, w - 96, h - 96);

    ctx.fillStyle = 'rgba(26, 20, 14, 0.48)';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('7.62 NATO', 82, 108);
    ctx.fillText('MIL-SPEC', 82, h - 78);

    ctx.fillStyle = '#3a4148';
    for (const [cx, cy] of [[0, 0], [w - 52, 0], [0, h - 52], [w - 52, h - 52]]) {
      ctx.fillRect(cx, cy, 52, 52);
      ctx.fillStyle = '#1b1f24';
      ctx.beginPath(); ctx.arc(cx + 26, cy + 26, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a4148';
    }

    const grad = ctx.createLinearGradient(0, h * 0.72, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(22,14,6,0.48)');
    ctx.fillStyle = grad; ctx.fillRect(0, h * 0.72, w, h * 0.28);
  });
  const crateNormal = heightCanvasToNormalTex(cHeightCanvas, 2.5);

  // ===== 4. CORRUGATED STEEL MID DOORS + NORMAL MAP =====
  const dHeightCanvas = document.createElement('canvas');
  dHeightCanvas.width = 256; dHeightCanvas.height = 256;
  const dhCtx = dHeightCanvas.getContext('2d');
  dhCtx.fillStyle = '#808080'; dhCtx.fillRect(0, 0, 256, 256);

  const doorTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4c6052';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x, 0, 10, h);
      ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.fillRect(x + 22, 0, 10, h);
      dhCtx.fillStyle = '#dcdcdc'; dhCtx.fillRect(x / 2, 0, 6, 256);
      dhCtx.fillStyle = '#383838'; dhCtx.fillRect(x / 2 + 10, 0, 6, 256);
    }
    ctx.fillStyle = '#314036';
    for (const by of [54, h / 2 - 18, h - 90]) {
      ctx.fillRect(0, by, w, 36);
      dhCtx.fillStyle = '#f0f0f0'; dhCtx.fillRect(0, by / 2, 256, 18);
      ctx.fillStyle = '#7b8c80';
      for (let bx = 24; bx < w; bx += 48) { ctx.beginPath(); ctx.arc(bx, by + 18, 5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#314036';
    }
    for (let i = 0; i < 1100; i++) {
      ctx.fillStyle = 'rgba(130, 64, 24, 0.18)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 10, 5);
    }
    ctx.strokeStyle = '#1f2822'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, w - 18, h - 18);
  });
  const doorNormal = heightCanvasToNormalTex(dHeightCanvas, 3.0);

  const concreteTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a89a84'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(38,30,22,0.15)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    ctx.strokeStyle = 'rgba(52,42,30,0.38)'; ctx.lineWidth = 5; ctx.strokeRect(3, 3, w - 6, h - 6);
  });

  const barrelTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b2f24'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#cca43d'; ctx.fillRect(0, 88, w, 46);
    ctx.fillStyle = '#202328'; ctx.fillRect(0, 78, w, 10); ctx.fillRect(0, 134, w, 10);
    for (let i = 0; i < 750; i++) {
      ctx.fillStyle = 'rgba(18,14,10,0.20)'; ctx.fillRect(Math.random() * w, Math.random() * h, 6, 3);
    }
  });

  // Realistic burlap sandbag texture
  const sandbagTex = makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#ad966e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(65, 50, 30, 0.25)'; ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 4) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = 'rgba(72, 54, 30, 0.14)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 4, 2);
    }
  });

  function makeSiteDecal(letter) {
    return makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(205, 38, 28, 0.85)'; ctx.lineWidth = 14; ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = 'rgba(215, 42, 30, 0.88)';
      ctx.font = 'bold 156px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(letter, w / 2, h / 2 + 8);
      ctx.font = 'bold 26px sans-serif'; ctx.fillText('BOMBSITE', w / 2, 44);
    });
  }

  const skyTex = makeCanvasTexture(1024, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#143f80');
    grad.addColorStop(0.30, '#3e80c8');
    grad.addColorStop(0.49, '#a8cce6');
    grad.addColorStop(0.55, '#edd9b8');
    grad.addColorStop(0.76, '#c7a676');
    grad.addColorStop(1.0, '#9c7b4c');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 65; i++) {
      const cx = Math.random() * w, cy = 50 + Math.random() * 175;
      const rx = 44 + Math.random() * 110, ry = 9 + Math.random() * 24;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      g.addColorStop(0, 'rgba(255, 252, 244, 0.52)');
      g.addColorStop(0.6, 'rgba(255, 248, 235, 0.20)');
      g.addColorStop(1, 'rgba(255, 248, 235, 0)');
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    const sunG = ctx.createRadialGradient(w * 0.24, h * 0.25, 6, w * 0.24, h * 0.25, 130);
    sunG.addColorStop(0, 'rgba(255, 255, 240, 1)');
    sunG.addColorStop(0.18, 'rgba(255, 244, 198, 0.82)');
    sunG.addColorStop(0.55, 'rgba(255, 224, 155, 0.24)');
    sunG.addColorStop(1, 'rgba(255, 224, 155, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(w * 0.24 - 130, h * 0.25 - 130, 260, 260);
  }, 1, 1);

  // Industrial concrete floor & yellow/black hazard shipping container textures for NUKE!
  const nukeFloorTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5c646d'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(15,20,26,0.09)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    ctx.strokeStyle = 'rgba(28, 34, 40, 0.45)'; ctx.lineWidth = 3;
    for (let i = 0; i < w; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    // Painted safety yellow stripe along seam
    ctx.fillStyle = 'rgba(230, 178, 28, 0.45)';
    ctx.fillRect(0, 124, w, 6);
  }, 10, 10);

  const nukeWallTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#8b96a3'; ctx.fillRect(0, 0, w, h);
    // Steel corrugated siding panels
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x, 0, 8, h);
      ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(x + 14, 0, 8, h);
    }
    // Iconic Nuke yellow-black hazard stripe near base!
    const hy = h - 78;
    ctx.fillStyle = '#e8b31a'; ctx.fillRect(0, hy, w, 34);
    ctx.fillStyle = '#181c22';
    for (let x = -40; x < w + 40; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, hy); ctx.lineTo(x + 22, hy); ctx.lineTo(x + 4, hy + 34); ctx.lineTo(x - 18, hy + 34);
      ctx.closePath(); ctx.fill();
    }
    const g = ctx.createLinearGradient(0, h - 44, 0, h);
    g.addColorStop(0, 'rgba(18,22,28,0.2)'); g.addColorStop(1, 'rgba(12,16,20,0.65)');
    ctx.fillStyle = g; ctx.fillRect(0, h - 44, w, 44);
  });

  const containerTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#255c8a'; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 18) {
      ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.fillRect(x, 0, 6, h);
      ctx.fillStyle = 'rgba(0,0,0,0.20)'; ctx.fillRect(x + 10, 0, 6, h);
    }
    ctx.strokeStyle = '#15344f'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.font = 'bold 26px monospace';
    ctx.fillText('NUKE-04', 28, 56);
  });

  // ===== NEW REALISTIC TEXTURES FOR ITALY, OVERPASS, HOUSES, DOORS, CHESTS & CLINIC =====
  const cobbleTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#8e8476'; ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < 12; row++) {
      const y = row * (h / 12);
      const off = (row % 2) * 26;
      for (let x = -32; x < w + 32; x += 52) {
        const s = (Math.random() - 0.5) * 34;
        ctx.fillStyle = `rgb(${156 + s}, ${146 + s * 0.92}, ${130 + s * 0.85})`;
        ctx.fillRect(x + off + 3, y + 3, 46, h / 12 - 6);
        ctx.strokeStyle = 'rgba(42,36,28,0.58)'; ctx.lineWidth = 3;
        ctx.strokeRect(x + off + 2, y + 2, 48, h / 12 - 4);
      }
    }
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,248,230,0.08)' : 'rgba(35,30,22,0.11)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
  }, 11, 11);

  const italyWallTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e2be8f'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,244,218,0.12)' : 'rgba(135,88,52,0.12)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 9, 2 + Math.random() * 5);
    }
    // Lower weathered stone wainscoting
    ctx.fillStyle = '#a89680'; ctx.fillRect(0, h - 110, w, 110);
    for (let x = 0; x < w; x += 64) {
      ctx.strokeStyle = 'rgba(65,52,38,0.45)'; ctx.lineWidth = 3;
      ctx.strokeRect(x, h - 110, 64, 55); ctx.strokeRect(x + 32, h - 55, 64, 55);
    }
  });

  const roofTileTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a84729'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 28) {
      for (let x = 0; x < w; x += 32) {
        const s = (Math.random() - 0.5) * 26;
        ctx.fillStyle = `rgb(${178 + s}, ${76 + s * 0.5}, ${44 + s * 0.4})`;
        ctx.fillRect(x + 2, y + 2, 28, 24);
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, y + 24, 32, 4);
      }
    }
  }, 4, 4);

  const parkGroundTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5f6f54'; ctx.fillRect(0, 0, w, h);
    // Natural European park tarmac + mossy stone + grass edges
    for (let i = 0; i < 9500; i++) {
      const r = Math.random();
      ctx.fillStyle = r < 0.45 ? 'rgba(72,96,54,0.22)' : r < 0.78 ? 'rgba(116,120,112,0.24)' : 'rgba(42,48,38,0.20)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 14, 4 + Math.random() * 14);
    }
    ctx.strokeStyle = 'rgba(55,60,55,0.32)'; ctx.lineWidth = 2;
    for (let i = 0; i < w; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  }, 10, 10);

  const overpassWallTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9aa1a8'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(32,38,44,0.12)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 8, 2 + Math.random() * 4);
    }
    // Concrete formwork seams & tie-rod holes
    ctx.strokeStyle = 'rgba(45,52,58,0.45)'; ctx.lineWidth = 3;
    for (let y = 0; y < h; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    for (let x = 0; x < w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    // Subtle urban olive/blue stripe
    ctx.fillStyle = 'rgba(54, 114, 152, 0.45)'; ctx.fillRect(0, h - 86, w, 24);
  });

  const houseDoorTex = makeCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6e4526'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(32,16,6,0.18)' : 'rgba(165,112,68,0.10)';
      ctx.fillRect(0, y, w, 3);
    }
    ctx.strokeStyle = '#3a210f'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
    // Recessed classic wooden panels
    ctx.strokeStyle = '#4a2b14'; ctx.lineWidth = 8;
    ctx.strokeRect(36, 38, w - 72, 180);
    ctx.strokeRect(36, 260, w - 72, 200);
    // Brass doorknob plate
    ctx.fillStyle = '#e5b84b'; ctx.fillRect(w - 46, h * 0.48, 20, 48);
    ctx.beginPath(); ctx.arc(w - 36, h * 0.51, 11, 0, Math.PI * 2); ctx.fill();
  });

  const clinicSignTex = makeCanvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
    // Iconic Red Medical Cross + Greek "ΙΑΤΡΕΙΟ" label!
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(28, 46, 54, 18); ctx.fillRect(46, 28, 18, 54);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 34px sans-serif';
    ctx.fillText('ΙΑΤΡΕΙΟ', 98, 66);
    ctx.fillStyle = '#16a34a'; ctx.font = 'bold 17px sans-serif';
    ctx.fillText('+50 HP • $300', 100, 96);
  }, 1, 1, false, true);

  const chestTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7c4c24'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 28) {
      ctx.fillStyle = 'rgba(30,15,5,0.24)'; ctx.fillRect(0, y, w, 4);
    }
    // Iron reinforced corner bands & golden lock plate
    ctx.strokeStyle = '#2b323b'; ctx.lineWidth = 22; ctx.strokeRect(11, 11, w - 22, h - 22);
    ctx.fillStyle = '#e5b84b'; ctx.fillRect(w / 2 - 22, h / 2 - 26, 44, 52);
    ctx.fillStyle = '#1f242b'; ctx.fillRect(w / 2 - 6, h / 2 - 6, 12, 20);
  });

  return {
    wallTex, wallNormal, groundTex, groundNormal, crateTex, crateNormal,
    doorTex, doorNormal, concreteTex, barrelTex, sandbagTex, skyTex,
    nukeFloorTex, nukeWallTex, containerTex,
    cobbleTex, italyWallTex, roofTileTex, parkGroundTex, overpassWallTex,
    houseDoorTex, clinicSignTex, chestTex,
    siteATex: makeSiteDecal('A'), siteBTex: makeSiteDecal('B')
  };
}

export function createWeaponSkinTextures() {
  // Real brushed gunmetal, walnut wood grain & diamond-knurled tactical grip + TRUE Normal Maps!
  const walnutH = document.createElement('canvas');
  walnutH.width = 256; walnutH.height = 256;
  const whCtx = walnutH.getContext('2d');
  whCtx.fillStyle = '#808080'; whCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    whCtx.fillStyle = y % 6 === 0 ? 'rgba(40,40,40,0.45)' : 'rgba(215,215,215,0.35)';
    whCtx.fillRect(0, y, 256, 2);
  }
  const woodNormal = heightCanvasToNormalTex(walnutH, 2.0, 2, 2);

  const metalH = document.createElement('canvas');
  metalH.width = 256; metalH.height = 256;
  const mhCtx = metalH.getContext('2d');
  mhCtx.fillStyle = '#808080'; mhCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    mhCtx.fillStyle = i % 2 === 0 ? 'rgba(215,215,215,0.22)' : 'rgba(45,45,45,0.22)';
    mhCtx.fillRect(0, (i * 17) % 256, 256, 1);
  }
  const metalNormal = heightCanvasToNormalTex(metalH, 1.4, 2, 2);

  const gripH = document.createElement('canvas');
  gripH.width = 128; gripH.height = 128;
  const ghCtx = gripH.getContext('2d');
  ghCtx.fillStyle = '#505050'; ghCtx.fillRect(0, 0, 128, 128);
  ghCtx.fillStyle = '#dcdcdc';
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      const off = ((y / 8) % 2) * 4;
      ghCtx.beginPath();
      ghCtx.moveTo(x + off, y + 1);
      ghCtx.lineTo(x + off + 3, y + 4);
      ghCtx.lineTo(x + off, y + 7);
      ghCtx.lineTo(x + off - 3, y + 4);
      ghCtx.closePath();
      ghCtx.fill();
    }
  }
  const gripNormal = heightCanvasToNormalTex(gripH, 2.8, 3, 3);

  const walnutWood = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#73411e'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const a = 0.08 + Math.sin(y * 0.14) * 0.06;
      ctx.fillStyle = y % 6 === 0 ? `rgba(38,18,6,${a})` : `rgba(175,115,62,${a * 0.7})`;
      ctx.fillRect(0, y, w, 2);
    }
  });

  const brushedMetal = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2d333b'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 750; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, (i * 23) % h, w, 1);
    }
  });

  const asiimov = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#eef2f6'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ff6a00';
    ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(w, 120); ctx.lineTo(w, 185); ctx.lineTo(0, 105); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#181c22';
    ctx.beginPath(); ctx.moveTo(0, 160); ctx.lineTo(w, 220); ctx.lineTo(w, 256); ctx.lineTo(0, 210); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff6a00'; ctx.fillRect(0, 12, w, 12);
    ctx.strokeStyle = '#181c22'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 112); ctx.lineTo(w, 192); ctx.stroke();
  });

  const dragon = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#f7c948'); g.addColorStop(0.5, '#c98a1c'); g.addColorStop(1, '#7a4b0b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(42, 22, 6, 0.55)'; ctx.lineWidth = 4;
    for (let y = 0; y < h + 32; y += 28) {
      for (let x = 0; x < w + 32; x += 32) {
        const off = ((y / 28) % 2) * 16;
        ctx.beginPath(); ctx.arc(x + off, y, 16, 0, Math.PI); ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(210, 40, 25, 0.65)';
    ctx.beginPath(); ctx.moveTo(0, 105); ctx.lineTo(w, 60); ctx.lineTo(w, 95); ctx.lineTo(0, 145); ctx.closePath(); ctx.fill();
  });

  const neon = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#00f5ff'); g.addColorStop(0.45, '#6c2bd9'); g.addColorStop(1, '#ff1e8a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)'; ctx.lineWidth = 6;
    for (let i = -128; i < w + 128; i += 44) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, h); ctx.stroke();
    }
  });

  const crimson = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.75);
    g.addColorStop(0, '#d92626'); g.addColorStop(1, '#4f0909');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(12, 10, 12, 0.82)'; ctx.lineWidth = 3;
    const cx = w * 0.45, cy = h * 0.48;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 5) {
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 240); ctx.stroke();
    }
    for (let r = 24; r < 200; r += 26) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
  });

  return { walnutWood, brushedMetal, metalNormal, gripNormal, woodNormal, asiimov, dragon, neon, crimson };
}

export function createCharacterTextures() {
  // Distinct Police / SWAT Navy-Royal Blue CT Uniform (unmistakably BLUE!)
  const ctCamo = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1d4478'; ctx.fillRect(0, 0, w, h);
    const cols = ['#16355e', '#265896', '#1b3e6e', '#2f6bb3'];
    for (let i = 0; i < 110; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.ellipse(Math.random() * w, Math.random() * h, 14 + Math.random() * 24, 9 + Math.random() * 16, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crisp police tactical blue shoulder cuff stripe
    ctx.fillStyle = 'rgba(72, 168, 255, 0.45)';
    ctx.fillRect(0, h - 24, w, 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 8) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  });

  const ctVest = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#17345c'; ctx.fillRect(0, 0, w, h);
    for (let y = 36; y < h - 24; y += 26) {
      ctx.fillStyle = '#234a7d'; ctx.fillRect(14, y, w - 28, 14);
      ctx.strokeStyle = '#0e223d'; ctx.lineWidth = 2; ctx.strokeRect(14, y, w - 28, 14);
      for (let x = 28; x < w - 28; x += 28) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 14); ctx.stroke(); }
    }
    ctx.fillStyle = '#2962a8'; ctx.fillRect(w / 2 - 42, 12, 84, 24);
    ctx.fillStyle = '#9be0ff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('POLICE CT', w / 2, 29);
  });

  // Distinct Warm Desert-Khaki / Tan-Red Terrorist Uniform (ZERO blue — unmistakable contrast!)
  const tCamo = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9e7844'; ctx.fillRect(0, 0, w, h);
    const cols = ['#856132', '#b88f54', '#754e28', '#c79c5e'];
    for (let i = 0; i < 110; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.ellipse(Math.random() * w, Math.random() * h, 14 + Math.random() * 24, 9 + Math.random() * 16, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crimson terrorist cloth cuff band for clear instant team ID
    ctx.fillStyle = 'rgba(204, 52, 38, 0.72)';
    ctx.fillRect(0, h - 24, w, 12);
  });

  const tVest = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8a5d2e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#5e3c1b';
    for (let x = 22; x < w - 30; x += 56) {
      ctx.fillRect(x, 120, 44, 90);
      ctx.strokeStyle = '#331f0d'; ctx.lineWidth = 3; ctx.strokeRect(x, 120, 44, 90);
    }
    ctx.strokeStyle = '#b83226'; ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(w - 18, h); ctx.stroke();
  });

  const shemagh = makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#ab3525'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1c1816';
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 16) if (((x + y) / 16) % 2 === 0) ctx.fillRect(x, y, 8, 8);
    }
    ctx.strokeStyle = 'rgba(255,235,215,0.22)'; ctx.lineWidth = 2;
    for (let i = 0; i < w; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
    }
  });

  function makeFaceTex(isCT) {
    return makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = isCT ? '#1c232b' : '#221f1c'; ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.46;
      const skinGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 46);
      skinGrad.addColorStop(0, '#dfa982'); skinGrad.addColorStop(0.75, '#c08b63'); skinGrad.addColorStop(1, '#855a3b');
      ctx.fillStyle = skinGrad;
      ctx.beginPath(); ctx.ellipse(cx, cy, 42, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2b1c12'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - 28, cy - 8); ctx.lineTo(cx - 8, cy - 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 8, cy - 6); ctx.lineTo(cx + 28, cy - 8); ctx.stroke();
      for (const ex of [cx - 18, cx + 18]) {
        ctx.fillStyle = '#f2ece4'; ctx.beginPath(); ctx.ellipse(ex, cy + 1, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = isCT ? '#345878' : '#4a321f'; ctx.beginPath(); ctx.arc(ex, cy + 1, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0d0d0d'; ctx.beginPath(); ctx.arc(ex, cy + 1, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(92, 55, 32, 0.35)'; ctx.fillRect(cx - 3, cy - 2, 6, 14);
    }, 1, 1, true, true);
  }

  return { ctCamo, ctVest, tCamo, tVest, shemagh, ctFace: makeFaceTex(true), tFace: makeFaceTex(false) };
}

let cachedSeaAirTex = null;
export function createSeaAirTextures() {
  if (cachedSeaAirTex) return cachedSeaAirTex;

  // 1. Photorealistic Aegean Ocean Albedo + Scrolling Wave Normal Map!
  const oceanH = document.createElement('canvas');
  oceanH.width = 256; oceanH.height = 256;
  const ohCtx = oceanH.getContext('2d');
  ohCtx.fillStyle = '#808080';
  ohCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    const rx = 14 + (i % 5) * 9;
    const ry = 4 + (i % 4) * 3;
    const g = ohCtx.createRadialGradient(x, y, 1, x, y, rx);
    const bright = (i % 2 === 0) ? 'rgba(235,235,235,0.22)' : 'rgba(30,30,30,0.22)';
    g.addColorStop(0, bright);
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ohCtx.save();
    ohCtx.translate(x, y);
    ohCtx.scale(1, ry / rx);
    ohCtx.fillStyle = g;
    ohCtx.beginPath(); ohCtx.arc(0, 0, rx, 0, Math.PI * 2); ohCtx.fill();
    ohCtx.restore();
  }
  const oceanNormal = heightCanvasToNormalTex(oceanH, 3.2, 22, 22);

  const oceanMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    // Deep realistic steel-navy warzone ocean with wind-chop troughs & silver seafoam!
    ctx.fillStyle = '#0d2638';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 360; i++) {
      const x = (i * 67) % w, y = (i * 41) % h;
      const rx = 14 + (i % 13), ry = 2.2 + (i % 3);
      ctx.fillStyle = i % 6 === 0 ? 'rgba(186, 208, 224, 0.14)' : i % 2 === 0 ? 'rgba(6, 22, 36, 0.30)' : 'rgba(22, 56, 78, 0.22)';
      for (const ox of [-w, 0, w]) {
        ctx.beginPath();
        ctx.ellipse(x + ox, y, rx, ry, 0.10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 18, 18, true, false);

  // 2. WARZONE ZERO Stormy Gritty Combat Sky Dome with Fiery Ember Horizon Glow!
  const skyMap = makeCanvasTexture(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.00, '#10141c');
    g.addColorStop(0.22, '#212936');
    g.addColorStop(0.39, '#485261');
    g.addColorStop(0.47, '#8e7463');
    g.addColorStop(0.51, '#df8442');
    g.addColorStop(0.55, '#695c5b');
    g.addColorStop(0.68, '#233447');
    g.addColorStop(1.00, '#0a1826');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Dramatic fiery sun breaking through warzone storm clouds
    const sun = ctx.createRadialGradient(w * 0.28, h * 0.44, 5, w * 0.28, h * 0.44, 110);
    sun.addColorStop(0.00, 'rgba(255, 240, 200, 1.0)');
    sun.addColorStop(0.16, 'rgba(255, 165, 72, 0.90)');
    sun.addColorStop(0.44, 'rgba(218, 88, 34, 0.36)');
    sun.addColorStop(1.00, 'rgba(180, 50, 20, 0.0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    // Brooding tactical smoke & storm cloud bands across upper sky
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 140, 75, 0.10)' : 'rgba(16, 20, 26, 0.26)';
      ctx.beginPath();
      ctx.ellipse((i * 73) % w, h * (0.14 + (i % 7) * 0.05), 48 + (i % 3) * 30, 6 + (i % 4) * 3, 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1, true, true);

  // 3. Riveted Naval Warship Steel Hull + Normal Map
  const hullH = document.createElement('canvas');
  hullH.width = 256; hullH.height = 256;
  const hhCtx = hullH.getContext('2d');
  hhCtx.fillStyle = '#909090'; hhCtx.fillRect(0, 0, 256, 256);
  hhCtx.strokeStyle = '#383838'; hhCtx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) { hhCtx.beginPath(); hhCtx.moveTo(0, y); hhCtx.lineTo(256, y); hhCtx.stroke(); }
  for (let x = 0; x < 256; x += 64) { hhCtx.beginPath(); hhCtx.moveTo(x, 0); hhCtx.lineTo(x, 256); hhCtx.stroke(); }
  hhCtx.fillStyle = '#e0e0e0';
  for (let y = 6; y < 256; y += 32) {
    for (let x = 6; x < 256; x += 16) {
      hhCtx.fillRect(x, y, 2, 2);
      hhCtx.fillRect(x, y + 20, 2, 2);
    }
  }
  const hullNormal = heightCanvasToNormalTex(hullH, 2.2, 3, 1);

  function makeHullTex(baseHex, midHex, rustTint) {
    return makeCanvasTexture(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, baseHex);
      g.addColorStop(0.75, midHex);
      g.addColorStop(1, rustTint);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Welded steel armor plates
      for (let y = 0; y < h; y += 32) {
        for (let x = 0; x < w; x += 64) {
          ctx.fillStyle = ((x + y) / 32) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
          ctx.fillRect(x, y, 64, 32);
          ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 0.5, y + 0.5, 63, 31);
        }
      }
      // Subtle weathered sea-salt & rust streaks
      for (let i = 0; i < 36; i++) {
        const sx = (i * 29) % w;
        const sg = ctx.createLinearGradient(sx, 0, sx, h);
        sg.addColorStop(0, 'rgba(130, 72, 36, 0.14)');
        sg.addColorStop(0.5, 'rgba(220, 235, 245, 0.08)');
        sg.addColorStop(1, 'rgba(90, 40, 22, 0.22)');
        ctx.fillStyle = sg;
        ctx.fillRect(sx, (i * 19) % 120, 3 + (i % 4), 48 + (i % 60));
      }
      // Hull tactical numbering / portholes
      ctx.fillStyle = 'rgba(10, 18, 28, 0.65)';
      for (let x = 22; x < w; x += 48) {
        ctx.beginPath(); ctx.arc(x, 78, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(200,220,240,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
      }
    }, 3, 1, true, false);
  }
  const hullCTMap   = makeHullTex('#506c8a', '#39526c', '#2a3c4d');
  const hullTMap    = makeHullTex('#6a5344', '#4e3c30', '#38271e');
  const hullGoldMap = makeHullTex('#33475e', '#223142', '#17222f');

  // 4. Battleship Non-Slip Deck Texture (Planking + Safety Markings)
  const deckMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#333d47'; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = x % 24 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(x, 0, 11, h);
    }
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)'; ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'; ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
    ctx.setLineDash([]);
  }, 1, 3, true, false);

  // 5. Brushed Aerospace Fighter Jet / Stealth Metallic Panels + Normal Map
  const jetH = document.createElement('canvas');
  jetH.width = 256; jetH.height = 256;
  const jhCtx = jetH.getContext('2d');
  jhCtx.fillStyle = '#8a8a8a'; jhCtx.fillRect(0, 0, 256, 256);
  jhCtx.strokeStyle = '#3c3c3c'; jhCtx.lineWidth = 2;
  for (let y = 0; y < 256; y += 42) { jhCtx.beginPath(); jhCtx.moveTo(0, y); jhCtx.lineTo(256, y); jhCtx.stroke(); }
  for (let x = 0; x < 256; x += 42) { jhCtx.beginPath(); jhCtx.moveTo(x, 0); jhCtx.lineTo(x, 256); jhCtx.stroke(); }
  const jetNormal = heightCanvasToNormalTex(jetH, 1.8, 2, 2);

  function makeJetTex(c1, c2, accent) {
    return makeCanvasTexture(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Brushed titanium grain
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
        ctx.fillRect((i * 19) % w, (i * 37) % h, 28, 1);
      }
      // Aerospace panel seams + rivets + danger chevrons
      ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = 1.5;
      for (let y = 0; y < h; y += 42) {
        for (let x = 0; x < w; x += 42) {
          ctx.strokeRect(x + 0.5, y + 0.5, 41, 41);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(x + 4, y + 4, 2, 2);
          ctx.fillRect(x + 36, y + 36, 2, 2);
        }
      }
      ctx.fillStyle = accent;
      ctx.fillRect(0, 118, w, 12);
    }, 2, 2, true, false);
  }
  const jetCTMap   = makeJetTex('#7f98b2', '#5b728a', 'rgba(56, 189, 248, 0.45)');
  const jetTMap    = makeJetTex('#8a6b55', '#5d4536', 'rgba(239, 68, 68, 0.45)');
  const stealthMap = makeJetTex('#2a323d', '#151a22', 'rgba(245, 184, 0, 0.35)');

  // 6. Weathered Airport Runway Asphalt (Tire Skid Marks, Dashed Centerline & Piano Keys!)
  const runwayMap = makeCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2a2f36'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect((i * 37) % w, (i * 83) % h, 3, 3);
    }
    // Rubber touchdown skid marks near both ends
    for (const sy of [88, 424]) {
      const sg = ctx.createRadialGradient(w / 2, sy, 8, w / 2, sy, 68);
      sg.addColorStop(0, 'rgba(10, 12, 15, 0.62)');
      sg.addColorStop(1, 'rgba(10, 12, 15, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(w / 2 - 70, sy - 70, 140, 140);
    }
    // Side white border lines
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(14, 0, 6, h);
    ctx.fillRect(w - 20, 0, 6, h);
    // Dashed centerline
    for (let y = 52; y < h - 52; y += 44) ctx.fillRect(w / 2 - 4, y, 8, 24);
    // Threshold piano keys
    for (const ty of [12, h - 42]) {
      for (let x = 28; x <= w - 42; x += 22) ctx.fillRect(x, ty, 12, 30);
    }
  }, 1, 1, true, true);

  // 7. Mediterranean Coastal Rock Cliff + Normal Map, Forest Grass, Warm Beach Sand, Corrugated Hangar
  const rockH = document.createElement('canvas');
  rockH.width = 256; rockH.height = 256;
  const rhCtx = rockH.getContext('2d');
  rhCtx.fillStyle = '#7c7c7c'; rhCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    rhCtx.fillStyle = i % 2 === 0 ? 'rgba(220,220,220,0.22)' : 'rgba(25,25,25,0.26)';
    rhCtx.beginPath();
    rhCtx.ellipse((i * 59) % 256, (i * 43) % 256, 18 + (i % 24), 8 + (i % 12), (i % 5) * 0.25, 0, Math.PI * 2);
    rhCtx.fill();
  }
  const rockNormal = heightCanvasToNormalTex(rockH, 3.0, 3, 2);

  const rockMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7e7364'; ctx.fillRect(0, 0, w, h);
    const cols = ['#6b6052', '#918674', '#5c5347', '#a69a86', '#4f483e'];
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.ellipse((i * 53) % w, (i * 37) % h, 16 + (i % 26), 7 + (i % 11), (i % 4) * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 3, 2, true, false);

  const grassMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    // Realistic gritty warzone Mediterranean dry-olive terrain & rocky earth (NO neon cartoon green!)
    ctx.fillStyle = '#4d5240'; ctx.fillRect(0, 0, w, h);
    const cols = ['#3f4434', '#5c5846', '#464d3b', '#675f4d', '#34392c'];
    for (let i = 0; i < 480; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.ellipse((i * 47) % w, (i * 71) % h, 5 + (i % 15), 3 + (i % 9), (i % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(20,22,18,0.16)' : 'rgba(195,182,152,0.10)';
      ctx.fillRect((i * 73) % w, (i * 29) % h, 3, 2);
    }
  }, 4, 4, true, false);

  const sandMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    // Weathered coastal gravel & muted shore sand
    ctx.fillStyle = '#998b73'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 620; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(225,212,188,0.18)' : 'rgba(78,66,50,0.22)';
      ctx.fillRect((i * 61) % w, (i * 89) % h, 4 + (i % 7), 2 + (i % 3));
    }
  }, 4, 4, true, false);

  // Realistic 4-lane Weathered Asphalt Highway Texture (tarmac grain + tire wear + double yellow + dashed white!)
  const roadMap = makeCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#26292e'; ctx.fillRect(0, 0, w, h);
    // Subtle dark tire-wear tracks in both lanes
    ctx.fillStyle = 'rgba(12, 14, 17, 0.34)';
    ctx.fillRect(46, 0, 26, h); ctx.fillRect(88, 0, 26, h);
    ctx.fillRect(142, 0, 26, h); ctx.fillRect(184, 0, 26, h);
    // Asphalt aggregate grain & weathered cracks
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.10)';
      ctx.fillRect((i * 37) % w, (i * 91) % h, 2, 3);
    }
    // Crisp white shoulder edge lines
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.fillRect(12, 0, 5, h); ctx.fillRect(w - 17, 0, 5, h);
    // Double yellow highway centerline
    ctx.fillStyle = '#d99a1e';
    ctx.fillRect(w / 2 - 5, 0, 3.5, h);
    ctx.fillRect(w / 2 + 1.5, 0, 3.5, h);
    // White dashed lane dividers
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    for (let y = 16; y < h; y += 64) {
      ctx.fillRect(w * 0.27, y, 4, 30);
      ctx.fillRect(w * 0.73 - 4, y, 4, 30);
    }
  }, 1, 6, true, false);

  const hangarMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#6c7a89'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 10) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, y, w, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, y + 6, w, 4);
    }
  }, 2, 2, true, false);

  // 8. Soft Frothy V-Shaped Sea Foam Ship Wake Texture!
  const wakeMap = makeCanvasTexture(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, 'rgba(240, 252, 255, 0.85)');
    g.addColorStop(0.45, 'rgba(220, 246, 255, 0.48)');
    g.addColorStop(1.0, 'rgba(200, 240, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(w * 0.42, 4);
    ctx.lineTo(w * 0.58, 4);
    ctx.lineTo(w * 0.96, h);
    ctx.lineTo(w * 0.04, h);
    ctx.closePath();
    ctx.fill();
    // Foam bubbles along V edges
    for (let i = 0; i < 65; i++) {
      const t = i / 65;
      const spread = 0.08 + t * 0.42;
      ctx.fillStyle = `rgba(255,255,255,${(1 - t) * 0.55})`;
      ctx.beginPath();
      ctx.arc(w * (0.5 + (i % 2 === 0 ? spread : -spread)), t * h, 2 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1, true, true);

  cachedSeaAirTex = {
    oceanMap, oceanNormal, skyMap,
    hullCTMap, hullTMap, hullGoldMap, hullNormal, deckMap,
    jetCTMap, jetTMap, stealthMap, jetNormal,
    runwayMap, roadMap, rockMap, rockNormal, grassMap, sandMap, hangarMap, wakeMap
  };
  return cachedSeaAirTex;
}
