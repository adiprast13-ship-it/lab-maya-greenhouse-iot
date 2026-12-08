import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const OUT_DIR = path.resolve('../docs/production/concepts');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Identical camera rig shared across Options A, B, and C for fair apples-to-apples comparison
const SHARED_CAMERAS = {
  exterior: { pos: [8.0, 5.0, 11.0], look: [0.0, 1.5, -3.9], fov: 37 },
  interior: { pos: [0.55, 1.62, -1.55], look: [-0.75, 0.85, -5.2], fov: 54 },
};

const CONCEPTS = [
  {
    id: 'A',
    file: 'concept_A_teal_glass_lab.png',
    title: 'OPSI A — TEAL GLASS LAB',
    badge: 'PEMBANDING A',
    subtitle: 'Diorama kaca teal gelap-hangat • Sudut kamera identik A/B/C',
    bgHex: '#091A1E',
    fogHex: '#091A1E',
    pedestalHex: '#0F272C',
    floorHex: '#163237',
    aisleHex: '#1E4349',
    frameHex: '#26343A',
    glassHex: '#76D5CB',
    glassOpacity: 0.24,
    edgeHex: '#76D5CB',
    soilHex: '#4B3828',
    leafHex: '#5C9652',
    melonHex: '#8DB668',
    hoseHex: '#2DD4BF',
    wireHex: '#38BDF8',
    ambientHex: '#D9F5F2',
    ambientInt: 0.95,
    keyHex: '#F6FFF9',
    keyInt: 1.35,
    interiorGlowHex: '#FFE1A8',
    interiorGlowInt: 1.45,
    gridHex: null,
    headerBg: 'rgba(9, 26, 30, 0.94)',
    cardBg: 'rgba(9, 26, 30, 0.92)',
    textColor: '#F7FAFA',
    mutedColor: '#B8DBD7',
    swatches: ['#091A1E', '#76D5CB', '#26343A', '#FFE1A8', '#B91C2E'],
    notes: [
      'Latar gelap kontras >15:1; nyaman untuk proyektor ruang kelas',
      'Kaca teal transparan menampilkan siluet 6 melon samar di lobi',
      'Jalur selang Bed A, Sensor A, dan kabel sinyal terlihat kontras',
    ],
  },
  {
    id: 'B',
    file: 'concept_B_daylight_conservatory.png',
    title: 'OPSI B — DAYLIGHT AGRITECH CONSERVATORY (PRIORITAS MOCKUP CP02)',
    badge: 'PRIORITAS MOCKUP CP02 • BELUM PRODUKSI FINAL',
    subtitle: 'Greenhouse kaca pagi transparan, melon samar, START merah glassy & tampak dalam Bed A + Sensor + Selang',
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
    gridHex: null,
    headerBg: 'rgba(13, 35, 41, 0.95)',
    cardBg: 'rgba(13, 35, 41, 0.92)',
    textColor: '#F7FAFA',
    mutedColor: '#CBE3DF',
    swatches: ['#CBE4E0', '#354A50', '#3F9145', '#0284C7', '#B91C2E'],
    notes: [
      'Tampak luar 3/4: kaca pagi transparan + 6 melon samar + START merah glassy teks putih',
      'Tampak dalam: Bed A, Sensor A dekat akar, kabel sinyal amber & jalur selang biru ke tiap rambatan',
      'Panel HUD & tag label memakai alas gelap-kontras agar tetap lolos WCAG AA di ruang terang',
    ],
  },
  {
    id: 'C',
    file: 'concept_C_cyber_botanical.png',
    title: 'OPSI C — CYBER-BOTANICAL BLUEPRINT STUDIO',
    badge: 'PEMBANDING C',
    subtitle: 'Latar biru malam teknis + grid presisi • Sudut kamera identik A/B/C',
    bgHex: '#06111F',
    fogHex: '#06111F',
    pedestalHex: '#0C1E33',
    floorHex: '#0F253E',
    aisleHex: '#153454',
    frameHex: '#1B2A3B',
    glassHex: '#38BDF8',
    glassOpacity: 0.20,
    edgeHex: '#38BDF8',
    soilHex: '#3D2F27',
    leafHex: '#3AA675',
    melonHex: '#7CC67E',
    hoseHex: '#22D3EE',
    wireHex: '#F59E0B',
    ambientHex: '#BAE6FD',
    ambientInt: 0.88,
    keyHex: '#E0F2FE',
    keyInt: 1.32,
    interiorGlowHex: '#F59E0B',
    interiorGlowInt: 1.3,
    gridHex: '#1D4E78',
    headerBg: 'rgba(6, 17, 31, 0.95)',
    cardBg: 'rgba(6, 17, 31, 0.92)',
    textColor: '#F0F9FF',
    mutedColor: '#93C5FD',
    swatches: ['#06111F', '#38BDF8', '#F59E0B', '#22D3EE', '#B91C2E'],
    notes: [
      'Menonjolkan konsep KKA XII: Algoritma, OOP, & telemetri IoT',
      'Pemisahan visual kabel kendali amber vs selang/telemetri cyan sangat tajam',
      'Grid lantai mempertegas koordinat fisik objek & jalur pintu',
    ],
  },
];

function startDevServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['--no-install', 'vite', '--host', '127.0.0.1', '--port', '5180'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timeout starting vite dev server. Output: ${output}`));
    }, 10000);
    proc.stdout.on('data', (chunk) => {
      output += chunk.toString();
      if (output.includes('5180')) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on('data', (chunk) => {
      output += chunk.toString();
    });
  });
}

// Browser-side helper injected cleanly via Function body
const RENDER_SCENE_HELPER = `
window.__renderGreenhouseCanvas = function(THREE, denah, cfg, camCfg, mode, w, h) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false);
  renderer.setClearColor(new THREE.Color(cfg.bgHex), 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(cfg.bgHex);
  scene.fog = new THREE.FogExp2(new THREE.Color(cfg.fogHex), 0.016);

  const cam = new THREE.PerspectiveCamera(camCfg.fov, w / h, 0.1, 80);
  cam.position.set(...camCfg.pos);
  cam.lookAt(...camCfg.look);

  scene.add(new THREE.AmbientLight(new THREE.Color(cfg.ambientHex), cfg.ambientInt));
  const key = new THREE.DirectionalLight(new THREE.Color(cfg.keyHex), cfg.keyInt);
  key.position.set(7, 11, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(cfg.edgeHex), 0.7);
  rim.position.set(-8, 6, -9);
  scene.add(rim);
  const glow = new THREE.PointLight(new THREE.Color(cfg.interiorGlowHex), cfg.interiorGlowInt, 15, 1.25);
  glow.position.set(0, 2.25, -4.1);
  scene.add(glow);

  if (cfg.gridHex) {
    const grid = new THREE.GridHelper(24, 24, new THREE.Color(cfg.edgeHex), new THREE.Color(cfg.gridHex));
    grid.position.set(0, -0.23, -4.2);
    scene.add(grid);
  }

  const { floor, shell, doors, beds } = denah;
  const ped = new THREE.Mesh(
    new THREE.BoxGeometry(floor.size[0] + 1.1, 0.16, floor.size[2] + 1.1),
    new THREE.MeshStandardMaterial({ color: cfg.pedestalHex, roughness: 0.78 })
  );
  ped.position.set(floor.center[0], -0.14, floor.center[2]);
  scene.add(ped);

  const fl = new THREE.Mesh(
    new THREE.BoxGeometry(...floor.size),
    new THREE.MeshStandardMaterial({ color: cfg.floorHex, roughness: 0.85 })
  );
  fl.position.set(...floor.center);
  scene.add(fl);

  const aisle = new THREE.Mesh(
    new THREE.BoxGeometry(denah.aisle.width, 0.02, floor.size[2] - 0.4),
    new THREE.MeshStandardMaterial({ color: cfg.aisleHex, roughness: 0.7 })
  );
  aisle.position.set(0, 0.055, floor.center[2]);
  scene.add(aisle);

  const frameMat = new THREE.MeshStandardMaterial({ color: cfg.frameHex, roughness: 0.45, metalness: 0.45 });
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

  // Structural corner & door posts
  const post = 0.06;
  [[-hw, 0], [hw, 0], [-hw, -d], [hw, -d], [-halfDoorW, 0], [halfDoorW, 0]].forEach(([px, pz]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(post, eave, post), frameMat);
    b.position.set(px, eave / 2, pz);
    scene.add(b);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doors.opening_width + post, post, post), frameMat);
  lintel.position.set(0, doorH, 0);
  scene.add(lintel);

  // Beds, 6 melon trellis vines, foliage & oval melons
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

  // Sensor A near Bed A root + visible probe stick + signal cable up to Controller
  const sensorPos = new THREE.Vector3(-1.35, 0.52, -3.85);
  const probe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.018, 0.40, 10),
    new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.5, roughness: 0.25 })
  );
  probe.position.set(sensorPos.x, sensorPos.y - 0.04, sensorPos.z);
  scene.add(probe);
  const sHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.16, 0.15),
    new THREE.MeshStandardMaterial({ color: '#0EA5E9', emissive: '#0369A1', emissiveIntensity: 0.7 })
  );
  sHead.position.set(sensorPos.x, sensorPos.y + 0.20, sensorPos.z);
  scene.add(sHead);

  // Controller on left wall
  const ctrlPos = new THREE.Vector3(-2.35, 1.38, -4.9);
  const ctrl = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.46, 0.36),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.35 })
  );
  ctrl.position.copy(ctrlPos);
  scene.add(ctrl);
  const ctrlLed = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.14),
    new THREE.MeshStandardMaterial({ color: '#34D399', emissive: '#10B981', emissiveIntensity: 0.9 })
  );
  ctrlLed.rotation.y = Math.PI / 2;
  ctrlLed.position.set(ctrlPos.x + 0.125, ctrlPos.y + 0.08, ctrlPos.z);
  scene.add(ctrlLed);

  // Signal wire (Sensor A -> Controller)
  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(sensorPos.x, sensorPos.y + 0.24, sensorPos.z),
    new THREE.Vector3(-2.25, 0.60, -4.15),
    new THREE.Vector3(-2.35, 1.15, -4.85),
  ]);
  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 20, 0.018, 8, false),
    new THREE.MeshStandardMaterial({ color: cfg.wireHex, emissive: cfg.wireHex, emissiveIntensity: 0.35 })
  );
  scene.add(wireMesh);

  // Tank & Pump at back right
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 1.28, 16),
    new THREE.MeshStandardMaterial({ color: '#38BDF8', transparent: true, opacity: 0.55 })
  );
  tank.position.set(...denah.tank);
  scene.add(tank);

  const pump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.22, 0.38, 14),
    new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#92400E', emissiveIntensity: 0.45 })
  );
  pump.position.set(denah.pump[0], denah.pump[1] + 0.19, denah.pump[2]);
  scene.add(pump);

  // Full irrigation hose network (Tank -> Pump -> Back Manifold -> Bed A & Bed B main lines + 3 Bed A drip feeders)
  const hoseMat = new THREE.MeshStandardMaterial({
    color: cfg.hoseHex,
    emissive: cfg.hoseHex,
    emissiveIntensity: cfg.id === 'B' ? 0.15 : 0.3,
    roughness: 0.35,
  });
  const addTube = (pts, radius = 0.036) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 10, false), hoseMat));
  };
  // Tank -> Pump -> Back manifold across aisle to Bed A & Bed B
  addTube([[2.4, 0.24, -7.8], [1.8, 0.24, -7.8], [1.25, 0.22, -7.45], [-1.25, 0.22, -7.45]], 0.042);
  // Main Bed A irrigation hose (clearly visible from interior camera)
  addTube([[-1.25, 0.22, -7.45], [-1.25, 0.47, -7.15], [-1.25, 0.47, -4.2], [-1.25, 0.47, -1.65]], 0.038);
  // Main Bed B irrigation hose
  addTube([[1.25, 0.22, -7.45], [1.25, 0.47, -7.15], [1.25, 0.47, -4.2], [1.25, 0.47, -1.65]], 0.038);
  // 3 Drip feeder hoses branching into Bed A melon roots
  [-2.0, -4.0, -6.0].forEach((tz) => {
    addTube([[-1.25, 0.47, tz], [-1.52, 0.48, tz], [-1.80, 0.45, tz]], 0.020);
  });

  // Dashboard display on right wall
  const dash = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.40, 0.56),
    new THREE.MeshStandardMaterial({ color: '#0F172A' })
  );
  dash.position.set(2.35, 1.38, -5.2);
  scene.add(dash);
  const dashScr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.32),
    new THREE.MeshStandardMaterial({ color: '#22D3EE', emissive: '#0891B2', emissiveIntensity: 0.85 })
  );
  dashScr.rotation.y = -Math.PI / 2;
  dashScr.position.set(2.28, 1.38, -5.2);
  scene.add(dashScr);

  renderer.render(scene, cam);

  // Project key interior anchors for crisp callouts
  const project = (vec) => {
    const v = new THREE.Vector3(...vec).project(cam);
    return { x: (v.x * 0.5 + 0.5) * 100, y: (-v.y * 0.5 + 0.5) * 100 };
  };
  return {
    canvas: renderer.domElement,
    anchors: {
      bedA: project([-1.85, 0.30, -3.0]),
      sensorA: project([-1.35, 0.84, -3.85]),
      hose: project([-1.25, 0.50, -2.85]),
      controller: project([-2.2, 1.68, -4.9]),
      pumpTank: project([2.05, 0.95, -7.8]),
    },
  };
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
    await page.goto('http://127.0.0.1:5180/', { waitUntil: 'networkidle' });
    await page.addScriptTag({ content: RENDER_SCENE_HELPER });

    // 1. Render Individual Concept Boards A, B (Priority Mockup), and C with IDENTICAL camera angles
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
              <div style="font-size:11px;font-weight:800;letter-spacing:.08em;color:${cfg.id === 'B' ? '#FDE68A' : cfg.edgeHex}">${cfg.badge} • KAMERA IDENTIK A/B/C</div>
              <div style="font-size:19px;font-weight:800;margin-top:2px">${cfg.title}</div>
            </div>
            <div style="font-size:12px;color:${cfg.mutedColor};text-align:right;max-width:440px">${cfg.subtitle}</div>
          `;
          root.appendChild(header);

          const mid = document.createElement('div');
          mid.style.cssText = 'display:grid;grid-template-columns:1.05fr 0.95fr;gap:14px;padding:14px 24px;min-height:0;';
          root.appendChild(mid);

          // Left panel: Exterior 3/4 + START red glassy button below
          const leftCard = document.createElement('div');
          leftCard.style.cssText = `display:grid;grid-template-rows:1fr 78px;border-radius:14px;overflow:hidden;border:1.5px solid ${cfg.edgeHex};background:${cfg.bgHex};`;
          const leftViewport = document.createElement('div');
          leftViewport.style.cssText = 'position:relative;min-height:0;';
          leftViewport.innerHTML = `<div style="position:absolute;top:10px;left:10px;z-index:2;padding:5px 11px;border-radius:999px;background:${cfg.cardBg};border:1px solid ${cfg.edgeHex};font-size:11.5px;font-weight:700;color:${cfg.textColor}">1. Tampak Luar 3/4 — Kaca Transparan &amp; Melon Samar (pos: [8, 5, 11])</div>`;
          const leftDock = document.createElement('div');
          leftDock.style.cssText = `display:flex;align-items:center;justify-content:space-between;padding:0 18px;background:${cfg.id === 'B' ? 'rgba(203, 228, 224, 0.95)' : cfg.bgHex};border-top:1px solid rgba(118,213,203,0.28);`;
          leftDock.innerHTML = `
            <span style="font-size:12px;font-weight:600;color:${cfg.id === 'B' ? '#133138' : cfg.mutedColor}">Tombol START merah glassy teks putih di bawah diorama</span>
            <button style="min-height:48px;min-width:152px;padding:10px 28px;border:1px solid #ffa6ad;border-radius:999px;background:linear-gradient(#c13c4b 0%,#a82032 47%,#8a1123 100%);color:#fff;font:700 16px/1.2 system-ui;box-shadow:inset 0 3px 3px #ffffff26,0 5px 14px #00000066">START</button>
          `;
          leftCard.append(leftViewport, leftDock);
          mid.appendChild(leftCard);

          // Right panel: Interior Bed A + Sensor A + Hose routing + callouts
          const rightCard = document.createElement('div');
          rightCard.style.cssText = `position:relative;border-radius:14px;overflow:hidden;border:1.5px solid ${cfg.edgeHex};background:${cfg.bgHex};`;
          rightCard.innerHTML = `<div style="position:absolute;top:10px;left:10px;z-index:3;padding:5px 11px;border-radius:999px;background:${cfg.cardBg};border:1px solid ${cfg.edgeHex};font-size:11.5px;font-weight:700;color:${cfg.textColor}">2. Tampak Dalam — Bed A, Sensor A &amp; Jalur Selang (pos: [0.55, 1.62, -1.55])</div>`;
          mid.appendChild(rightCard);

          const extRender = window.__renderGreenhouseCanvas(THREE, denah, cfg, cams.exterior, 'exterior', leftViewport.clientWidth, leftViewport.clientHeight);
          leftViewport.appendChild(extRender.canvas);

          const intRender = window.__renderGreenhouseCanvas(THREE, denah, cfg, cams.interior, 'interior', rightCard.clientWidth, rightCard.clientHeight);
          rightCard.appendChild(intRender.canvas);

          // Add clean dark-contrast callouts pointing to Bed A, Sensor A, Hose, Controller, Pump/Tank
          const callouts = [
            { text: 'Sensor A (Akar)', x: 24, y: 50, dot: '#38BDF8' },
            { text: 'Bed A (3 Melon)', x: 18, y: 79, dot: '#4ADE80' },
            { text: 'Jalur Selang + Drip', x: 54, y: 74, dot: cfg.hoseHex },
            { text: 'Pengendali', x: 16, y: 27, dot: '#34D399' },
            { text: 'Pompa & Tandon', x: 84, y: 53, dot: '#F59E0B' },
          ];
          callouts.forEach((tag) => {
            const el = document.createElement('div');
            el.style.cssText = `position:absolute;left:${tag.x}%;top:${tag.y}%;transform:translate(-50%,-50%);z-index:3;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:${cfg.cardBg};border:1.5px solid ${tag.dot};color:#FFFFFF;font-size:11px;font-weight:700;box-shadow:0 4px 12px rgba(0,0,0,0.4);white-space:nowrap;`;
            el.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:${tag.dot}"></span><span>${tag.text}</span>`;
            rightCard.appendChild(el);
          });

          // Footer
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
            <ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.4;color:${cfg.textColor}">${notesHtml}</ul>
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

    // 2. Render Side-by-Side A / B / C Same-Camera Comparison Board (1280x720)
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
            <div style="font-size:11px;font-weight:800;letter-spacing:.08em;color:#76D5CB">GATE CP02 • PERBANDINGAN KAMERA IDENTIK (A vs B vs C)</div>
            <div style="font-size:18px;font-weight:800">Tampak Luar 3/4 (+ START) &amp; Tampak Dalam (Bed A, Sensor A, Jalur Selang)</div>
          </div>
          <div style="font-size:12px;color:#FDE68A;font-weight:700">Prioritas Mockup: Opsi B (Daylight) • Belum Produksi Final</div>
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
          title.innerHTML = `<strong style="font-size:13.5px;color:${cfg.id === 'B' ? '#FDE68A' : '#F7FAFA'}">Opsi ${cfg.id}: ${cfg.id === 'A' ? 'Teal Glass Lab' : cfg.id === 'B' ? 'Daylight Conservatory ★' : 'Cyber-Botanical'}</strong><span style="font-size:10.5px;color:#B8DBD7">${cfg.bgHex}</span>`;

          const extBox = document.createElement('div');
          extBox.style.cssText = `position:relative;border-radius:8px;overflow:hidden;background:${cfg.bgHex};`;
          extBox.innerHTML = `<span style="position:absolute;top:6px;left:6px;z-index:2;padding:2px 7px;border-radius:999px;background:rgba(9,26,30,0.86);font-size:10px;font-weight:700">Luar 3/4 [8,5,11]</span>`;

          const startRow = document.createElement('div');
          startRow.style.cssText = `display:flex;align-items:center;justify-content:center;border-radius:8px;background:${cfg.bgHex};`;
          startRow.innerHTML = `<button style="height:36px;min-width:124px;border:1px solid #ffa6ad;border-radius:999px;background:linear-gradient(#c13c4b 0%,#a82032 47%,#8a1123 100%);color:#fff;font:700 13px system-ui;box-shadow:inset 0 2px 2px #ffffff26,0 3px 10px #00000055">START</button>`;

          const intBox = document.createElement('div');
          intBox.style.cssText = `position:relative;border-radius:8px;overflow:hidden;background:${cfg.bgHex};`;
          intBox.innerHTML = `<span style="position:absolute;top:6px;left:6px;z-index:2;padding:2px 7px;border-radius:999px;background:rgba(9,26,30,0.86);font-size:10px;font-weight:700">Dalam: Bed A + Sensor + Selang</span>`;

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

    // 3. Render Dedicated Top-Down Object Map + Exact Door-Crossing Camera Route Board for Option B (1280x720)
    await page.evaluate(async () => {
      document.body.innerHTML = '';
      document.body.style.cssText = 'margin:0;background:#0C1F24;font-family:system-ui,-apple-system,sans-serif;overflow:hidden;color:#F7FAFA;';

      document.body.innerHTML = `
        <div style="width:1280px;height:720px;display:grid;grid-template-rows:72px 1fr;background:#0C1F24;">
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 24px;background:#102930;border-bottom:1px solid rgba(118,213,203,0.28);">
            <div>
              <div style="font-size:11px;font-weight:800;letter-spacing:.08em;color:#FDE68A">CP02 • PETA OBJEK MASTER GREENHOUSE &amp; RUTE KAMERA MELINTASI PINTU</div>
              <div style="font-size:19px;font-weight:800;margin-top:2px">Denah Koordinat Tampak Atas (5,8 m × 8,4 m) &amp; Jaminan Nol Clipping Kaca</div>
            </div>
            <div style="font-size:12px;color:#B8DBD7;text-align:right">Sistem Right-Handed Y-Up • Pintu z = 0 • Interior -Z</div>
          </div>

          <div style="display:grid;grid-template-columns:1.15fr 0.85fr;gap:16px;padding:16px 24px;">
            <div style="background:#D4E9E5;border-radius:14px;border:2px solid #447F7A;padding:12px;display:flex;flex-direction:column;justify-content:space-between;">
              <svg viewBox="0 0 680 590" style="width:100%;height:100%;">
                <!-- Grid background -->
                <defs>
                  <marker id="arrowRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#B91C2E"/>
                  </marker>
                  <marker id="arrowBlue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7"/>
                  </marker>
                </defs>

                <!-- Greenhouse Shell: x=[-2.9..+2.9] => px [110..460] (scale 60px/m), z=[-8.4..0] => py [30..400] (scale 44px/m) -->
                <rect x="110" y="30" width="350" height="370" fill="#E8F3F0" stroke="#354A50" stroke-width="5" rx="4"/>
                <!-- Center aisle (width 1.8m = 108px: x=231..339) -->
                <rect x="231" y="34" width="108" height="362" fill="#C4D8D2"/>
                <text x="285" y="218" text-anchor="middle" font-size="11" font-weight="700" fill="#29484D">LORONG STERIL</text>
                <text x="285" y="232" text-anchor="middle" font-size="10" fill="#29484D">lebar 1,8 m</text>

                <!-- Bed A (left) & Bed B (right) -->
                <rect x="135" y="84" width="76" height="272" fill="#6B4C35" stroke="#354A50" stroke-width="2.5" rx="4"/>
                <text x="173" y="344" text-anchor="middle" font-size="12" font-weight="800" fill="#FFF">BED A</text>

                <rect x="359" y="84" width="76" height="272" fill="#6B4C35" stroke="#354A50" stroke-width="2.5" rx="4"/>
                <text x="397" y="344" text-anchor="middle" font-size="12" font-weight="800" fill="#FFF">BED B</text>

                <!-- 6 Melon plants -->
                <g fill="#3F9145" stroke="#1E4D22" stroke-width="1.5">
                  <circle cx="173" cy="135" r="14"/><circle cx="173" cy="222" r="14"/><circle cx="173" cy="308" r="14"/>
                  <circle cx="397" cy="135" r="14"/><circle cx="397" cy="222" r="14"/><circle cx="397" cy="308" r="14"/>
                </g>
                <g fill="#FFF" font-size="9" font-weight="800" text-anchor="middle">
                  <text x="173" y="138">M3</text><text x="173" y="225">M2*</text><text x="173" y="311">M1</text>
                  <text x="397" y="138">M6</text><text x="397" y="225">M5</text><text x="397" y="311">M4</text>
                </g>

                <!-- Tank & Pump (back right) -->
                <circle cx="428" cy="56" r="20" fill="#38BDF8" stroke="#0369A1" stroke-width="2.5"/>
                <text x="428" y="59" text-anchor="middle" font-size="8.2" font-weight="800" fill="#082F49">TANDON</text>
                <rect x="368" y="44" width="32" height="24" rx="4" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>
                <text x="384" y="59" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFF">PUMP</text>

                <!-- Irrigation Hose Network (Blue) -->
                <path d="M 410 56 L 400 56 M 372 56 L 354 56 L 354 328 M 354 70 L 216 70 L 216 328" fill="none" stroke="#0284C7" stroke-width="5" stroke-linejoin="round"/>
                <!-- Drip branches into Bed A -->
                <path d="M 216 135 L 188 135 M 216 222 L 188 222 M 216 308 L 188 308" fill="none" stroke="#0284C7" stroke-width="3"/>
                <text x="285" y="62" text-anchor="middle" font-size="10" font-weight="800" fill="#0369A1">Jalur Selang Utama + Drip</text>

                <!-- Sensor A & Signal Wire to Controller -->
                <rect x="197" y="206" width="18" height="18" rx="4" fill="#0EA5E9" stroke="#082F49" stroke-width="2"/>
                <text x="155" y="196" font-size="10.5" font-weight="800" fill="#082F49">Sensor A</text>
                <path d="M 197 215 Q 140 215 128 178" fill="none" stroke="#D97706" stroke-width="3" stroke-dasharray="5,3"/>
                <rect x="112" y="156" width="22" height="34" rx="3" fill="#1E293B" stroke="#10B981" stroke-width="2.5"/>
                <text x="102" y="176" text-anchor="end" font-size="10.5" font-weight="800" fill="#0F2930">Pengendali</text>

                <!-- Dashboard panel (right wall) -->
                <rect x="436" y="154" width="22" height="36" rx="3" fill="#0F172A" stroke="#22D3EE" stroke-width="2.5"/>
                <text x="468" y="176" font-size="10.5" font-weight="800" fill="#0F2930">Dasbor</text>
                <path d="M 134 166 Q 285 110 436 168" fill="none" stroke="#0891B2" stroke-width="2" stroke-dasharray="4,4"/>
                <text x="285" y="128" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0E7490">Jaringan Telemetri</text>

                <!-- Front Doorway Opening (z=0 => py=400, x=231..339) CLEAR GAP + OPEN DOORS >=95 deg -->
                <line x1="231" y1="400" x2="339" y2="400" stroke="#E8F3F0" stroke-width="8"/>
                <!-- Left Door Leaf swung open outward (+Z) 95 deg -->
                <line x1="231" y1="400" x2="225" y2="452" stroke="#0D9488" stroke-width="6" stroke-linecap="round"/>
                <path d="M 285 400 A 54 54 0 0 1 226 446" fill="none" stroke="#0D9488" stroke-width="1.5" stroke-dasharray="3,3"/>
                <!-- Right Door Leaf swung open outward (+Z) 95 deg -->
                <line x1="339" y1="400" x2="345" y2="452" stroke="#0D9488" stroke-width="6" stroke-linecap="round"/>
                <path d="M 285 400 A 54 54 0 0 0 344 446" fill="none" stroke="#0D9488" stroke-width="1.5" stroke-dasharray="3,3"/>
                <text x="172" y="434" text-anchor="end" font-size="10.5" font-weight="800" fill="#0F766E">Pintu Terbuka 95°</text>
                <text x="172" y="447" text-anchor="end" font-size="9.5" fill="#0F766E">(t=480ms, sebelum crossing!)</text>

                <!-- EXACT CAMERA ROUTE (Lobby -> Align -> Crossing z=0 -> Through -> Interior Stop) -->
                <path d="M 595 552 Q 420 535 285 510 L 285 286" fill="none" stroke="#B91C2E" stroke-width="4.5" marker-end="url(#arrowRed)"/>

                <!-- Camera Waypoints with clean high-contrast pill labels -->
                <g>
                  <circle cx="595" cy="552" r="8" fill="#B91C2E" stroke="#FFF" stroke-width="2"/>
                  <rect x="405" y="562" width="194" height="20" rx="5" fill="#FFF" fill-opacity="0.92" stroke="#B91C2E" stroke-width="1"/>
                  <text x="502" y="576" text-anchor="middle" font-size="10.5" font-weight="800" fill="#881337">1. LOBBY [8, 5, 11] (t=0ms)</text>

                  <circle cx="285" cy="510" r="7" fill="#B91C2E" stroke="#FFF" stroke-width="2"/>
                  <rect x="300" y="500" width="206" height="20" rx="5" fill="#FFF" fill-opacity="0.92" stroke="#B91C2E" stroke-width="1"/>
                  <text x="403" y="514" text-anchor="middle" font-size="10" font-weight="800" fill="#881337">2. ALIGN [0, 1.54, 3.2] (250ms)</text>

                  <circle cx="285" cy="400" r="8" fill="#10B981" stroke="#FFF" stroke-width="2"/>
                  <rect x="366" y="416" width="232" height="22" rx="5" fill="#ECFDF5" stroke="#059669" stroke-width="1.2"/>
                  <text x="482" y="431" text-anchor="middle" font-size="10.5" font-weight="800" fill="#065F46">3. CROSSING z=0 (700ms, pintu 95°)</text>
                  <line x1="294" y1="402" x2="366" y2="424" stroke="#059669" stroke-width="1.4" stroke-dasharray="3,2"/>

                  <circle cx="285" cy="348" r="6" fill="#B91C2E" stroke="#FFF" stroke-width="2"/>
                  <rect x="470" y="338" width="176" height="20" rx="5" fill="#FFF" fill-opacity="0.92" stroke="#B91C2E" stroke-width="1"/>
                  <text x="558" y="352" text-anchor="middle" font-size="10" font-weight="700" fill="#881337">4. THROUGH z=-1.05 (850ms)</text>
                  <line x1="292" y1="348" x2="470" y2="348" stroke="#B91C2E" stroke-width="1.2" stroke-dasharray="3,2"/>

                  <circle cx="285" cy="286" r="8" fill="#B91C2E" stroke="#FFF" stroke-width="2"/>
                  <rect x="470" y="274" width="196" height="22" rx="5" fill="#FFF" fill-opacity="0.92" stroke="#B91C2E" stroke-width="1"/>
                  <text x="568" y="289" text-anchor="middle" font-size="10" font-weight="800" fill="#881337">5. STOP [0, 1.54, -2.4] (1550ms)</text>
                  <line x1="294" y1="286" x2="470" y2="286" stroke="#B91C2E" stroke-width="1.2" stroke-dasharray="3,2"/>
                </g>

                <text x="110" y="20" font-size="11" font-weight="800" fill="#1E3A3F">BELAKANG (z = -8,4 m)</text>
                <text x="458" y="20" text-anchor="end" font-size="11" font-weight="800" fill="#1E3A3F">LEBAR 5,8 m</text>
              </svg>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="padding:14px;border-radius:12px;background:#102930;border:1px solid rgba(118,213,203,0.3);">
                <div style="font-size:12px;font-weight:800;color:#76D5CB;margin-bottom:8px">JADWAL LINTASAN PINTU &amp; INVARIAN KEAMANAN</div>
                <table style="width:100%;border-collapse:collapse;font-size:12px;">
                  <thead>
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.2);color:#B8DBD7;text-align:left">
                      <th style="padding:5px 4px">Tahap</th><th style="padding:5px 4px">t (ms)</th><th style="padding:5px 4px">Kamera (x,y,z)</th><th style="padding:5px 4px">Sudut Pintu</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.08)"><td style="padding:5px 4px">1. Lobby</td><td>0</td><td>(8, 5, 11)</td><td>0° (tertutup)</td></tr>
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.08)"><td style="padding:5px 4px">2. Align</td><td>250</td><td>(0, 1.54, 3.2)</td><td>~68° (membuka)</td></tr>
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.08);color:#6EE7B7;font-weight:700"><td style="padding:5px 4px">Pintu Penuh</td><td>480</td><td>z &gt; 1.2 (di luar)</td><td>95° (&ge;80° ✓)</td></tr>
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.08);color:#6EE7B7;font-weight:700"><td style="padding:5px 4px">3. Crossing</td><td>700</td><td>(0, 1.54, 0.0)</td><td>95° (bebas kaca)</td></tr>
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.08)"><td style="padding:5px 4px">4. Through</td><td>850</td><td>(0, 1.54, -1.05)</td><td>95°</td></tr>
                    <tr><td style="padding:5px 4px">5. Stop/Fokus</td><td>1250–1550</td><td>(0, 1.54, -2.4)</td><td>95° (stabil)</td></tr>
                  </tbody>
                </table>
              </div>

              <div style="padding:14px;border-radius:12px;background:#102930;border:1px solid rgba(118,213,203,0.3);font-size:12.5px;line-height:1.45;">
                <div style="font-size:12px;font-weight:800;color:#FDE68A;margin-bottom:6px">BUKTI TIDAK MENEMBUS KACA</div>
                <ul style="margin:0;padding-left:18px;color:#E2F1EF">
                  <li>Fasad depan (<code>z=0</code>) memiliki bukaan fisik murni <code>x ∈ [-0.9, +0.9]</code>, <code>y ∈ [0, 2.2]</code> tanpa panel kaca statis.</li>
                  <li>Daun pintu kiri &amp; kanan berpivot keluar (<code>+Z</code>) dan mencapai <code>95°</code> pada <code>t=480ms</code> — <strong>220ms sebelum</strong> kamera menyentuh ambang <code>z=0</code>.</li>
                  <li>Kamera bergerak lurus di poros <code>x=0, y=1.54</code> dengan clearance kiri/kanan <code>0,9 m</code> dan clearance atas <code>0,66 m</code>.</li>
                  <li>Pada mode <strong>Gerak Rendah</strong> atau <strong>WebGL-off 2D</strong>: potong halus <code>160 ms</code> ke posisi akhir <code>EXPLORE</code> tanpa warp atau flash putih.</li>
                </ul>
              </div>

              <div style="padding:12px 14px;border-radius:12px;background:rgba(185,28,46,0.18);border:1px solid #FDA4AF;font-size:12px;color:#FFF1F2;">
                <strong>Catatan Gate CP02:</strong> Mockup ini berstatus pratinjau desain (Rp0). Produksi aset massal dan dasbor final menunggu persetujuan terpisah Owner untuk CP01 dan CP02.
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
