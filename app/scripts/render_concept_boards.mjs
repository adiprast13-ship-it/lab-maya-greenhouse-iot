import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const OUT_DIR = path.resolve('../docs/production/concepts');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Identical camera rig shared across all 3 visual previews for apples-to-apples comparison
const SHARED_CAMERAS = {
  exterior: { pos: [8.0, 5.0, 11.0], look: [0.0, 1.5, -3.9], fov: 37 },
  interior: { pos: [0.55, 1.62, -1.55], look: [-0.75, 0.85, -5.2], fov: 54 },
};

// All 3 visual options comply with Blueprint v1.0 Bab VIII §8.1 & Bab X §10.1 (no neon / no cyberpunk)
const CONCEPTS = [
  {
    id: 'B',
    shortTitle: 'Opsi B: Daylight Agritech Conservatory ★',
    file: 'concept_B_daylight_conservatory.png',
    title: 'OPSI B — DAYLIGHT AGRITECH CONSERVATORY (PRIORITAS MOCKUP CP02)',
    badge: 'PRIORITAS MOCKUP CP02 • SELARAS BLUEPRINT v1.0 (NATURAL DAYLIGHT)',
    subtitle: 'Tampak luar 3/4 kaca pagi transparan + melon samar + START merah glassy • Tampak dalam Bed A, sakelar manual (State 0), slot foreground Sensor A & jalur selang',
    bgHex: '#CBE4E0',
    fogHex: '#CBE4E0',
    pedestalHex: '#92B2AC',
    floorHex: '#DCE8E4',
    aisleHex: '#B8CCC6',
    frameHex: '#354A50',
    glassHex: '#F2FCFA',
    glassOpacity: 0.30,
    edgeHex: '#447F7A',
    soilHex: '#5A3F2B',
    leafHex: '#3F9145',
    melonHex: '#9AC358',
    hoseHex: '#0284C7',
    wireHex: '#D97706',
    ambientHex: '#FFFDF7',
    ambientInt: 1.18,
    keyHex: '#FFF6D8',
    keyInt: 1.55,
    interiorGlowHex: '#FFF3C4',
    interiorGlowInt: 0.9,
    headerBg: 'rgba(13, 35, 41, 0.95)',
    cardBg: 'rgba(13, 35, 41, 0.92)',
    textColor: '#F7FAFA',
    mutedColor: '#CBE3DF',
    swatches: ['#CBE4E0', '#354A50', '#3F9145', '#0284C7', '#B91C2E'],
    notes: [
      'Patuh penuh Bab VIII & X: natural diffused morning daylight, tanpa efek neon/cyberpunk',
      'State 0 konvensional bersih (tanaman, tangki, pompa, selang, sakelar manual); Sensor A & kotak kontrol dipisah sebagai layer foreground Misi 2',
      'HUD & label memakai alas gelap-kontras agar tetap lolos WCAG AA pada proyektor & layar 360px',
    ],
  },
  {
    id: 'A',
    shortTitle: 'Opsi A: Warm Tropical Shadehouse (Teal)',
    file: 'concept_A_teal_glass_lab.png',
    title: 'OPSI A — WARM TROPICAL SHADEHOUSE / TEAL GLASS LAB',
    badge: 'PEMBANDING A • SELARAS BLUEPRINT v1.0 (TEDUH SORE TROPIS)',
    subtitle: 'Evolusi baseline teduh tropis tanpa neon • Sudut kamera identik untuk perbandingan adil',
    bgHex: '#0D2227',
    fogHex: '#0D2227',
    pedestalHex: '#153137',
    floorHex: '#1C3B41',
    aisleHex: '#254B52',
    frameHex: '#2C3D42',
    glassHex: '#76D5CB',
    glassOpacity: 0.24,
    edgeHex: '#6AB8B0',
    soilHex: '#4E3A2A',
    leafHex: '#548C4D',
    melonHex: '#8EB368',
    hoseHex: '#1FA69A',
    wireHex: '#D97706',
    ambientHex: '#D9F5F2',
    ambientInt: 0.98,
    keyHex: '#FFF7E8',
    keyInt: 1.35,
    interiorGlowHex: '#FFE1A8',
    interiorGlowInt: 1.4,
    headerBg: 'rgba(9, 26, 30, 0.95)',
    cardBg: 'rgba(9, 26, 30, 0.92)',
    textColor: '#F7FAFA',
    mutedColor: '#B8DBD7',
    swatches: ['#0D2227', '#76D5CB', '#2C3D42', '#FFE1A8', '#B91C2E'],
    notes: [
      'Suasana teduh sore dengan kontras teks proyektor >15:1 dan migrasi paling ringan dari baseline',
      'Memisahkan layer State 0 (selang & sakelar manual) dari slot foreground Sensor A/ESP32',
      'Catatan Blueprint Bab VIII: lebih gelap dari acuan natural morning daylight, kuat untuk kelas proyektor',
    ],
  },
  {
    id: 'D',
    shortTitle: 'Opsi D: Bright School Practical Lab',
    file: 'concept_D_bright_school_lab.png',
    title: 'OPSI D — BRIGHT SCHOOL PRACTICAL GREENHOUSE (PENGGANTI OPSI C NON-NEON)',
    badge: 'PEMBANDING D • PENGGANTI OPSI C AGAR PATUH BAB VIII & X (NO NEON/CYBERPUNK)',
    subtitle: 'Suasana siang cerah praktik sekolah Indonesia • Beton bersih, rangka galvanis terang, tanpa neon',
    bgHex: '#DDE7DC',
    fogHex: '#DDE7DC',
    pedestalHex: '#AAB7AA',
    floorHex: '#D3D9D4',
    aisleHex: '#BEC6C0',
    frameHex: '#506066',
    glassHex: '#FAFDFB',
    glassOpacity: 0.27,
    edgeHex: '#64857E',
    soilHex: '#5D4532',
    leafHex: '#438A42',
    melonHex: '#92B854',
    hoseHex: '#1D6FA5',
    wireHex: '#C2670A',
    ambientHex: '#FFFFFF',
    ambientInt: 1.24,
    keyHex: '#FFF9E8',
    keyInt: 1.5,
    interiorGlowHex: '#FFFBE6',
    interiorGlowInt: 0.75,
    headerBg: 'rgba(20, 38, 34, 0.95)',
    cardBg: 'rgba(20, 38, 34, 0.92)',
    textColor: '#F7FAFA',
    mutedColor: '#D2E4DB',
    swatches: ['#DDE7DC', '#506066', '#438A42', '#1D6FA5', '#B91C2E'],
    notes: [
      'Menggantikan Opsi C (Cyber-Botanical grid neon) yang melanggar larangan neon/cyberpunk Bab VIII & X',
      'Rangka galvanis abu-terang & lantai beton sekolah sangat dekat dengan suasana praktik SMK/SMA nyata',
      'Menggunakan kamera & pemisahan layer State 0 + slot foreground yang identik dengan Opsi A & B',
    ],
  },
];

function startDevServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['--no-install', 'vite', '--host', '127.0.0.1', '--port', '5181'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timeout starting vite dev server. Output: ${output}`));
    }, 10000);
    proc.stdout.on('data', (chunk) => {
      output += chunk.toString();
      if (output.includes('5181')) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on('data', (chunk) => {
      output += chunk.toString();
    });
  });
}

const RENDER_SCENE_HELPER = `
window.__renderGreenhouseCanvas = function(THREE, denah, cfg, camCfg, mode, w, h) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false);
  renderer.setClearColor(new THREE.Color(cfg.bgHex), 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(cfg.bgHex);
  scene.fog = new THREE.FogExp2(new THREE.Color(cfg.fogHex), 0.015);

  const cam = new THREE.PerspectiveCamera(camCfg.fov, w / h, 0.1, 80);
  cam.position.set(...camCfg.pos);
  cam.lookAt(...camCfg.look);

  scene.add(new THREE.AmbientLight(new THREE.Color(cfg.ambientHex), cfg.ambientInt));
  const key = new THREE.DirectionalLight(new THREE.Color(cfg.keyHex), cfg.keyInt);
  key.position.set(7, 11, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(cfg.edgeHex), 0.6);
  rim.position.set(-8, 6, -9);
  scene.add(rim);
  const glow = new THREE.PointLight(new THREE.Color(cfg.interiorGlowHex), cfg.interiorGlowInt, 15, 1.25);
  glow.position.set(0, 2.25, -4.1);
  scene.add(glow);

  const { floor, shell, doors, beds } = denah;
  const ped = new THREE.Mesh(
    new THREE.BoxGeometry(floor.size[0] + 1.1, 0.16, floor.size[2] + 1.1),
    new THREE.MeshStandardMaterial({ color: cfg.pedestalHex, roughness: 0.8 })
  );
  ped.position.set(floor.center[0], -0.14, floor.center[2]);
  scene.add(ped);

  const fl = new THREE.Mesh(
    new THREE.BoxGeometry(...floor.size),
    new THREE.MeshStandardMaterial({ color: cfg.floorHex, roughness: 0.88 })
  );
  fl.position.set(...floor.center);
  scene.add(fl);

  const aisle = new THREE.Mesh(
    new THREE.BoxGeometry(denah.aisle.width, 0.02, floor.size[2] - 0.4),
    new THREE.MeshStandardMaterial({ color: cfg.aisleHex, roughness: 0.72 })
  );
  aisle.position.set(0, 0.055, floor.center[2]);
  scene.add(aisle);

  const frameMat = new THREE.MeshStandardMaterial({ color: cfg.frameHex, roughness: 0.45, metalness: 0.42 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: cfg.glassHex,
    transparent: true,
    opacity: cfg.glassOpacity,
    roughness: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const edgeMat = new THREE.LineBasicMaterial({ color: cfg.edgeHex, transparent: true, opacity: 0.82 });

  const hw = shell.width / 2;
  const d = shell.depth;
  const eave = shell.eave_height;
  const ridge = shell.ridge_height;
  const halfDoorW = doors.opening_width / 2;
  const doorH = doors.opening_height;

  const addPanel = (pw, ph, pos, ry = 0) => {
    const g = new THREE.PlaneGeometry(pw, ph);
    const m = new THREE.Mesh(g, glassMat);
    m.position.set(...pos);
    m.rotation.y = ry;
    scene.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat);
    e.position.copy(m.position);
    e.rotation.copy(m.rotation);
    scene.add(e);
  };

  addPanel(d, eave, [-hw, eave / 2, -d / 2], Math.PI / 2);
  addPanel(d, eave, [hw, eave / 2, -d / 2], Math.PI / 2);
  addPanel(shell.width, eave, [0, eave / 2, -d], 0);
  const sideFrontW = hw - halfDoorW;
  addPanel(sideFrontW, eave, [-halfDoorW - sideFrontW / 2, eave / 2, 0], 0);
  addPanel(sideFrontW, eave, [halfDoorW + sideFrontW / 2, eave / 2, 0], 0);
  addPanel(doors.opening_width, eave - doorH, [0, doorH + (eave - doorH) / 2, 0], 0);

  const gShape = new THREE.Shape();
  gShape.moveTo(-hw, eave);
  gShape.lineTo(0, ridge);
  gShape.lineTo(hw, eave);
  gShape.closePath();
  const gGeo = new THREE.ShapeGeometry(gShape);
  [0, -d].forEach((zp) => {
    const gm = new THREE.Mesh(gGeo, glassMat);
    gm.position.z = zp;
    scene.add(gm);
    const ge = new THREE.LineSegments(new THREE.EdgesGeometry(gGeo), edgeMat);
    ge.position.z = zp;
    scene.add(ge);
  });

  const slopeLen = Math.hypot(hw, ridge - eave);
  const slopeAngle = Math.atan2(ridge - eave, hw);
  [-1, 1].forEach((sx) => {
    const grp = new THREE.Group();
    grp.position.set(0, ridge, -d / 2);
    const rGeo = new THREE.PlaneGeometry(slopeLen, d);
    const rm = new THREE.Mesh(rGeo, glassMat);
    rm.rotation.x = -Math.PI / 2;
    rm.position.set((sx * slopeLen) / 2, 0, 0);
    grp.rotation.z = -sx * slopeAngle;
    grp.add(rm);
    const re = new THREE.LineSegments(new THREE.EdgesGeometry(rGeo), edgeMat);
    re.rotation.copy(rm.rotation);
    re.position.copy(rm.position);
    grp.add(re);
    scene.add(grp);
  });

  // Pivoted doors: closed in exterior lobby, open 95 deg in interior
  const doorDeg = mode === 'exterior' ? 0 : 95;
  const doorRad = THREE.MathUtils.degToRad(doorDeg);
  const [lw, lh, ld] = doors.leaf_size;
  [
    { pos: doors.hinges[0], dir: 1, rot: -doorRad },
    { pos: doors.hinges[1], dir: -1, rot: doorRad },
  ].forEach((dl) => {
    const piv = new THREE.Group();
    piv.position.set(...dl.pos);
    piv.rotation.y = dl.rot;
    const lf = new THREE.Mesh(new THREE.BoxGeometry(lw - 0.05, lh - 0.05, ld * 0.4), glassMat);
    lf.position.set((dl.dir * lw) / 2, lh / 2, 0);
    piv.add(lf);
    const le = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(lw, lh, ld)), edgeMat);
    le.position.copy(lf.position);
    piv.add(le);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.07), frameMat);
    handle.position.set(dl.dir * (lw - 0.09), 1.05, 0.03);
    piv.add(handle);
    scene.add(piv);
  });

  const post = 0.06;
  [[-hw, 0], [hw, 0], [-hw, -d], [hw, -d], [-halfDoorW, 0], [halfDoorW, 0]].forEach(([px, pz]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(post, eave, post), frameMat);
    b.position.set(px, eave / 2, pz);
    scene.add(b);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doors.opening_width + post, post, post), frameMat);
  lintel.position.set(0, doorH, 0);
  scene.add(lintel);

  // Beds, 6 melon trellis vines (State 0 base)
  const soilMat = new THREE.MeshStandardMaterial({ color: cfg.soilHex, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: cfg.leafHex, roughness: 0.65 });
  const melonMat = new THREE.MeshStandardMaterial({ color: cfg.melonHex, roughness: 0.5 });

  beds.forEach((bed, bi) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(...bed.size), frameMat);
    box.position.set(...bed.center);
    scene.add(box);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(bed.size[0] - 0.1, 0.08, bed.size[2] - 0.1), soilMat);
    soil.position.set(bed.center[0], bed.center[1] + bed.size[1] / 2 - 0.02, bed.center[2]);
    scene.add(soil);
    bed.trellis_centers.forEach(([tx, ty, tz], vi) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 1.85, 8), frameMat);
      pole.position.set(tx, ty + 0.92, tz);
      scene.add(pole);
      for (let l = 0; l < 4; l++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 6), leafMat);
        leaf.scale.set(1.2, 0.22, 0.9);
        leaf.position.set(tx + (l % 2 === 0 ? 0.22 : -0.22), ty + 0.48 + l * 0.34, tz);
        scene.add(leaf);
      }
      const melon = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), melonMat);
      melon.scale.set(0.95, 1.18, 0.95);
      melon.position.set(tx + (bi === 0 ? 0.18 : -0.18), ty + 0.72 + (vi % 2) * 0.24, tz + 0.1);
      scene.add(melon);
    });
  });

  // State 0 conventional equipment: Tank, Pump, Manual Switch, Irrigation Hose + Drip
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 1.28, 16),
    new THREE.MeshStandardMaterial({ color: '#38BDF8', transparent: true, opacity: 0.55 })
  );
  tank.position.set(...denah.tank);
  scene.add(tank);

  const pump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.22, 0.38, 14),
    new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.45 })
  );
  pump.position.set(denah.pump[0], denah.pump[1] + 0.19, denah.pump[2]);
  scene.add(pump);

  // Manual Switch box near Pump Station (State 0)
  const swBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.28, 0.14),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5 })
  );
  swBox.position.set(1.45, 1.12, -7.2);
  scene.add(swBox);
  const swToggle = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.08, 0.08),
    new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.4 })
  );
  swToggle.position.set(1.45, 1.12, -7.12);
  scene.add(swToggle);

  // Irrigation hose routing (State 0 base + drip branches)
  const hoseMat = new THREE.MeshStandardMaterial({ color: cfg.hoseHex, roughness: 0.38 });
  const addTube = (pts, radius = 0.036) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 10, false), hoseMat));
  };
  addTube([[2.4, 0.24, -7.8], [1.8, 0.24, -7.8], [1.25, 0.22, -7.45], [-1.25, 0.22, -7.45]], 0.042);
  addTube([[-1.25, 0.22, -7.45], [-1.25, 0.47, -7.15], [-1.25, 0.47, -4.2], [-1.25, 0.47, -1.65]], 0.038);
  addTube([[1.25, 0.22, -7.45], [1.25, 0.47, -7.15], [1.25, 0.47, -4.2], [1.25, 0.47, -1.65]], 0.038);
  [-2.0, -4.0, -6.0].forEach((tz) => {
    addTube([[-1.25, 0.47, tz], [-1.52, 0.48, tz], [-1.80, 0.45, tz]], 0.020);
  });

  // In interior mockup ONLY: render separate foreground install-preview for Sensor A & Control Box (State 1 layer preview, NOT baked into State 0 exterior!)
  if (mode === 'interior') {
    const sensorPos = new THREE.Vector3(-1.35, 0.52, -3.85);
    const probe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.018, 0.40, 10),
      new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.5, roughness: 0.25 })
    );
    probe.position.set(sensorPos.x, sensorPos.y - 0.04, sensorPos.z);
    scene.add(probe);
    const sHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.16, 0.15),
      new THREE.MeshStandardMaterial({ color: '#0EA5E9', roughness: 0.35 })
    );
    sHead.position.set(sensorPos.x, sensorPos.y + 0.20, sensorPos.z);
    scene.add(sHead);

    const ctrlPos = new THREE.Vector3(-2.35, 1.38, -4.9);
    const ctrl = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.46, 0.36),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 })
    );
    ctrl.position.copy(ctrlPos);
    scene.add(ctrl);

    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sensorPos.x, sensorPos.y + 0.24, sensorPos.z),
      new THREE.Vector3(-2.25, 0.60, -4.15),
      new THREE.Vector3(-2.35, 1.15, -4.85),
    ]);
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(wireCurve, 20, 0.018, 8, false),
        new THREE.MeshStandardMaterial({ color: cfg.wireHex, roughness: 0.4 })
      )
    );
  }

  renderer.render(scene, cam);
  return { canvas: renderer.domElement };
};
`;

async function run() {
  const server = await startDevServer();
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:5181/', { waitUntil: 'networkidle' });
    await page.addScriptTag({ content: RENDER_SCENE_HELPER });

    // 1. Render 3 Blueprint-Aligned Visual Previews (B priority, A shadehouse, D bright school lab) with IDENTICAL camera angles
    for (const c of CONCEPTS) {
      await page.evaluate(
        async ({ cfg, cams }) => {
          const THREE = await import('/node_modules/three/build/three.module.js');
          const denah = await (await fetch('/src/config/denah3d.json')).json();

          document.body.innerHTML = '';
          document.body.style.cssText = `margin:0;background:${cfg.bgHex};font-family:system-ui,-apple-system,sans-serif;overflow:hidden;`;

          const root = document.createElement('div');
          root.style.cssText = `width:1280px;height:720px;display:grid;grid-template-rows:74px 1fr 112px;background:${cfg.bgHex};color:${cfg.textColor};`;
          document.body.appendChild(root);

          const header = document.createElement('div');
          header.style.cssText = `display:flex;align-items:center;justify-content:space-between;padding:12px 24px;background:${cfg.headerBg};border-bottom:1px solid rgba(255,255,255,0.14);`;
          header.innerHTML = `
            <div>
              <div style="font-size:11px;font-weight:800;letter-spacing:.08em;color:${cfg.id === 'B' ? '#FDE68A' : cfg.edgeHex}">${cfg.badge} • KAMERA IDENTIK</div>
              <div style="font-size:18.5px;font-weight:800;margin-top:2px">${cfg.title}</div>
            </div>
            <div style="font-size:11.5px;color:${cfg.mutedColor};text-align:right;max-width:450px">${cfg.subtitle}</div>
          `;
          root.appendChild(header);

          const mid = document.createElement('div');
          mid.style.cssText = 'display:grid;grid-template-columns:1.05fr 0.95fr;gap:14px;padding:14px 24px;min-height:0;';
          root.appendChild(mid);

          const leftCard = document.createElement('div');
          leftCard.style.cssText = `display:grid;grid-template-rows:1fr 78px;border-radius:14px;overflow:hidden;border:1.5px solid ${cfg.edgeHex};background:${cfg.bgHex};`;
          const leftViewport = document.createElement('div');
          leftViewport.style.cssText = 'position:relative;min-height:0;';
          leftViewport.innerHTML = `<div style="position:absolute;top:10px;left:10px;z-index:2;padding:5px 11px;border-radius:999px;background:${cfg.cardBg};border:1px solid ${cfg.edgeHex};font-size:11px;font-weight:700;color:${cfg.textColor}">1. Tampak Luar 3/4 — State 0 Kaca Transparan &amp; Melon Samar (pos [8,5,11])</div>`;
          const leftDock = document.createElement('div');
          const isLight = cfg.id === 'B' || cfg.id === 'D';
          leftDock.style.cssText = `display:flex;align-items:center;justify-content:space-between;padding:0 18px;background:${cfg.bgHex};border-top:1px solid rgba(68,127,122,0.35);`;
          leftDock.innerHTML = `
            <span style="font-size:12px;font-weight:600;color:${isLight ? '#133138' : cfg.mutedColor}">Tombol START merah glassy teks putih di bawah diorama</span>
            <button style="min-height:48px;min-width:152px;padding:10px 28px;border:1px solid #ffa6ad;border-radius:999px;background:linear-gradient(#c13c4b 0%,#a82032 47%,#8a1123 100%);color:#fff;font:700 16px/1.2 system-ui;box-shadow:inset 0 3px 3px #ffffff26,0 5px 14px #00000066">START</button>
          `;
          leftCard.append(leftViewport, leftDock);
          mid.appendChild(leftCard);

          const rightCard = document.createElement('div');
          rightCard.style.cssText = `position:relative;border-radius:14px;overflow:hidden;border:1.5px solid ${cfg.edgeHex};background:${cfg.bgHex};`;
          rightCard.innerHTML = `<div style="position:absolute;top:10px;left:10px;z-index:3;padding:5px 11px;border-radius:999px;background:${cfg.cardBg};border:1px solid ${cfg.edgeHex};font-size:11px;font-weight:700;color:${cfg.textColor}">2. Tampak Dalam — Bed A, Selang (State 0) &amp; Layer Foreground Sensor/Kotak (State 1)</div>`;
          mid.appendChild(rightCard);

          const extRender = window.__renderGreenhouseCanvas(THREE, denah, cfg, cams.exterior, 'exterior', leftViewport.clientWidth, leftViewport.clientHeight);
          leftViewport.appendChild(extRender.canvas);

          const intRender = window.__renderGreenhouseCanvas(THREE, denah, cfg, cams.interior, 'interior', rightCard.clientWidth, rightCard.clientHeight);
          rightCard.appendChild(intRender.canvas);

          const callouts = [
            { text: 'Slot FG: Sensor A (Misi 2)', x: 28, y: 49, dot: '#38BDF8', dashed: true },
            { text: 'Bed A (State 0)', x: 18, y: 80, dot: '#4ADE80', dashed: false },
            { text: 'Jalur Selang + Drip (State 0)', x: 56, y: 74, dot: cfg.hoseHex, dashed: false },
            { text: 'Slot FG: Kotak ESP32', x: 18, y: 26, dot: '#F59E0B', dashed: true },
            { text: 'Sakelar Manual & Pompa', x: 82, y: 52, dot: '#EF4444', dashed: false },
          ];
          callouts.forEach((tag) => {
            const el = document.createElement('div');
            const borderStyle = tag.dashed ? 'dashed' : 'solid';
            el.style.cssText = `position:absolute;left:${tag.x}%;top:${tag.y}%;transform:translate(-50%,-50%);z-index:3;display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;background:${cfg.cardBg};border:1.5px ${borderStyle} ${tag.dot};color:#FFFFFF;font-size:10.5px;font-weight:700;box-shadow:0 4px 12px rgba(0,0,0,0.4);white-space:nowrap;`;
            el.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:${tag.dot}"></span><span>${tag.text}</span>`;
            rightCard.appendChild(el);
          });

          const footer = document.createElement('div');
          footer.style.cssText = `display:grid;grid-template-columns:280px 1fr;align-items:center;gap:20px;padding:10px 24px;background:${cfg.headerBg};border-top:1px solid rgba(255,255,255,0.14);`;
          const swatchesHtml = cfg.swatches
            .map(
              (hex) => `<div style="display:flex;flex-direction:column;align-items:center;gap:3px"><div style="width:38px;height:24px;border-radius:6px;background:${hex};border:1px solid rgba(255,255,255,0.45)"></div><span style="font-size:10px;font-family:monospace;color:${cfg.mutedColor}">${hex}</span></div>`
            )
            .join('');
          const notesHtml = cfg.notes.map((n) => `<li style="margin:2px 0">${n}</li>`).join('');
          footer.innerHTML = `
            <div>
              <div style="font-size:10.5px;font-weight:700;color:${cfg.edgeHex};margin-bottom:5px">PALET WARNA UTAMA</div>
              <div style="display:flex;gap:8px">${swatchesHtml}</div>
            </div>
            <ul style="margin:0;padding-left:18px;font-size:12px;line-height:1.4;color:${cfg.textColor}">${notesHtml}</ul>
          `;
          root.appendChild(footer);
        },
        { cfg: c, cams: SHARED_CAMERAS }
      );
      await page.waitForTimeout(120);
      const outPath = path.join(OUT_DIR, c.file);
      await page.screenshot({ path: outPath });
      console.log(`Rendered ${outPath}`);
    }

    // 2. Render 3-Column Same-Camera Comparison Board (B Priority vs A vs D — all Blueprint v1.0 compliant)
    await page.evaluate(
      async ({ concepts, cams }) => {
        const THREE = await import('/node_modules/three/build/three.module.js');
        const denah = await (await fetch('/src/config/denah3d.json')).json();

        document.body.innerHTML = '';
        document.body.style.cssText = 'margin:0;background:#081418;font-family:system-ui,-apple-system,sans-serif;overflow:hidden;color:#F7FAFA;';

        const root = document.createElement('div');
        root.style.cssText = 'width:1280px;height:720px;display:grid;grid-template-rows:64px 1fr;background:#081418;';
        document.body.appendChild(root);

        const head = document.createElement('div');
        head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:0 22px;background:#0D2026;border-bottom:1px solid rgba(118,213,203,0.28);';
        head.innerHTML = `
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:.08em;color:#76D5CB">GATE CP02 • PERBANDINGAN 3 PREVIEW KAMERA IDENTIK (SELARAS BLUEPRINT v1.0 — TANPA NEON/CYBERPUNK)</div>
            <div style="font-size:17.5px;font-weight:800">Tampak Luar 3/4 (+ START) &amp; Tampak Dalam (Bed A, Selang State 0, Slot Foreground Sensor)</div>
          </div>
          <div style="font-size:12px;color:#FDE68A;font-weight:700">Prioritas Mockup: Opsi B ★ • Belum Produksi Final</div>
        `;
        root.appendChild(head);

        const grid = document.createElement('div');
        grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:12px 18px 16px;min-height:0;';
        root.appendChild(grid);

        for (const cfg of concepts) {
          const col = document.createElement('div');
          const border = cfg.id === 'B' ? '2px solid #FDE68A' : '1px solid rgba(118,213,203,0.32)';
          col.style.cssText = `display:grid;grid-template-rows:36px 1fr 48px 1fr;gap:6px;padding:8px;border-radius:12px;background:#0D2026;border:${border};min-height:0;`;

          const title = document.createElement('div');
          title.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:0 4px;';
          title.innerHTML = `<strong style="font-size:13px;color:${cfg.id === 'B' ? '#FDE68A' : '#F7FAFA'}">${cfg.shortTitle}</strong><span style="font-size:10.5px;color:#B8DBD7">${cfg.bgHex}</span>`;

          const extBox = document.createElement('div');
          extBox.style.cssText = `position:relative;border-radius:8px;overflow:hidden;background:${cfg.bgHex};`;
          extBox.innerHTML = `<span style="position:absolute;top:6px;left:6px;z-index:2;padding:2px 7px;border-radius:999px;background:rgba(9,26,30,0.88);font-size:10px;font-weight:700">Luar 3/4 [8,5,11]</span>`;

          const startRow = document.createElement('div');
          startRow.style.cssText = `display:flex;align-items:center;justify-content:center;border-radius:8px;background:${cfg.bgHex};`;
          startRow.innerHTML = `<button style="height:36px;min-width:124px;border:1px solid #ffa6ad;border-radius:999px;background:linear-gradient(#c13c4b 0%,#a82032 47%,#8a1123 100%);color:#fff;font:700 13px system-ui;box-shadow:inset 0 2px 2px #ffffff26,0 3px 10px #00000055">START</button>`;

          const intBox = document.createElement('div');
          intBox.style.cssText = `position:relative;border-radius:8px;overflow:hidden;background:${cfg.bgHex};`;
          intBox.innerHTML = `<span style="position:absolute;top:6px;left:6px;z-index:2;padding:2px 7px;border-radius:999px;background:rgba(9,26,30,0.88);font-size:10px;font-weight:700">Dalam: Bed A + Selang + Slot Sensor</span>`;

          col.append(title, extBox, startRow, intBox);
          grid.appendChild(col);

          const eR = window.__renderGreenhouseCanvas(THREE, denah, cfg, cams.exterior, 'exterior', extBox.clientWidth, extBox.clientHeight);
          extBox.appendChild(eR.canvas);
          const iR = window.__renderGreenhouseCanvas(THREE, denah, cfg, cams.interior, 'interior', intBox.clientWidth, intBox.clientHeight);
          intBox.appendChild(iR.canvas);
        }
      },
      { concepts: CONCEPTS, cams: SHARED_CAMERAS }
    );
    await page.waitForTimeout(150);
    const comparePath = path.join(OUT_DIR, 'concept_ABC_same_camera_compare.png');
    await page.screenshot({ path: comparePath });
    console.log(`Rendered ${comparePath}`);

    // 3. Render Updated Master World Map (11 Blueprint Locations + State 0 vs Foreground + Exact Door-Crossing Route)
    await page.evaluate(async () => {
      document.body.innerHTML = '';
      document.body.style.cssText = 'margin:0;background:#0C1F24;font-family:system-ui,-apple-system,sans-serif;overflow:hidden;color:#F7FAFA;';

      document.body.innerHTML = `
        <div style="width:1280px;height:720px;display:grid;grid-template-rows:72px 1fr;background:#0C1F24;">
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 24px;background:#102930;border-bottom:1px solid rgba(118,213,203,0.28);">
            <div>
              <div style="font-size:11px;font-weight:800;letter-spacing:.08em;color:#FDE68A">CP02 • PETA DUNIA (11 LOKASI BLUEPRINT v1.0) &amp; RUTE KAMERA MELINTASI PINTU</div>
              <div style="font-size:18.5px;font-weight:800;margin-top:2px">Master Greenhouse (5,8 m × 8,4 m), Zona Workshop/Control Room &amp; Jaminan Nol Clipping Kaca</div>
            </div>
            <div style="font-size:12px;color:#B8DBD7;text-align:right">State 0 Konvensional + Slot Foreground Terpisah • Pintu z = 0</div>
          </div>

          <div style="display:grid;grid-template-columns:1.18fr 0.82fr;gap:16px;padding:14px 24px;">
            <div style="background:#D4E9E5;border-radius:14px;border:2px solid #447F7A;padding:10px;display:flex;flex-direction:column;">
              <svg viewBox="0 0 700 595" style="width:100%;height:100%;">
                <defs>
                  <marker id="arrowRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#B91C2E"/>
                  </marker>
                </defs>

                <!-- Annex Zone Left: Engineering Workshop (Location 7) -->
                <rect x="12" y="130" width="90" height="150" rx="6" fill="#E2EFE9" stroke="#354A50" stroke-width="2" stroke-dasharray="5,3"/>
                <text x="57" y="152" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1E3A3F">7. WORKSHOP</text>
                <text x="57" y="166" text-anchor="middle" font-size="8.5" fill="#354A50">(BG-008)</text>
                <text x="57" y="186" text-anchor="middle" font-size="8" fill="#354A50">Komponen &amp;</text>
                <text x="57" y="198" text-anchor="middle" font-size="8" fill="#354A50">Wiring (S06-S09)</text>

                <!-- Annex Zone Right: Control Room + Coding + Testing (Locations 9, 10, 11) -->
                <rect x="488" y="42" width="198" height="170" rx="6" fill="#E2EFE9" stroke="#354A50" stroke-width="2" stroke-dasharray="5,3"/>
                <text x="587" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#1E3A3F">9–11. CONTROL ROOM</text>
                <text x="587" y="79" text-anchor="middle" font-size="8.5" fill="#354A50">(BG-010 / BG-011 — Monitor FG)</text>
                <rect x="502" y="92" width="170" height="32" rx="4" fill="#FFF" stroke="#0891B2" stroke-width="1.2"/>
                <text x="587" y="112" text-anchor="middle" font-size="9" font-weight="700" fill="#0E7490">10. Coding Station (S14-S16)</text>
                <rect x="502" y="132" width="170" height="32" rx="4" fill="#FFF" stroke="#D97706" stroke-width="1.2"/>
                <text x="587" y="152" text-anchor="middle" font-size="9" font-weight="700" fill="#92400E">11. Testing Station (S19-S22)</text>
                <text x="587" y="185" text-anchor="middle" font-size="8.5" fill="#354A50">Dashboard dibangun siswa di S13</text>

                <!-- Main Greenhouse Shell -->
                <rect x="115" y="34" width="350" height="366" fill="#EDF6F3" stroke="#354A50" stroke-width="5" rx="4"/>
                <rect x="236" y="38" width="108" height="358" fill="#C4D8D2"/>
                <text x="290" y="205" text-anchor="middle" font-size="10.5" font-weight="800" fill="#29484D">2. JALUR PEJALAN</text>
                <text x="290" y="219" text-anchor="middle" font-size="9.5" fill="#29484D">lebar 1,8 m steril</text>

                <!-- 3. Bed A & 4. Bed B -->
                <rect x="140" y="88" width="76" height="268" fill="#6B4C35" stroke="#354A50" stroke-width="2.5" rx="4"/>
                <text x="178" y="344" text-anchor="middle" font-size="11" font-weight="800" fill="#FFF">3. BED A</text>

                <rect x="364" y="88" width="76" height="268" fill="#6B4C35" stroke="#354A50" stroke-width="2.5" rx="4"/>
                <text x="402" y="344" text-anchor="middle" font-size="11" font-weight="800" fill="#FFF">4. BED B*</text>

                <!-- 6 Melons -->
                <g fill="#3F9145" stroke="#1E4D22" stroke-width="1.5">
                  <circle cx="178" cy="138" r="13"/><circle cx="178" cy="222" r="13"/><circle cx="178" cy="306" r="13"/>
                  <circle cx="402" cy="138" r="13"/><circle cx="402" cy="222" r="13"/><circle cx="402" cy="306" r="13"/>
                </g>

                <!-- 5. Tank & 6. Pump Station + Manual Switch (State 0) -->
                <circle cx="432" cy="60" r="19" fill="#38BDF8" stroke="#0369A1" stroke-width="2.2"/>
                <text x="432" y="63" text-anchor="middle" font-size="8" font-weight="800" fill="#082F49">5.TANK</text>
                <rect x="372" y="48" width="32" height="24" rx="4" fill="#D97706" stroke="#78350F" stroke-width="2"/>
                <text x="388" y="63" text-anchor="middle" font-size="8" font-weight="800" fill="#FFF">6.PUMP</text>
                <rect x="344" y="48" width="22" height="22" rx="3" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.8"/>
                <text x="355" y="62" text-anchor="middle" font-size="7.5" font-weight="800" fill="#FFF">SW</text>

                <!-- Hose Network (State 0) -->
                <path d="M 413 60 L 404 60 M 372 60 L 359 60 L 359 326 M 359 74 L 221 74 L 221 326" fill="none" stroke="#0284C7" stroke-width="4.5" stroke-linejoin="round"/>
                <path d="M 221 138 L 191 138 M 221 222 L 191 222 M 221 306 L 191 306" fill="none" stroke="#0284C7" stroke-width="2.8"/>

                <!-- Foreground Install Slots (State 1 - dashed!) -->
                <rect x="200" y="206" width="18" height="18" rx="4" fill="#0EA5E9" fill-opacity="0.85" stroke="#082F49" stroke-width="2" stroke-dasharray="3,2"/>
                <rect x="117" y="156" width="22" height="34" rx="3" fill="#1E293B" stroke="#F59E0B" stroke-width="2.2" stroke-dasharray="4,2"/>
                <path d="M 200 215 Q 146 215 133 180" fill="none" stroke="#D97706" stroke-width="2.5" stroke-dasharray="4,3"/>
                <rect x="144" y="155" width="72" height="22" rx="4" fill="#FFF" fill-opacity="0.92" stroke="#D97706" stroke-width="1"/>
                <text x="180" y="169" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400E">8. Kotak ESP32</text>

                <!-- 1. Front Doorway Opening (z=0 => py=400) + Open Doors 95 deg -->
                <line x1="236" y1="400" x2="344" y2="400" stroke="#EDF6F3" stroke-width="8"/>
                <line x1="236" y1="400" x2="230" y2="452" stroke="#0D9488" stroke-width="6" stroke-linecap="round"/>
                <line x1="344" y1="400" x2="350" y2="452" stroke="#0D9488" stroke-width="6" stroke-linecap="round"/>
                <text x="180" y="432" text-anchor="end" font-size="10" font-weight="800" fill="#0F766E">1. PINTU TERBUKA 95°</text>
                <text x="180" y="445" text-anchor="end" font-size="9" fill="#0F766E">(t=480ms, sebelum crossing)</text>

                <!-- Door-Crossing Camera Route -->
                <path d="M 605 555 Q 430 538 290 510 L 290 286" fill="none" stroke="#B91C2E" stroke-width="4.5" marker-end="url(#arrowRed)"/>
                <g>
                  <circle cx="605" cy="555" r="8" fill="#B91C2E" stroke="#FFF" stroke-width="2"/>
                  <rect x="415" y="566" width="196" height="20" rx="5" fill="#FFF" stroke="#B91C2E" stroke-width="1"/>
                  <text x="513" y="580" text-anchor="middle" font-size="10" font-weight="800" fill="#881337">1. LOBBY [8, 5, 11] (t=0ms)</text>

                  <circle cx="290" cy="510" r="7" fill="#B91C2E" stroke="#FFF" stroke-width="2"/>
                  <rect x="305" y="500" width="206" height="20" rx="5" fill="#FFF" stroke="#B91C2E" stroke-width="1"/>
                  <text x="408" y="514" text-anchor="middle" font-size="10" font-weight="800" fill="#881337">2. ALIGN [0, 1.54, 3.2] (250ms)</text>

                  <circle cx="290" cy="400" r="8" fill="#10B981" stroke="#FFF" stroke-width="2"/>
                  <rect x="372" y="416" width="234" height="22" rx="5" fill="#ECFDF5" stroke="#059669" stroke-width="1.2"/>
                  <text x="489" y="431" text-anchor="middle" font-size="10" font-weight="800" fill="#065F46">3. CROSSING z=0 (700ms, pintu 95°)</text>
                  <line x1="299" y1="402" x2="372" y2="424" stroke="#059669" stroke-width="1.3" stroke-dasharray="3,2"/>

                  <circle cx="290" cy="348" r="6" fill="#B91C2E" stroke="#FFF" stroke-width="2"/>
                  <rect x="480" y="338" width="178" height="20" rx="5" fill="#FFF" stroke="#B91C2E" stroke-width="1"/>
                  <text x="569" y="352" text-anchor="middle" font-size="9.5" font-weight="700" fill="#881337">4. THROUGH z=-1.05 (850ms)</text>
                  <line x1="297" y1="348" x2="480" y2="348" stroke="#B91C2E" stroke-width="1.2" stroke-dasharray="3,2"/>

                  <circle cx="290" cy="286" r="8" fill="#B91C2E" stroke="#FFF" stroke-width="2"/>
                  <rect x="480" y="274" width="198" height="22" rx="5" fill="#FFF" stroke="#B91C2E" stroke-width="1"/>
                  <text x="579" y="289" text-anchor="middle" font-size="9.5" font-weight="800" fill="#881337">5. STOP [0, 1.54, -2.4] (1550ms)</text>
                  <line x1="299" y1="286" x2="480" y2="286" stroke="#B91C2E" stroke-width="1.2" stroke-dasharray="3,2"/>
                </g>

                <text x="115" y="22" font-size="10.5" font-weight="800" fill="#1E3A3F">BELAKANG (z = -8,4 m) • *Bed B Opsional S24</text>
              </svg>
            </div>

            <div style="display:flex;flex-direction:column;gap:11px;">
              <div style="padding:12px;border-radius:12px;background:#102930;border:1px solid rgba(118,213,203,0.3);">
                <div style="font-size:11.5px;font-weight:800;color:#76D5CB;margin-bottom:6px">11 LOKASI BLUEPRINT v1.0 (BAB III §3.2)</div>
                <ol style="margin:0;padding-left:18px;font-size:11.5px;line-height:1.45;color:#E2F1EF;columns:2;column-gap:14px;">
                  <li>Pintu masuk (z=0)</li>
                  <li>Jalur pejalan (1,8 m)</li>
                  <li>Bed A (inti)</li>
                  <li>Bed B (opsional S24)</li>
                  <li>Tangki air</li>
                  <li>Stasiun pompa + SW</li>
                  <li>Eng. Workshop</li>
                  <li>Kotak kontrol ESP32</li>
                  <li>Control Room</li>
                  <li>Coding Station</li>
                  <li>Testing Station</li>
                </ol>
              </div>

              <div style="padding:12px;border-radius:12px;background:#102930;border:1px solid rgba(118,213,203,0.3);">
                <div style="font-size:11.5px;font-weight:800;color:#FDE68A;margin-bottom:6px">PEMISAHAN LAYER WAJIB (BAB IX §9.2)</div>
                <ul style="margin:0;padding-left:16px;font-size:11.5px;line-height:1.42;color:#E2F1EF">
                  <li><strong>State 0 (Konvensional):</strong> Bed A/B, melon, media, tangki, pompa, selang, sakelar manual (SW). <em>Nol IoT terpasang!</em></li>
                  <li><strong>Layer Foreground Terpisah (garis putus-putus):</strong> Sensor A kapasitif, Kotak ESP32 + MOSFET, kabel, monitor Control Room — muncul hanya setelah dipasang siswa.</li>
                </ul>
              </div>

              <div style="padding:12px;border-radius:12px;background:#102930;border:1px solid rgba(118,213,203,0.3);font-size:11.5px;line-height:1.42;">
                <div style="font-size:11.5px;font-weight:800;color:#6EE7B7;margin-bottom:5px">JAMINAN RUTE KAMERA MELINTASI PINTU</div>
                <div>Pintu dua daun terbuka keluar <code>95° (&ge;80°)</code> pada <code>480 ms</code>, <strong>220 ms sebelum</strong> kamera melintas lurus di <code>x=0, y=1.54, z=0</code> pada <code>700 ms</code>. Reduced motion &amp; 2D: potong <code>160 ms</code> tanpa flash.</div>
              </div>

              <div style="padding:10px 12px;border-radius:12px;background:rgba(185,28,46,0.18);border:1px solid #FDA4AF;font-size:11.5px;color:#FFF1F2;">
                <strong>Gate CP02:</strong> Mockup Rp0. Produksi aset massal &amp; dashboard final menunggu persetujuan terpisah CP01 dan CP02.
              </div>
            </div>
          </div>
        </div>
      `;
    });
    await page.waitForTimeout(120);
    const mapRoutePath = path.join(OUT_DIR, 'concept_B_map_and_camera_route.png');
    await page.screenshot({ path: mapRoutePath });
    console.log(`Rendered ${mapRoutePath}`);

    await context.close();
  } finally {
    await browser.close();
    server.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
