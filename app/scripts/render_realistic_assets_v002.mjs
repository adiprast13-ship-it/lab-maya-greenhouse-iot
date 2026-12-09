import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { chromium } from 'playwright';

const MASTER_DIR = path.resolve('../docs/production/master_visual_D');
const PUBLIC_ASSETS_DIR = path.resolve('./public/assets');
const EVIDENCE_SHOTS_DIR = path.resolve('../evidence/checkpoints/CP03/screenshots');
fs.mkdirSync(MASTER_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_ASSETS_DIR, { recursive: true });
fs.mkdirSync(EVIDENCE_SHOTS_DIR, { recursive: true });

const DEV_PORT = '5186';

function startDevServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['--no-install', 'vite', '--host', '127.0.0.1', '--port', DEV_PORT], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timeout starting vite dev server. Output: ${output}`));
    }, 10000);
    proc.stdout.on('data', (chunk) => {
      output += chunk.toString();
      if (output.includes(DEV_PORT)) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on('data', (chunk) => {
      output += chunk.toString();
    });
  });
}

function convertPngToWebp(pngPath, webpPath) {
  execFileSync('python3', [
    '-c',
    `from PIL import Image; im = Image.open(${JSON.stringify(pngPath)}).convert('RGB'); im.save(${JSON.stringify(webpPath)}, 'WEBP', quality=86, method=6)`,
  ]);
}

async function run() {
  const server = await startDevServer();
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  const baseUrl = `http://127.0.0.1:${DEV_PORT}/`;

  try {
    // 1. Render 1920x1080 clean State 0 v002 Master Plates (BG-002, BG-004, BG-005) using exact upgraded GreenhouseScene
    const hdCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const hdPage = await hdCtx.newPage();
    await hdPage.goto(baseUrl, { waitUntil: 'networkidle' });

    const shots = [
      {
        name: 'bg_greenhouse_exterior_v002',
        cam: { pos: [7.6, 4.7, 10.4], look: [0.0, 1.45, -4.0], fov: 36 },
        doorDeg: 0,
        soil: 'MOIST',
        pumpOn: false,
      },
      {
        name: 'bg_greenhouse_master_v002',
        cam: { pos: [0.0, 1.54, -2.0], look: [0.0, 1.28, -5.6], fov: 52 },
        doorDeg: 95,
        soil: 'MOIST',
        pumpOn: false,
      },
      {
        name: 'bg_bed_a_closeup_v002',
        cam: { pos: [0.58, 1.56, -1.6], look: [-0.78, 0.88, -4.9], fov: 53 },
        doorDeg: 95,
        soil: 'MOIST',
        pumpOn: false,
      },
    ];

    for (const s of shots) {
      await hdPage.evaluate(async (cfg) => {
        const { GreenhouseScene } = await import('/src/scene/GreenhouseScene.js');
        document.body.innerHTML = '<div id="stage" style="width:1920px;height:1080px;position:fixed;inset:0;"></div>';
        const stage = document.getElementById('stage');
        const gs = new GreenhouseScene(stage);
        gs.setReducedMotion(true);
        gs.setDoorAngle(cfg.doorDeg);
        gs.syncSimulationVisuals({
          visualBand: cfg.soil,
          pumpOn: cfg.pumpOn,
          isFlowing: cfg.pumpOn,
          tankLevelPct: 92,
          weatherPhase: 'Pagi',
        });
        gs.camera.position.set(...cfg.cam.pos);
        gs.camera.fov = cfg.cam.fov;
        gs.camera.aspect = 1920 / 1080;
        gs.camera.updateProjectionMatrix();
        gs.camera.lookAt(...cfg.cam.look);
        gs.renderer.render(gs.scene, gs.camera);
        window.__gs = gs;
      }, s);
      await hdPage.waitForTimeout(120);
      const pngPath = path.join(MASTER_DIR, `${s.name}.png`);
      const webpPath = path.join(MASTER_DIR, `${s.name}.webp`);
      await hdPage.screenshot({ path: pngPath });
      convertPngToWebp(pngPath, webpPath);
      fs.copyFileSync(webpPath, path.join(PUBLIC_ASSETS_DIR, `${s.name}.webp`));
      console.log(`Generated v002 master: ${webpPath} (${Math.round(fs.statSync(webpPath).size / 1024)} KB)`);
    }
    await hdCtx.close();

    // 2. Render 4-Panel Close-Up Asset Proof Sheet (1600x900) so every object can be verified up close!
    const shCtx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
    const shPage = await shCtx.newPage();
    await shPage.goto(baseUrl, { waitUntil: 'networkidle' });

    await shPage.evaluate(async () => {
      const THREE = await import('/node_modules/three/build/three.module.js');
      const { GreenhouseScene } = await import('/src/scene/GreenhouseScene.js');
      const { createAllPBRTextures } = await import('/src/scene/pbrTextures.js');

      document.body.innerHTML = '';
      document.body.style.cssText = 'margin:0;background:#0f1e1a;color:#f7fafa;font-family:system-ui,sans-serif;overflow:hidden;';

      const grid = document.createElement('div');
      grid.style.cssText = 'width:1600px;height:900px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px;padding:12px;box-sizing:border-box;';
      document.body.appendChild(grid);

      function makeCard(title, subtitle) {
        const card = document.createElement('div');
        card.style.cssText = 'position:relative;border-radius:14px;overflow:hidden;border:2px solid #64857e;background:#dde7dc;';
        const mount = document.createElement('div');
        mount.style.cssText = 'width:100%;height:100%;';
        const caption = document.createElement('div');
        caption.style.cssText = 'position:absolute;left:12px;bottom:12px;z-index:5;padding:7px 12px;border-radius:10px;background:rgba(15,30,26,0.92);border:1px solid #6ee7b7;font-size:13px;';
        caption.innerHTML = `<strong style="color:#6ee7b7">${title}</strong><br/><span style="color:#e2efe9;font-size:12px">${subtitle}</span>`;
        card.append(mount, caption);
        grid.appendChild(card);
        return mount;
      }

      // Panel 1: Close-up of Melon Fruit + 5-Lobed Veined Palmate Leaves + Vine + Blossoms inside Greenhouse
      const m1 = makeCard(
        '1. MELON & DAUN MELON (OBJ-001)',
        'Buah melon jaring 10-rusuk + kelopak + tali penyangga & daun 5-lobus bergerigi bertulang daun + sulur + bunga kuning'
      );
      const gs1 = new GreenhouseScene(m1);
      gs1.setReducedMotion(true);
      gs1.setDoorAngle(95);
      gs1.syncSimulationVisuals({ visualBand: 'MOIST', pumpOn: true, isFlowing: true, tankLevelPct: 90, weatherPhase: 'Pagi' });
      gs1.camera.position.set(-0.55, 1.32, -2.95);
      gs1.camera.fov = 38;
      gs1.camera.aspect = m1.clientWidth / m1.clientHeight;
      gs1.camera.updateProjectionMatrix();
      gs1.camera.lookAt(-1.62, 1.12, -3.92);
      gs1.renderer.render(gs1.scene, gs1.camera);

      // Panel 2: Soil 3-State Comparison (DRY Cracked / MOIST Humus / WET Glossy Puddles)
      const m2 = makeCard(
        '2. MEDIA TANAM 3 KONDISI (OBJ-002 / OBJ-003 / OBJ-004)',
        'Kiri: Kering Retak • Tengah: Lembap Cukup (Gembur) • Kanan: Terlalu Basah (Genangan Mengilap)'
      );
      const r2 = new THREE.WebGLRenderer({ antialias: true });
      r2.setSize(m2.clientWidth, m2.clientHeight, false);
      r2.outputColorSpace = THREE.SRGBColorSpace;
      r2.toneMapping = THREE.ACESFilmicToneMapping;
      r2.toneMappingExposure = 1.06;
      r2.domElement.style.cssText = 'width:100%;height:100%;display:block;';
      m2.appendChild(r2.domElement);
      const sc2 = new THREE.Scene();
      const tex = createAllPBRTextures();
      sc2.background = tex.sky;
      const pmrem = new THREE.PMREMGenerator(r2);
      sc2.environment = pmrem.fromEquirectangular(tex.sky).texture;
      pmrem.dispose();
      sc2.add(new THREE.HemisphereLight(0xf5fbf3, 0x6b7f5d, 1.0));
      const sun2 = new THREE.DirectionalLight(0xfff5db, 2.0);
      sun2.position.set(4, 9, 5);
      sc2.add(sun2);
      const cam2 = new THREE.PerspectiveCamera(34, m2.clientWidth / m2.clientHeight, 0.1, 30);
      cam2.position.set(0, 1.85, 2.35);
      cam2.lookAt(0, 0.1, 0);

      ['DRY', 'MOIST', 'WET'].forEach((band, idx) => {
        const x = (idx - 1) * 1.08;
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(0.96, 0.28, 1.15),
          new THREE.MeshStandardMaterial({ color: 0x5c6d73, roughness: 0.45, metalness: 0.55 })
        );
        box.position.set(x, 0, 0);
        sc2.add(box);

        const sGeo = new THREE.PlaneGeometry(0.88, 1.06, 16, 16);
        sGeo.rotateX(-Math.PI / 2);
        const p = sGeo.attributes.position;
        for (let k = 0; k < p.count; k++) {
          const px = p.getX(k);
          const pz = p.getZ(k);
          p.setY(k, Math.sin(px * 9) * Math.cos(pz * 9) * 0.015);
        }
        sGeo.computeVertexNormals();
        const st = tex.soil[band];
        const sMesh = new THREE.Mesh(
          sGeo,
          new THREE.MeshStandardMaterial({
            map: st.map,
            bumpMap: st.bumpMap,
            bumpScale: band === 'DRY' ? 0.05 : band === 'WET' ? 0.02 : 0.036,
            roughnessMap: st.roughnessMap,
            roughness: 1.0,
          })
        );
        sMesh.position.set(x, 0.165, 0);
        sc2.add(sMesh);
      });
      r2.render(sc2, cam2);

      // Panel 3: Close-up of Water Tank (Ribbed HDPE + Sight-Glass + Ball Valve) & 12V DC Finned Pump
      const m3 = makeCard(
        '3. TANGKI AIR, SIGHT-GLASS & POMPA DC (OBJ-005, OBJ-007)',
        'Toren berusuk + dudukan baja + indikator level luar + katup kuningan + pompa motor bersirip & rumah volute'
      );
      const gs3 = new GreenhouseScene(m3);
      gs3.setReducedMotion(true);
      gs3.setDoorAngle(95);
      gs3.syncSimulationVisuals({ visualBand: 'MOIST', pumpOn: true, isFlowing: true, tankLevelPct: 78, weatherPhase: 'Pagi' });
      gs3.camera.position.set(0.35, 1.25, -5.65);
      gs3.camera.fov = 42;
      gs3.camera.aspect = m3.clientWidth / m3.clientHeight;
      gs3.camera.updateProjectionMatrix();
      gs3.camera.lookAt(1.82, 0.82, -7.75);
      gs3.renderer.render(gs3.scene, gs3.camera);

      // Panel 4: Close-up of IP65 Manual Switch Box + Bed A Drip Emitter & Active Water Droplets
      const m4 = makeCard(
        '4. SAKELAR IP65, SELANG & DRIP EMITTER AKTIF (OBJ-006, 008, 009, FX-002)',
        'Bedeng galvanis bergelombang + selang PE + fitting PVC + drip emitter menetes ke akar melon'
      );
      const gs4 = new GreenhouseScene(m4);
      gs4.setReducedMotion(true);
      gs4.setDoorAngle(95);
      gs4.syncSimulationVisuals({ visualBand: 'WET', pumpOn: true, isFlowing: true, tankLevelPct: 72, weatherPhase: 'Pagi' });
      gs4.irrigationAsm.updateFlowAnimation(0.42, true, false);
      gs4.camera.position.set(-0.22, 0.96, -1.25);
      gs4.camera.fov = 40;
      gs4.camera.aspect = m4.clientWidth / m4.clientHeight;
      gs4.camera.updateProjectionMatrix();
      gs4.camera.lookAt(-1.45, 0.56, -2.18);
      gs4.renderer.render(gs4.scene, gs4.camera);
    });

    await shPage.waitForTimeout(200);
    const showcasePath = path.join(EVIDENCE_SHOTS_DIR, 'asset_showcase_realistic.png');
    await shPage.screenshot({ path: showcasePath });
    console.log(`Generated close-up Asset Proof Sheet: ${showcasePath}`);
    await shCtx.close();
  } finally {
    await browser.close();
    server.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
