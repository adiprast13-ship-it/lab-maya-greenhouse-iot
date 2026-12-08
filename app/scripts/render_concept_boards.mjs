import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const OUT_DIR = path.resolve('../docs/production/concepts');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CONCEPTS = [
  {
    id: 'A',
    file: 'concept_A_teal_glass_lab.png',
    title: 'OPSI A — TEAL GLASS LAB (REKOMENDASI BASELINE)',
    subtitle: 'Diorama kaca teal gelap-hangat • Evolusi Bungalow Bay • Kontras >15:1',
    bgHex: '#091A1E',
    fogHex: '#091A1E',
    pedestalHex: '#0F272C',
    floorHex: '#163237',
    aisleHex: '#1E4349',
    frameHex: '#26343A',
    glassHex: '#76D5CB',
    glassOpacity: 0.22,
    edgeHex: '#76D5CB',
    soilHex: '#4B3828',
    leafHex: '#5C9652',
    melonHex: '#8DB668',
    ambientHex: '#D9F5F2',
    ambientInt: 0.95,
    keyHex: '#F6FFF9',
    keyInt: 1.35,
    interiorGlowHex: '#FFE1A8',
    interiorGlowInt: 1.5,
    gridHex: null,
    cardBg: 'rgba(9, 26, 30, 0.9)',
    textColor: '#F7FAFA',
    mutedColor: '#B8DBD7',
    swatches: ['#091A1E', '#76D5CB', '#26343A', '#FFE1A8', '#B91C2E'],
    notes: [
      'Selaras penuh dengan DENAH_3D.json & Storyboard v0.1',
      'Siluet 6 melon hangat terbaca samar di balik kaca',
      'Ringan di ponsel 360px & nyaman untuk proyektor kelas',
    ],
  },
  {
    id: 'B',
    file: 'concept_B_daylight_conservatory.png',
    title: 'OPSI B — DAYLIGHT AGRITECH CONSERVATORY',
    subtitle: 'Greenhouse kaca pagi yang cerah & akrab • Panel HUD gelap berkontras tinggi',
    bgHex: '#CBE4E0',
    fogHex: '#CBE4E0',
    pedestalHex: '#9EBAB5',
    floorHex: '#DCE8E4',
    aisleHex: '#BCCFC9',
    frameHex: '#3B5056',
    glassHex: '#FFFFFF',
    glassOpacity: 0.26,
    edgeHex: '#4E8580',
    soilHex: '#5C422E',
    leafHex: '#469A4B',
    melonHex: '#9CC45A',
    ambientHex: '#FFFDF7',
    ambientInt: 1.15,
    keyHex: '#FFF6D8',
    keyInt: 1.55,
    interiorGlowHex: '#FFF3C4',
    interiorGlowInt: 0.85,
    gridHex: null,
    cardBg: 'rgba(13, 35, 41, 0.92)',
    textColor: '#F7FAFA',
    mutedColor: '#CBE3DF',
    swatches: ['#CBE4E0', '#3B5056', '#469A4B', '#FFF6D8', '#B91C2E'],
    notes: [
      'Suasana kebun sekolah siang hari yang segar & naturalistis',
      'Daun dan buah melon lebih hidup secara organik',
      'HUD & pin tetap gelap-kontras agar angka lolos WCAG AA',
    ],
  },
  {
    id: 'C',
    file: 'concept_C_cyber_botanical.png',
    title: 'OPSI C — CYBER-BOTANICAL BLUEPRINT STUDIO',
    subtitle: 'Latar biru malam teknis + grid presisi • Pemisahan warna jalur Kendali vs Pantau',
    bgHex: '#06111F',
    fogHex: '#06111F',
    pedestalHex: '#0C1E33',
    floorHex: '#0F253E',
    aisleHex: '#153454',
    frameHex: '#1B2A3B',
    glassHex: '#38BDF8',
    glassOpacity: 0.18,
    edgeHex: '#38BDF8',
    soilHex: '#3D2F27',
    leafHex: '#3AA675',
    melonHex: '#7CC67E',
    ambientHex: '#BAE6FD',
    ambientInt: 0.85,
    keyHex: '#E0F2FE',
    keyInt: 1.3,
    interiorGlowHex: '#F59E0B',
    interiorGlowInt: 1.35,
    gridHex: '#1D4E78',
    cardBg: 'rgba(6, 17, 31, 0.92)',
    textColor: '#F0F9FF',
    mutedColor: '#93C5FD',
    swatches: ['#06111F', '#38BDF8', '#F59E0B', '#22D3EE', '#B91C2E'],
    notes: [
      'Menonjolkan konsep KKA XII: Algoritma, OOP, & IoT',
      'Jalur kendali (amber) & telemetri (cyan) langsung terpisah',
      'Grid lantai mempertegas skala ruang & posisi sensor',
    ],
  },
];

function startDevServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['--no-install', 'vite', '--host', '127.0.0.1', '--port', '5179'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timeout starting vite dev server. Output: ${output}`));
    }, 10000);
    proc.stdout.on('data', (chunk) => {
      output += chunk.toString();
      if (output.includes('5179')) {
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
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();

    // Load app origin so ES module imports from /node_modules/three work cleanly via Vite
    await page.goto('http://127.0.0.1:5179/', { waitUntil: 'networkidle' });

    for (const c of CONCEPTS) {
      await page.evaluate(async (cfg) => {
        const THREE = await import('/node_modules/three/build/three.module.js');
        const denahRes = await fetch('/src/config/denah3d.json');
        const denah = await denahRes.json();

        document.body.innerHTML = '';
        document.body.style.margin = '0';
        document.body.style.background = cfg.bgHex;
        document.body.style.fontFamily = 'system-ui, -apple-system, sans-serif';
        document.body.style.overflow = 'hidden';

        const root = document.createElement('div');
        root.style.cssText = `
          width: 1280px; height: 720px; display: grid;
          grid-template-rows: 74px 1fr 122px;
          background: ${cfg.bgHex}; color: ${cfg.textColor};
        `;
        document.body.appendChild(root);

        // Header
        const header = document.createElement('div');
        header.style.cssText = `
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 24px; background: ${cfg.cardBg};
          border-bottom: 1px solid rgba(255,255,255,0.14);
        `;
        header.innerHTML = `
          <div>
            <div style="font-size:12px;font-weight:700;letter-spacing:.08em;color:${cfg.edgeHex}">GATE CP02 • KONSEP VISUAL ENVIRONMENT</div>
            <div style="font-size:20px;font-weight:800;margin-top:2px">${cfg.title}</div>
          </div>
          <div style="font-size:13px;color:${cfg.mutedColor};text-align:right">${cfg.subtitle}</div>
        `;
        root.appendChild(header);

        // Middle: Split Lobby 3/4 (left) + Interior Aisle (right)
        const mid = document.createElement('div');
        mid.style.cssText = 'display:grid;grid-template-columns:1.15fr 0.85fr;gap:14px;padding:14px 24px;min-height:0;';
        root.appendChild(mid);

        const makePanel = (label) => {
          const wrap = document.createElement('div');
          wrap.style.cssText = `
            position:relative;border-radius:14px;overflow:hidden;
            border:1px solid rgba(118,213,203,0.35);background:${cfg.bgHex};
          `;
          const tag = document.createElement('div');
          tag.textContent = label;
          tag.style.cssText = `
            position:absolute;top:12px;left:12px;z-index:2;padding:5px 11px;border-radius:999px;
            background:${cfg.cardBg};border:1px solid ${cfg.edgeHex};font-size:12px;font-weight:700;color:${cfg.textColor};
          `;
          wrap.appendChild(tag);
          mid.appendChild(wrap);
          return wrap;
        };

        const leftWrap = makePanel('1. Lobi 3/4 — Kaca Transparan & 6 Rambatan Melon');
        const rightWrap = makePanel('2. Lorong Interior — Pintu Terbuka & 4 Komponen IoT');

        const buildAndRender = (mountEl, mode) => {
          const w = mountEl.clientWidth;
          const h = mountEl.clientHeight;
          const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
          renderer.setSize(w, h, false);
          renderer.setClearColor(new THREE.Color(cfg.bgHex), 1);
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
          mountEl.appendChild(renderer.domElement);

          const scene = new THREE.Scene();
          scene.background = new THREE.Color(cfg.bgHex);
          scene.fog = new THREE.FogExp2(new THREE.Color(cfg.fogHex), 0.018);

          const cam = new THREE.PerspectiveCamera(mode === 'lobby' ? 37 : 52, w / h, 0.1, 80);
          if (mode === 'lobby') {
            cam.position.set(...denah.camera.lobby.pos);
            cam.lookAt(...denah.camera.lobby.look);
          } else {
            cam.position.set(...denah.camera.interior_stop.pos);
            cam.lookAt(...denah.camera.interior_stop.look);
          }

          scene.add(new THREE.AmbientLight(new THREE.Color(cfg.ambientHex), cfg.ambientInt));
          const key = new THREE.DirectionalLight(new THREE.Color(cfg.keyHex), cfg.keyInt);
          key.position.set(7, 11, 8);
          scene.add(key);
          const rim = new THREE.DirectionalLight(new THREE.Color(cfg.edgeHex), 0.7);
          rim.position.set(-8, 6, -9);
          scene.add(rim);
          const glow = new THREE.PointLight(new THREE.Color(cfg.interiorGlowHex), cfg.interiorGlowInt, 14, 1.3);
          glow.position.set(0, 2.2, -4.1);
          scene.add(glow);

          if (cfg.gridHex) {
            const grid = new THREE.GridHelper(24, 24, new THREE.Color(cfg.edgeHex), new THREE.Color(cfg.gridHex));
            grid.position.set(0, -0.23, -4.2);
            scene.add(grid);
          }

          const { floor, shell, doors, beds } = denah;
          const ped = new THREE.Mesh(
            new THREE.BoxGeometry(floor.size[0] + 1.1, 0.16, floor.size[2] + 1.1),
            new THREE.MeshStandardMaterial({ color: cfg.pedestalHex, roughness: 0.75 })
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
            roughness: 0.15,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          const edgeMat = new THREE.LineBasicMaterial({ color: cfg.edgeHex, transparent: true, opacity: 0.78 });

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

          // Doors (closed in lobby, open 95 deg in interior)
          const doorDeg = mode === 'lobby' ? 0 : 95;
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
            scene.add(piv);
          });

          // Corner beams
          const post = 0.06;
          [[-hw, 0], [hw, 0], [-hw, -d], [hw, -d], [-halfDoorW, 0], [halfDoorW, 0]].forEach(([px, pz]) => {
            const b = new THREE.Mesh(new THREE.BoxGeometry(post, eave, post), frameMat);
            b.position.set(px, eave / 2, pz);
            scene.add(b);
          });

          // Beds, plants, melons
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
              const melon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), melonMat);
              melon.scale.set(0.95, 1.18, 0.95);
              melon.position.set(tx + (bi === 0 ? 0.18 : -0.18), ty + 0.72 + (vi % 2) * 0.24, tz + 0.1);
              scene.add(melon);
            });
          });

          // IoT props: sensor, controller, pump, tank, dashboard, pipes
          const sHead = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.15, 0.14),
            new THREE.MeshStandardMaterial({ color: '#0EA5E9', emissive: '#0369A1', emissiveIntensity: 0.7 })
          );
          sHead.position.set(-1.25, 0.76, -4.2);
          scene.add(sHead);

          const ctrl = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.44, 0.34),
            new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 })
          );
          ctrl.position.set(-2.05, 1.35, -5.0);
          scene.add(ctrl);
          const ctrlLed = new THREE.Mesh(
            new THREE.PlaneGeometry(0.2, 0.14),
            new THREE.MeshStandardMaterial({ color: '#34D399', emissive: '#10B981', emissiveIntensity: 0.9 })
          );
          ctrlLed.rotation.y = Math.PI / 2;
          ctrlLed.position.set(-1.925, 1.42, -5.0);
          scene.add(ctrlLed);

          const tank = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.45, 1.25, 16),
            new THREE.MeshStandardMaterial({ color: '#38BDF8', transparent: true, opacity: 0.5 })
          );
          tank.position.set(...denah.tank);
          scene.add(tank);

          const pump = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.2, 0.36, 12),
            new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#92400E', emissiveIntensity: 0.5 })
          );
          pump.position.set(denah.pump[0], denah.pump[1] + 0.18, denah.pump[2]);
          scene.add(pump);

          const dash = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.38, 0.54),
            new THREE.MeshStandardMaterial({ color: '#0F172A' })
          );
          dash.position.set(2.25, 1.38, -5.2);
          scene.add(dash);
          const dashScr = new THREE.Mesh(
            new THREE.PlaneGeometry(0.46, 0.3),
            new THREE.MeshStandardMaterial({ color: '#22D3EE', emissive: '#0891B2', emissiveIntensity: 0.85 })
          );
          dashScr.rotation.y = -Math.PI / 2;
          dashScr.position.set(2.18, 1.38, -5.2);
          scene.add(dashScr);

          const pipeColor = cfg.id === 'C' ? '#F59E0B' : '#2DD4BF';
          [-1.25, 1.25].forEach((px) => {
            const p = new THREE.Mesh(
              new THREE.CylinderGeometry(0.032, 0.032, 5.8, 8),
              new THREE.MeshStandardMaterial({ color: pipeColor, emissive: cfg.id === 'C' ? '#92400E' : '#000000', emissiveIntensity: 0.4 })
            );
            p.rotation.x = Math.PI / 2;
            p.position.set(px, 0.46, -4.4);
            scene.add(p);
          });

          renderer.render(scene, cam);
        };

        buildAndRender(leftWrap, 'lobby');
        buildAndRender(rightWrap, 'interior');

        // Footer: Palette swatches + START preview + Notes
        const footer = document.createElement('div');
        footer.style.cssText = `
          display:grid;grid-template-columns:280px 1fr 190px;align-items:center;gap:18px;
          padding:12px 24px;background:${cfg.cardBg};border-top:1px solid rgba(255,255,255,0.14);
        `;
        const swatchesHtml = cfg.swatches
          .map(
            (hex) => `
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
              <div style="width:40px;height:28px;border-radius:7px;background:${hex};border:1px solid rgba(255,255,255,0.4)"></div>
              <span style="font-size:10px;font-family:monospace;color:${cfg.mutedColor}">${hex}</span>
            </div>`
          )
          .join('');
        const notesHtml = cfg.notes.map((n) => `<li style="margin:2px 0">${n}</li>`).join('');
        footer.innerHTML = `
          <div>
            <div style="font-size:11px;font-weight:700;color:${cfg.edgeHex};margin-bottom:6px">PALET WARNA UTAMA</div>
            <div style="display:flex;gap:8px">${swatchesHtml}</div>
          </div>
          <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.4;color:${cfg.textColor}">${notesHtml}</ul>
          <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
            <button style="min-height:46px;min-width:152px;border:1px solid #ffa6ad;border-radius:999px;background:linear-gradient(#c13c4b 0%,#a82032 47%,#8a1123 100%);color:#fff;font:700 15px system-ui;box-shadow:inset 0 3px 3px #ffffff26,0 5px 14px #00000066">START</button>
            <span style="font-size:11px;color:${cfg.mutedColor}">Kontras tombol START</span>
          </div>
        `;
        root.appendChild(footer);
      }, c);

      await page.waitForTimeout(150);
      const outPath = path.join(OUT_DIR, c.file);
      await page.screenshot({ path: outPath });
      console.log(`Rendered ${outPath}`);
    }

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
