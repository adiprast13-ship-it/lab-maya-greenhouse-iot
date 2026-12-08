import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import denah from '../config/denah3d.json' with { type: 'json' };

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
    this.stage = 'LOBBY_LOADING';
    this.activeHighlight = null;
    this.clock = new THREE.Clock();
    this.rafId = null;
    this.hotspots = {};
    this.flowPipes = [];
    this.pumpActive = false;

    try {
      this._initRenderer();
      this._initScene();
      this._buildPedestalAndFloor();
      this._buildGreenhouseShell();
      this._buildInterior();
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
    this.renderer.setClearColor(0x091a1e, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.className = 'greenhouse-canvas';
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x091a1e);
    this.scene.fog = new THREE.FogExp2(0x091a1e, 0.022);

    this.camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 80);
    const lobbyCam = denah.camera.lobby;
    this.camera.position.set(...lobbyCam.pos);
    this.camera.lookAt(...lobbyCam.look);
  }

  _initScene() {
    const ambient = new THREE.AmbientLight(0xd9f5f2, 0.9);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf6fff9, 1.35);
    keyLight.position.set(7, 11, 8);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x76d5cb, 0.75);
    rimLight.position.set(-8, 6, -9);
    this.scene.add(rimLight);

    // Warm interior pool light so melon silhouettes read clearly behind translucent glass
    const interiorGlow = new THREE.PointLight(0xffe1a8, 1.4, 14, 1.3);
    interiorGlow.position.set(0, 2.2, -4.1);
    this.scene.add(interiorGlow);
  }

  _buildPedestalAndFloor() {
    const { floor } = denah;
    // Floating dark pedestal beneath the diorama (Bungalow Bay mood, original geometry)
    const pedestalGeo = new THREE.BoxGeometry(floor.size[0] + 1.1, 0.16, floor.size[2] + 1.1);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x0f272c,
      roughness: 0.78,
      metalness: 0.15,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.set(floor.center[0], -0.14, floor.center[2]);
    this.scene.add(pedestal);

    const pedEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(pedestalGeo),
      new THREE.LineBasicMaterial({ color: 0x3f8f88, transparent: true, opacity: 0.55 })
    );
    pedEdge.position.copy(pedestal.position);
    this.scene.add(pedEdge);

    // Greenhouse floor slab
    const floorGeo = new THREE.BoxGeometry(...floor.size);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x163237,
      roughness: 0.85,
      metalness: 0.08,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(...floor.center);
    this.scene.add(floorMesh);

    // Central aisle runner (width 1.8m)
    const aisleGeo = new THREE.BoxGeometry(denah.aisle.width, 0.02, floor.size[2] - 0.4);
    const aisleMat = new THREE.MeshStandardMaterial({
      color: 0x1e4349,
      roughness: 0.7,
    });
    const aisleMesh = new THREE.Mesh(aisleGeo, aisleMat);
    aisleMesh.position.set(0, 0.055, floor.center[2]);
    this.scene.add(aisleMesh);
  }

  _buildGreenhouseShell() {
    const { shell, doors } = denah;
    const w = shell.width; // 5.8
    const d = shell.depth; // 8.4
    const eave = shell.eave_height; // 2.5
    const ridge = shell.ridge_height; // 3.6
    const hw = w / 2; // 2.9
    const halfDoorW = doors.opening_width / 2; // 0.9
    const doorH = doors.opening_height; // 2.2

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x26343a,
      roughness: 0.45,
      metalness: 0.55,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x76d5cb,
      transparent: true,
      opacity: 0.21,
      roughness: 0.18,
      metalness: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x76d5cb,
      transparent: true,
      opacity: 0.72,
    });

    const addGlassPanel = (width, height, pos, rotY = 0, rotX = 0) => {
      const geo = new THREE.PlaneGeometry(width, height);
      const mesh = new THREE.Mesh(geo, glassMat);
      mesh.position.set(...pos);
      mesh.rotation.set(rotX, rotY, 0);
      this.scene.add(mesh);

      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      edges.position.copy(mesh.position);
      edges.rotation.copy(mesh.rotation);
      this.scene.add(edges);
    };

    const addBeam = (sx, sy, sz, px, py, pz, rotZ = 0) => {
      const geo = new THREE.BoxGeometry(sx, sy, sz);
      const mesh = new THREE.Mesh(geo, frameMat);
      mesh.position.set(px, py, pz);
      mesh.rotation.z = rotZ;
      this.scene.add(mesh);
    };

    // Side walls (x = -hw and x = +hw)
    addGlassPanel(d, eave, [-hw, eave / 2, -d / 2], Math.PI / 2);
    addGlassPanel(d, eave, [hw, eave / 2, -d / 2], Math.PI / 2);

    // Back wall (z = -d)
    addGlassPanel(w, eave, [0, eave / 2, -d], 0);

    // Front facade (z = 0) with explicit doorway opening [-0.9..0.9, 0..2.2]
    const sideFrontW = hw - halfDoorW; // 2.0
    addGlassPanel(sideFrontW, eave, [-halfDoorW - sideFrontW / 2, eave / 2, 0], 0);
    addGlassPanel(sideFrontW, eave, [halfDoorW + sideFrontW / 2, eave / 2, 0], 0);
    addGlassPanel(doors.opening_width, eave - doorH, [0, doorH + (eave - doorH) / 2, 0], 0);

    // Gable triangles (front z=0 and back z=-d)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-hw, eave);
    gableShape.lineTo(0, ridge);
    gableShape.lineTo(hw, eave);
    gableShape.closePath();
    const gableGeo = new THREE.ShapeGeometry(gableShape);
    [0, -d].forEach((zPos) => {
      const gableMesh = new THREE.Mesh(gableGeo, glassMat);
      gableMesh.position.set(0, 0, zPos);
      this.scene.add(gableMesh);
      const gableEdges = new THREE.LineSegments(new THREE.EdgesGeometry(gableGeo), edgeMat);
      gableEdges.position.set(0, 0, zPos);
      this.scene.add(gableEdges);
    });

    // Pitched roof panels
    const roofRun = hw; // 2.9
    const roofRise = ridge - eave; // 1.1
    const slopeLen = Math.hypot(roofRun, roofRise);
    const slopeAngle = Math.atan2(roofRise, roofRun);

    const makeRoofSlope = (signX) => {
      const geo = new THREE.PlaneGeometry(slopeLen, d);
      const mesh = new THREE.Mesh(geo, glassMat);
      mesh.position.set((signX * hw) / 2, eave + roofRise / 2, -d / 2);
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.y = signX * slopeAngle;
      // Compute clean orientation around Z by wrapping in a group
      const grp = new THREE.Group();
      grp.position.set(0, ridge, -d / 2);
      const inner = new THREE.Mesh(new THREE.PlaneGeometry(slopeLen, d), glassMat);
      inner.rotation.x = -Math.PI / 2;
      inner.position.set((signX * slopeLen) / 2, 0, 0);
      grp.rotation.z = -signX * slopeAngle;
      grp.add(inner);
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(inner.geometry), edgeMat);
      edge.rotation.copy(inner.rotation);
      edge.position.copy(inner.position);
      grp.add(edge);
      this.scene.add(grp);
    };
    makeRoofSlope(-1);
    makeRoofSlope(1);

    // Graphite corner & doorway structural posts
    const post = 0.06;
    [
      [-hw, 0],
      [hw, 0],
      [-hw, -d],
      [hw, -d],
      [-hw, -d / 2],
      [hw, -d / 2],
    ].forEach(([px, pz]) => addBeam(post, eave, post, px, eave / 2, pz));

    // Doorway frame posts and lintel
    addBeam(post, doorH, post, -halfDoorW, doorH / 2, 0);
    addBeam(post, doorH, post, halfDoorW, doorH / 2, 0);
    addBeam(doors.opening_width + post, post, post, 0, doorH, 0);

    // Ridge beam & eave beams
    addBeam(post, post, d, 0, ridge, -d / 2);
    addBeam(post, post, d, -hw, eave, -d / 2);
    addBeam(post, post, d, hw, eave, -d / 2);

    // Two separate pivoted door leaves (hinges: [-0.9, 0, 0] and [0.9, 0, 0])
    const [leafW, leafH, leafD] = doors.leaf_size;
    const makeDoorLeaf = (hingePos, dirSign) => {
      const pivot = new THREE.Group();
      pivot.position.set(...hingePos);

      const glassLeaf = new THREE.Mesh(
        new THREE.BoxGeometry(leafW - 0.06, leafH - 0.06, leafD * 0.4),
        new THREE.MeshStandardMaterial({
          color: 0x76d5cb,
          transparent: true,
          opacity: 0.34,
          roughness: 0.15,
          depthWrite: false,
        })
      );
      glassLeaf.position.set((dirSign * leafW) / 2, leafH / 2, 0);
      pivot.add(glassLeaf);

      const leafEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(leafW, leafH, leafD)),
        new THREE.LineBasicMaterial({ color: 0xaef4ec })
      );
      leafEdges.position.set((dirSign * leafW) / 2, leafH / 2, 0);
      pivot.add(leafEdges);

      // Door handle
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.22, 0.07),
        frameMat
      );
      handle.position.set(dirSign * (leafW - 0.09), 1.05, 0.03);
      pivot.add(handle);

      this.scene.add(pivot);
      return pivot;
    };

    this.leftDoorPivot = makeDoorLeaf(doors.hinges[0], 1);
    this.rightDoorPivot = makeDoorLeaf(doors.hinges[1], -1);
  }

  _buildInterior() {
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.95 });
    const borderMat = new THREE.MeshStandardMaterial({ color: 0x2a3b40, roughness: 0.7 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4d7c47, roughness: 0.75 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x5c9652, roughness: 0.65 });
    const melonMat = new THREE.MeshStandardMaterial({ color: 0x8db668, roughness: 0.55 });
    const trellisMat = new THREE.MeshStandardMaterial({ color: 0x3b5258, roughness: 0.6 });

    this.heroMelonPlaceholder = null;

    denah.beds.forEach((bed, bedIndex) => {
      const [bx, by, bz] = bed.center;
      const [bw, bh, bd] = bed.size;

      const box = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), borderMat);
      box.position.set(bx, by, bz);
      this.scene.add(box);

      const soil = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.1, 0.08, bd - 0.1), soilMat);
      soil.position.set(bx, by + bh / 2 - 0.02, bz);
      this.scene.add(soil);

      // Six melon trellis vines (3 per bed)
      bed.trellis_centers.forEach(([tx, ty, tz], vineIdx) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.85, 8), trellisMat);
        pole.position.set(tx, ty + 0.92, tz);
        this.scene.add(pole);

        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.55, 8), stemMat);
        stem.position.set(tx + (bedIndex === 0 ? 0.08 : -0.08), ty + 0.78, tz);
        this.scene.add(stem);

        // Stylized melon leaves
        for (let l = 0; l < 4; l++) {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 6), leafMat);
          leaf.scale.set(1.2, 0.22, 0.9);
          const side = l % 2 === 0 ? 1 : -1;
          leaf.position.set(tx + side * 0.22, ty + 0.48 + l * 0.34, tz + (l % 2 === 0 ? 0.08 : -0.08));
          this.scene.add(leaf);
        }

        // Procedural oval cantaloupe fruit
        const melon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), melonMat);
        melon.scale.set(0.95, 1.18, 0.95);
        const melonX = tx + (bedIndex === 0 ? 0.18 : -0.18);
        const melonY = ty + 0.72 + (vineIdx % 2) * 0.24;
        melon.position.set(melonX, melonY, tz + 0.1);
        this.scene.add(melon);

        if (bedIndex === 0 && vineIdx === 1) {
          this.heroMelonPlaceholder = melon;
        }
      });
    });

    // Interactive Component 1: Sensor A (near Bed A root; framed cleanly in mobile & desktop interior view)
    const sensorGroup = new THREE.Group();
    const sensorPos = [-1.25, 0.56, -4.2];
    sensorGroup.position.set(...sensorPos);
    const probe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.02, 0.42, 10),
      new THREE.MeshStandardMaterial({ color: 0xcfe8e5, metalness: 0.4, roughness: 0.3 })
    );
    probe.position.y = -0.05;
    sensorGroup.add(probe);
    const sensorHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.14, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x075985, emissiveIntensity: 0.65 })
    );
    sensorHead.position.y = 0.2;
    sensorGroup.add(sensorHead);
    this.scene.add(sensorGroup);
    this.hotspots.sensor = { group: sensorGroup, head: sensorHead, anchor: new THREE.Vector3(-1.25, 0.85, -4.2) };

    // Front root sensor marker per DENAH_3D.json [-1.4, 0.47, -1.8] & [1.4, 0.47, -1.8]
    [denah.beds[0].sensor, denah.beds[1].sensor].forEach((sp) => {
      const marker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.5 })
      );
      marker.position.set(sp[0], sp[1] + 0.12, sp[2]);
      this.scene.add(marker);
    });

    // Interactive Component 2: Controller (left aisle wall post, framed cleanly at z=-5.0)
    const ctrlGroup = new THREE.Group();
    ctrlGroup.position.set(-2.05, 1.35, -5.0);
    const ctrlBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.42, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
    );
    ctrlGroup.add(ctrlBox);
    const ctrlScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.2, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.8 })
    );
    ctrlScreen.rotation.y = Math.PI / 2;
    ctrlScreen.position.set(0.115, 0.08, 0);
    ctrlGroup.add(ctrlScreen);
    this.scene.add(ctrlGroup);
    this.hotspots.controller = { group: ctrlGroup, head: ctrlScreen, anchor: new THREE.Vector3(-1.9, 1.45, -5.0) };

    // Interactive Component 3: Pump & Tank + grounded colored irrigation pipes
    const [px, py, pz] = denah.pump;
    const [tx, ty, tz] = denah.tank;
    const tankMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 1.25, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, roughness: 0.2 })
    );
    tankMesh.position.set(tx, ty, tz);
    this.scene.add(tankMesh);

    const pumpGroup = new THREE.Group();
    pumpGroup.position.set(px, py + 0.18, pz);
    const pumpBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, 0.36, 12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.35 })
    );
    pumpGroup.add(pumpBody);
    this.scene.add(pumpGroup);
    this.hotspots.pump = { group: pumpGroup, head: pumpBody, anchor: new THREE.Vector3(px - 0.55, py + 0.35, pz) };

    // Grounded colored irrigation pipes connecting tank/pump along the beds
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.4 });
    const makePipe = (len, x, y, z, rotY = 0) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 8), pipeMat);
      m.rotation.x = Math.PI / 2;
      m.rotation.z = rotY;
      m.position.set(x, y, z);
      this.scene.add(m);
      this.flowPipes.push(m);
    };
    makePipe(5.8, -1.25, 0.46, -4.4);
    makePipe(5.8, 1.25, 0.46, -4.4);

    // Interactive Component 4: Remote Dashboard panel on right aisle post
    const dashGroup = new THREE.Group();
    dashGroup.position.set(2.25, 1.38, -5.2);
    const dashFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.38, 0.54),
      new THREE.MeshStandardMaterial({ color: 0x16242c, roughness: 0.35 })
    );
    dashGroup.add(dashFrame);
    const dashScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.30),
      new THREE.MeshStandardMaterial({ color: 0x76d5cb, emissive: 0x0f766e, emissiveIntensity: 0.75 })
    );
    dashScreen.rotation.y = -Math.PI / 2;
    dashScreen.position.set(-0.065, 0, 0);
    dashGroup.add(dashScreen);
    this.scene.add(dashGroup);
    this.hotspots.dashboard = { group: dashGroup, head: dashScreen, anchor: new THREE.Vector3(2.05, 1.75, -5.2) };
  }

  _buildWarpStreaks() {
    // Peripheral warp lines around outer frame (never blocking doorway center)
    const count = 36;
    const positions = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = 1.65 + (i % 3) * 0.45;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r * 0.72;
      const zStart = -1.5 - (i % 4) * 1.1;
      const zEnd = zStart - 1.4;
      positions.set([x, y, zStart, x, y, zEnd], i * 6);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.warpMat = new THREE.LineBasicMaterial({
      color: 0xaef4ec,
      transparent: true,
      opacity: 0,
    });
    this.warpStreaks = new THREE.LineSegments(geo, this.warpMat);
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
      () => {
        // Keep procedural melon silently if GLB fails on restricted device
      }
    );
  }

  setReducedMotion(reduced) {
    this.reducedMotion = Boolean(reduced);
  }

  setStage(stage) {
    this.stage = stage;
    if (stage === 'LOBBY_READY' || stage === 'LOBBY_LOADING') {
      this.setDoorAngle(0);
      this.warpMat.opacity = 0;
      if (this.warpStreaks) this.warpStreaks.visible = false;
      const lobbyCam = denah.camera.lobby;
      this.camera.position.set(...lobbyCam.pos);
      this.camera.lookAt(...lobbyCam.look);
    } else if (stage === 'EXPLORE') {
      this.setDoorAngle(95);
      this.warpMat.opacity = 0;
      if (this.warpStreaks) this.warpStreaks.visible = false;
      const stopCam = denah.camera.interior_stop;
      this.camera.position.set(...stopCam.pos);
      this.camera.lookAt(...stopCam.look);
    }
    this.resize();
  }

  setDoorAngle(deg) {
    const rad = THREE.MathUtils.degToRad(deg);
    if (this.leftDoorPivot) this.leftDoorPivot.rotation.y = -rad;
    if (this.rightDoorPivot) this.rightDoorPivot.rotation.y = rad;
  }

  applyEntryFrame(frame) {
    this.setDoorAngle(frame.doorAngleDeg);
    this.camera.position.set(...frame.pos);
    this.camera.lookAt(...frame.look);
    this.warpMat.opacity = frame.warpIntensity;
    if (this.warpStreaks) this.warpStreaks.visible = frame.warpIntensity > 0.01;
    this.camera.rotation.z = 0;
  }

  setHighlight(componentId) {
    this.activeHighlight = componentId;
    Object.entries(this.hotspots).forEach(([id, obj]) => {
      const isSelected = id === componentId;
      if (obj.head?.material?.emissiveIntensity !== undefined) {
        obj.head.material.emissiveIntensity = isSelected ? 1.8 : 0.6;
      }
      obj.group.scale.setScalar(isSelected ? 1.15 : 1.0);
    });
  }

  projectHotspots() {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const isNarrow = rect.width < 520;
    const minX = isNarrow ? 21 : 14;
    const maxX = isNarrow ? 79 : 86;
    const out = {};
    Object.entries(this.hotspots).forEach(([id, obj]) => {
      const v = obj.anchor.clone().project(this.camera);
      const visible = v.z >= -1 && v.z <= 1;
      const xPct = Math.max(minX, Math.min(maxX, (v.x * 0.5 + 0.5) * 100));
      const yPct = Math.max(18, Math.min(82, (-v.y * 0.5 + 0.5) * 100));
      out[id] = { xPct, yPct, visible, width: rect.width, height: rect.height };
    });
    return out;
  }

  resize() {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    const isLobby = this.stage === 'LOBBY_READY' || this.stage === 'LOBBY_LOADING';
    // Frame diorama prominently in lobby; widen slightly inside aisle for mobile & desktop
    this.camera.fov = width < 520 ? (isLobby ? 52 : 64) : (isLobby ? 36 : 52);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  _startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const t = this.clock.getElapsedTime();

      if (this.stage === 'LOBBY_READY' && !this.reducedMotion) {
        const base = denah.camera.lobby;
        this.camera.position.set(
          base.pos[0] + Math.sin(t * 0.55) * 0.18,
          base.pos[1] + Math.cos(t * 0.42) * 0.08,
          base.pos[2] + Math.cos(t * 0.5) * 0.14
        );
        this.camera.lookAt(...base.look);
      }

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
