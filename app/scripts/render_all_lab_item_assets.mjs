/**
 * Studio-Grade 3D PBR Asset Generator for ALL Lab Maya Smart Greenhouse IoT Items (Rp0).
 * Uses Three.js WebGL2 (ACESFilmicToneMapping, PMREM studio reflections, canvas-painted PCB silkscreens,
 * procedural PBR textures & real 3D models from assetFactory.js) rendered via headless Chromium + Pillow WebP.
 *
 * Outputs 16 realistic item assets (`720x440` WebP) into:
 *   - app/public/assets/items/item_*.webp
 *   - docs/production/assets_items_v1/item_*.webp (+ 4x4 ALL_16_ITEMS_PROOF_SHEET.png)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { launchPortableChromium } from '../tests/e2e/harness.mjs';

const PUBLIC_ITEMS_DIR = path.resolve('./public/assets/items');
const DOCS_ITEMS_DIR = path.resolve('../docs/production/assets_items_v1');
const TMP_PNG_DIR = path.resolve('./test-results/item_pngs');

fs.mkdirSync(PUBLIC_ITEMS_DIR, { recursive: true });
fs.mkdirSync(DOCS_ITEMS_DIR, { recursive: true });
fs.mkdirSync(TMP_PNG_DIR, { recursive: true });

const DEV_PORT = '5189';

function startDevServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['--no-install', 'vite', '--host', '127.0.0.1', '--port', DEV_PORT, '--strictPort'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timeout starting Vite dev server:\n${out}`));
    }, 12000);
    const check = (chunk) => {
      out += chunk.toString();
      if (out.includes(DEV_PORT)) {
        clearTimeout(timer);
        resolve(proc);
      }
    };
    proc.stdout.on('data', check);
    proc.stderr.on('data', check);
  });
}

function pngToWebp(pngPath, webpPath) {
  execFileSync('python3', [
    '-c',
    `from PIL import Image; im = Image.open(${JSON.stringify(pngPath)}).convert('RGB'); im.save(${JSON.stringify(webpPath)}, 'WEBP', quality=84, method=6)`,
  ]);
}

function buildContactSheet(itemFiles, outPath) {
  const py = `
from PIL import Image, ImageDraw
files = ${JSON.stringify(itemFiles)}
cols, rows = 4, 4
tw, th = 360, 220
pad = 14
sheet = Image.new('RGB', (cols * tw + (cols + 1) * pad, rows * (th + 24) + (rows + 1) * pad), (11, 22, 19))
draw = ImageDraw.Draw(sheet)
for idx, (label, fpath) in enumerate(files):
    r, c = divmod(idx, cols)
    x = pad + c * (tw + pad)
    y = pad + r * (th + 24 + pad)
    im = Image.open(fpath).convert('RGB').resize((tw, th), Image.Resampling.LANCZOS)
    sheet.paste(im, (x, y))
    draw.rectangle([x, y, x + tw - 1, y + th - 1], outline=(100, 165, 148), width=2)
    draw.text((x + 4, y + th + 4), label, fill=(220, 248, 238))
sheet.save(${JSON.stringify(outPath)}, 'PNG', optimize=True)
`;
  execFileSync('python3', ['-c', py]);
}

const ITEMS = [
  'item_greenhouse_exterior',
  'item_melon_plant',
  'item_soil_states',
  'item_manual_switch',
  'item_capacitive_sensor',
  'item_water_pump_12v',
  'item_water_tank',
  'item_drip_hose',
  'item_esp32_devkit',
  'item_mosfet_driver',
  'item_power_supply',
  'item_control_box',
  'item_rgb_lamp',
  'item_decor_buzzer',
  'item_iot_mqtt_hub',
  'item_smart_greenhouse_scaled',
];

async function run() {
  const server = await startDevServer();
  const { browser } = await launchPortableChromium();
  const baseUrl = `http://127.0.0.1:${DEV_PORT}/`;

  try {
    const ctx = await browser.newContext({ viewport: { width: 720, height: 440 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.error('PAGEERROR:', e.message));
    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    const rendered = [];

    for (const itemId of ITEMS) {
      await page.evaluate(async (id) => {
        const THREE = await import('/node_modules/three/build/three.module.js');
        const { GreenhouseScene } = await import('/src/scene/GreenhouseScene.js');
        const { createAllPBRTextures } = await import('/src/scene/pbrTextures.js');
        const {
          createWaterTankAssembly,
          createWaterPumpAssembly,
          createManualSwitchBoxAssembly,
          createCurvedMelonLeafGeometry,
          createRibbedMelonGeometry,
          createMelonVinePlant,
        } = await import('/src/scene/assetFactory.js');

        // Clean previous renderer cleanly
        if (window.__studioRenderer) {
          window.__studioRenderer.dispose();
          window.__studioRenderer = null;
        }
        if (window.__gs) {
          window.__gs.dispose();
          window.__gs = null;
        }

        document.body.innerHTML = '<div id="stage" style="width:720px;height:440px;position:fixed;inset:0;overflow:hidden;"></div>';
        const stage = document.getElementById('stage');

        // Helper: crisp canvas silkscreen / studio backdrop texture
        function makeCanvasTex(w, h, drawFn) {
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const g = c.getContext('2d');
          drawFn(g, w, h);
          const tex = new THREE.CanvasTexture(c);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          return tex;
        }

        // 1. Full Greenhouse Scene renders (item_greenhouse_exterior & item_smart_greenhouse_scaled)
        if (id === 'item_greenhouse_exterior' || id === 'item_smart_greenhouse_scaled') {
          const gs = new GreenhouseScene(stage);
          gs.setReducedMotion(true);
          if (id === 'item_greenhouse_exterior') {
            gs.setDoorAngle(0);
            gs.syncSimulationVisuals({ visualBand: 'MOIST', pumpOn: false, isFlowing: false, tankLevelPct: 90, weatherPhase: 'Pagi' });
            gs.camera.position.set(6.4, 3.8, 8.6);
            gs.camera.fov = 35;
            gs.camera.aspect = 720 / 440;
            gs.camera.updateProjectionMatrix();
            gs.camera.lookAt(0.0, 1.38, -4.1);
          } else {
            // Smart Greenhouse State 5 showcase (with mounted hardware + active flow + wireless telemetry rings!)
            gs.setDoorAngle(95);
            gs.syncSimulationVisuals({
              visualBand: 'MOIST',
              bedBVisualBand: 'MOIST',
              pumpOn: true,
              isFlowing: true,
              tankLevelPct: 84,
              weatherPhase: 'Siang',
              hardwareVisuals: {
                worldState: 2,
                placements: {
                  sensor: 'bed-a-root',
                  esp32: 'control-box-mcu',
                  mosfet: 'control-box-driver',
                  psu: 'control-box-psu',
                  pump: 'pump-station-pad',
                  hose: 'hose-bed-a',
                },
                esp32Powered: true,
                driverActive: true,
                wiringValid: true,
              },
            });
            // Add subtle second Bed B sensor visual & telemetry rings for State 5 scalability illustration
            const probeB = new THREE.Mesh(
              new THREE.BoxGeometry(0.07, 0.24, 0.02),
              new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.3 })
            );
            probeB.position.set(1.55, 0.64, -3.9);
            const ledB = new THREE.Mesh(
              new THREE.SphereGeometry(0.032, 16, 16),
              new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4 })
            );
            ledB.position.set(1.55, 0.77, -3.9);
            gs.scene.add(probeB, ledB);

            // Soft botanical telemetry halo rings above Bed A & Bed B
            [
              [-1.65, 1.35, -3.9, 0x34d399],
              [1.55, 1.35, -3.9, 0x38bdf8],
            ].forEach(([rx, ry, rz, col]) => {
              const ring = new THREE.Mesh(
                new THREE.TorusGeometry(0.32, 0.014, 12, 48),
                new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 })
              );
              ring.rotation.x = Math.PI / 2;
              ring.position.set(rx, ry, rz);
              gs.scene.add(ring);
            });

            gs.camera.position.set(0.0, 2.05, -0.55);
            gs.camera.fov = 50;
            gs.camera.aspect = 720 / 440;
            gs.camera.updateProjectionMatrix();
            gs.camera.lookAt(0.0, 0.96, -5.2);
          }
          gs.renderer.render(gs.scene, gs.camera);
          window.__gs = gs;
          return;
        }

        // 2. Dedicated Three.js Studio Lightbox for every hardware / physical / system item!
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
        renderer.setSize(720, 440);
        renderer.setPixelRatio(2);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        stage.appendChild(renderer.domElement);
        window.__studioRenderer = renderer;

        const scene = new THREE.Scene();

        // Warm daylight-botanical studio sweep backdrop (clean bright-neutral Option D studio, NOT ugly black box!)
        const studioBgTex = makeCanvasTex(720, 440, (g, w, h) => {
          const grad = g.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.52, w * 0.72);
          grad.addColorStop(0, '#eef5ef');
          grad.addColorStop(0.55, '#d5e4da');
          grad.addColorStop(1, '#a9c2b5');
          g.fillStyle = grad;
          g.fillRect(0, 0, w, h);
          // Subtle soft architectural studio grid on lower plane
          g.strokeStyle = 'rgba(20, 56, 46, 0.06)';
          g.lineWidth = 1;
          for (let x = 0; x < w; x += 36) {
            g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
          }
          for (let y = 0; y < h; y += 36) {
            g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
          }
        });
        scene.background = studioBgTex;

        // Soft studio IBL reflections
        const envTex = makeCanvasTex(512, 256, (g, w, h) => {
          const gr = g.createLinearGradient(0, 0, 0, h);
          gr.addColorStop(0, '#ffffff');
          gr.addColorStop(0.45, '#e8f4ee');
          gr.addColorStop(0.55, '#c5d6cc');
          gr.addColorStop(1, '#587066');
          g.fillStyle = gr;
          g.fillRect(0, 0, w, h);
          // Studio softboxes
          g.fillStyle = '#ffffff';
          g.fillRect(60, 26, 150, 70);
          g.fillRect(300, 32, 160, 62);
        });
        envTex.mapping = THREE.EquirectangularReflectionMapping;
        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromEquirectangular(envTex).texture;
        pmrem.dispose();

        const camera = new THREE.PerspectiveCamera(34, 720 / 440, 0.05, 60);

        // 3-point studio lighting + grounded shadow catcher pedestal
        const hemi = new THREE.HemisphereLight(0xffffff, 0x89a896, 1.05);
        scene.add(hemi);
        const keyLight = new THREE.DirectionalLight(0xfff9ee, 2.1);
        keyLight.position.set(4.2, 6.8, 5.2);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 20;
        keyLight.shadow.camera.left = -3.5;
        keyLight.shadow.camera.right = 3.5;
        keyLight.shadow.camera.top = 3.5;
        keyLight.shadow.camera.bottom = -3.5;
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xcbeeff, 0.85);
        rimLight.position.set(-4.5, 4.0, -4.0);
        scene.add(rimLight);

        // Clean light studio tabletop with subtle shadow reception
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(24, 24),
          new THREE.ShadowMaterial({ opacity: 0.22 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0;
        floor.receiveShadow = true;
        scene.add(floor);

        // Shared studio PBR materials
        const mats = {
          galvSteel: new THREE.MeshStandardMaterial({ color: 0x9aa9b0, roughness: 0.28, metalness: 0.8 }),
          darkMetal: new THREE.MeshStandardMaterial({ color: 0x263138, roughness: 0.36, metalness: 0.75 }),
          aluminum: new THREE.MeshStandardMaterial({ color: 0xd4dce0, roughness: 0.24, metalness: 0.88 }),
          brass: new THREE.MeshStandardMaterial({ color: 0xd4a948, roughness: 0.26, metalness: 0.86 }),
          goldPin: new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.22, metalness: 0.92 }),
          darkPlastic: new THREE.MeshStandardMaterial({ color: 0x1b2226, roughness: 0.48, metalness: 0.08 }),
          pcbBlack: new THREE.MeshStandardMaterial({ color: 0x13191e, roughness: 0.42, metalness: 0.14 }),
          pcbGreen: new THREE.MeshStandardMaterial({ color: 0x145a38, roughness: 0.38, metalness: 0.14 }),
          pcbBlue: new THREE.MeshStandardMaterial({ color: 0x123e6b, roughness: 0.38, metalness: 0.14 }),
          termGreen: new THREE.MeshStandardMaterial({ color: 0x1f8a4c, roughness: 0.45, metalness: 0.05 }),
          whitePlastic: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42, metalness: 0.04 }),
          redWire: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }),
          blackWire: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }),
          yellowWire: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42 }),
          cyanWire: new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4 }),
          orangeWire: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42 }),
          bluePipe: new THREE.MeshStandardMaterial({ color: 0x1d70a6, roughness: 0.32, metalness: 0.12 }),
          waterDrop: new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.05, metalness: 0.0, transmission: 0.72, transparent: true, opacity: 0.88 }),
        };

        const enableShadows = (obj) => {
          obj.traverse((c) => {
            if (c.isMesh) {
              c.castShadow = true;
              c.receiveShadow = true;
            }
          });
        };

        // Helper builders for reusable detailed hardware modules
        function buildESP32Module() {
          const g = new THREE.Group();
          // Main PCB with silkscreen top
          const pcbTex = makeCanvasTex(512, 256, (c, w, h) => {
            c.fillStyle = '#141b22';
            c.fillRect(0, 0, w, h);
            c.strokeStyle = '#38bdf8';
            c.lineWidth = 4;
            c.strokeRect(8, 8, w - 16, h - 16);
            // Gold Wi-Fi meandering antenna trace on left
            c.strokeStyle = '#f5c542';
            c.lineWidth = 7;
            c.beginPath();
            c.moveTo(24, 48); c.lineTo(24, 208); c.lineTo(44, 208); c.lineTo(44, 72);
            c.lineTo(64, 72); c.lineTo(64, 208); c.lineTo(84, 208); c.lineTo(84, 48);
            c.stroke();
            // Pin labels top & bottom
            c.fillStyle = '#e2e8f0';
            c.font = 'bold 17px monospace';
            const topPins = ['3V3', 'EN', 'VP', 'VN', 'G34', 'G35', 'G32', 'G33', 'G25', 'G26', 'G27', 'G14', 'GND', 'VIN'];
            topPins.forEach((lbl, i) => {
              const x = 104 + i * 28;
              c.fillStyle = lbl === 'G34' ? '#fde047' : lbl === 'G26' ? '#67e8f9' : lbl === 'VIN' || lbl === '3V3' ? '#fb923c' : '#cbd5e1';
              c.fillText(lbl, x - 12, 34);
              c.fillText(lbl === 'G34' ? 'ADC1' : lbl === 'G26' ? 'OUT' : 'GND', x - 12, 236);
            });
          });
          const pcb = new THREE.Mesh(
            new THREE.BoxGeometry(2.3, 0.08, 1.15),
            [mats.pcbBlack, mats.pcbBlack, new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.4 }), mats.pcbBlack, mats.pcbBlack, mats.pcbBlack]
          );
          pcb.position.y = 0.22;
          g.add(pcb);

          // Brushed aluminum ESP-WROOM-32 RF Shield
          const shieldTex = makeCanvasTex(320, 240, (c, w, h) => {
            const gr = c.createLinearGradient(0, 0, w, h);
            gr.addColorStop(0, '#dfe6ea'); gr.addColorStop(0.5, '#c2cdd4'); gr.addColorStop(1, '#dce3e8');
            c.fillStyle = gr; c.fillRect(0, 0, w, h);
            c.strokeStyle = '#8b99a3'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20);
            c.fillStyle = '#1e293b';
            c.font = 'bold 28px sans-serif'; c.fillText('ESP-WROOM-32', 42, 92);
            c.font = 'bold 20px monospace'; c.fillStyle = '#0f4c5c'; c.fillText('Wi-Fi + BLE MCU', 58, 132);
            c.font = '16px monospace'; c.fillStyle = '#475569'; c.fillText('GPIO34 ADC • GPIO26', 54, 172);
          });
          const shield = new THREE.Mesh(
            new THREE.BoxGeometry(0.92, 0.14, 0.72),
            [mats.aluminum, mats.aluminum, new THREE.MeshStandardMaterial({ map: shieldTex, roughness: 0.25, metalness: 0.72 }), mats.aluminum, mats.aluminum, mats.aluminum]
          );
          shield.position.set(-0.22, 0.33, 0);
          g.add(shield);

          // Micro-USB Port on right
          const usb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.34), mats.aluminum);
          usb.position.set(1.06, 0.31, 0);
          g.add(usb);

          // EN & BOOT Tactile Switches
          [-0.24, 0.24].forEach((z) => {
            const swBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.14), mats.aluminum);
            swBase.position.set(0.76, 0.29, z);
            const swBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 16), mats.darkPlastic);
            swBtn.position.set(0.76, 0.34, z);
            g.add(swBase, swBtn);
          });

          // Glowing status LEDs (Power Red + Wi-Fi Blue)
          const ledRed = new THREE.Mesh(
            new THREE.BoxGeometry(0.07, 0.04, 0.05),
            new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.8 })
          );
          ledRed.position.set(0.55, 0.28, -0.22);
          const ledBlue = new THREE.Mesh(
            new THREE.BoxGeometry(0.07, 0.04, 0.05),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 2.2 })
          );
          ledBlue.position.set(0.55, 0.28, 0.22);
          g.add(ledRed, ledBlue);

          // Dual 15-pin black header shrouds & gold pins
          [-0.48, 0.48].forEach((z) => {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.09, 0.11), mats.darkPlastic);
            bar.position.set(0.08, 0.14, z);
            g.add(bar);
            for (let i = 0; i < 15; i++) {
              const px = -0.82 + i * 0.128;
              const pin = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.34, 0.025), mats.goldPin);
              pin.position.set(px, 0.17, z);
              g.add(pin);
            }
          });
          enableShadows(g);
          return g;
        }

        function buildMOSFETModule() {
          const g = new THREE.Group();
          const pcbTex = makeCanvasTex(512, 340, (c, w, h) => {
            c.fillStyle = '#114d31';
            c.fillRect(0, 0, w, h);
            c.strokeStyle = '#6ee7b7';
            c.lineWidth = 5;
            c.strokeRect(10, 10, w - 20, h - 20);
            c.fillStyle = '#ffffff';
            c.font = 'bold 26px sans-serif'; c.fillText('MOSFET DRIVER 12V', 98, 48);
            c.font = 'bold 20px monospace'; c.fillStyle = '#fde68a'; c.fillText('+ FLYBACK DIODE', 130, 78);
            c.fillStyle = '#e2e8f0'; c.font = 'bold 20px monospace';
            c.fillText('IN (GPIO26)', 24, 295);
            c.fillText('V+ 12V   GND', 200, 310);
            c.fillText('OUT+  OUT-', 368, 310);
          });
          const pcb = new THREE.Mesh(
            new THREE.BoxGeometry(2.1, 0.09, 1.45),
            [mats.pcbGreen, mats.pcbGreen, new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.38 }), mats.pcbGreen, mats.pcbGreen, mats.pcbGreen]
          );
          pcb.position.y = 0.08;
          g.add(pcb);

          // Finned Aluminum Heatsink + Bolted TO-220 Power MOSFET
          const hsBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.12), mats.aluminum);
          hsBase.position.set(0.05, 0.4, -0.34);
          g.add(hsBase);
          for (let i = 0; i < 6; i++) {
            const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.24), mats.aluminum);
            fin.position.set(-0.28 + i * 0.132, 0.4, -0.46);
            g.add(fin);
          }
          const mosBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.14), mats.darkPlastic);
          mosBody.position.set(0.05, 0.36, -0.18);
          const mosTab = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.05), mats.aluminum);
          mosTab.position.set(0.05, 0.6, -0.24);
          g.add(mosBody, mosTab);
          [-0.1, 0, 0.1].forEach((lx) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.032), mats.aluminum);
            leg.position.set(0.05 + lx, 0.16, -0.18);
            g.add(leg);
          });

          // Flyback Diode (black cylinder + silver cathode band)
          const diode = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.38, 20), mats.darkPlastic);
          diode.rotation.z = Math.PI / 2;
          diode.position.set(0.66, 0.22, -0.2);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.07, 20), mats.aluminum);
          band.rotation.z = Math.PI / 2;
          band.position.set(0.76, 0.22, -0.2);
          g.add(diode, band);

          // Optocoupler IC (4-pin white DIP)
          const opto = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.22), mats.whitePlastic);
          opto.position.set(-0.62, 0.19, -0.12);
          g.add(opto);

          // Green Screw Terminal Blocks (Power In + Pump Out)
          [0.05, 0.68].forEach((tx) => {
            const blk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.34), mats.termGreen);
            blk.position.set(tx, 0.29, 0.44);
            g.add(blk);
            [-0.11, 0.11].forEach((sx) => {
              const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16), mats.brass);
              screw.position.set(tx + sx, 0.47, 0.44);
              g.add(screw);
            });
          });

          // 3-pin Logic Header (IN / GND)
          for (let i = 0; i < 3; i++) {
            const pin = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.26, 0.032), mats.goldPin);
            pin.position.set(-0.76 + i * 0.12, 0.24, 0.42);
            g.add(pin);
          }
          // Glowing trigger LED
          const led = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.055, 0.12, 16),
            new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.9 })
          );
          led.position.set(-0.62, 0.18, 0.16);
          g.add(led);

          enableShadows(g);
          return g;
        }

        function buildPSUModule() {
          const g = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 1.35), mats.aluminum);
          body.position.y = 0.38;
          g.add(body);

          // Top perforated cooling cover texture
          const topTex = makeCanvasTex(512, 360, (c, w, h) => {
            c.fillStyle = '#cfd8dc'; c.fillRect(0, 0, w, h);
            c.strokeStyle = '#78909c'; c.lineWidth = 6; c.strokeRect(12, 12, w - 24, h - 24);
            // Ventilation honeycomb slots
            c.fillStyle = '#37474f';
            for (let rx = 44; rx < 310; rx += 26) {
              for (let ry = 44; ry < 310; ry += 26) {
                c.beginPath(); c.arc(rx, ry, 7, 0, Math.PI * 2); c.fill();
              }
            }
            // Rating label plate
            c.fillStyle = '#0f2722'; c.fillRect(326, 36, 152, 286);
            c.fillStyle = '#6ee7b7'; c.font = 'bold 22px sans-serif'; c.fillText('DUAL PSU', 346, 86);
            c.fillStyle = '#fde68a'; c.font = 'bold 28px monospace'; c.fillText('12V DC', 348, 146);
            c.fillStyle = '#7dd3fc'; c.font = 'bold 28px monospace'; c.fillText(' 5V DC', 348, 198);
            c.fillStyle = '#cbd5e1'; c.font = 'bold 18px monospace'; c.fillText('COMMON', 358, 256);
            c.fillText('  GND', 358, 284);
          });
          const topPlate = new THREE.Mesh(
            new THREE.PlaneGeometry(1.86, 1.31),
            new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.32, metalness: 0.65 })
          );
          topPlate.rotation.x = -Math.PI / 2;
          topPlate.position.y = 0.745;
          g.add(topPlate);

          // Front screw barrier terminal strip (12V+ / 5V+ / GND)
          const strip = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.3, 0.24), mats.darkPlastic);
          strip.position.set(-0.08, 0.22, 0.72);
          g.add(strip);
          [-0.44, 0, 0.44].forEach((sx, i) => {
            const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), mats.brass);
            screw.position.set(-0.08 + sx, 0.38, 0.72);
            const tag = new THREE.Mesh(
              new THREE.BoxGeometry(0.28, 0.14, 0.04),
              i === 0 ? mats.redWire : i === 1 ? mats.orangeWire : mats.galvSteel
            );
            tag.position.set(-0.08 + sx, 0.52, 0.68);
            g.add(screw, tag);
          });

          const okLed = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2.0 })
          );
          okLed.position.set(0.76, 0.56, 0.68);
          g.add(okLed);

          enableShadows(g);
          return g;
        }

        function buildCapacitiveSensor() {
          const g = new THREE.Group();
          const tex = makeCanvasTex(256, 640, (c, w, h) => {
            c.fillStyle = '#121820'; c.fillRect(0, 0, w, h);
            c.strokeStyle = '#38bdf8'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16);
            c.fillStyle = '#f8fafc'; c.font = 'bold 20px sans-serif'; c.fillText('CAPACITIVE', 64, 96);
            c.font = 'bold 17px monospace'; c.fillStyle = '#7dd3fc'; c.fillText('SOIL SENSOR v1.2', 42, 124);
            // Depth warning line
            c.strokeStyle = '#facc15'; c.lineWidth = 5; c.setLineDash([12, 8]);
            c.beginPath(); c.moveTo(16, 232); c.lineTo(w - 16, 232); c.stroke();
            c.setLineDash([]);
            c.fillStyle = '#fde047'; c.font = 'bold 16px monospace'; c.fillText('BATAS MEDIA TANAM', 36, 222);
            // Gold capacitive sensing stripes
            c.fillStyle = '#d4a336';
            c.fillRect(46, 260, 56, 330);
            c.fillRect(154, 260, 56, 330);
            c.strokeStyle = '#f5d061'; c.lineWidth = 6;
            c.strokeRect(32, 248, 192, 356);
          });
          const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.62, 0.055, 1.85),
            [mats.pcbBlack, mats.pcbBlack, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.36 }), mats.pcbBlack, mats.pcbBlack, mats.pcbBlack]
          );
          body.position.y = 0.25;
          g.add(body);

          // White 3-pin JST connector + colored wires (Red VCC, Black GND, Yellow AOUT)
          const jst = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.2), mats.whitePlastic);
          jst.position.set(0, 0.32, -0.82);
          g.add(jst);

          [
            [-0.09, mats.redWire],
            [0.0, mats.blackWire],
            [0.09, mats.yellowWire],
          ].forEach(([wx, wm]) => {
            const curve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(wx, 0.32, -0.92),
              new THREE.Vector3(wx * 1.4, 0.38, -1.28),
              new THREE.Vector3(wx * 2.2, 0.24, -1.62),
            ]);
            const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.024, 10, false), wm);
            g.add(wire);
          });

          // 555 Timer IC + voltage regulator SMD on upper PCB
          const ic = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.22), mats.darkPlastic);
          ic.position.set(0, 0.3, -0.44);
          g.add(ic);

          enableShadows(g);
          return g;
        }

        // Render specific studio item
        if (id === 'item_melon_plant') {
          // Dedicated close-up studio render of real climbing melon vine with netted fruit, 5-lobed leaves, tendrils & blossoms!
          const textures = createAllPBRTextures();
          const bedBase = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 0.36, 1.15),
            new THREE.MeshStandardMaterial({ color: 0x3b4d47, roughness: 0.55, metalness: 0.35 })
          );
          bedBase.position.set(0, 0.18, 0);
          const soilTop = new THREE.Mesh(
            new THREE.BoxGeometry(1.4, 0.06, 1.05),
            new THREE.MeshStandardMaterial({ map: textures.soil.MOIST.map, bumpMap: textures.soil.MOIST.bumpMap, bumpScale: 0.04, roughness: 0.85 })
          );
          soilTop.position.set(0, 0.37, 0);
          scene.add(bedBase, soilTop);

          const sharedGeos = {
            melonLeaf: createCurvedMelonLeafGeometry(),
            melonFruit: createRibbedMelonGeometry(0.155),
          };
          const plantMats = {
            ...mats,
            trellisTwine: new THREE.MeshStandardMaterial({ color: 0xf1efe6, roughness: 0.82 }),
            vineStem: new THREE.MeshStandardMaterial({ color: 0x3d7328, roughness: 0.7 }),
            tendril: new THREE.MeshStandardMaterial({ color: 0x5c9636, roughness: 0.65 }),
            melonLeaf: new THREE.MeshStandardMaterial({
              map: textures.leaf.map,
              bumpMap: textures.leaf.bumpMap,
              bumpScale: 0.015,
              alphaTest: 0.42,
              side: THREE.DoubleSide,
              roughness: 0.54,
            }),
            melonLeafLight: new THREE.MeshStandardMaterial({
              map: textures.leaf.map,
              bumpMap: textures.leaf.bumpMap,
              bumpScale: 0.015,
              color: 0xeaf7dc,
              alphaTest: 0.42,
              side: THREE.DoubleSide,
              roughness: 0.52,
            }),
            melonRind: new THREE.MeshStandardMaterial({
              map: textures.melon.map,
              bumpMap: textures.melon.bumpMap,
              bumpScale: 0.032,
              roughnessMap: textures.melon.roughnessMap,
              roughness: 0.88,
            }),
            flowerYellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.16, roughness: 0.48, side: THREE.DoubleSide }),
            flowerCenter: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }),
          };
          const vine = createMelonVinePlant({
            textures,
            sharedGeos,
            sharedMats: plantMats,
            basePos: [0, 0.38, 0],
            aisleSign: 1,
            trellisWireY: 2.15,
            seed: 2,
          });
          vine.group.rotation.y = -Math.PI / 2;
          scene.add(vine.group);
          enableShadows(bedBase);
          camera.position.set(0.65, 1.38, 2.38);
          camera.lookAt(0.0, 1.04, 0.0);
        } else if (id === 'item_soil_states') {
          const textures = createAllPBRTextures();
          const bands = [
            { key: 'DRY', x: -1.35, accent: 0xf59e0b },
            { key: 'MOIST', x: 0, accent: 0x22c55e },
            { key: 'WET', x: 1.35, accent: 0x3b82f6 },
          ];
          bands.forEach((b) => {
            const pot = new THREE.Mesh(
              new THREE.BoxGeometry(1.12, 0.5, 1.12),
              new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.25 })
            );
            pot.position.set(b.x, 0.25, 0);
            const rim = new THREE.Mesh(
              new THREE.BoxGeometry(1.18, 0.06, 1.18),
              new THREE.MeshStandardMaterial({ color: b.accent, roughness: 0.4 })
            );
            rim.position.set(b.x, 0.51, 0);
            const set = textures.soil[b.key];
            const soil = new THREE.Mesh(
              new THREE.BoxGeometry(1.02, 0.08, 1.02),
              new THREE.MeshStandardMaterial({
                map: set.map,
                bumpMap: set.bumpMap,
                bumpScale: b.key === 'DRY' ? 0.05 : 0.03,
                roughnessMap: set.roughnessMap,
                roughness: b.key === 'WET' ? 0.2 : 0.9,
              })
            );
            soil.position.set(b.x, 0.51, 0);
            scene.add(pot, rim, soil);
            enableShadows(pot);
          });
          camera.position.set(0, 2.55, 3.15);
          camera.lookAt(0, 0.36, 0);
        } else if (id === 'item_manual_switch') {
          const sw = createManualSwitchBoxAssembly([0, 0.85, 0], [0, 0.1, 0], mats);
          sw.setSwitchState(true);
          scene.add(sw.group);
          enableShadows(sw.group);
          camera.position.set(0.68, 1.18, 1.12);
          camera.lookAt(0, 0.86, 0);
        } else if (id === 'item_capacitive_sensor') {
          const sens = buildCapacitiveSensor();
          // Tilted dramatically over a cutaway root-zone soil sample with full probe + JST wires inside frame!
          const textures = createAllPBRTextures();
          const soilBlock = new THREE.Mesh(
            new THREE.BoxGeometry(1.72, 0.52, 1.05),
            new THREE.MeshStandardMaterial({ map: textures.soil.MOIST.map, bumpMap: textures.soil.MOIST.bumpMap, bumpScale: 0.04, roughness: 0.82 })
          );
          soilBlock.position.set(0, 0.26, 0.36);
          enableShadows(soilBlock);
          scene.add(soilBlock);

          sens.rotation.x = 0.58;
          sens.rotation.y = -0.22;
          sens.position.set(0, 0.68, 0.05);
          scene.add(sens);
          camera.position.set(1.95, 1.85, 3.05);
          camera.lookAt(0, 0.72, 0.02);
        } else if (id === 'item_water_pump_12v') {
          const pump = createWaterPumpAssembly([0, 0.0, 0], mats);
          pump.group.scale.setScalar(1.9);
          pump.group.rotation.y = 0.45;
          scene.add(pump.group);
          enableShadows(pump.group);
          camera.position.set(1.95, 1.55, 2.45);
          camera.lookAt(0, 0.68, 0);
        } else if (id === 'item_water_tank') {
          const tank = createWaterTankAssembly([0, 0, 0], mats);
          tank.setWaterLevel(82);
          scene.add(tank.group);
          enableShadows(tank.group);
          camera.position.set(2.25, 1.78, 3.15);
          camera.lookAt(0, 0.94, 0);
        } else if (id === 'item_drip_hose') {
          const textures = createAllPBRTextures();
          const bed = new THREE.Mesh(
            new THREE.BoxGeometry(2.8, 0.45, 1.25),
            new THREE.MeshStandardMaterial({ map: textures.soil.MOIST.map, bumpMap: textures.soil.MOIST.bumpMap, bumpScale: 0.04, roughness: 0.78 })
          );
          bed.position.set(0, 0.225, 0);
          enableShadows(bed);
          scene.add(bed);

          const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.75, 24), mats.bluePipe);
          mainPipe.rotation.z = Math.PI / 2;
          mainPipe.position.set(0, 0.5, 0.46);
          scene.add(mainPipe);

          [-0.85, 0, 0.85].forEach((x) => {
            const tee = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.16, 18), mats.darkPlastic);
            tee.rotation.z = Math.PI / 2;
            tee.position.set(x, 0.5, 0.46);
            const curve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(x, 0.5, 0.44),
              new THREE.Vector3(x, 0.66, 0.14),
              new THREE.Vector3(x, 0.56, -0.14),
            ]);
            const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.025, 12, false), mats.darkPlastic);
            const emitter = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 16), mats.brass);
            emitter.rotation.x = Math.PI;
            emitter.position.set(x, 0.53, -0.14);
            const drop = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 16), mats.waterDrop);
            drop.scale.set(0.85, 1.35, 0.85);
            drop.position.set(x, 0.47, -0.14);
            scene.add(tee, tube, emitter, drop);
          });
          camera.position.set(0.8, 1.55, 2.3);
          camera.lookAt(0, 0.45, 0.05);
        } else if (id === 'item_esp32_devkit') {
          const esp = buildESP32Module();
          esp.rotation.y = -0.25;
          scene.add(esp);
          camera.position.set(0.45, 1.95, 2.2);
          camera.lookAt(0, 0.25, 0);
        } else if (id === 'item_mosfet_driver') {
          const mos = buildMOSFETModule();
          mos.rotation.y = -0.22;
          scene.add(mos);
          camera.position.set(0.55, 1.85, 2.25);
          camera.lookAt(0, 0.28, 0);
        } else if (id === 'item_power_supply') {
          const psu = buildPSUModule();
          psu.rotation.y = -0.28;
          scene.add(psu);
          camera.position.set(0.5, 1.78, 2.35);
          camera.lookAt(0, 0.36, 0.05);
        } else if (id === 'item_control_box') {
          // Open IP65 Control Enclosure containing ESP32 + MOSFET + PSU + DIN Rail + Color-Coded Wiring!
          const enclosure = new THREE.Mesh(
            new THREE.BoxGeometry(2.9, 1.95, 0.48),
            new THREE.MeshStandardMaterial({ color: 0xdbe4e8, roughness: 0.38, metalness: 0.15 })
          );
          enclosure.position.set(0, 1.02, -0.24);
          const innerPlate = new THREE.Mesh(
            new THREE.BoxGeometry(2.62, 1.68, 0.06),
            new THREE.MeshStandardMaterial({ color: 0x26353a, roughness: 0.5, metalness: 0.4 })
          );
          innerPlate.position.set(0, 1.02, 0.01);
          scene.add(enclosure, innerPlate);

          const esp = buildESP32Module();
          esp.scale.setScalar(0.52);
          esp.rotation.x = Math.PI / 2;
          esp.position.set(-0.62, 1.34, 0.05);
          scene.add(esp);

          const mos = buildMOSFETModule();
          mos.scale.setScalar(0.48);
          mos.rotation.x = Math.PI / 2;
          mos.position.set(0.66, 1.34, 0.05);
          scene.add(mos);

          const psu = buildPSUModule();
          psu.scale.setScalar(0.46);
          psu.rotation.x = Math.PI / 2;
          psu.position.set(0, 0.58, 0.06);
          scene.add(psu);

          // Color-coded internal jumper wires
          const wireRoutes = [
            [[0.0, 0.8, 0.2], [-0.45, 1.15, 0.24], mats.orangeWire],
            [[0.22, 0.8, 0.2], [0.68, 1.12, 0.24], mats.redWire],
            [[-0.08, 1.32, 0.22], [0.22, 1.32, 0.26], mats.cyanWire],
            [[-0.22, 0.8, 0.18], [-0.55, 1.15, 0.18], mats.blackWire],
          ];
          wireRoutes.forEach(([p1, p2, wm]) => {
            const c = new THREE.CatmullRomCurve3([
              new THREE.Vector3(...p1),
              new THREE.Vector3((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 0.08, 0.34),
              new THREE.Vector3(...p2),
            ]);
            scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.022, 10, false), wm));
          });

          // Waterproof cable glands at bottom
          [-0.7, -0.25, 0.25, 0.7].forEach((gx) => {
            const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.2, 16), mats.darkPlastic);
            gland.position.set(gx, -0.02, -0.1);
            scene.add(gland);
          });
          enableShadows(enclosure);
          camera.position.set(0.68, 1.32, 4.15);
          camera.lookAt(0, 0.96, 0);
        } else if (id === 'item_rgb_lamp') {
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.44, 24), mats.darkMetal);
          base.position.y = 0.22;
          for (let r = 0; r < 3; r++) {
            const thread = new THREE.Mesh(new THREE.TorusGeometry(0.3 - r * 0.015, 0.028, 10, 28), mats.aluminum);
            thread.rotation.x = Math.PI / 2;
            thread.position.y = 0.12 + r * 0.1;
            scene.add(thread);
          }
          const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.34, 0.26, 28), mats.darkPlastic);
          collar.position.y = 0.56;
          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(0.56, 32, 24),
            new THREE.MeshPhysicalMaterial({ color: 0x312e81, roughness: 0.15, metalness: 0.08, transparent: true, opacity: 0.46 })
          );
          dome.position.y = 1.02;
          const domeRim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.032, 12, 32), mats.aluminum);
          domeRim.rotation.x = Math.PI / 2;
          domeRim.position.y = 0.69;
          scene.add(base, collar, dome, domeRim);
          // Visible vivid R / G / B internal LEDs
          [
            [-0.2, 0.98, 0.16, 0xff2d55],
            [0.2, 0.98, 0.16, 0x22c55e],
            [0.0, 1.14, -0.08, 0x3b82f6],
          ].forEach(([x, y, z, col]) => {
            const d = new THREE.Mesh(
              new THREE.SphereGeometry(0.13, 18, 18),
              new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 2.6 })
            );
            d.position.set(x, y, z);
            scene.add(d);
          });
          enableShadows(base);
          camera.position.set(0.95, 1.38, 2.55);
          camera.lookAt(0, 0.82, 0);
        } else if (id === 'item_decor_buzzer') {
          const board = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 1.05), mats.pcbBlue);
          board.position.y = 0.08;
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.46, 32), mats.darkPlastic);
          cyl.position.set(-0.08, 0.35, 0);
          const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 20), mats.aluminum);
          hole.position.set(-0.08, 0.57, 0);
          const plusRing = new THREE.Mesh(
            new THREE.RingGeometry(0.32, 0.38, 32),
            new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide })
          );
          plusRing.rotation.x = -Math.PI / 2;
          plusRing.position.set(-0.08, 0.585, 0);
          scene.add(board, cyl, hole, plusRing);
          for (let i = 0; i < 3; i++) {
            const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.03), mats.goldPin);
            p.position.set(0.68, 0.12, -0.18 + i * 0.18);
            scene.add(p);
          }
          enableShadows(board);
          enableShadows(cyl);
          camera.position.set(1.1, 1.25, 1.85);
          camera.lookAt(0, 0.28, 0);
        } else if (id === 'item_iot_mqtt_hub') {
          // 3D Isometric IoT Communication Scene: ESP32 Node -> Virtual MQTT Broker Server -> Tablet Dashboard
          const esp = buildESP32Module();
          esp.scale.setScalar(0.58);
          esp.position.set(-1.58, 0.04, 0.15);
          esp.rotation.y = 0.25;
          scene.add(esp);

          // Center Virtual MQTT Broker Cube with glowing telemetry bands
          const brokerTex = makeCanvasTex(320, 320, (c, w, h) => {
            c.fillStyle = '#0f2736'; c.fillRect(0, 0, w, h);
            c.strokeStyle = '#38bdf8'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28);
            c.fillStyle = '#6ee7b7'; c.font = 'bold 34px sans-serif'; c.fillText('MQTT', 102, 118);
            c.fillStyle = '#ffffff'; c.font = 'bold 26px sans-serif'; c.fillText('BROKER', 94, 160);
            c.fillStyle = '#7dd3fc'; c.font = 'bold 20px monospace'; c.fillText('lab-broker', 92, 212);
          });
          const brokerCube = new THREE.Mesh(
            new THREE.BoxGeometry(0.92, 0.92, 0.92),
            new THREE.MeshStandardMaterial({ map: brokerTex, roughness: 0.28, metalness: 0.35 })
          );
          brokerCube.position.set(0, 0.5, 0);
          brokerCube.rotation.y = -0.3;
          scene.add(brokerCube);

          // Sleek Tablet Dashboard on Right
          const dashTex = makeCanvasTex(480, 320, (c, w, h) => {
            c.fillStyle = '#0c1b18'; c.fillRect(0, 0, w, h);
            c.fillStyle = '#6ee7b7'; c.font = 'bold 20px sans-serif'; c.fillText('DASHBOARD BED A • LIVE', 24, 38);
            const cards = [
              [22, 58, 208, 110, '#14382a', '#34d399', 'KELEMBAPAN', '46%'],
              [248, 58, 208, 110, '#2c2214', '#fbbf24', 'POMPA', 'OFF'],
              [22, 184, 208, 110, '#122c3c', '#38bdf8', 'BROKER', 'CONNECTED'],
              [248, 184, 208, 110, '#1d1c38', '#a78bfa', 'SEQ / 2s', '#14 • OK'],
            ];
            cards.forEach(([x, y, cw, ch, bg, st, lbl, val]) => {
              c.fillStyle = bg; c.fillRect(x, y, cw, ch);
              c.strokeStyle = st; c.lineWidth = 3; c.strokeRect(x, y, cw, ch);
              c.fillStyle = st; c.font = 'bold 16px sans-serif'; c.fillText(lbl, x + 16, y + 34);
              c.fillStyle = '#ffffff'; c.font = 'bold 34px sans-serif'; c.fillText(val, x + 16, y + 84);
            });
          });
          const tabletBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.96, 0.08), mats.darkMetal);
          tabletBody.position.set(1.56, 0.56, 0.05);
          tabletBody.rotation.y = -0.35;
          const tabletScreen = new THREE.Mesh(
            new THREE.PlaneGeometry(1.34, 0.86),
            new THREE.MeshStandardMaterial({ map: dashTex, emissiveMap: dashTex, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.18 })
          );
          tabletScreen.position.set(1.54, 0.56, 0.095);
          tabletScreen.rotation.y = -0.35;
          scene.add(tabletBody, tabletScreen);

          // Glowing data packet bridges
          [
            [-1.02, 0.42, -0.52, 0.52, 0x34d399],
            [0.52, 0.52, 1.0, 0.54, 0x38bdf8],
          ].forEach(([x1, y1, x2, y2, col]) => {
            const c = new THREE.CatmullRomCurve3([
              new THREE.Vector3(x1, y1, 0.08),
              new THREE.Vector3((x1 + x2) / 2, Math.max(y1, y2) + 0.24, 0.08),
              new THREE.Vector3(x2, y2, 0.08),
            ]);
            scene.add(
              new THREE.Mesh(
                new THREE.TubeGeometry(c, 18, 0.03, 12, false),
                new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.2 })
              )
            );
          });

          enableShadows(brokerCube);
          enableShadows(tabletBody);
          camera.position.set(0.02, 2.05, 5.25);
          camera.lookAt(0, 0.5, 0);
        }

        renderer.render(scene, camera);
      }, itemId);

      await page.waitForTimeout(90);
      const pngPath = path.join(TMP_PNG_DIR, `${itemId}.png`);
      const webpPublic = path.join(PUBLIC_ITEMS_DIR, `${itemId}.webp`);
      const webpDocs = path.join(DOCS_ITEMS_DIR, `${itemId}.webp`);
      await page.screenshot({ path: pngPath });
      pngToWebp(pngPath, webpPublic);
      fs.copyFileSync(webpPublic, webpDocs);
      const kb = (fs.statSync(webpPublic).size / 1024).toFixed(1);
      rendered.push([itemId, webpPublic]);
      console.log(`✓ Rendered ${itemId}.webp (${kb} KB)`);
    }

    const proofPath = path.join(DOCS_ITEMS_DIR, 'ALL_16_ITEMS_PROOF_SHEET.png');
    buildContactSheet(rendered, proofPath);
    console.log(`✓ Contact sheet saved: ${proofPath}`);
    await ctx.close();
  } finally {
    await browser.close();
    server.kill('SIGTERM');
    fs.rmSync(TMP_PNG_DIR, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('ITEM ASSET GENERATOR FAILED:', err);
  process.exit(1);
});
