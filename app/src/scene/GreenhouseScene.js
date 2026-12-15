import * as THREE from 'three';
import denah from '../config/denah3d.json' with { type: 'json' };
import { derive3DFxState } from '../core/assets/finalAssetCatalog.js';
import { createAllPBRTextures } from './pbrTextures.js';
import {
  createCP04HardwareAssemblies,
  createCurvedMelonLeafGeometry,
  createGreenhouseArchitecture,
  createIrrigationAssembly,
  createManualSwitchBoxAssembly,
  createMelonVinePlant,
  createRaisedBedAssembly,
  createRibbedMelonGeometry,
  createWaterPumpAssembly,
  createWaterTankAssembly,
} from './assetFactory.js';

// Locked CP02 Option D — Bright School Practical Greenhouse (Upgraded Realistic Botanical & Mechanical Assets)
export const OPTION_D_THEME = Object.freeze({
  bgHex: 0xdde7dc,
  frameHex: 0x5c6d73,
  edgeHex: 0x64857e,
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
    this.entryAnim = null;
    this.resizeObserver = null;
    this.hotspots = {};
    this.isFlowing = false;
    this.pumpOn = false;
    this.paused = false;
    this.currentVisualBand = 'DRY';
    this.currentBedBVisualBand = 'MOIST';
    this.hardwareVisualState = {
      worldState: 0,
      placements: {},
      esp32Powered: false,
      driverActive: false,
      wiringValid: false,
    };

    try {
      this._initRenderer();
      this.textures = createAllPBRTextures();
      this._initEnvironmentAndLights();
      this._buildSharedMaterialsAndGeometries();
      this._buildSceneContents();
      this._buildWarpStreaks();
      this.resize();
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(this.container);
      }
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
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.renderer.domElement.className = 'greenhouse-canvas';
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xdce8dc, 0.011);

    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 100);
    const lobbyCam = denah.camera.lobby;
    this.camera.position.set(...lobbyCam.pos);
    this.camera.lookAt(...lobbyCam.look);
  }

  _initEnvironmentAndLights() {
    // Physical sky dome background + PMREM IBL reflection map so glass, galvanized steel, brass, & wet soil catch daylight!
    this.scene.background = this.textures.sky;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    this.envRT = pmrem.fromEquirectangular(this.textures.sky);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xf2faef, 0x6b7f5d, 0.92);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff6e0, 1.85);
    this.sunLight.position.set(8.5, 13.5, 7.5);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(512, 512);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 32;
    this.sunLight.shadow.camera.left = -8;
    this.sunLight.shadow.camera.right = 8;
    this.sunLight.shadow.camera.top = 8;
    this.sunLight.shadow.camera.bottom = -8;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight(0xcfe8e4, 0.45);
    this.fillLight.position.set(-7, 6, -9);
    this.scene.add(this.fillLight);
  }

  _buildSharedMaterialsAndGeometries() {
    this.sharedGeos = {
      melonLeaf: createCurvedMelonLeafGeometry(),
      melonFruit: createRibbedMelonGeometry(0.138),
    };

    this.sharedMats = {
      galvSteel: new THREE.MeshStandardMaterial({
        color: 0x7b8c92,
        roughness: 0.34,
        metalness: 0.72,
      }),
      darkMetal: new THREE.MeshStandardMaterial({
        color: 0x2c363c,
        roughness: 0.4,
        metalness: 0.78,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: 0xc29b45,
        roughness: 0.3,
        metalness: 0.82,
      }),
      darkPlastic: new THREE.MeshStandardMaterial({
        color: 0x1e2528,
        roughness: 0.56,
        metalness: 0.08,
      }),
      trellisTwine: new THREE.MeshStandardMaterial({
        color: 0xf1efe6,
        roughness: 0.82,
      }),
      vineStem: new THREE.MeshStandardMaterial({
        color: 0x487a2e,
        roughness: 0.72,
      }),
      tendril: new THREE.MeshStandardMaterial({
        color: 0x62993d,
        roughness: 0.65,
      }),
      melonLeaf: new THREE.MeshStandardMaterial({
        map: this.textures.leaf.map,
        bumpMap: this.textures.leaf.bumpMap,
        bumpScale: 0.015,
        alphaTest: 0.42,
        side: THREE.DoubleSide,
        roughness: 0.58,
        metalness: 0.02,
      }),
      melonLeafLight: new THREE.MeshStandardMaterial({
        map: this.textures.leaf.map,
        bumpMap: this.textures.leaf.bumpMap,
        bumpScale: 0.015,
        color: 0xeaf7dc,
        alphaTest: 0.42,
        side: THREE.DoubleSide,
        roughness: 0.54,
        metalness: 0.02,
      }),
      melonRind: new THREE.MeshStandardMaterial({
        map: this.textures.melon.map,
        bumpMap: this.textures.melon.bumpMap,
        bumpScale: 0.028,
        roughnessMap: this.textures.melon.roughnessMap,
        roughness: 0.92,
        metalness: 0.02,
      }),
      flowerYellow: new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0x854d0e,
        emissiveIntensity: 0.14,
        roughness: 0.5,
        side: THREE.DoubleSide,
      }),
      flowerCenter: new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.6,
      }),
    };
  }

  _buildSceneContents() {
    // 1. Realistic Tropical School Greenhouse Shell + Outdoor Garden Surroundings + Framed Double Doors
    const arch = createGreenhouseArchitecture(denah, this.textures, this.sharedMats);
    this.scene.add(arch.group);
    this.leftDoorPivot = arch.leftDoorPivot;
    this.rightDoorPivot = arch.rightDoorPivot;

    // 2. Raised Cultivation Beds A & B + Real Climbing Melon Vines (Palmate Leaves, Netted Cantaloupes, Tendrils, Blossoms!)
    denah.beds.forEach((bed, bi) => {
      const isBedA = bi === 0;
      const bedAsm = createRaisedBedAssembly(bed, this.textures, this.sharedMats, isBedA);
      this.scene.add(bedAsm.group);
      if (isBedA) this.bedASoilMat = bedAsm.soilMat;
      else this.bedBSoilMat = bedAsm.soilMat;

      const aisleSign = isBedA ? 1 : -1;
      bed.trellis_centers.forEach(([tx, ty, tz], vi) => {
        const plant = createMelonVinePlant({
          textures: this.textures,
          sharedGeos: this.sharedGeos,
          sharedMats: this.sharedMats,
          basePos: [tx, ty - 0.02, tz],
          aisleSign,
          trellisWireY: bedAsm.wireY,
          seed: bi * 10 + vi + 1,
        });
        this.scene.add(plant.group);
      });
    });

    // 3. State 0 Conventional Equipment (ZERO pre-installed IoT hardware, ESP32, or Dashboard!)
    this.tankAsm = createWaterTankAssembly(denah.tank, this.sharedMats);
    this.scene.add(this.tankAsm.group);

    this.pumpAsm = createWaterPumpAssembly(denah.pump, this.sharedMats);
    this.scene.add(this.pumpAsm.group);

    const switchPos = [1.45, 1.15, -7.2];
    this.switchAsm = createManualSwitchBoxAssembly(switchPos, denah.pump, this.sharedMats);
    this.scene.add(this.switchAsm.group);

    this.irrigationAsm = createIrrigationAssembly(denah.beds[0], this.sharedMats);
    this.scene.add(this.irrigationAsm.group);

    // 4. CP04 State-1 Virtual Hardware Assemblies (hidden strictly in State 0!)
    this.cp04HardwareAsm = createCP04HardwareAssemblies(denah, this.sharedMats);
    this.scene.add(this.cp04HardwareAsm.group);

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
    if (mode !== 'ENTERING') {
      this.entryAnim = null;
    }
    if (mode === 'ENTERING') {
      // Stop lobby idle orbit immediately without snapping camera or FOV — single-RAF entryAnim drives smooth glide
      return;
    }
    if (mode === 'LOBBY_READY' || mode === 'LOBBY_LOADING') {
      this.setDoorAngle(0);
      this.warpMat.opacity = 0;
      this.warpStreaks.visible = false;
      this.camera.position.set(...denah.camera.lobby.pos);
      this.camera.lookAt(...denah.camera.lobby.look);
    } else if (mode === 'EXPLORE' || mode === 'MANUAL_SIM' || mode === 'HARDWARE_VIEW') {
      this.setDoorAngle(95);
      this.warpMat.opacity = 0;
      this.warpStreaks.visible = false;
      if (mode === 'MANUAL_SIM') {
        this.camera.position.set(0.58, 1.56, -1.6);
        this.camera.lookAt(-0.78, 0.88, -4.9);
      } else if (mode === 'HARDWARE_VIEW') {
        this.camera.position.set(0.12, 1.62, -1.45);
        this.camera.lookAt(0.05, 0.96, -5.85);
      } else {
        this.camera.position.set(...denah.camera.interior_stop.pos);
        this.camera.lookAt(...denah.camera.interior_stop.look);
      }
    }
    this.resize();
  }

  getCameraPosition() {
    if (!this.camera) return [...denah.camera.lobby.pos];
    return [this.camera.position.x, this.camera.position.y, this.camera.position.z];
  }

  /**
   * Starts a single-RAF-synchronized entry transition driven inside `_startLoop()` right before `renderer.render()`,
   * guaranteeing zero dual-RAF phase jitter and starting seamlessly from the exact current camera position.
   */
  startEntryTransition({ computeFrame, onFrame, onComplete }) {
    const startPos = this.getCameraPosition();
    const startFov = this.camera ? this.camera.fov : 36;
    this.stageMode = 'ENTERING';
    this.entryAnim = {
      startPos,
      startFov,
      startNowMs: null,
      computeFrame,
      onFrame,
      onComplete,
    };
  }

  cancelEntryTransition() {
    this.entryAnim = null;
  }

  applyEntryFrame(frame, startFovOverride = null) {
    this.stageMode = 'ENTERING';
    this.setDoorAngle(frame.doorAngleDeg);
    this.camera.position.set(...frame.pos);
    this.camera.lookAt(...frame.look);

    // Smoothly interpolate FOV from actual start FOV to interior aisle FOV using C2 smoothProgress (zero zoom pop!)
    const width = Math.max(1, this.container.clientWidth);
    const lobbyFov = startFovOverride ?? (width < 520 ? 52 : 36);
    const interiorFov = width < 520 ? 64 : 53;
    const smoothT =
      typeof frame.smoothProgress === 'number'
        ? frame.smoothProgress
        : Math.max(0, Math.min(1, frame.elapsedMs / denah.camera.interior_stop.t_ms));
    const targetFov = lobbyFov + (interiorFov - lobbyFov) * smoothT;
    if (Math.abs(this.camera.fov - targetFov) > 0.02) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }

    // Keep view crisp & photographic (no noisy line clutter over the glass doorway)
    this.warpMat.opacity = 0;
    this.warpStreaks.visible = false;
    this.camera.rotation.z = 0;
  }

  getCameraWorldZ() {
    return this.camera ? this.camera.position.z : 0;
  }

  /**
   * Synchronize visual 3D state strictly from Single Source of Truth simulation state (Bab XI §11.2).
   */
  syncSimulationVisuals({ visualBand, bedBVisualBand, pumpOn, isFlowing, paused = false, tankLevelPct, weatherPhase, hardwareVisuals }) {
    this.paused = Boolean(paused);
    // 1. Soil moisture PBR texture set swap (OBJ-002 DRY cracked / OBJ-003 MOIST humus / OBJ-004 WET glossy puddles)
    if (this.bedASoilMat && visualBand !== this.currentVisualBand) {
      this.currentVisualBand = visualBand;
      const set = this.textures.soil[visualBand] || this.textures.soil.MOIST;
      this.bedASoilMat.map = set.map;
      this.bedASoilMat.bumpMap = set.bumpMap;
      this.bedASoilMat.roughnessMap = set.roughnessMap;
      this.bedASoilMat.bumpScale = visualBand === 'DRY' ? 0.048 : visualBand === 'WET' ? 0.022 : 0.036;
      this.bedASoilMat.needsUpdate = true;
    }
    if (this.bedBSoilMat && bedBVisualBand && bedBVisualBand !== this.currentBedBVisualBand) {
      this.currentBedBVisualBand = bedBVisualBand;
      const setB = this.textures.soil[bedBVisualBand] || this.textures.soil.MOIST;
      this.bedBSoilMat.map = setB.map;
      this.bedBSoilMat.bumpMap = setB.bumpMap;
      this.bedBSoilMat.roughnessMap = setB.roughnessMap;
      this.bedBSoilMat.needsUpdate = true;
    }
    if (hardwareVisuals) {
      this.hardwareVisualState = hardwareVisuals;
      if (this.cp04HardwareAsm) {
        this.cp04HardwareAsm.updateHardwareState({
          ...hardwareVisuals,
          paused: this.paused,
          timeSec: this.clock.getElapsedTime(),
          reducedMotion: this.reducedMotion,
        });
      }
    }

    // 2. Manual IP65 switch physical toggle + pilot lens (AN-002)
    this.pumpOn = Boolean(pumpOn);
    if (this.switchAsm) {
      this.switchAsm.setSwitchState(this.pumpOn);
    }

    // 3. Irrigation flow & drip emitter droplets (AN-004 / AN-005)
    this.isFlowing = Boolean(isFlowing);

    // 4. Ribbed HDPE water tank internal column + external sight-glass level
    if (this.tankAsm) {
      this.tankAsm.setWaterLevel(tankLevelPct);
    }

    // 5. Daylight progression (FX-008 / AN-016)
    const skyByPhase = {
      Pagi: { fog: 0xdce8dc, hemi: 0.92, sunInt: 1.85, sunColor: 0xfff6e0, sunPos: [8.5, 13.5, 7.5], exp: 1.04 },
      Siang: { fog: 0xe6f0e6, hemi: 1.08, sunInt: 2.1, sunColor: 0xffffff, sunPos: [3.5, 16.0, 4.5], exp: 1.1 },
      Sore: { fog: 0xdad4c6, hemi: 0.78, sunInt: 1.45, sunColor: 0xffd7a8, sunPos: [-9.5, 8.5, 6.0], exp: 0.96 },
      Malam: { fog: 0x5c6e72, hemi: 0.45, sunInt: 0.55, sunColor: 0xa5c4dc, sunPos: [-4.0, 10.0, -5.0], exp: 0.72 },
    };
    const sky = skyByPhase[weatherPhase] || skyByPhase.Pagi;
    this.scene.fog.color.setHex(sky.fog);
    this.hemiLight.intensity = sky.hemi;
    this.sunLight.intensity = sky.sunInt;
    this.sunLight.color.setHex(sky.sunColor);
    this.sunLight.position.set(...sky.sunPos);
    this.renderer.toneMappingExposure = sky.exp;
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
    if (this.stageMode !== 'ENTERING') {
      const isLobby = this.stageMode === 'LOBBY_READY' || this.stageMode === 'LOBBY_LOADING';
      this.camera.fov = width < 520 ? (isLobby ? 52 : 64) : (isLobby ? 36 : 53);
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderer.render(this.scene, this.camera);
  }

  _startLoop() {
    const tick = (nowMs) => {
      if (this.disposed) return;
      const t = this.clock.getElapsedTime();

      if (this.stageMode === 'ENTERING' && this.entryAnim) {
        const anim = this.entryAnim;
        if (anim.startNowMs === null) anim.startNowMs = nowMs;
        const elapsed = Math.max(0, nowMs - anim.startNowMs);
        const frame = anim.computeFrame(elapsed, { startPos: anim.startPos });
        this.applyEntryFrame(frame, anim.startFov);
        if (anim.onFrame) anim.onFrame(frame, elapsed);
        this.renderer.render(this.scene, this.camera);
        if (frame.done) {
          this.entryAnim = null;
          if (anim.onComplete) anim.onComplete();
        }
        this.rafId = requestAnimationFrame(tick);
        return;
      }

      if (this.stageMode === 'LOBBY_READY' && !this.reducedMotion) {
        const base = denah.camera.lobby;
        this.camera.position.set(
          base.pos[0] + Math.sin(t * 0.55) * 0.16,
          base.pos[1] + Math.cos(t * 0.42) * 0.07,
          base.pos[2] + Math.cos(t * 0.5) * 0.12
        );
        this.camera.lookAt(...base.look);
      }

      const fx = derive3DFxState({
        isFlowing: this.isFlowing,
        pumpOn: this.pumpOn,
        paused: this.paused,
        reducedMotion: this.reducedMotion,
      });

      // Water flow pulses (FX-001) + Drip emitter droplets & wet ripples (FX-002), honoring pause & reducedMotion
      if (this.irrigationAsm) {
        this.irrigationAsm.updateFlowAnimation(t, fx.dropletsVisible, !fx.dropletsAnimated);
      }

      // CP04/CP09 Hardware LED blink & status beacon (AN-011 / FX-004 / FX-006)
      if (this.cp04HardwareAsm && this.hardwareVisualState) {
        this.cp04HardwareAsm.updateHardwareState({
          ...this.hardwareVisualState,
          paused: this.paused,
          timeSec: t,
          reducedMotion: this.reducedMotion,
        });
      }

      // Subtle pump vibration when running (FX-003), frozen cleanly when paused or reducedMotion
      if (this.pumpAsm?.vibratingBody) {
        if (fx.pumpVibrating) {
          this.pumpAsm.vibratingBody.position.x = Math.sin(t * 58) * 0.004;
          this.pumpAsm.vibratingBody.position.z = Math.cos(t * 64) * 0.004;
        } else {
          this.pumpAsm.vibratingBody.position.x = 0;
          this.pumpAsm.vibratingBody.position.z = 0;
        }
      }

      this.renderer.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.entryAnim = null;
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    const disposedGeometries = new Set();
    const disposedMaterials = new Set();
    const disposedTextures = new Set();

    const disposeTex = (tex) => {
      if (tex && typeof tex.dispose === 'function' && !disposedTextures.has(tex)) {
        disposedTextures.add(tex);
        tex.dispose();
      }
    };

    const disposeMat = (mat) => {
      if (!mat || disposedMaterials.has(mat)) return;
      disposedMaterials.add(mat);
      for (const key of ['map', 'bumpMap', 'roughnessMap', 'metalnessMap', 'normalMap', 'alphaMap', 'emissiveMap', 'envMap']) {
        disposeTex(mat[key]);
      }
      if (typeof mat.dispose === 'function') mat.dispose();
    };

    if (this.scene) {
      this.scene.traverse((obj) => {
        if (obj.geometry && typeof obj.geometry.dispose === 'function' && !disposedGeometries.has(obj.geometry)) {
          disposedGeometries.add(obj.geometry);
          obj.geometry.dispose();
        }
        if (Array.isArray(obj.material)) {
          obj.material.forEach(disposeMat);
        } else if (obj.material) {
          disposeMat(obj.material);
        }
        if (obj.shadow?.map && typeof obj.shadow.map.dispose === 'function') {
          obj.shadow.map.dispose();
          obj.shadow.map = null;
        }
        if (obj.isLight && typeof obj.dispose === 'function') {
          obj.dispose();
        }
      });
    }

    if (this.sharedGeos) {
      Object.values(this.sharedGeos).forEach((g) => {
        if (g && typeof g.dispose === 'function' && !disposedGeometries.has(g)) {
          disposedGeometries.add(g);
          g.dispose();
        }
      });
    }
    if (this.sharedMats) {
      Object.values(this.sharedMats).forEach(disposeMat);
    }

    if (this.textures) {
      disposeTex(this.textures.leaf?.map);
      disposeTex(this.textures.leaf?.bumpMap);
      disposeTex(this.textures.melon?.map);
      disposeTex(this.textures.melon?.bumpMap);
      disposeTex(this.textures.melon?.roughnessMap);
      if (this.textures.soil) {
        Object.values(this.textures.soil).forEach((s) => {
          disposeTex(s?.map);
          disposeTex(s?.bumpMap);
          disposeTex(s?.roughnessMap);
        });
      }
      disposeTex(this.textures.concrete?.map);
      disposeTex(this.textures.concrete?.bumpMap);
      disposeTex(this.textures.raisedBed?.map);
      disposeTex(this.textures.raisedBed?.bumpMap);
      disposeTex(this.textures.grass);
      disposeTex(this.textures.sky);
    }

    if (this.envRT) {
      this.envRT.dispose();
      this.envRT = null;
    }

    if (this.scene) {
      this.scene.background = null;
      this.scene.environment = null;
      this.scene.clear();
    }

    if (this.renderer) {
      this.renderer.renderLists?.dispose?.();
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
    }
  }
}
