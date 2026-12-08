import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import denah from '../config/denah3d.json' with { type: 'json' };

// Locked CP02 Option D — Bright School Practical Greenhouse
export const OPTION_D_THEME = Object.freeze({
  bgHex: 0xdde7dc,
  pedestalHex: 0xaab7aa,
  floorHex: 0xd3d9d4,
  aisleHex: 0xbec6c0,
  frameHex: 0x506066,
  glassHex: 0xfafdfb,
  edgeHex: 0x64857e,
  soilDryHex: 0x8c6b4a,
  soilMoistHex: 0x5d4532,
  soilWetHex: 0x332216,
  leafHex: 0x438a42,
  melonHex: 0x92b854,
  hoseIdleHex: 0x1d6fa5,
  hoseFlowHex: 0x38bdf8,
});

export function detectWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export class GreenhouseScene {
  constructor(container, { onReady, onError } = {}) {
    this.container = container;
    this.onReady = onReady;
    this.onError = onError;
    this.disposed = false;
    this.reducedMotion = false;
    this.stageMode = 'LOBBY_LOADING';
    this.clock = new THREE.Clock();
    this.rafId = null;
    this.hotspots = {};
    this.isFlowing = false;
    this.waterPulses = [];

    try {
      this._initRenderer();
      this._initLights();
      this._buildPedestalAndFloor();
      this._buildGreenhouseShell();
      this._buildState0Interior();
      this._buildWarpStreaks();
      this._loadHeroMelonAsync();
      this.resize();
      this._startLoop();
      if (this.onReady) this.onReady();
    } catch (err) {
      if (this.onError) this.onError(err);
    }
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(OPTION_D_THEME.bgHex, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.className = 'greenhouse-canvas';
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(OPTION_D_THEME.bgHex);
    this.scene.fog = new THREE.FogExp2(OPTION_D_THEME.bgHex, 0.014);

    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 80);
    const lobbyCam = denah.camera.lobby;
    this.camera.position.set(...lobbyCam.pos);
    this.camera.lookAt(...lobbyCam.look);
  }

  _initLights() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 1.24);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xfff9e8, 1.5);
    this.keyLight.position.set(7, 11, 8);
    this.scene.add(this.keyLight);

    const rimLight = new THREE.DirectionalLight(OPTION_D_THEME.edgeHex, 0.55);
    rimLight.position.set(-8, 6, -9);
    this.scene.add(rimLight);

    this.interiorGlow = new THREE.PointLight(0xfffbe6, 0.75, 15, 1.2);
    this.interiorGlow.position.set(0, 2.25, -4.1);
    this.scene.add(this.interiorGlow);
  }

  _buildPedestalAndFloor() {
    const { floor } = denah;
    const pedGeo = new THREE.BoxGeometry(floor.size[0] + 1.1, 0.16, floor.size[2] + 1.1);
    const pedMat = new THREE.MeshStandardMaterial({ color: OPTION_D_THEME.pedestalHex, roughness: 0.82 });
    const pedestal = new THREE.Mesh(pedGeo, pedMat);
    pedestal.position.set(floor.center[0], -0.14, floor.center[2]);
    this.scene.add(pedestal);

    const floorGeo = new THREE.BoxGeometry(...floor.size);
    const floorMat = new THREE.MeshStandardMaterial({ color: OPTION_D_THEME.floorHex, roughness: 0.88 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(...floor.center);
    this.scene.add(floorMesh);

    const aisleGeo = new THREE.BoxGeometry(denah.aisle.width, 0.02, floor.size[2] - 0.4);
    const aisleMat = new THREE.MeshStandardMaterial({ color: OPTION_D_THEME.aisleHex, roughness: 0.72 });
    const aisleMesh = new THREE.Mesh(aisleGeo, aisleMat);
    aisleMesh.position.set(0, 0.055, floor.center[2]);
    this.scene.add(aisleMesh);
  }

  _buildGreenhouseShell() {
    const { shell, doors } = denah;
    const w = shell.width;
    const d = shell.depth;
    const eave = shell.eave_height;
    const ridge = shell.ridge_height;
    const hw = w / 2;
    const halfDoorW = doors.opening_width / 2;
    const doorH = doors.opening_height;

    const frameMat = new THREE.MeshStandardMaterial({
      color: OPTION_D_THEME.frameHex,
      roughness: 0.44,
      metalness: 0.45,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: OPTION_D_THEME.glassHex,
      transparent: true,
      opacity: 0.27,
      roughness: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: OPTION_D_THEME.edgeHex,
      transparent: true,
      opacity: 0.8,
    });

    const addPanel = (pw, ph, pos, ry = 0) => {
      const geo = new THREE.PlaneGeometry(pw, ph);
      const mesh = new THREE.Mesh(geo, glassMat);
      mesh.position.set(...pos);
      mesh.rotation.y = ry;
      this.scene.add(mesh);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      edges.position.copy(mesh.position);
      edges.rotation.copy(mesh.rotation);
      this.scene.add(edges);
    };

    const addBeam = (sx, sy, sz, px, py, pz) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), frameMat);
      mesh.position.set(px, py, pz);
      this.scene.add(mesh);
    };

    addPanel(d, eave, [-hw, eave / 2, -d / 2], Math.PI / 2);
    addPanel(d, eave, [hw, eave / 2, -d / 2], Math.PI / 2);
    addPanel(w, eave, [0, eave / 2, -d], 0);

    // Front facade z=0 with explicit unobstructed doorway [-0.9..+0.9, 0..2.2]
    const sideFrontW = hw - halfDoorW;
    addPanel(sideFrontW, eave, [-halfDoorW - sideFrontW / 2, eave / 2, 0], 0);
    addPanel(sideFrontW, eave, [halfDoorW + sideFrontW / 2, eave / 2, 0], 0);
    addPanel(doors.opening_width, eave - doorH, [0, doorH + (eave - doorH) / 2, 0], 0);

    const gableShape = new THREE.Shape();
    gableShape.moveTo(-hw, eave);
    gableShape.lineTo(0, ridge);
    gableShape.lineTo(hw, eave);
    gableShape.closePath();
    const gableGeo = new THREE.ShapeGeometry(gableShape);
    [0, -d].forEach((zp) => {
      const gm = new THREE.Mesh(gableGeo, glassMat);
      gm.position.z = zp;
      this.scene.add(gm);
      const ge = new THREE.LineSegments(new THREE.EdgesGeometry(gableGeo), edgeMat);
      ge.position.z = zp;
      this.scene.add(ge);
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
      this.scene.add(grp);
    });

    const post = 0.065;
    [
      [-hw, 0],
      [hw, 0],
      [-hw, -d],
      [hw, -d],
      [-hw, -d / 2],
      [hw, -d / 2],
      [-halfDoorW, 0],
      [halfDoorW, 0],
    ].forEach(([px, pz]) => addBeam(post, eave, post, px, eave / 2, pz));

    addBeam(doors.opening_width + post, post, post, 0, doorH, 0);
    addBeam(post, post, d, 0, ridge, -d / 2);
    addBeam(post, post, d, -hw, eave, -d / 2);
    addBeam(post, post, d, hw, eave, -d / 2);

    // Two separate pivoted double doors
    const [leafW, leafH, leafD] = doors.leaf_size;
    const makeDoorLeaf = (hingePos, dirSign) => {
      const pivot = new THREE.Group();
      pivot.position.set(...hingePos);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.05, leafH - 0.05, leafD * 0.4), glassMat);
      leaf.position.set((dirSign * leafW) / 2, leafH / 2, 0);
      pivot.add(leaf);
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(leafW, leafH, leafD)),
        edgeMat
      );
      edges.position.copy(leaf.position);
      pivot.add(edges);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.07), frameMat);
      handle.position.set(dirSign * (leafW - 0.09), 1.05, 0.03);
      pivot.add(handle);
      this.scene.add(pivot);
      return pivot;
    };

    this.leftDoorPivot = makeDoorLeaf(doors.hinges[0], 1);
    this.rightDoorPivot = makeDoorLeaf(doors.hinges[1], -1);
  }

  _buildState0Interior() {
    // STRICT STATE 0 CONVENTIONAL GREENHOUSE:
    // Beds A/B, 6 melon vines, soil (dynamic Bed A), tank (dynamic water level), pump, manual switch, hose + drip.
    // ZERO pre-installed IoT sensors, ESP32, or dashboard!
    const borderMat = new THREE.MeshStandardMaterial({ color: OPTION_D_THEME.frameHex, roughness: 0.55 });
    this.bedASoilMat = new THREE.MeshStandardMaterial({ color: OPTION_D_THEME.soilDryHex, roughness: 0.96 });
    const bedBSoilMat = new THREE.MeshStandardMaterial({ color: OPTION_D_THEME.soilMoistHex, roughness: 0.94 });
    const leafMat = new THREE.MeshStandardMaterial({ color: OPTION_D_THEME.leafHex, roughness: 0.65 });
    const melonMat = new THREE.MeshStandardMaterial({ color: OPTION_D_THEME.melonHex, roughness: 0.48 });

    this.heroMelonPlaceholder = null;

    denah.beds.forEach((bed, bi) => {
      const [bx, by, bz] = bed.center;
      const [bw, bh, bd] = bed.size;

      const box = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), borderMat);
      box.position.set(bx, by, bz);
      this.scene.add(box);

      const soil = new THREE.Mesh(
        new THREE.BoxGeometry(bw - 0.1, 0.08, bd - 0.1),
        bi === 0 ? this.bedASoilMat : bedBSoilMat
      );
      soil.position.set(bx, by + bh / 2 - 0.02, bz);
      this.scene.add(soil);

      bed.trellis_centers.forEach(([tx, ty, tz], vi) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.9, 8), borderMat);
        pole.position.set(tx, ty + 0.95, tz);
        this.scene.add(pole);

        for (let l = 0; l < 5; l++) {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 6), leafMat);
          leaf.scale.set(1.25, 0.22, 0.92);
          leaf.position.set(tx + (l % 2 === 0 ? 0.22 : -0.22), ty + 0.42 + l * 0.31, tz + (l % 2 === 0 ? 0.05 : -0.05));
          this.scene.add(leaf);
        }

        const melon = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), melonMat);
        melon.scale.set(0.95, 1.18, 0.95);
        melon.position.set(tx + (bi === 0 ? 0.18 : -0.18), ty + 0.72 + (vi % 2) * 0.24, tz + 0.1);
        this.scene.add(melon);
        if (bi === 0 && vi === 1) this.heroMelonPlaceholder = melon;
      });
    });

    // Water Tank (outer shell + dynamic inner water column)
    const [tx, ty, tz] = denah.tank;
    const tankOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 1.28, 20),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.38, roughness: 0.2 })
    );
    tankOuter.position.set(tx, ty, tz);
    this.scene.add(tankOuter);

    this.tankWaterMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.41, 0.41, 1.18, 16),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.72, roughness: 0.2 })
    );
    this.tankWaterMesh.position.set(tx, ty, tz);
    this.scene.add(this.tankWaterMesh);

    // DC Pump
    const [px, py, pz] = denah.pump;
    this.pumpMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.22, 0.38, 16),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })
    );
    this.pumpMesh.position.set(px, py + 0.19, pz);
    this.scene.add(this.pumpMesh);

    // Manual Switch Box (State 0)
    const swGroup = new THREE.Group();
    swGroup.position.set(1.45, 1.12, -7.2);
    const swBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.30, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
    );
    swGroup.add(swBox);
    this.switchLever = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.10, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
    );
    this.switchLever.position.set(0, -0.02, 0.08);
    swGroup.add(this.switchLever);
    this.scene.add(swGroup);

    // Irrigation hose routing (Bed A active line + Bed B passive line + 3 drip branches)
    this.bedAHoseMat = new THREE.MeshStandardMaterial({
      color: OPTION_D_THEME.hoseIdleHex,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.38,
    });
    const passiveHoseMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55 });

    const addTube = (pts, radius, mat) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 10, false), mat));
      return curve;
    };

    const manifoldCurve = addTube(
      [
        [2.4, 0.24, -7.8],
        [1.8, 0.24, -7.8],
        [1.25, 0.22, -7.45],
        [-1.25, 0.22, -7.45],
      ],
      0.04,
      this.bedAHoseMat
    );
    const bedACurve = addTube(
      [
        [-1.25, 0.22, -7.45],
        [-1.25, 0.47, -7.15],
        [-1.25, 0.47, -4.2],
        [-1.25, 0.47, -1.65],
      ],
      0.038,
      this.bedAHoseMat
    );
    addTube(
      [
        [1.25, 0.22, -7.45],
        [1.25, 0.47, -7.15],
        [1.25, 0.47, -4.2],
        [1.25, 0.47, -1.65],
      ],
      0.032,
      passiveHoseMat
    );
    [-2.0, -4.0, -6.0].forEach((tzPos) => {
      addTube(
        [
          [-1.25, 0.47, tzPos],
          [-1.52, 0.48, tzPos],
          [-1.80, 0.45, tzPos],
        ],
        0.02,
        this.bedAHoseMat
      );
    });

    // FX-001 / FX-002 animated water droplets/pulses (visible ONLY when pump flowing!)
    const pulseMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.9,
    });
    const pulseGeo = new THREE.SphereGeometry(0.055, 8, 8);
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(pulseGeo, pulseMat);
      m.visible = false;
      this.scene.add(m);
      this.waterPulses.push({
        mesh: m,
        curve: i < 3 ? manifoldCurve : bedACurve,
        offset: (i % 5) / 5,
      });
    }

    // 3 State-0 Hotspots for S03 exploration (well-separated in 3D & screen space)
    this.hotspots = {
      bedA: { anchor: new THREE.Vector3(-1.65, 0.72, -4.1) },
      tank: { anchor: new THREE.Vector3(2.15, 1.72, -7.6) },
      pumpStation: { anchor: new THREE.Vector3(1.25, 0.42, -6.2) },
    };
  }

  _buildWarpStreaks() {
    const count = 32;
    const positions = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = 1.65 + (i % 3) * 0.45;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r * 0.72;
      const zStart = -1.5 - (i % 4) * 1.1;
      positions.set([x, y, zStart, x, y, zStart - 1.3], i * 6);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.warpMat = new THREE.LineBasicMaterial({ color: 0x64857e, transparent: true, opacity: 0 });
    this.warpStreaks = new THREE.LineSegments(geo, this.warpMat);
    this.warpStreaks.visible = false;
    this.camera.add(this.warpStreaks);
    this.scene.add(this.camera);
  }

  _loadHeroMelonAsync() {
    const loader = new GLTFLoader();
    loader.load(
      './assets/melon_cantaloupe_cc0.glb',
      (gltf) => {
        if (this.disposed || !this.heroMelonPlaceholder) return;
        const model = gltf.scene;
        model.scale.setScalar(0.18);
        model.position.copy(this.heroMelonPlaceholder.position);
        this.heroMelonPlaceholder.visible = false;
        this.scene.add(model);
      },
      undefined,
      () => {}
    );
  }

  setReducedMotion(reduced) {
    this.reducedMotion = Boolean(reduced);
  }

  setDoorAngle(deg) {
    const rad = THREE.MathUtils.degToRad(deg);
    if (this.leftDoorPivot) this.leftDoorPivot.rotation.y = -rad;
    if (this.rightDoorPivot) this.rightDoorPivot.rotation.y = rad;
  }

  setStageMode(mode) {
    this.stageMode = mode;
    if (mode === 'LOBBY_READY' || mode === 'LOBBY_LOADING') {
      this.setDoorAngle(0);
      this.warpMat.opacity = 0;
      this.warpStreaks.visible = false;
      this.camera.position.set(...denah.camera.lobby.pos);
      this.camera.lookAt(...denah.camera.lobby.look);
    } else if (mode === 'EXPLORE' || mode === 'MANUAL_SIM') {
      this.setDoorAngle(95);
      this.warpMat.opacity = 0;
      this.warpStreaks.visible = false;
      if (mode === 'MANUAL_SIM') {
        this.camera.position.set(0.55, 1.62, -1.55);
        this.camera.lookAt(-0.75, 0.85, -5.2);
      } else {
        this.camera.position.set(...denah.camera.interior_stop.pos);
        this.camera.lookAt(...denah.camera.interior_stop.look);
      }
    }
    this.resize();
  }

  applyEntryFrame(frame) {
    this.setDoorAngle(frame.doorAngleDeg);
    this.camera.position.set(...frame.pos);
    this.camera.lookAt(...frame.look);
    this.warpMat.opacity = frame.warpIntensity;
    this.warpStreaks.visible = frame.warpIntensity > 0.01;
    this.camera.rotation.z = 0;
  }

  /**
   * Synchronize visual 3D state strictly from Single Source of Truth simulation state (Bab XI §11.2).
   */
  syncSimulationVisuals({ visualBand, pumpOn, isFlowing, tankLevelPct, weatherPhase }) {
    // Soil moisture visual state (OBJ-002 / OBJ-003 / OBJ-004)
    if (this.bedASoilMat) {
      if (visualBand === 'DRY') {
        this.bedASoilMat.color.setHex(OPTION_D_THEME.soilDryHex);
        this.bedASoilMat.roughness = 0.98;
      } else if (visualBand === 'WET') {
        this.bedASoilMat.color.setHex(OPTION_D_THEME.soilWetHex);
        this.bedASoilMat.roughness = 0.28;
      } else {
        this.bedASoilMat.color.setHex(OPTION_D_THEME.soilMoistHex);
        this.bedASoilMat.roughness = 0.85;
      }
    }

    // Manual switch physical toggle (AN-002)
    if (this.switchLever) {
      this.switchLever.position.y = pumpOn ? 0.04 : -0.04;
      this.switchLever.material.color.setHex(pumpOn ? 0x16a34a : 0xdc2626);
    }

    // Irrigation hose & water pulses (AN-004 / AN-005: NEVER flows if pump OFF!)
    this.isFlowing = Boolean(isFlowing);
    if (this.bedAHoseMat) {
      this.bedAHoseMat.color.setHex(this.isFlowing ? OPTION_D_THEME.hoseFlowHex : OPTION_D_THEME.hoseIdleHex);
      this.bedAHoseMat.emissive.setHex(this.isFlowing ? 0x0284c7 : 0x000000);
      this.bedAHoseMat.emissiveIntensity = this.isFlowing ? 0.35 : 0;
    }

    // Tank water height scaled strictly to tankLevelPct
    if (this.tankWaterMesh) {
      const frac = Math.max(0.02, Math.min(1, tankLevelPct / 100));
      this.tankWaterMesh.scale.y = frac;
      this.tankWaterMesh.position.y = denah.tank[1] - (1 - frac) * 0.59;
      this.tankWaterMesh.visible = tankLevelPct > 0;
    }

    // Daylight shift (FX-008 / AN-016)
    const skyByPhase = {
      Pagi: { bg: 0xdde7dc, amb: 1.24, key: 1.5 },
      Siang: { bg: 0xe6efe6, amb: 1.38, key: 1.65 },
      Sore: { bg: 0xd9dfd2, amb: 1.05, key: 1.25 },
      Malam: { bg: 0x9aa9a4, amb: 0.75, key: 0.85 },
    };
    const sky = skyByPhase[weatherPhase] || skyByPhase.Pagi;
    this.scene.background.setHex(sky.bg);
    this.scene.fog.color.setHex(sky.bg);
    this.renderer.setClearColor(sky.bg, 1);
    this.ambientLight.intensity = sky.amb;
    this.keyLight.intensity = sky.key;
  }

  projectHotspots() {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const isNarrow = rect.width < 520;
    const minX = isNarrow ? 20 : 14;
    const maxX = isNarrow ? 80 : 86;
    const out = {};
    Object.entries(this.hotspots).forEach(([id, obj]) => {
      const v = obj.anchor.clone().project(this.camera);
      out[id] = {
        xPct: Math.max(minX, Math.min(maxX, (v.x * 0.5 + 0.5) * 100)),
        yPct: Math.max(34, Math.min(84, (-v.y * 0.5 + 0.5) * 100)),
      };
    });
    return out;
  }

  resize() {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    const isLobby = this.stageMode === 'LOBBY_READY' || this.stageMode === 'LOBBY_LOADING';
    this.camera.fov = width < 520 ? (isLobby ? 52 : 64) : (isLobby ? 36 : 53);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  _startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const t = this.clock.getElapsedTime();

      if (this.stageMode === 'LOBBY_READY' && !this.reducedMotion) {
        const base = denah.camera.lobby;
        this.camera.position.set(
          base.pos[0] + Math.sin(t * 0.55) * 0.16,
          base.pos[1] + Math.cos(t * 0.42) * 0.07,
          base.pos[2] + Math.cos(t * 0.5) * 0.12
        );
        this.camera.lookAt(...base.look);
      }

      // Water pulses animate ONLY when pump is actively flowing (disabled on OFF or reduced motion)
      this.waterPulses.forEach((wp) => {
        if (!this.isFlowing) {
          wp.mesh.visible = false;
          return;
        }
        wp.mesh.visible = true;
        const u = this.reducedMotion ? wp.offset : (wp.offset + t * 0.55) % 1;
        wp.mesh.position.copy(wp.curve.getPointAt(u));
      });

      this.renderer.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
