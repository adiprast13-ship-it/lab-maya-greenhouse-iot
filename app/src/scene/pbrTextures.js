import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function finalizeTexture(canvas, { repeat = [1, 1], isColor = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Genuine 5-lobed serrated cordate Cucumis melo (melon) leaf texture set:
 * - RGBA albedo with crisp botanical alpha cutout
 * - Veined bump map
 */
export function createMelonLeafTextureSet() {
  const size = 512;
  const colCanvas = makeCanvas(size, size);
  const ctx = colCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const cx = size * 0.5;
  const cy = size * 0.62; // petiole junction (cordate sinus near bottom-center)

  // Construct authentic 5-lobed palmate serrated melon leaf contour
  function buildLeafPath(targetCtx) {
    const steps = 260;
    targetCtx.beginPath();
    for (let i = 0; i <= steps; i++) {
      // Angle around petiole base from -PI/2 (bottom sinus) all the way around
      const t = i / steps;
      const theta = -Math.PI * 0.5 + t * Math.PI * 2;
      // Normalized angle relative to leaf apex (+PI/2 -> top, -PI/2 -> bottom sinus)
      const rel = Math.atan2(Math.sin(theta - Math.PI * 0.5), Math.cos(theta - Math.PI * 0.5)); // [-PI, PI], 0 = apex

      // Palmate 5-lobe melon leaf envelope:
      // Main apical lobe at 0, two upper-lateral lobes at +/- 1.02 rad, two basal auricle lobes at +/- 2.02 rad, deep cordate notch at +/- PI
      const absRel = Math.abs(rel);
      const lobeApex = Math.exp(-Math.pow(absRel / 0.62, 2)) * 1.05;
      const lobeMid = Math.exp(-Math.pow((absRel - 1.08) / 0.44, 2)) * 0.86;
      const lobeBase = Math.exp(-Math.pow((absRel - 2.02) / 0.44, 2)) * 0.62;
      const baseEnvelope = 0.58 + 0.42 * Math.max(lobeApex, lobeMid, lobeBase);

      // Deep cordate sinus notch at bottom (absRel near PI)
      const sinusCut = Math.exp(-Math.pow((Math.PI - absRel) / 0.34, 2)) * 0.72;
      // Fine botanical dentate / serrated leaf margin teeth
      const serration = absRel < 2.65 ? (Math.sin(absRel * 26) * 0.022 + Math.sin(absRel * 52) * 0.008) : 0;

      const r = Math.max(0.06, (baseEnvelope - sinusCut + serration) * (size * 0.41));
      // Slight vertical stretch toward apex
      const x = cx + Math.cos(theta) * r * 1.04;
      const y = cy - Math.sin(theta) * r * 1.12;
      if (i === 0) targetCtx.moveTo(x, y);
      else targetCtx.lineTo(x, y);
    }
    targetCtx.closePath();
  }

  // Fill leaf body with natural sunlit botanical green gradient
  ctx.save();
  buildLeafPath(ctx);
  ctx.clip();

  const grad = ctx.createRadialGradient(cx, cy - 55, 18, cx, cy - 35, size * 0.52);
  grad.addColorStop(0, '#5a9b3d');
  grad.addColorStop(0.45, '#3e802c');
  grad.addColorStop(0.82, '#2d6822');
  grad.addColorStop(1, '#24541b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle organic chlorophyll mottling & leaf hairs/micro-texture
  const rand = mulberry32(4207);
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 6 + rand() * 24;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(130, 185, 76, 0.07)' : 'rgba(22, 60, 18, 0.08)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw radiating palmate primary veins + branching secondary venation
  const mainVeins = [
    { angle: Math.PI * 0.5, len: size * 0.47, width: 7.5 }, // central midrib
    { angle: Math.PI * 0.5 - 0.96, len: size * 0.39, width: 5.5 }, // right upper lobe
    { angle: Math.PI * 0.5 + 0.96, len: size * 0.39, width: 5.5 }, // left upper lobe
    { angle: Math.PI * 0.5 - 1.85, len: size * 0.27, width: 4.0 }, // right basal lobe
    { angle: Math.PI * 0.5 + 1.85, len: size * 0.27, width: 4.0 }, // left basal lobe
  ];

  function drawVeinNetwork(targetCtx, isBump) {
    targetCtx.lineCap = 'round';
    mainVeins.forEach((v) => {
      const ex = cx + Math.cos(v.angle) * v.len;
      const ey = cy - Math.sin(v.angle) * v.len * 1.05;
      // Subtle dark vein trough outline for depth
      targetCtx.strokeStyle = isBump ? '#505050' : 'rgba(25, 58, 16, 0.45)';
      targetCtx.lineWidth = v.width + 2.5;
      targetCtx.beginPath();
      targetCtx.moveTo(cx, cy);
      targetCtx.lineTo(ex, ey);
      targetCtx.stroke();

      // Raised light-yellow-green primary vein
      targetCtx.strokeStyle = isBump ? '#dcdcdc' : '#8ac458';
      targetCtx.lineWidth = v.width;
      targetCtx.beginPath();
      targetCtx.moveTo(cx, cy);
      targetCtx.lineTo(ex, ey);
      targetCtx.stroke();

      // Secondary branching lateral veins
      const branches = v.width > 6 ? 7 : 5;
      for (let b = 1; b <= branches; b++) {
        const frac = 0.18 + (b / (branches + 1)) * 0.72;
        const bx = cx + (ex - cx) * frac;
        const by = cy + (ey - cy) * frac;
        const bLen = v.len * (0.34 - frac * 0.22);
        [-1, 1].forEach((side) => {
          const bAng = v.angle + side * (0.58 + (rand() - 0.5) * 0.14);
          const tx = bx + Math.cos(bAng) * bLen;
          const ty = by - Math.sin(bAng) * bLen;
          const mx = (bx + tx) * 0.5 + Math.cos(v.angle) * 8;
          const my = (by + ty) * 0.5 - Math.sin(v.angle) * 8;
          targetCtx.strokeStyle = isBump ? '#b8b8b8' : 'rgba(136, 194, 84, 0.72)';
          targetCtx.lineWidth = Math.max(1.2, v.width * (0.42 - frac * 0.18));
          targetCtx.beginPath();
          targetCtx.moveTo(bx, by);
          targetCtx.quadraticCurveTo(mx, my, tx, ty);
          targetCtx.stroke();
        });
      }
    });
  }

  drawVeinNetwork(ctx, false);

  // Subtle leaf margin highlight
  buildLeafPath(ctx);
  ctx.strokeStyle = 'rgba(120, 175, 68, 0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Bump map clipped to leaf
  bCtx.save();
  buildLeafPath(bCtx);
  bCtx.clip();
  bCtx.fillStyle = '#747474';
  bCtx.fillRect(0, 0, size, size);
  drawVeinNetwork(bCtx, true);
  bCtx.restore();

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Genuine netted Indonesian rockmelon / cantaloupe (Cucumis melo var. reticulatus) PBR texture set:
 * - 10 longitudinal sage-green ribbed sutures
 * - Dense interlocking raised corky tan netting (jaring melon)
 * - Matching bump & roughness maps
 */
export function createMelonFruitTextureSet() {
  const w = 1024;
  const h = 512;
  const colCanvas = makeCanvas(w, h);
  const ctx = colCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(w, h);
  const bCtx = bumpCanvas.getContext('2d');
  const roughCanvas = makeCanvas(w, h);
  const rCtx = roughCanvas.getContext('2d');

  // Base rind gradient (slightly greener near poles, warm creamy sage-green in belly)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#5a7644');
  bg.addColorStop(0.16, '#849b63');
  bg.addColorStop(0.5, '#9bad72');
  bg.addColorStop(0.84, '#849961');
  bg.addColorStop(1, '#587143');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#5c5c5c';
  bCtx.fillRect(0, 0, w, h);

  rCtx.fillStyle = '#929292'; // base waxy skin roughness ~0.57
  rCtx.fillRect(0, 0, w, h);

  // Subtle mottled organic rind spots
  const rand = mulberry32(9183);
  for (let i = 0; i < 650; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 8 + rand() * 28;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(182, 189, 134, 0.14)' : 'rgba(72, 102, 52, 0.12)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 10 longitudinal cantaloupe suture grooves (subtle darker green recessed lines)
  const ribs = 10;
  for (let i = 0; i < ribs; i++) {
    const rx = ((i + 0.5) / ribs) * w;
    const g = ctx.createLinearGradient(rx - 18, 0, rx + 18, 0);
    g.addColorStop(0, 'rgba(65, 92, 46, 0)');
    g.addColorStop(0.5, 'rgba(58, 86, 40, 0.48)');
    g.addColorStop(1, 'rgba(65, 92, 46, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx - 18, 0, 36, h);

    const bgRib = bCtx.createLinearGradient(rx - 14, 0, rx + 14, 0);
    bgRib.addColorStop(0, 'rgba(30, 30, 30, 0)');
    bgRib.addColorStop(0.5, 'rgba(20, 20, 20, 0.7)');
    bgRib.addColorStop(1, 'rgba(30, 30, 30, 0)');
    bCtx.fillStyle = bgRib;
    bCtx.fillRect(rx - 14, 0, 28, h);
  }

  // Generate interlocking reticulated corky netting (Voronoi-like jittered grid edges, tiled seamlessly in X)
  const cols = 38;
  const rows = 20;
  const cellW = w / cols;
  const cellH = h / rows;
  const pts = [];
  for (let r = 0; r <= rows; r++) {
    const rowPts = [];
    for (let c = 0; c < cols; c++) {
      const jx = (rand() - 0.5) * cellW * 0.72;
      const jy = (rand() - 0.5) * cellH * 0.72;
      rowPts.push({
        x: c * cellW + cellW * 0.5 + jx,
        y: Math.max(4, Math.min(h - 4, r * cellH + jy)),
      });
    }
    pts.push(rowPts);
  }

  function strokeNetSegment(x1, y1, x2, y2, thickness) {
    // Wrap seamlessly across horizontal seam if needed
    const drawOn = (targetCtx, strokeStyle, width) => {
      targetCtx.strokeStyle = strokeStyle;
      targetCtx.lineWidth = width;
      targetCtx.lineCap = 'round';
      const mx = (x1 + x2) * 0.5 + (rand() - 0.5) * 6;
      const my = (y1 + y2) * 0.5 + (rand() - 0.5) * 5;
      [-w, 0, w].forEach((ox) => {
        if (Math.max(x1, x2) + ox < -20 || Math.min(x1, x2) + ox > w + 20) return;
        targetCtx.beginPath();
        targetCtx.moveTo(x1 + ox, y1);
        targetCtx.quadraticCurveTo(mx + ox, my, x2 + ox, y2);
        targetCtx.stroke();
      });
    };

    // Dark cork edge outline + warm tan raised cork ridge
    drawOn(ctx, 'rgba(116, 102, 74, 0.52)', thickness + 2.2);
    drawOn(ctx, '#cfc29f', thickness);
    drawOn(ctx, 'rgba(229, 219, 191, 0.7)', Math.max(1.1, thickness * 0.45));

    // Raised height in bump map + matte rough cork in roughness map
    drawOn(bCtx, '#d8d8d8', thickness + 0.8);
    drawOn(bCtx, '#ffffff', Math.max(1.2, thickness * 0.5));
    drawOn(rCtx, '#eaeaea', thickness + 1.4);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p = pts[r][c];
      const poleFade = Math.sin(((r + 0.5) / rows) * Math.PI); // softer netting right at poles
      if (poleFade < 0.22) continue;
      const thick = (2.1 + rand() * 1.9) * (0.65 + 0.35 * poleFade);

      // Connect to right neighbor (seamless wrap)
      const pRight = c + 1 < cols ? pts[r][c + 1] : { x: pts[r][0].x + w, y: pts[r][0].y };
      if (rand() > 0.08) strokeNetSegment(p.x, p.y, pRight.x, pRight.y, thick);

      // Connect to bottom neighbor
      const pDown = pts[r + 1][c];
      if (rand() > 0.08) strokeNetSegment(p.x, p.y, pDown.x, pDown.y, thick);

      // Occasional diagonal cross-bridge for natural cantaloupe cork lattice
      if (rand() > 0.48) {
        const pDiag = c + 1 < cols ? pts[r + 1][c + 1] : { x: pts[r + 1][0].x + w, y: pts[r + 1][0].y };
        strokeNetSegment(p.x, p.y, pDiag.x, pDiag.y, thick * 0.85);
      }
    }
  }

  // Blossom end scar at bottom pole (dark woody circle)
  const scarGrad = ctx.createRadialGradient(w * 0.5, h - 8, 2, w * 0.5, h - 8, 34);
  scarGrad.addColorStop(0, '#5a4932');
  scarGrad.addColorStop(1, 'rgba(90, 73, 50, 0)');
  ctx.fillStyle = scarGrad;
  ctx.fillRect(0, h - 26, w, 26);

  return {
    map: finalizeTexture(colCanvas, { isColor: true }),
    bumpMap: finalizeTexture(bumpCanvas, { isColor: false }),
    roughnessMap: finalizeTexture(roughCanvas, { isColor: false }),
  };
}

/**
 * 3 physically consistent soil/cocopeat cultivation media PBR sets (OBJ-002 / OBJ-003 / OBJ-004):
 * - DRY: pale dusty brown + desiccation mud cracks + perlite specks
 * - MOIST: rich dark organic humus/cocopeat granules + damp emitter zones
 * - WET: deep glossy dark espresso mud + specular waterlogged puddles
 */
export function createSoilTextureSet(band) {
  const size = 512;
  const colCanvas = makeCanvas(size, size);
  const ctx = colCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');
  const roughCanvas = makeCanvas(size, size);
  const rCtx = roughCanvas.getContext('2d');

  const palettes = {
    DRY: { base: '#8c6d4c', grainLight: '#a98965', grainDark: '#694e33', roughBase: '#f4f4f4' },
    MOIST: { base: '#513a27', grainLight: '#6b4e37', grainDark: '#362417', roughBase: '#c8c8c8' },
    WET: { base: '#2c1d13', grainLight: '#3f2b1c', grainDark: '#1b110a', roughBase: '#8a8a8a' },
  };
  const pal = palettes[band] || palettes.MOIST;

  ctx.fillStyle = pal.base;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = pal.roughBase;
  rCtx.fillRect(0, 0, size, size);

  // Identical deterministic seed across DRY/MOIST/WET so soil geometry & grains stay consistent (Bab X §10.9!)
  const rand = mulberry32(1337);

  // Organic humus patches
  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 14 + rand() * 44;
    ctx.fillStyle = rand() > 0.5 ? `${pal.grainLight}33` : `${pal.grainDark}44`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soil clods, cocopeat fibers, and fine mineral/perlite granules
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.2 + rand() * 4.2;
    const isLight = rand() > 0.45;
    ctx.fillStyle = isLight ? pal.grainLight : pal.grainDark;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = isLight ? '#b4b4b4' : '#4c4c4c';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Tiny cocopeat fibers & white perlite mineral specks (authentic greenhouse growing media)
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = band === 'WET' ? 'rgba(180, 170, 155, 0.28)' : 'rgba(225, 218, 200, 0.55)';
    ctx.fillRect(x, y, 2.2, 2.2);
  }

  // DRY: unmistakable polygonal desiccation drought cracks
  if (band === 'DRY') {
    const crackRand = mulberry32(7711);
    const nodes = [];
    const gN = 7;
    for (let gy = 0; gy <= gN; gy++) {
      for (let gx = 0; gx <= gN; gx++) {
        nodes.push({
          x: (gx / gN) * size + (crackRand() - 0.5) * 42,
          y: (gy / gN) * size + (crackRand() - 0.5) * 42,
        });
      }
    }
    ctx.lineCap = 'round';
    bCtx.lineCap = 'round';
    for (let gy = 0; gy < gN; gy++) {
      for (let gx = 0; gx < gN; gx++) {
        const idx = gy * (gN + 1) + gx;
        const a = nodes[idx];
        const b = nodes[idx + 1];
        const c = nodes[idx + gN + 1];
        [
          [a, b],
          [a, c],
        ].forEach(([p1, p2]) => {
          if (crackRand() < 0.25) return;
          const mx = (p1.x + p2.x) * 0.5 + (crackRand() - 0.5) * 14;
          const my = (p1.y + p2.y) * 0.5 + (crackRand() - 0.5) * 14;
          ctx.strokeStyle = 'rgba(58, 39, 23, 0.78)';
          ctx.lineWidth = 2.6 + crackRand() * 2.0;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.quadraticCurveTo(mx, my, p2.x, p2.y);
          ctx.stroke();

          bCtx.strokeStyle = '#141414';
          bCtx.lineWidth = 4.0;
          bCtx.beginPath();
          bCtx.moveTo(p1.x, p1.y);
          bCtx.quadraticCurveTo(mx, my, p2.x, p2.y);
          bCtx.stroke();
        });
      }
    }
  }

  // WET: dark glossy waterlogged standing-water puddles with very low roughness
  if (band === 'WET') {
    const wetRand = mulberry32(5521);
    for (let i = 0; i < 16; i++) {
      const x = wetRand() * size;
      const y = wetRand() * size;
      const rx = 28 + wetRand() * 58;
      const ry = 20 + wetRand() * 44;

      const cg = ctx.createRadialGradient(x, y, 4, x, y, rx);
      cg.addColorStop(0, 'rgba(14, 24, 26, 0.65)');
      cg.addColorStop(0.65, 'rgba(24, 22, 18, 0.42)');
      cg.addColorStop(1, 'rgba(24, 22, 18, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, wetRand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();

      // Ultra-smooth mirror-like water surface in roughness & flat bump
      const rg = rCtx.createRadialGradient(x, y, 2, x, y, rx);
      rg.addColorStop(0, '#121212'); // roughness ~0.07
      rg.addColorStop(0.7, '#262626');
      rg.addColorStop(1, 'rgba(138, 138, 138, 0)');
      rCtx.fillStyle = rg;
      rCtx.beginPath();
      rCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      rCtx.fill();

      bCtx.fillStyle = 'rgba(128, 128, 128, 0.72)';
      bCtx.beginPath();
      bCtx.ellipse(x, y, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  return {
    map: finalizeTexture(colCanvas, { repeat: [1.5, 4.5], isColor: true }),
    bumpMap: finalizeTexture(bumpCanvas, { repeat: [1.5, 4.5], isColor: false }),
    roughnessMap: finalizeTexture(roughCanvas, { repeat: [1.5, 4.5], isColor: false }),
  };
}

/**
 * Brushed concrete greenhouse floor with expansion joints & natural aggregate speckle
 */
export function createConcreteFloorTextureSet() {
  const size = 512;
  const colCanvas = makeCanvas(size, size);
  const ctx = colCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#cfd6d0';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = mulberry32(3141);
  // Subtle concrete troweling variation
  for (let i = 0; i < 220; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 52;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(235, 240, 236, 0.14)' : 'rgba(155, 165, 158, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 2000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 2;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(250, 252, 250, 0.25)' : 'rgba(120, 130, 125, 0.22)';
    ctx.fillRect(x, y, s, s);
    bCtx.fillStyle = rand() > 0.5 ? '#969696' : '#6c6c6c';
    bCtx.fillRect(x, y, s, s);
  }

  // Expansion joint tile grooves (2x2 slabs per tile)
  ctx.strokeStyle = 'rgba(110, 122, 118, 0.52)';
  ctx.lineWidth = 3;
  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 4;
  [0, size * 0.5].forEach((pos) => {
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(pos, 0);
    bCtx.lineTo(pos, size);
    bCtx.moveTo(0, pos);
    bCtx.lineTo(size, pos);
    bCtx.stroke();
  });

  return {
    map: finalizeTexture(colCanvas, { repeat: [4, 6], isColor: true }),
    bumpMap: finalizeTexture(bumpCanvas, { repeat: [4, 6], isColor: false }),
  };
}

/**
 * Galvanized corrugated raised-bed siding panel texture
 */
export function createRaisedBedPanelTextureSet() {
  const size = 256;
  const colCanvas = makeCanvas(size, size);
  const ctx = colCanvas.getContext('2d');
  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');

  // Horizontal galvanized corrugation bands
  const ribs = 16;
  for (let y = 0; y < size; y++) {
    const wave = Math.sin((y / size) * ribs * Math.PI * 2);
    const lum = Math.round(92 + wave * 14);
    ctx.fillStyle = `rgb(${lum - 8}, ${lum + 3}, ${lum + 6})`;
    ctx.fillRect(0, y, size, 1);

    const bLum = Math.round(128 + wave * 68);
    bCtx.fillStyle = `rgb(${bLum}, ${bLum}, ${bLum})`;
    bCtx.fillRect(0, y, size, 1);
  }

  // Subtle metallic zinc spangle
  const rand = mulberry32(8822);
  for (let i = 0; i < 600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(210, 224, 226, 0.14)' : 'rgba(42, 56, 60, 0.14)';
    ctx.fillRect(x, y, 2 + rand() * 4, 2 + rand() * 3);
  }

  return {
    map: finalizeTexture(colCanvas, { repeat: [6, 1], isColor: true }),
    bumpMap: finalizeTexture(bumpCanvas, { repeat: [6, 1], isColor: false }),
  };
}

/**
 * Natural Indonesian bright morning sky + garden horizon equirectangular texture
 * Used for both visual sky dome and PMREM PBR reflections
 */
export function createMorningSkyTexture() {
  const w = 1024;
  const h = 512;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0.0, '#8ec2de'); // clear soft tropical morning sky zenith
  g.addColorStop(0.32, '#c5e2ea'); // pale sunlit blue-mint
  g.addColorStop(0.49, '#e9f2e6'); // bright diffused greenhouse daylight horizon
  g.addColorStop(0.51, '#c5d7bd'); // distant schoolyard trees haze
  g.addColorStop(0.62, '#8da883'); // tropical greenery horizon
  g.addColorStop(1.0, '#6b7e68'); // lower ground bounce
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Soft sunlit cirrus clouds in upper sky
  const rand = mulberry32(2026);
  for (let i = 0; i < 28; i++) {
    const cx = rand() * w;
    const cy = 50 + rand() * 145;
    const rx = 55 + rand() * 115;
    const ry = 10 + rand() * 24;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(0, 'rgba(255, 255, 252, 0.45)');
    cg.addColorStop(1, 'rgba(255, 255, 252, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft warm morning sun glow
  const sunX = w * 0.22;
  const sunY = h * 0.28;
  const sun = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 130);
  sun.addColorStop(0, 'rgba(255, 253, 236, 0.95)');
  sun.addColorStop(0.25, 'rgba(255, 248, 214, 0.42)');
  sun.addColorStop(1, 'rgba(255, 248, 214, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
  ctx.fill();

  // Subtle distant tropical school garden treeline silhouette along horizon (soft layered natural haze)
  const layers = [
    { color: 'rgba(130, 158, 126, 0.35)', yBase: 0.49, amp: 14, freq: 0.014 },
    { color: 'rgba(104, 136, 98, 0.48)', yBase: 0.505, amp: 9, freq: 0.032 },
    { color: 'rgba(84, 118, 78, 0.52)', yBase: 0.518, amp: 6, freq: 0.068 },
  ];
  layers.forEach((ly, li) => {
    ctx.fillStyle = ly.color;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.56);
    for (let x = 0; x <= w; x += 6) {
      const n =
        Math.sin(x * ly.freq + li * 2.1) * ly.amp +
        Math.cos(x * ly.freq * 2.3 + li) * (ly.amp * 0.45) +
        Math.sin(x * ly.freq * 4.7) * (ly.amp * 0.22);
      ctx.lineTo(x, h * ly.yBase - Math.abs(n) * 0.72);
    }
    ctx.lineTo(w, h * 0.56);
    ctx.closePath();
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Natural Indonesian schoolyard grass/turf texture for clean exterior courtyard apron
 */
export function createGrassGroundTexture() {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#7b9969';
  ctx.fillRect(0, 0, size, size);

  const rand = mulberry32(6042);
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 16 + rand() * 48;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(146, 174, 118, 0.18)' : 'rgba(84, 114, 68, 0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.strokeStyle = rand() > 0.45 ? 'rgba(98, 134, 76, 0.5)' : 'rgba(155, 184, 122, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 4, y - 4 - rand() * 6);
    ctx.stroke();
  }
  return finalizeTexture(canvas, { repeat: [18, 18], isColor: true });
}

export function createAllPBRTextures() {
  return {
    leaf: createMelonLeafTextureSet(),
    melon: createMelonFruitTextureSet(),
    soil: {
      DRY: createSoilTextureSet('DRY'),
      MOIST: createSoilTextureSet('MOIST'),
      WET: createSoilTextureSet('WET'),
    },
    concrete: createConcreteFloorTextureSet(),
    raisedBed: createRaisedBedPanelTextureSet(),
    grass: createGrassGroundTexture(),
    sky: createMorningSkyTexture(),
  };
}
