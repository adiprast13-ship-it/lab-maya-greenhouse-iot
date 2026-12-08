import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const OUT_DIR = path.resolve('../docs/production/master_visual_D');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Locked Option D — Bright School Practical Greenhouse (Owner Approved CP02 on 2026-12-08)
const OPTION_D = {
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
  ambientHex: '#FFFFFF',
  ambientInt: 1.24,
  keyHex: '#FFF9E8',
  keyInt: 1.5,
  interiorGlowHex: '#FFFBE6',
  interiorGlowInt: 0.75,
};

// Pure State 0 Conventional Greenhouse renderer (ZERO pre-installed IoT, ZERO embedded text/UI)
const STATE0_RENDER_HELPER = `
window.__renderOptionDState0 = function(THREE, denah, cfg, camCfg, doorDeg, w, h) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false);
  renderer.setClearColor(new THREE.Color(cfg.bgHex), 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(cfg.bgHex);
  scene.fog = new THREE.FogExp2(new THREE.Color(cfg.fogHex), 0.014);

  const cam = new THREE.PerspectiveCamera(camCfg.fov, w / h, 0.1, 80);
  cam.position.set(...camCfg.pos);
  cam.lookAt(...camCfg.look);

  scene.add(new THREE.AmbientLight(new THREE.Color(cfg.ambientHex), cfg.ambientInt));
  const key = new THREE.DirectionalLight(new THREE.Color(cfg.keyHex), cfg.keyInt);
  key.position.set(7, 11, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(cfg.edgeHex), 0.55);
  rim.position.set(-8, 6, -9);
  scene.add(rim);
  const glow = new THREE.PointLight(new THREE.Color(cfg.interiorGlowHex), cfg.interiorGlowInt, 15, 1.2);
  glow.position.set(0, 2.25, -4.1);
  scene.add(glow);

  const { floor, shell, doors, beds } = denah;
  const ped = new THREE.Mesh(
    new THREE.BoxGeometry(floor.size[0] + 1.1, 0.16, floor.size[2] + 1.1),
    new THREE.MeshStandardMaterial({ color: cfg.pedestalHex, roughness: 0.82 })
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

  const frameMat = new THREE.MeshStandardMaterial({ color: cfg.frameHex, roughness: 0.44, metalness: 0.45 });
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

  // Pivoted doors (separate movable asset geometry)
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

  // Galvanized corner, mid, and doorway frame posts + beams
  const post = 0.065;
  [[-hw, 0], [hw, 0], [-hw, -d], [hw, -d], [-hw, -d / 2], [hw, -d / 2], [-halfDoorW, 0], [halfDoorW, 0]].forEach(([px, pz]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(post, eave, post), frameMat);
    b.position.set(px, eave / 2, pz);
    scene.add(b);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doors.opening_width + post, post, post), frameMat);
  lintel.position.set(0, doorH, 0);
  scene.add(lintel);
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(post, post, d), frameMat);
  ridgeBeam.position.set(0, ridge, -d / 2);
  scene.add(ridgeBeam);

  // Beds A & B + 6 melon trellis plants (State 0 conventional ONLY — zero IoT hardware)
  const soilMat = new THREE.MeshStandardMaterial({ color: cfg.soilHex, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: cfg.leafHex, roughness: 0.65 });
  const melonMat = new THREE.MeshStandardMaterial({ color: cfg.melonHex, roughness: 0.48 });

  beds.forEach((bed, bi) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(...bed.size), frameMat);
    box.position.set(...bed.center);
    scene.add(box);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(bed.size[0] - 0.1, 0.08, bed.size[2] - 0.1), soilMat);
    soil.position.set(bed.center[0], bed.center[1] + bed.size[1] / 2 - 0.02, bed.center[2]);
    scene.add(soil);
    bed.trellis_centers.forEach(([tx, ty, tz], vi) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.9, 8), frameMat);
      pole.position.set(tx, ty + 0.95, tz);
      scene.add(pole);
      for (let l = 0; l < 5; l++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), leafMat);
        leaf.scale.set(1.25, 0.22, 0.92);
        leaf.position.set(tx + (l % 2 === 0 ? 0.22 : -0.22), ty + 0.42 + l * 0.31, tz + (l % 2 === 0 ? 0.05 : -0.05));
        scene.add(leaf);
      }
      const melon = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), melonMat);
      melon.scale.set(0.95, 1.18, 0.95);
      melon.position.set(tx + (bi === 0 ? 0.18 : -0.18), ty + 0.72 + (vi % 2) * 0.24, tz + 0.1);
      scene.add(melon);
    });
  });

  // State 0 conventional water tank, pump, manual switch, and irrigation hose + drip emitters
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 1.28, 20),
    new THREE.MeshStandardMaterial({ color: '#38BDF8', transparent: true, opacity: 0.52 })
  );
  tank.position.set(...denah.tank);
  scene.add(tank);

  const pump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.22, 0.38, 16),
    new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.45 })
  );
  pump.position.set(denah.pump[0], denah.pump[1] + 0.19, denah.pump[2]);
  scene.add(pump);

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

  const hoseMat = new THREE.MeshStandardMaterial({ color: cfg.hoseHex, roughness: 0.38 });
  const addTube = (pts, radius = 0.036) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, radius, 12, false), hoseMat));
  };
  addTube([[2.4, 0.24, -7.8], [1.8, 0.24, -7.8], [1.25, 0.22, -7.45], [-1.25, 0.22, -7.45]], 0.042);
  addTube([[-1.25, 0.22, -7.45], [-1.25, 0.47, -7.15], [-1.25, 0.47, -4.2], [-1.25, 0.47, -1.65]], 0.038);
  addTube([[1.25, 0.22, -7.45], [1.25, 0.47, -7.15], [1.25, 0.47, -4.2], [1.25, 0.47, -1.65]], 0.038);
  [-2.0, -4.0, -6.0].forEach((tz) => {
    addTube([[-1.25, 0.47, tz], [-1.52, 0.48, tz], [-1.80, 0.45, tz]], 0.020);
  });

  renderer.render(scene, cam);
  return renderer.domElement;
};
`;

function startDevServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['--no-install', 'vite', '--host', '127.0.0.1', '--port', '5182'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timeout starting vite dev server. Output: ${output}`));
    }, 10000);
    proc.stdout.on('data', (chunk) => {
      output += chunk.toString();
      if (output.includes('5182')) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on('data', (chunk) => {
      output += chunk.toString();
    });
  });
}

async function run() {
  const server = await startDevServer();
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  try {
    // 1. Render 1920x1080 clean State 0 Master Assets for Option D (BG-002, BG-004, BG-005) — ZERO embedded text/UI!
    const hdCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const hdPage = await hdCtx.newPage();
    await hdPage.goto('http://127.0.0.1:5182/', { waitUntil: 'networkidle' });
    await hdPage.addScriptTag({ content: STATE0_RENDER_HELPER });

    const masterShots = [
      {
        file: 'bg_greenhouse_exterior_v001.png',
        cam: { pos: [8.0, 5.0, 11.0], look: [0.0, 1.5, -3.9], fov: 36 },
        doorDeg: 0,
      },
      {
        file: 'bg_greenhouse_master_v001.png',
        cam: { pos: [0.0, 1.54, -2.4], look: [0.0, 1.35, -5.6], fov: 52 },
        doorDeg: 95,
      },
      {
        file: 'bg_bed_a_closeup_v001.png',
        cam: { pos: [0.55, 1.62, -1.55], look: [-0.75, 0.85, -5.2], fov: 54 },
        doorDeg: 95,
      },
    ];

    for (const s of masterShots) {
      await hdPage.evaluate(
        async ({ cfg, cam, doorDeg }) => {
          const THREE = await import('/node_modules/three/build/three.module.js');
          const denah = await (await fetch('/src/config/denah3d.json')).json();
          document.body.innerHTML = '';
          document.body.style.cssText = `margin:0;overflow:hidden;background:${cfg.bgHex};`;
          const canvas = window.__renderOptionDState0(THREE, denah, cfg, cam, doorDeg, 1920, 1080);
          document.body.appendChild(canvas);
        },
        { cfg: OPTION_D, cam: s.cam, doorDeg: s.doorDeg }
      );
      await hdPage.waitForTimeout(100);
      const out = path.join(OUT_DIR, s.file);
      await hdPage.screenshot({ path: out });
      console.log(`Rendered 1920x1080 State-0 Master: ${out}`);
    }
    await hdCtx.close();

    // 2. Render 1280x720 UI Wireframe (Bab VIII §8.3 5-zone desktop + 360px mobile safe area over Option D)
    const wfCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const wfPage = await wfCtx.newPage();
    await wfPage.goto('http://127.0.0.1:5182/', { waitUntil: 'networkidle' });
    await wfPage.addScriptTag({ content: STATE0_RENDER_HELPER });

    await wfPage.evaluate(async (cfg) => {
      const THREE = await import('/node_modules/three/build/three.module.js');
      const denah = await (await fetch('/src/config/denah3d.json')).json();

      document.body.innerHTML = '';
      document.body.style.cssText = 'margin:0;background:#0F1E1A;font-family:system-ui,-apple-system,sans-serif;color:#F7FAFA;overflow:hidden;';

      const root = document.createElement('div');
      root.style.cssText = 'width:1280px;height:720px;display:grid;grid-template-rows:66px 1fr;background:#0F1E1A;';
      document.body.appendChild(root);

      root.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:0 22px;background:#142622;border-bottom:1px solid rgba(100,133,126,0.45);">
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:.08em;color:#6EE7B7">CP02 APPROVED LOCK • OPSI D: BRIGHT SCHOOL PRACTICAL GREENHOUSE</div>
            <div style="font-size:18px;font-weight:800">UI Wireframe &amp; Zona Aman Layar (Bab VIII §8.3 — Desktop 16:9 &amp; Mobile 360px)</div>
          </div>
          <div style="font-size:12px;color:#D2E4DB">HUD Gelap-Kontras (#142622) di atas Master Daylight (#DDE7DC) • WCAG AA</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 310px;gap:16px;padding:16px 22px;min-height:0;">
          <!-- Desktop 16:9 Wireframe -->
          <div style="display:grid;grid-template-rows:46px 1fr 56px;border-radius:14px;overflow:hidden;border:2px solid #64857E;background:#DDE7DC;">
            <!-- Area Atas -->
            <div style="display:flex;align-items:center;justify-content:space-between;padding:0 16px;background:rgba(20,38,34,0.95);color:#F7FAFA;font-size:12px;">
              <div><strong>AREA ATAS:</strong> Lab Maya Smart Greenhouse • Siswa: <em>[Nama Lokal]</em></div>
              <div style="display:flex;gap:10px;align-items:center;">
                <span style="padding:3px 9px;border-radius:999px;background:#1D6FA5;font-weight:700;font-size:11px;">Misi Aktif: M1 (State 0)</span>
                <span style="color:#A7F3D0;font-weight:700;">Progres: 1/6</span>
              </div>
            </div>
            <!-- Area Tengah + Kiri + Kanan Overlay -->
            <div id="wf-stage" style="position:relative;min-height:0;overflow:hidden;">
              <!-- Area Kiri (Collapsible) -->
              <div style="position:absolute;top:14px;left:14px;width:230px;z-index:3;padding:12px;border-radius:12px;background:rgba(20,38,34,0.90);border:1.5px solid #64857E;">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;color:#A7F3D0;margin-bottom:6px;">
                  <span>AREA KIRI • INSTRUKSI</span><span>[Sembunyikan]</span>
                </div>
                <div style="font-size:11.5px;line-height:1.4;color:#F7FAFA;">Instruksi misi ringkas yang dapat disembunyikan agar panggung greenhouse tetap dominan.</div>
              </div>
              <!-- Area Kanan (On-demand Inspector) -->
              <div style="position:absolute;top:14px;right:14px;width:215px;z-index:3;padding:12px;border-radius:12px;background:rgba(20,38,34,0.88);border:1.5px dashed #FDE68A;">
                <div style="font-size:11px;font-weight:800;color:#FDE68A;margin-bottom:5px;">AREA KANAN (ON-DEMAND)</div>
                <div style="font-size:11px;line-height:1.4;color:#E2EFE9;">Panel inspeksi objek / terminal / editor — hanya tampil saat dibutuhkan, tidak memenuhi layar sejak awal.</div>
              </div>
            </div>
            <!-- Area Bawah -->
            <div style="display:flex;align-items:center;justify-content:space-between;padding:0 16px;background:rgba(20,38,34,0.96);color:#F7FAFA;font-size:11.5px;font-weight:700;">
              <div style="display:flex;gap:8px;">
                <span style="padding:6px 10px;border-radius:8px;border:1px solid #64857E;">Inventaris</span>
                <span style="padding:6px 10px;border-radius:8px;border:1px solid #64857E;">Peta 11 Lokasi</span>
                <span style="padding:6px 10px;border-radius:8px;border:1px solid #64857E;">Jurnal</span>
                <span style="padding:6px 10px;border-radius:8px;border:1px solid #64857E;">Panduan</span>
              </div>
              <div style="display:flex;gap:8px;">
                <span style="padding:6px 10px;border-radius:8px;border:1px solid #64857E;">Audio / Subtitle</span>
                <span style="padding:6px 10px;border-radius:8px;background:#1D6FA5;">Navigasi Scene →</span>
              </div>
            </div>
          </div>

          <!-- Mobile 360px Safe Area Wireframe -->
          <div style="display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:14px;background:#142622;border:1.5px solid #64857E;">
            <div style="font-size:12px;font-weight:800;color:#6EE7B7;">ZONA AMAN MOBILE 360px</div>
            <div style="flex:1;display:grid;grid-template-rows:34px 175px 1fr 56px;gap:6px;padding:8px;border-radius:12px;background:#0B1613;border:1px solid #506066;">
              <div style="display:flex;align-items:center;justify-content:space-between;padding:0 8px;border-radius:6px;background:#142622;font-size:10px;font-weight:700;">
                <span>Greenhouse IoT</span><span style="color:#A7F3D0">M1 • 1/6</span>
              </div>
              <div id="wf-mobile-stage" style="border-radius:8px;overflow:hidden;background:#DDE7DC;"></div>
              <div style="padding:8px;border-radius:8px;background:#142622;border:1px solid #506066;font-size:10.5px;line-height:1.4;color:#D2E4DB;">
                <strong style="color:#FFF;">Panel Misi &amp; Aksi (Bawah):</strong><br/>
                • Kontrol utama &ge;48px<br/>
                • Bebas gulir horizontal<br/>
                • Alternatif keyboard &amp; 2D<br/>
                • Status pakai ikon + teks
              </div>
              <div style="display:flex;align-items:center;justify-content:center;border-radius:8px;background:#DDE7DC;">
                <button style="height:40px;min-width:136px;border:1px solid #ffa6ad;border-radius:999px;background:linear-gradient(#c13c4b 0%,#a82032 47%,#8a1123 100%);color:#fff;font:700 13px system-ui;">START</button>
              </div>
            </div>
            <div style="font-size:11px;color:#D2E4DB;line-height:1.4;">
              <strong>Catatan Lock CP02:</strong> CP02 terkunci pada Opsi D. CP01 (Storyboard/Rubrik) tetap menunggu approval terpisah sebelum masuk CP03.
            </div>
          </div>
        </div>
      `;

      const stage = document.getElementById('wf-stage');
      stage.prepend(
        window.__renderOptionDState0(THREE, denah, cfg, { pos: [0.0, 1.54, -2.4], look: [0.0, 1.35, -5.6], fov: 52 }, 95, stage.clientWidth, stage.clientHeight)
      );
      const mStage = document.getElementById('wf-mobile-stage');
      mStage.appendChild(
        window.__renderOptionDState0(THREE, denah, cfg, { pos: [8.0, 5.0, 11.0], look: [0.0, 1.5, -3.9], fov: 46 }, 0, mStage.clientWidth, mStage.clientHeight)
      );
    }, OPTION_D);

    await wfPage.waitForTimeout(120);
    const wfPath = path.join(OUT_DIR, 'cp02_ui_wireframe_option_d.png');
    await wfPage.screenshot({ path: wfPath });
    console.log(`Rendered UI Wireframe Option D: ${wfPath}`);
    await wfCtx.close();
  } finally {
    await browser.close();
    server.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
