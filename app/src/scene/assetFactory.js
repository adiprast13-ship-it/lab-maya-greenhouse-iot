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

/**
 * Shared 3D cupped, drooping palmate leaf blade geometry (never a flat disc!).
 * Pivot sits at the cordate petiole base (0, 0, 0), blade extends toward +Z with natural droop & V-cup.
 */
export function createCurvedMelonLeafGeometry() {
  const w = 0.39;
  const h = 0.39;
  const geo = new THREE.PlaneGeometry(w, h, 4, 4);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i); // [-w/2, +w/2]
    const py = pos.getY(i); // [-h/2, +h/2] where +h/2 is leaf apex, -h/2 is basal lobes
    // Shift so petiole base (cy = 0.62 from top => y ≈ -0.12*h) is at origin (0,0,0)
    const u = px / (w * 0.5); // [-1, 1] across width
    const v = (py + h * 0.12) / h; // roughly [-0.38, +0.62] from petiole to apex

    // Gentle upward V-cup across lamina + graceful botanical downward droop toward leaf tip
    const vCup = Math.abs(u) * 0.026 + (1 - u * u) * 0.01;
    const midribArch = Math.sin(Math.max(0, v + 0.2) * Math.PI * 0.9) * 0.028;
    const tipDroop = -Math.pow(Math.max(0, v), 1.8) * 0.095;
    const edgeRipple = Math.sin(u * Math.PI * 2.5) * 0.006 * Math.abs(u);

    // Map plane into 3D space extending outward along +Z
    const outX = px;
    const outY = vCup + midribArch + tipDroop + edgeRipple;
    const outZ = (py + h * 0.14);
    pos.setXYZ(i, outX, outY, outZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted 10-ribbed cantaloupe melon geometry (authentic prolate ribbed melon shape + blossom dimple).
 */
export function createRibbedMelonGeometry(radius = 0.135) {
  const geo = new THREE.SphereGeometry(radius, 24, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const theta = Math.atan2(z, x);
    const rHoriz = Math.hypot(x, z);
    const normY = y / radius; // [-1, 1]
    const equatorWeight = Math.max(0, 1 - normY * normY);

    // 10 genuine cantaloupe ribs
    const ribFactor = 1 + 0.028 * Math.cos(10 * theta) * equatorWeight;
    // Slightly prolate (tall oval-round rockmelon proportions)
    y *= 1.12;
    // Subtle concave blossom dimple at bottom & stem shoulder indentation at top
    if (normY < -0.82) {
      y += (-0.82 - normY) * 0.06 * radius;
    } else if (normY > 0.85) {
      y -= (normY - 0.85) * 0.05 * radius;
    }

    x *= ribFactor;
    z *= ribFactor;
    // Slight natural asymmetry so it looks grown, not machine-lathed
    if (rHoriz > 0.001) {
      const asym = 1 + 0.015 * Math.sin(theta * 3 + 0.8) * equatorWeight;
      x *= asym;
      z *= asym;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Complete realistic netted cantaloupe melon assembly:
 * - Ribbed netted rind (albedo + bump + roughness)
 * - 5-pointed fuzzy green calyx crown
 * - Curved woody-green peduncle stem
 * - White nylon greenhouse support sling hanging from trellis wire
 */
export function createMelonFruitAssembly({
  melonGeo,
  melonMat,
  stemMat,
  slingMat,
  scale = 1.0,
  wireTopOffsetY = 1.15,
  attachOffsetX = -0.14,
}) {
  const group = new THREE.Group();

  const fruit = new THREE.Mesh(melonGeo, melonMat);
  fruit.scale.setScalar(scale);
  fruit.castShadow = true;
  fruit.receiveShadow = true;
  group.add(fruit);

  const topY = 0.135 * 1.12 * scale;
  const botY = -0.135 * 1.12 * scale;

  // Woody-green 5-pointed star calyx sitting flush on melon crown
  const calyxGroup = new THREE.Group();
  calyxGroup.position.set(0, topY - 0.006, 0);
  const calyxCore = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * scale, 0.024 * scale, 0.018 * scale, 8), stemMat);
  calyxGroup.add(calyxCore);
  for (let s = 0; s < 5; s++) {
    const ang = (s / 5) * Math.PI * 2;
    const sepal = new THREE.Mesh(new THREE.ConeGeometry(0.009 * scale, 0.036 * scale, 4), stemMat);
    sepal.position.set(Math.cos(ang) * 0.018 * scale, -0.003, Math.sin(ang) * 0.018 * scale);
    sepal.rotation.z = -Math.cos(ang) * 1.15;
    sepal.rotation.x = Math.sin(ang) * 1.15;
    calyxGroup.add(sepal);
  }
  group.add(calyxGroup);

  // Curved peduncle stalk linking melon top back to main climbing vine
  const pedCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, topY, 0),
    new THREE.Vector3(attachOffsetX * 0.35, topY + 0.055 * scale, 0),
    new THREE.Vector3(attachOffsetX, topY + 0.03 * scale, -0.03),
  ]);
  const pedMesh = new THREE.Mesh(new THREE.TubeGeometry(pedCurve, 6, 0.0075 * scale, 5, false), stemMat);
  group.add(pedMesh);

  // Realistic white agricultural nylon fruit-support cradle sling looped beneath fruit up to trellis
  const rSling = 0.142 * scale;
  const slingCurveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, wireTopOffsetY, 0),
    new THREE.Vector3(-rSling * 0.92, topY * 0.25, 0),
    new THREE.Vector3(0, botY - 0.008, 0),
    new THREE.Vector3(rSling * 0.92, topY * 0.25, 0),
    new THREE.Vector3(0, wireTopOffsetY, 0),
  ]);
  const slingMesh = new THREE.Mesh(new THREE.TubeGeometry(slingCurveA, 14, 0.0032, 4, false), slingMat);
  group.add(slingMesh);

  return group;
}

/**
 * Authentic Cucumis melo climbing greenhouse vine plant:
 * - Vertical nylon trellis string (tali ajir) from overhead wire to root stake
 * - Organic winding green climbing main stem
 * - 16-18 curved 3D 5-lobed palmate veined melon leaves with real curved petioles
 * - Spiral curled tendrils gripping the twine
 * - Small yellow 5-petal melon flowers
 * - 1-2 real netted cantaloupe melons suspended in support slings
 */
export function createMelonVinePlant({
  textures,
  sharedGeos,
  sharedMats,
  basePos,
  aisleSign, // +1 for Bed A (faces +X aisle), -1 for Bed B (faces -X aisle)
  trellisWireY = 2.48,
  seed = 1,
}) {
  const rand = mulberry32(seed);
  const plant = new THREE.Group();
  plant.position.set(basePos[0], basePos[1], basePos[2]);

  const stemHeight = Math.min(2.02, trellisWireY - basePos[1] - 0.06);

  // 1. Vertical white nylon trellis string (tali ajir) from soil anchor stake up to overhead horizontal cable
  const stringHeight = trellisWireY - basePos[1];
  const twine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0032, 0.0032, stringHeight, 6),
    sharedMats.trellisTwine
  );
  twine.position.set(0, stringHeight * 0.5, 0);
  plant.add(twine);

  // Small dark anchor clip at soil base
  const anchorStake = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.09, 6), sharedMats.darkPlastic);
  anchorStake.position.set(0, 0.02, 0);
  plant.add(anchorStake);

  // 2. Winding organic hairy green melon stem spiraling around the trellis string
  const stemPts = [];
  const segs = 14;
  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const ang = f * Math.PI * 5.2 + seed * 1.1;
    const spiralR = 0.024 * (1 - f * 0.35);
    stemPts.push(new THREE.Vector3(Math.cos(ang) * spiralR, f * stemHeight, Math.sin(ang) * spiralR));
  }
  const stemCurve = new THREE.CatmullRomCurve3(stemPts);
  const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 20, 0.013, 5, false), sharedMats.vineStem);
  plant.add(stemMesh);

  // 3. 20 lush 3D 5-lobed palmate melon leaves on curved green petioles
  const leafCount = 20;
  for (let i = 0; i < leafCount; i++) {
    const t = 0.09 + (i / (leafCount - 1)) * 0.89;
    const nodePos = stemCurve.getPointAt(t);
    // Golden-angle phyllotaxis so leaves radiate naturally all around the stem without flat stacking
    const yaw = i * 2.39996 + seed * 0.7;
    const petioleLen = (0.11 + rand() * 0.075) * (1.06 - t * 0.24);
    const leafScale = (0.85 + rand() * 0.36) * (t < 0.22 ? 0.9 : t > 0.84 ? 0.7 : 1.08);

    const dirX = Math.cos(yaw);
    const dirZ = Math.sin(yaw);
    const petEnd = new THREE.Vector3(
      nodePos.x + dirX * petioleLen,
      nodePos.y + 0.035 + rand() * 0.03,
      nodePos.z + dirZ * petioleLen
    );
    const petMid = new THREE.Vector3(
      nodePos.x + dirX * petioleLen * 0.52,
      nodePos.y + 0.045,
      nodePos.z + dirZ * petioleLen * 0.52
    );

    // Curved petiole stem
    const petCurve = new THREE.QuadraticBezierCurve3(nodePos, petMid, petEnd);
    const petMesh = new THREE.Mesh(new THREE.TubeGeometry(petCurve, 4, 0.0045, 4, false), sharedMats.vineStem);
    plant.add(petMesh);

    // Curved 3D palmate leaf blade mounted at petiole end
    const leafPivot = new THREE.Group();
    leafPivot.position.copy(petEnd);
    // Point +Z of blade outward along (dirX, dirZ)
    leafPivot.rotation.y = Math.atan2(dirX, dirZ);
    // Natural pitch droop & gentle side roll
    leafPivot.rotation.x = 0.22 + rand() * 0.36;
    leafPivot.rotation.z = (rand() - 0.5) * 0.34;

    const leafMat = i % 3 === 0 ? sharedMats.melonLeafLight : sharedMats.melonLeaf;
    const leafMesh = new THREE.Mesh(sharedGeos.melonLeaf, leafMat);
    leafMesh.scale.setScalar(leafScale);
    leafPivot.add(leafMesh);
    plant.add(leafPivot);

    // 4. Coiled spiral tendrils (sulur) every 4th node
    if (i % 4 === 2 && t < 0.88) {
      const tendrilPts = [];
      for (let k = 0; k <= 14; k++) {
        const u = k / 14;
        const coilA = u * Math.PI * 6;
        const r = 0.008 + u * 0.012;
        tendrilPts.push(
          new THREE.Vector3(
            nodePos.x + dirX * (0.04 + u * 0.09) + Math.cos(coilA) * r,
            nodePos.y + 0.02 + Math.sin(coilA) * r,
            nodePos.z + dirZ * (0.04 + u * 0.09) + Math.sin(coilA) * r
          )
        );
      }
      const tCurve = new THREE.CatmullRomCurve3(tendrilPts);
      plant.add(new THREE.Mesh(new THREE.TubeGeometry(tCurve, 18, 0.0022, 4, false), sharedMats.tendril));
    }

    // 5. Delicate yellow 5-petal melon blossoms on upper nodes
    if ((i === 11 || i === 14) && rand() > 0.15) {
      const flower = new THREE.Group();
      flower.position.set(
        nodePos.x + dirX * 0.08,
        nodePos.y + 0.02,
        nodePos.z + dirZ * 0.08
      );
      flower.lookAt(
        basePos[0] + nodePos.x + aisleSign * 1.5,
        basePos[1] + nodePos.y + 0.2,
        basePos[2] + nodePos.z + 0.5
      );
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.CircleGeometry(0.018, 6), sharedMats.flowerYellow);
        petal.position.set(Math.cos(pa) * 0.014, Math.sin(pa) * 0.014, 0);
        flower.add(petal);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), sharedMats.flowerCenter);
      flower.add(center);
      plant.add(flower);
    }
  }

  // 6. Real netted cantaloupe melons suspended cleanly facing the central aisle
  const mainMelonT = 0.36 + (seed % 3) * 0.05;
  const mainNode = stemCurve.getPointAt(mainMelonT);
  const mainMelonPos = new THREE.Vector3(
    mainNode.x + aisleSign * 0.16,
    mainNode.y - 0.06,
    mainNode.z + 0.06
  );
  const mainMelon = createMelonFruitAssembly({
    melonGeo: sharedGeos.melonFruit,
    melonMat: sharedMats.melonRind,
    stemMat: sharedMats.vineStem,
    slingMat: sharedMats.trellisTwine,
    scale: 1.05 + (seed % 2) * 0.08,
    wireTopOffsetY: stringHeight - mainMelonPos.y,
    attachOffsetX: -aisleSign * 0.16,
  });
  mainMelon.position.copy(mainMelonPos);
  mainMelon.rotation.y = seed * 1.3;
  plant.add(mainMelon);

  // Second slightly higher growing melon on alternate vines for rich authentic greenhouse harvest feel
  if (seed % 2 === 0) {
    const secNode = stemCurve.getPointAt(0.62);
    const secPos = new THREE.Vector3(secNode.x + aisleSign * 0.13, secNode.y - 0.05, secNode.z - 0.09);
    const secMelon = createMelonFruitAssembly({
      melonGeo: sharedGeos.melonFruit,
      melonMat: sharedMats.melonRind,
      stemMat: sharedMats.vineStem,
      slingMat: sharedMats.trellisTwine,
      scale: 0.84,
      wireTopOffsetY: stringHeight - secPos.y,
      attachOffsetX: -aisleSign * 0.13,
    });
    secMelon.position.copy(secPos);
    secMelon.rotation.y = seed * 2.1;
    plant.add(secMelon);
  }

  return { group: plant, heroMelonAnchor: mainMelon };
}

/**
 * Raised cultivation bed with corrugated galvanized steel walls, timber/galvanized coping rim,
 * corner steel brackets, and organic sculpted 3D soil bed surface.
 */
export function createRaisedBedAssembly(bed, textures, sharedMats, isBedA) {
  const group = new THREE.Group();
  const [bx, by, bz] = bed.center;
  const [bw, bh, bd] = bed.size;

  // Corrugated galvanized hollow raised-bed perimeter walls (4 separate walls -> NO solid top covering soil!)
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.raisedBed.map,
    bumpMap: textures.raisedBed.bumpMap,
    bumpScale: 0.018,
    roughness: 0.45,
    metalness: 0.55,
  });
  const wallT = 0.055;
  [
    [wallT, bh, bd, bx - bw * 0.5 + wallT * 0.5, by, bz], // left wall
    [wallT, bh, bd, bx + bw * 0.5 - wallT * 0.5, by, bz], // right wall
    [bw, bh, wallT, bx, by, bz - bd * 0.5 + wallT * 0.5], // back wall
    [bw, bh, wallT, bx, by, bz + bd * 0.5 - wallT * 0.5], // front wall
  ].forEach(([sx, sy, sz, px, py, pz]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wallMat);
    wall.position.set(px, py, pz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
  });

  // Clean top rim coping rails (warm treated wood/composite trim framing the soil)
  const rimH = 0.045;
  const rimThick = 0.075;
  const rimY = by + bh * 0.5 + rimH * 0.4;
  const copingMat = new THREE.MeshStandardMaterial({ color: 0x7a654f, roughness: 0.72, metalness: 0.05 });

  [
    [bw + 0.04, rimH, rimThick, bx, rimY, bz - bd * 0.5 + rimThick * 0.3],
    [bw + 0.04, rimH, rimThick, bx, rimY, bz + bd * 0.5 - rimThick * 0.3],
    [rimThick, rimH, bd + 0.02, bx - bw * 0.5 + rimThick * 0.3, rimY, bz],
    [rimThick, rimH, bd + 0.02, bx + bw * 0.5 - rimThick * 0.3, rimY, bz],
  ].forEach(([sx, sy, sz, px, py, pz]) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), copingMat);
    rail.position.set(px, py, pz);
    rail.castShadow = true;
    rail.receiveShadow = true;
    group.add(rail);
  });

  // Corner steel reinforcement brackets
  [
    [bx - bw * 0.5, bz - bd * 0.5],
    [bx + bw * 0.5, bz - bd * 0.5],
    [bx - bw * 0.5, bz + bd * 0.5],
    [bx + bw * 0.5, bz + bd * 0.5],
  ].forEach(([cx, cz]) => {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.08, bh + 0.03, 0.08), sharedMats.galvSteel);
    corner.position.set(cx, by + 0.01, cz);
    corner.castShadow = true;
    group.add(corner);
  });

  // Sculpted organic 3D soil bed top surface (subdivided displaced mounds at plant root crowns!)
  const soilW = bw - 0.12;
  const soilD = bd - 0.12;
  const soilGeo = new THREE.PlaneGeometry(soilW, soilD, 20, 48);
  soilGeo.rotateX(-Math.PI / 2);
  const pos = soilGeo.attributes.position;
  const rand = mulberry32(isBedA ? 101 : 202);
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const lz = pos.getZ(i);
    const wx = bx + lx;
    const wz = bz + lz;
    // Slight crown mound near each plant center + gentle organic unevenness
    let mound = 0;
    bed.trellis_centers.forEach(([tx, , tz]) => {
      const distSq = (wx - tx) * (wx - tx) + (wz - tz) * (wz - tz);
      mound += Math.exp(-distSq / 0.22) * 0.048;
    });
    const edgeDrop =
      Math.max(0, Math.abs(lx) / (soilW * 0.5) - 0.85) * -0.05 +
      Math.max(0, Math.abs(lz) / (soilD * 0.5) - 0.92) * -0.04;
    const micro = (rand() - 0.5) * 0.016 + Math.sin(wx * 5.2) * Math.cos(wz * 4.4) * 0.01;
    pos.setY(i, mound + edgeDrop + micro);
  }
  soilGeo.computeVertexNormals();

  const initialSoilTex = isBedA ? textures.soil.DRY : textures.soil.MOIST;
  const soilMat = new THREE.MeshStandardMaterial({
    map: initialSoilTex.map,
    bumpMap: initialSoilTex.bumpMap,
    bumpScale: 0.038,
    roughnessMap: initialSoilTex.roughnessMap,
    roughness: 1.0,
    metalness: 0.04,
  });

  const soilMesh = new THREE.Mesh(soilGeo, soilMat);
  soilMesh.position.set(bx, by + bh * 0.5 - 0.018, bz);
  soilMesh.receiveShadow = true;
  group.add(soilMesh);

  // Horizontal overhead steel trellis wire support frame above each bed
  const wireY = 2.48;
  const endZs = [bz - bd * 0.5 + 0.12, bz + bd * 0.5 - 0.12];
  endZs.forEach((ez) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, wireY - 0.4, 8), sharedMats.galvSteel);
    post.position.set(bx, 0.4 + (wireY - 0.4) * 0.5, ez);
    post.castShadow = true;
    group.add(post);
  });
  const topWire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, bd - 0.2, 8),
    sharedMats.galvSteel
  );
  topWire.rotation.x = Math.PI / 2;
  topWire.position.set(bx, wireY, bz);
  group.add(topWire);

  return { group, soilMat, wireY };
}

/**
 * Realistic ribbed HDPE agricultural water tank on galvanized steel stand,
 * with threaded dark-blue lid, dynamic internal water column, external sight-glass gauge, & brass shutoff valve.
 */
export function createWaterTankAssembly(tankPos, sharedMats) {
  const group = new THREE.Group();
  const [tx, , tz] = tankPos;
  group.position.set(tx, 0.05, tz);

  const standH = 0.28;
  // Galvanized steel 4-leg stand
  const standTop = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.04, 24), sharedMats.galvSteel);
  standTop.position.y = standH;
  standTop.castShadow = true;
  standTop.receiveShadow = true;
  group.add(standTop);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, standH, 8), sharedMats.galvSteel);
    leg.position.set(Math.cos(a) * 0.38, standH * 0.5, Math.sin(a) * 0.38);
    leg.castShadow = true;
    group.add(leg);
  }

  // Sculpted ribbed HDPE agricultural water tank profile (LatheGeometry)
  const tankH = 1.24;
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.45, 0),
    new THREE.Vector2(0.47, 0.04),
    new THREE.Vector2(0.47, 0.16),
    new THREE.Vector2(0.445, 0.2),
    new THREE.Vector2(0.475, 0.24),
    new THREE.Vector2(0.475, 0.42),
    new THREE.Vector2(0.445, 0.46),
    new THREE.Vector2(0.475, 0.5),
    new THREE.Vector2(0.475, 0.68),
    new THREE.Vector2(0.445, 0.72),
    new THREE.Vector2(0.475, 0.76),
    new THREE.Vector2(0.475, 0.96),
    new THREE.Vector2(0.445, 1.0),
    new THREE.Vector2(0.46, 1.06),
    new THREE.Vector2(0.38, 1.17),
    new THREE.Vector2(0.24, 1.23),
    new THREE.Vector2(0.22, 1.24),
  ];
  const tankShellGeo = new THREE.LatheGeometry(pts, 20);
  // Fast single-pass translucent HDPE shell (no heavy transmission extra render pass!)
  const tankShellMat = new THREE.MeshStandardMaterial({
    color: 0xdbeeff,
    transparent: true,
    opacity: 0.38,
    roughness: 0.24,
    metalness: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const tankShell = new THREE.Mesh(tankShellGeo, tankShellMat);
  tankShell.position.y = standH + 0.02;
  group.add(tankShell);

  // Dark blue ribbed screw-on top manhole lid
  const lidMat = new THREE.MeshStandardMaterial({ color: 0x0f4c81, roughness: 0.42, metalness: 0.08 });
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.09, 16), lidMat);
  lid.position.y = standH + 0.02 + tankH + 0.03;
  lid.castShadow = true;
  group.add(lid);

  // Dynamic internal water column
  const maxWaterH = 1.04;
  const waterMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.415, 0.415, maxWaterH, 16),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.78,
      roughness: 0.16,
      metalness: 0.08,
    })
  );
  const waterBaseY = standH + 0.06;
  waterMesh.position.y = waterBaseY + maxWaterH * 0.5;
  group.add(waterMesh);

  // External front clear sight-glass water level gauge tube facing the greenhouse aisle (+Z/-X)
  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(-0.36, waterBaseY, 0.34);
  const gaugeGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, maxWaterH, 10),
    new THREE.MeshStandardMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.45, roughness: 0.15 })
  );
  gaugeGlass.position.y = maxWaterH * 0.5;
  gaugeGroup.add(gaugeGlass);

  const gaugeWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, maxWaterH, 10),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.2, roughness: 0.2 })
  );
  gaugeWater.position.y = maxWaterH * 0.5;
  gaugeGroup.add(gaugeWater);

  // Top & bottom brass elbow brackets for sight glass
  [0, maxWaterH].forEach((gy) => {
    const brk = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.05), sharedMats.brass);
    brk.position.set(0.03, gy, -0.02);
    gaugeGroup.add(brk);
  });
  group.add(gaugeGroup);

  // Bottom brass bulkhead outlet + red shutoff ball valve leading toward pump (-X)
  const bulkhead = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.09, 12), sharedMats.brass);
  bulkhead.rotation.z = Math.PI / 2;
  bulkhead.position.set(-0.48, standH + 0.14, 0);
  group.add(bulkhead);

  const valveHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.022, 0.035),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
  );
  valveHandle.position.set(-0.5, standH + 0.2, 0);
  group.add(valveHandle);

  function setWaterLevel(pct) {
    const frac = Math.max(0.02, Math.min(1, pct / 100));
    waterMesh.scale.y = frac;
    waterMesh.position.y = waterBaseY + (maxWaterH * frac) * 0.5;
    waterMesh.visible = pct > 0;

    gaugeWater.scale.y = frac;
    gaugeWater.position.y = (maxWaterH * frac) * 0.5;
    gaugeWater.visible = pct > 0;
  }

  return { group, setWaterLevel };
}

/**
 * Realistic 12V Agricultural DC Centrifugal/Diaphragm Water Pump Assembly:
 * - Concrete plinth + rubber anti-vibration mounts
 * - Finned metallic motor housing + terminal cap
 * - Bolted volute pump head + brass barbed ports & stainless clamps
 */
export function createWaterPumpAssembly(pumpPos, sharedMats) {
  const root = new THREE.Group();
  root.position.set(pumpPos[0], 0.05, pumpPos[2]);

  // Concrete equipment pad (elevated cleanly so finned DC motor & volute head are unmistakable from aisle)
  const plinthH = 0.22;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.64, plinthH, 0.46),
    new THREE.MeshStandardMaterial({ color: 0xb7c0b9, roughness: 0.88 })
  );
  plinth.position.y = plinthH * 0.5;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  root.add(plinth);

  // Vibrating motor + head sub-group
  const body = new THREE.Group();
  body.position.set(0, plinthH, 0);
  root.add(body);

  // Rubber mounting feet
  [-0.14, 0.14].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.24), sharedMats.darkPlastic);
    foot.position.set(fx, 0.02, 0);
    body.add(foot);
  });

  // Main cylindrical finned DC motor body (industrial slate-blue metal)
  const motorMat = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.36, metalness: 0.65 });
  const motorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.28, 20), motorMat);
  motorCore.rotation.z = Math.PI / 2;
  motorCore.position.set(0.05, 0.145, 0);
  motorCore.castShadow = true;
  body.add(motorCore);

  // 8 radial cooling fins along motor barrel
  for (let i = 0; i < 8; i++) {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.012, 20), motorMat);
    fin.rotation.z = Math.PI / 2;
    fin.position.set(-0.04 + i * 0.028, 0.145, 0);
    body.add(fin);
  }

  // Rear cooling fan cowl
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.08, 20), sharedMats.darkMetal);
  cowl.rotation.z = Math.PI / 2;
  cowl.position.set(0.21, 0.145, 0);
  body.add(cowl);

  // Top electrical junction box on motor
  const jbox = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.09), sharedMats.darkPlastic);
  jbox.position.set(0.06, 0.275, 0);
  jbox.castShadow = true;
  body.add(jbox);

  // Front bolted volute pump head (cast bronze/dark iron)
  const headMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.68 });
  const volute = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 20), headMat);
  volute.rotation.z = Math.PI / 2;
  volute.position.set(-0.14, 0.145, 0);
  volute.castShadow = true;
  body.add(volute);

  // Brass suction barb (toward tank +X/back) & discharge barb (toward manifold -X/top)
  const outletBarb = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.09, 12), sharedMats.brass);
  outletBarb.position.set(-0.14, 0.29, 0);
  body.add(outletBarb);

  const inletBarb = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.1, 12), sharedMats.brass);
  inletBarb.rotation.z = Math.PI / 2;
  inletBarb.position.set(-0.22, 0.145, 0);
  body.add(inletBarb);

  // Stainless hose clamps
  const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 16), sharedMats.galvSteel);
  clamp.rotation.x = Math.PI / 2;
  clamp.position.set(-0.14, 0.31, 0);
  body.add(clamp);

  return { group: root, vibratingBody: body };
}

/**
 * Realistic Wall/Stanchion-Mounted IP65 Manual Switch Box (OBJ-006):
 * - Galvanized stanchion post
 * - Beveled industrial IP65 polycarbonate enclosure with 4 corner screws & rubber gasket
 * - Bottom PG9 waterproof cable glands + black conduit cable running down to pump
 * - Physical pivoting toggle/rocker switch actuator + glowing pilot status lens
 */
export function createManualSwitchBoxAssembly(pos, pumpPos, sharedMats) {
  const group = new THREE.Group();

  // Mounting galvanized post anchoring switch box firmly to greenhouse floor
  const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, pos[1] + 0.18, 10), sharedMats.galvSteel);
  stanchion.position.set(pos[0], (pos[1] + 0.18) * 0.5, pos[2] - 0.09);
  stanchion.castShadow = true;
  group.add(stanchion);

  const boxGroup = new THREE.Group();
  boxGroup.position.set(pos[0], pos[1], pos[2]);
  group.add(boxGroup);

  // Enclosure base & slightly proud beveled cover
  const encMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.12 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.12), encMat);
  base.castShadow = true;
  boxGroup.add(base);

  const gasket = new THREE.Mesh(new THREE.BoxGeometry(0.246, 0.326, 0.015), sharedMats.darkPlastic);
  gasket.position.z = 0.052;
  boxGroup.add(gasket);

  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.232, 0.312, 0.028), encMat);
  cover.position.z = 0.072;
  boxGroup.add(cover);

  // 4 stainless lid screws
  [
    [-0.092, 0.132],
    [0.092, 0.132],
    [-0.092, -0.132],
    [0.092, -0.132],
  ].forEach(([sx, sy]) => {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 8), sharedMats.galvSteel);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(sx, sy, 0.088);
    boxGroup.add(screw);
  });

  // Recessed black switch bezel plate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.17, 0.014), sharedMats.darkPlastic);
  plate.position.set(0, -0.02, 0.088);
  boxGroup.add(plate);

  // Pivoting tactile rocker/toggle switch lever
  const leverPivot = new THREE.Group();
  leverPivot.position.set(0, -0.03, 0.098);
  const leverMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.1 });
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.095, 0.042), leverMat);
  lever.position.set(0, 0, 0.022);
  leverPivot.add(lever);
  leverPivot.rotation.x = 0.38; // OFF tilted down
  boxGroup.add(leverPivot);

  // Recessed round pilot indicator lamp above switch (green ON / dark red OFF)
  const pilotMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    emissive: 0x450a0a,
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  const pilotRing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 16), sharedMats.galvSteel);
  pilotRing.position.set(0, 0.1, 0.09);
  boxGroup.add(pilotRing);
  const pilotLens = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 10), pilotMat);
  pilotLens.scale.set(1, 1, 0.55);
  pilotLens.position.set(0, 0.1, 0.088);
  boxGroup.add(pilotLens);

  // Twin bottom PG9 cable glands
  [-0.045, 0.045].forEach((gx) => {
    const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.045, 8), sharedMats.darkPlastic);
    gland.position.set(gx, -0.18, 0);
    boxGroup.add(gland);
  });

  // Black power conduit cable looping cleanly from switch box gland down to pump terminal box
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(pos[0] + 0.045, pos[1] - 0.2, pos[2]),
    new THREE.Vector3(pos[0] + 0.08, pos[1] - 0.44, pos[2] - 0.15),
    new THREE.Vector3(pumpPos[0] + 0.06, 0.58, pumpPos[2] + 0.04),
    new THREE.Vector3(pumpPos[0] + 0.06, 0.5, pumpPos[2]),
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 18, 0.011, 6, false), sharedMats.darkPlastic);
  cable.castShadow = true;
  group.add(cable);

  function setSwitchState(pumpOn) {
    leverPivot.rotation.x = pumpOn ? -0.38 : 0.38;
    leverMat.color.setHex(pumpOn ? 0x16a34a : 0xdc2626);
    pilotMat.color.setHex(pumpOn ? 0x22c55e : 0x991b1b);
    pilotMat.emissive.setHex(pumpOn ? 0x16a34a : 0x450a0a);
    pilotMat.emissiveIntensity = pumpOn ? 1.35 : 0.3;
  }

  return { group, setSwitchState };
}

/**
 * Realistic Irrigation Piping, PVC Elbow/Tee Fittings, Micro-Drip Tubes, Staked Drip Emitters,
 * Animated Water Pulses (FX-001) & Falling Droplets + Soil Wet Ripples (FX-002).
 */
export function createIrrigationAssembly(bedA, sharedMats) {
  const group = new THREE.Group();

  const activeHoseMat = new THREE.MeshStandardMaterial({
    color: 0x1d6fa5,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.32,
    metalness: 0.08,
  });
  const passiveHoseMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.52 });
  const fittingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.12 });

  const addTube = (pts, radius, mat) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, radius, 10, false), mat);
    mesh.castShadow = true;
    group.add(mesh);
    return curve;
  };

  const addFitting = (pos, radius = 0.048) => {
    const f = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), fittingMat);
    f.position.set(...pos);
    group.add(f);
  };

  // Tank valve -> Pump inlet -> Manifold crossing aisle -> Riser -> Straight flush Bed A header
  const manifoldCurve = addTube(
    [
      [1.82, 0.46, -7.8],
      [1.56, 0.46, -7.8],
      [1.16, 0.26, -7.55],
      [-1.12, 0.26, -7.55],
    ],
    0.036,
    activeHoseMat
  );
  // Short clean riser from floor manifold up to Bed A coping height (no CatmullRom overshoot!)
  addTube(
    [
      [-1.12, 0.26, -7.55],
      [-1.12, 0.53, -7.22],
    ],
    0.034,
    activeHoseMat
  );
  const bedACurve = addTube(
    [
      [-1.12, 0.53, -7.22],
      [-1.12, 0.53, -5.6],
      [-1.12, 0.53, -3.6],
      [-1.12, 0.53, -1.65],
    ],
    0.034,
    activeHoseMat
  );
  // Bed B passive header (unconnected in State 0 / CP03)
  addTube(
    [
      [1.16, 0.26, -7.55],
      [1.16, 0.53, -7.22],
    ],
    0.03,
    passiveHoseMat
  );
  addTube(
    [
      [1.16, 0.53, -7.22],
      [1.16, 0.53, -4.2],
      [1.16, 0.53, -1.65],
    ],
    0.03,
    passiveHoseMat
  );

  // PVC elbows & T-junction collars at key pipe joints
  [
    [1.16, 0.26, -7.55],
    [-1.12, 0.26, -7.55],
    [-1.12, 0.53, -7.22],
    [1.16, 0.53, -7.22],
  ].forEach((p) => addFitting(p, 0.048));

  // Bed A 3 micro-drip feeder tubes + staked drip emitter pegs (OBJ-009) + animated falling water droplets (FX-002)
  const dripDrops = [];
  const dripRipples = [];
  const dropletGeo = new THREE.SphereGeometry(0.015, 8, 8);
  dropletGeo.scale(0.85, 1.45, 0.85);
  const dropletMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.38,
    transparent: true,
    opacity: 0.88,
    roughness: 0.1,
  });
  const rippleGeo = new THREE.RingGeometry(0.02, 0.085, 16);
  rippleGeo.rotateX(-Math.PI / 2);

  bedA.trellis_centers.forEach(([tx, ty, tz], idx) => {
    // Barbed T-collar on Bed A main line
    addFitting([-1.12, 0.53, tz], 0.042);

    // 4mm black micro-drip feeder tube arching gracefully into root zone
    addTube(
      [
        [-1.12, 0.53, tz],
        [-1.38, 0.58, tz + 0.04],
        [tx + 0.16, ty + 0.14, tz + 0.06],
      ],
      0.009,
      sharedMats.darkPlastic
    );

    // Staked black agricultural dripper peg inserted in soil
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.004, 0.17, 6), sharedMats.darkPlastic);
    stake.position.set(tx + 0.16, ty + 0.06, tz + 0.06);
    stake.rotation.z = 0.15;
    group.add(stake);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.025, 8), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }));
    nozzle.position.set(tx + 0.15, ty + 0.145, tz + 0.06);
    group.add(nozzle);

    // 2 staggered water droplets per emitter
    for (let d = 0; d < 2; d++) {
      const drop = new THREE.Mesh(dropletGeo, dropletMat);
      drop.visible = false;
      group.add(drop);
      dripDrops.push({
        mesh: drop,
        x: tx + 0.15,
        z: tz + 0.06,
        topY: ty + 0.13,
        botY: ty + 0.02,
        phase: (idx * 0.33 + d * 0.5) % 1,
      });
    }

    // Expanding wet ripple ring on soil beneath emitter
    const rMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    const ripple = new THREE.Mesh(rippleGeo, rMat);
    ripple.position.set(tx + 0.15, ty + 0.032, tz + 0.06);
    ripple.visible = false;
    group.add(ripple);
    dripRipples.push({ mesh: ripple, mat: rMat, phase: (idx * 0.33) % 1 });
  });

  // Animated water flow pulses along manifold & Bed A header (FX-001)
  const waterPulses = [];
  const pulseGeo = new THREE.SphereGeometry(0.044, 10, 10);
  const pulseMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.95,
    roughness: 0.15,
  });
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(pulseGeo, pulseMat);
    m.visible = false;
    group.add(m);
    waterPulses.push({
      mesh: m,
      curve: i < 3 ? manifoldCurve : bedACurve,
      offset: (i % 5) / 5,
    });
  }

  function updateFlowAnimation(t, isFlowing, reducedMotion) {
    activeHoseMat.color.setHex(isFlowing ? 0x2994d1 : 0x1d6fa5);
    activeHoseMat.emissive.setHex(isFlowing ? 0x0284c7 : 0x000000);
    activeHoseMat.emissiveIntensity = isFlowing ? 0.25 : 0;

    waterPulses.forEach((wp) => {
      if (!isFlowing) {
        wp.mesh.visible = false;
        return;
      }
      wp.mesh.visible = true;
      const u = reducedMotion ? wp.offset : (wp.offset + t * 0.55) % 1;
      wp.mesh.position.copy(wp.curve.getPointAt(u));
    });

    dripDrops.forEach((dd) => {
      if (!isFlowing) {
        dd.mesh.visible = false;
        return;
      }
      dd.mesh.visible = true;
      const u = reducedMotion ? 0.45 : (dd.phase + t * 1.65) % 1;
      dd.mesh.position.set(dd.x, dd.topY - u * u * (dd.topY - dd.botY), dd.z);
    });

    dripRipples.forEach((rp) => {
      if (!isFlowing) {
        rp.mesh.visible = false;
        return;
      }
      rp.mesh.visible = true;
      const u = reducedMotion ? 0.5 : (rp.phase + t * 1.65) % 1;
      rp.mesh.scale.setScalar(0.35 + u * 1.25);
      rp.mat.opacity = Math.max(0, (1 - u) * 0.55);
    });
  }

  return { group, updateFlowAnimation };
}

/**
 * Realistic Indonesian Tropical School Practical Greenhouse Shell & Courtyard Surroundings:
 * - Textured brushed concrete floor with expansion joints & clean central aisle
 * - Low concrete perimeter foundation curb (pondasi keliling)
 * - Galvanized steel frame columns, wall mullions, roof trusses, collar ties, & ridge beam
 * - Translucent glazed glass/polycarbonate walls & roof
 * - Detailed framed hinged double glass entrance doors (z = 0, swinging >= 95 deg!)
 * - Natural bright school garden lawn, gravel apron, and distant greenery outside the glass
 */
export function createGreenhouseArchitecture(denah, textures, sharedMats) {
  const group = new THREE.Group();
  const { floor, shell, doors } = denah;
  const w = shell.width;
  const d = shell.depth;
  const eave = shell.eave_height;
  const ridge = shell.ridge_height;
  const hw = w / 2;
  const halfDoorW = doors.opening_width / 2;
  const doorH = doors.opening_height;

  // 1. Exterior bright Indonesian school agricultural yard (textured grass turf + clean concrete courtyard apron, ZERO cartoon blob trees!)
  const yardMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    roughness: 0.94,
    metalness: 0.02,
  });
  const yard = new THREE.Mesh(new THREE.CircleGeometry(42, 48), yardMat);
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(0, -0.22, -4);
  yard.receiveShadow = true;
  group.add(yard);

  // Clean gravel / stone border apron surrounding greenhouse slab
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(floor.size[0] + 1.9, 0.16, floor.size[2] + 1.9),
    new THREE.MeshStandardMaterial({
      map: textures.concrete.map,
      color: 0xc2cbc2,
      roughness: 0.9,
    })
  );
  apron.position.set(floor.center[0], -0.14, floor.center[2]);
  apron.receiveShadow = true;
  group.add(apron);

  // Clean low concrete school-garden perimeter border wall far behind & beside greenhouse (realistic architectural context)
  const fenceWallMat = new THREE.MeshStandardMaterial({ color: 0xd3dad2, roughness: 0.88 });
  const fenceCapMat = new THREE.MeshStandardMaterial({ color: 0x9aa69e, roughness: 0.78 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(22, 1.05, 0.22), fenceWallMat);
  backWall.position.set(0, 0.3, -13.5);
  backWall.receiveShadow = true;
  group.add(backWall);
  const backCap = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.08, 0.28), fenceCapMat);
  backCap.position.set(0, 0.86, -13.5);
  group.add(backCap);

  // 2. Textured brushed concrete greenhouse floor slab + central aisle
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.concrete.map,
    bumpMap: textures.concrete.bumpMap,
    bumpScale: 0.012,
    roughness: 0.84,
    metalness: 0.04,
  });
  const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(...floor.size), floorMat);
  floorMesh.position.set(...floor.center);
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Subtle brushed walkway strip down center aisle
  const aisleMat = new THREE.MeshStandardMaterial({
    map: textures.concrete.map,
    color: 0xdce2dd,
    roughness: 0.76,
  });
  const aisleMesh = new THREE.Mesh(new THREE.BoxGeometry(denah.aisle.width, 0.018, floor.size[2] - 0.3), aisleMat);
  aisleMesh.position.set(0, 0.056, floor.center[2]);
  aisleMesh.receiveShadow = true;
  group.add(aisleMesh);

  // Concrete threshold entrance ramp pad outside z = 0
  const entrancePad = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.11, 0.85), floorMat);
  entrancePad.position.set(0, -0.005, 0.42);
  entrancePad.receiveShadow = true;
  group.add(entrancePad);

  // 3. Low concrete perimeter foundation curb (pondasi keliling 22 cm, leaving z=0 doorway completely clear!)
  const curbH = 0.22;
  const curbT = 0.12;
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x9aa49e, roughness: 0.88 });
  const addCurb = (sx, sy, sz, px, py, pz) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), curbMat);
    m.position.set(px, py, pz);
    m.receiveShadow = true;
    m.castShadow = true;
    group.add(m);
  };
  addCurb(curbT, curbH, d, -hw, curbH * 0.5 + 0.04, -d * 0.5);
  addCurb(curbT, curbH, d, hw, curbH * 0.5 + 0.04, -d * 0.5);
  addCurb(w, curbH, curbT, 0, curbH * 0.5 + 0.04, -d);
  const sideFrontW = hw - halfDoorW;
  addCurb(sideFrontW, curbH, curbT, -halfDoorW - sideFrontW * 0.5, curbH * 0.5 + 0.04, 0);
  addCurb(sideFrontW, curbH, curbT, halfDoorW + sideFrontW * 0.5, curbH * 0.5 + 0.04, 0);

  // 4. Translucent greenhouse glass/polycarbonate glazing panels (fast single-pass PBR standard material with IBL reflection)
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xf7fbf9,
    transparent: true,
    opacity: 0.22,
    roughness: 0.14,
    metalness: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const roofPolyMat = new THREE.MeshStandardMaterial({
    color: 0xf2f8f5,
    transparent: true,
    opacity: 0.3,
    roughness: 0.24,
    metalness: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const addGlass = (pw, ph, pos, ry = 0, mat = glassMat) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
    mesh.position.set(...pos);
    mesh.rotation.y = ry;
    group.add(mesh);
  };

  // Side & rear glass above concrete curb
  const glassH = eave - curbH;
  const glassMidY = curbH + 0.04 + glassH * 0.5;
  addGlass(d, glassH, [-hw, glassMidY, -d * 0.5], Math.PI / 2);
  addGlass(d, glassH, [hw, glassMidY, -d * 0.5], Math.PI / 2);
  addGlass(w, glassH, [0, glassMidY, -d], 0);
  addGlass(sideFrontW, glassH, [-halfDoorW - sideFrontW * 0.5, glassMidY, 0], 0);
  addGlass(sideFrontW, glassH, [halfDoorW + sideFrontW * 0.5, glassMidY, 0], 0);
  addGlass(doors.opening_width, eave - doorH, [0, doorH + (eave - doorH) * 0.5, 0], 0);

  // Front & rear triangular gables
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-hw, eave);
  gableShape.lineTo(0, ridge);
  gableShape.lineTo(hw, eave);
  gableShape.closePath();
  const gableGeo = new THREE.ShapeGeometry(gableShape);
  [0, -d].forEach((zp) => {
    const gm = new THREE.Mesh(gableGeo, glassMat);
    gm.position.z = zp;
    group.add(gm);
  });

  // Sloped roof glazing
  const slopeLen = Math.hypot(hw, ridge - eave);
  const slopeAngle = Math.atan2(ridge - eave, hw);
  [-1, 1].forEach((sx) => {
    const rGrp = new THREE.Group();
    rGrp.position.set(0, ridge, -d * 0.5);
    const rm = new THREE.Mesh(new THREE.PlaneGeometry(slopeLen, d), roofPolyMat);
    rm.rotation.x = -Math.PI / 2;
    rm.position.set((sx * slopeLen) * 0.5, 0, 0);
    rGrp.rotation.z = -sx * slopeAngle;
    rGrp.add(rm);
    group.add(rGrp);
  });

  // 5. Realistic Galvanized Steel Structural Skeleton (columns, mullions, roof trusses, purlins, collar ties)
  const addBeam = (sx, sy, sz, px, py, pz, mat = sharedMats.galvSteel) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(px, py, pz);
    group.add(m);
  };

  // Wall mullions spaced cleanly along depth (7 bays)
  const bayZs = [0, -1.4, -2.8, -4.2, -5.6, -7.0, -d];
  bayZs.forEach((bzPos, bi) => {
    const isMain = bi === 0 || bi === bayZs.length - 1 || bi === 3;
    const t = isMain ? 0.072 : 0.044;
    addBeam(t, eave, t, -hw, eave * 0.5, bzPos);
    addBeam(t, eave, t, hw, eave * 0.5, bzPos);

    // Roof truss rafters at each bay
    [-1, 1].forEach((sx) => {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, isMain ? 0.06 : 0.04, isMain ? 0.055 : 0.038), sharedMats.galvSteel);
      rafter.position.set(sx * hw * 0.5, (eave + ridge) * 0.5, bzPos);
      rafter.rotation.z = -sx * slopeAngle;
      rafter.castShadow = true;
      group.add(rafter);
    });

    // Horizontal overhead truss collar tie at key bays (structural authenticity!)
    if (bi > 0 && bi < bayZs.length - 1 && bi % 2 === 1) {
      addBeam(w - 0.1, 0.036, 0.036, 0, eave, bzPos);
    }
  });

  // Horizontal glazing mid-transom rails along side & rear walls
  addBeam(0.035, 0.038, d, -hw, 1.38, -d * 0.5);
  addBeam(0.035, 0.038, d, hw, 1.38, -d * 0.5);
  addBeam(w, 0.038, 0.035, 0, 1.38, -d);
  addBeam(0.04, eave, 0.04, -1.0, eave * 0.5, -d);
  addBeam(0.04, eave, 0.04, 1.0, eave * 0.5, -d);

  // Eave gutters, ridge beam, roof purlins, and doorway jambs + lintel
  addBeam(0.08, 0.08, d + 0.08, 0, ridge, -d * 0.5);
  addBeam(0.07, 0.075, d + 0.06, -hw, eave, -d * 0.5);
  addBeam(0.07, 0.075, d + 0.06, hw, eave, -d * 0.5);
  [-1, 1].forEach((sx) => {
    addBeam(0.038, 0.038, d, sx * hw * 0.5, (eave + ridge) * 0.5, -d * 0.5);
  });

  addBeam(0.075, eave, 0.075, -halfDoorW, eave * 0.5, 0);
  addBeam(0.075, eave, 0.075, halfDoorW, eave * 0.5, 0);
  addBeam(doors.opening_width + 0.08, 0.075, 0.075, 0, doorH, 0);
  addBeam(w, 0.06, 0.06, 0, eave, 0);
  addBeam(w, 0.06, 0.06, 0, eave, -d);

  // 6. Detailed Aluminum-Framed Hinged Double Glass Entrance Doors (separate movable pivots!)
  const [leafW, leafH, leafD] = doors.leaf_size;
  const makeFramedDoorLeaf = (hingePos, dirSign) => {
    const pivot = new THREE.Group();
    pivot.position.set(...hingePos);
    const st = 0.055; // aluminum stile/rail thickness

    // Glass pane inside aluminum frame
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(leafW - st * 1.6, leafH - st * 1.6, leafD * 0.25),
      glassMat
    );
    glass.position.set((dirSign * leafW) * 0.5, leafH * 0.5, 0);
    pivot.add(glass);

    // 4 perimeter aluminum frame members + middle kick/transom bar
    const addBar = (sx, sy, sz, lx, ly) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), sharedMats.galvSteel);
      bar.position.set(lx, ly, 0);
      bar.castShadow = true;
      pivot.add(bar);
    };
    addBar(st, leafH, leafD, dirSign * st * 0.5, leafH * 0.5); // hinge stile
    addBar(st, leafH, leafD, dirSign * (leafW - st * 0.5), leafH * 0.5); // meeting stile
    addBar(leafW, st, leafD, dirSign * leafW * 0.5, leafH - st * 0.5); // top rail
    addBar(leafW, st * 1.4, leafD, dirSign * leafW * 0.5, st * 0.7); // bottom kick rail
    addBar(leafW - st, st * 0.75, leafD * 0.85, dirSign * leafW * 0.5, 0.96); // mid bar

    // Hinge knuckles
    [0.35, 1.1, 1.85].forEach((hy) => {
      const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.07, 8), sharedMats.darkMetal);
      knuckle.position.set(0, hy, 0.03);
      pivot.add(knuckle);
    });

    // Vertical stainless tubular door pull handle (both sides)
    [-0.055, 0.055].forEach((hz) => {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 10), sharedMats.darkMetal);
      grip.position.set(dirSign * (leafW - 0.095), 1.06, hz);
      pivot.add(grip);
    });

    group.add(pivot);
    return pivot;
  };

  const leftDoorPivot = makeFramedDoorLeaf(doors.hinges[0], 1);
  const rightDoorPivot = makeFramedDoorLeaf(doors.hinges[1], -1);

  return { group, leftDoorPivot, rightDoorPivot };
}

/**
 * CP04 Virtual Hardware 3D Assemblies (World State 1, hidden strictly in State 0!):
 * - Capacitive soil moisture sensor probe (dynamically moves to Bed A root zone OR dry walkway trap!)
 * - IP65 IoT Control Enclosure holding ESP32 (with blinking status LED), MOSFET Driver (w/ heatsink & gate LED), & 12V/5V PSU
 * - Optional Bed B misrouted hose visual when student places hose in wrong zone
 */
export function createCP04HardwareAssemblies(denah, sharedMats) {
  const root = new THREE.Group();
  root.visible = false;

  // 1. Capacitive Soil Moisture Sensor Probe (OBJ-011)
  const sensorGroup = new THREE.Group();
  sensorGroup.visible = false;
  const pcbBlackMat = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.45, metalness: 0.25 });
  const goldTraceMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.25, metalness: 0.85 });
  const whiteJstMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });

  const probeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.012), pcbBlackMat);
  probeBlade.position.y = 0.05;
  probeBlade.castShadow = true;
  sensorGroup.add(probeBlade);

  const probeHead = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.022), pcbBlackMat);
  probeHead.position.y = 0.19;
  probeHead.castShadow = true;
  sensorGroup.add(probeHead);

  [-0.014, 0.014].forEach((tx) => {
    const trace = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.17, 0.015), goldTraceMat);
    trace.position.set(tx, 0.02, 0);
    sensorGroup.add(trace);
  });

  const jstConn = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.024, 0.026), whiteJstMat);
  jstConn.position.set(0, 0.235, 0.004);
  sensorGroup.add(jstConn);

  const sensorLedMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.1,
    roughness: 0.2,
  });
  const sensorLed = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 10), sensorLedMat);
  sensorLed.position.set(0.022, 0.2, 0.014);
  sensorGroup.add(sensorLed);
  root.add(sensorGroup);

  // 2. IP65 IoT Control Panel Box mounted beside manual switch (OBJ-014 + OBJ-010/012/013)
  const controlBoxGroup = new THREE.Group();
  controlBoxGroup.position.set(0.86, 1.42, -7.2);
  controlBoxGroup.visible = false;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 1.42, 10), sharedMats.galvSteel);
  pole.position.set(0, -0.71, -0.05);
  pole.castShadow = true;
  controlBoxGroup.add(pole);

  const boxBackMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.48, metalness: 0.12 });
  const enclosure = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.15), boxBackMat);
  enclosure.castShadow = true;
  enclosure.receiveShadow = true;
  controlBoxGroup.add(enclosure);

  const interiorPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.38, 0.016),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.35 })
  );
  interiorPlate.position.z = 0.072;
  controlBoxGroup.add(interiorPlate);

  const clearCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.42, 0.012),
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.22,
      roughness: 0.12,
      metalness: 0.05,
    })
  );
  clearCover.position.z = 0.12;
  controlBoxGroup.add(clearCover);

  // 2a. ESP32 DevKit Board (OBJ-010)
  const esp32Group = new THREE.Group();
  esp32Group.position.set(-0.13, 0.09, 0.092);
  esp32Group.visible = false;
  const espPcb = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.095, 0.012), pcbBlackMat);
  esp32Group.add(espPcb);
  const rfShield = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.062, 0.016), sharedMats.galvSteel);
  rfShield.position.set(-0.036, 0, 0.012);
  esp32Group.add(rfShield);
  const esp32LedMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.05,
    roughness: 0.2,
  });
  const espLed = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 10), esp32LedMat);
  espLed.position.set(0.055, 0.022, 0.012);
  esp32Group.add(espLed);
  controlBoxGroup.add(esp32Group);

  // 2b. MOSFET Driver Module + Heatsink + Flyback Diode (OBJ-012)
  const mosfetGroup = new THREE.Group();
  mosfetGroup.position.set(0.13, 0.09, 0.092);
  mosfetGroup.visible = false;
  const mosfetPcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.095, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42, metalness: 0.18 })
  );
  mosfetGroup.add(mosfetPcb);
  const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.028), sharedMats.galvSteel);
  heatsink.position.set(-0.02, 0.006, 0.016);
  mosfetGroup.add(heatsink);
  const flybackDiode = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.038, 10), sharedMats.darkMetal);
  flybackDiode.rotation.z = Math.PI * 0.5;
  flybackDiode.position.set(0.036, -0.024, 0.012);
  mosfetGroup.add(flybackDiode);
  const mosfetLedMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.05,
    roughness: 0.2,
  });
  const mosfetLed = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 10), mosfetLedMat);
  mosfetLed.position.set(0.048, 0.024, 0.012);
  mosfetGroup.add(mosfetLed);
  controlBoxGroup.add(mosfetGroup);

  // 2c. Industrial 12V / 5V Power Supply Unit (OBJ-013)
  const psuGroup = new THREE.Group();
  psuGroup.position.set(0, -0.1, 0.092);
  psuGroup.visible = false;
  const psuBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.095, 0.028), sharedMats.galvSteel);
  psuGroup.add(psuBody);
  const psuLedMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 0.1,
    roughness: 0.2,
  });
  const psuLed = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 10), psuLedMat);
  psuLed.position.set(0.145, 0.022, 0.018);
  psuGroup.add(psuLed);
  controlBoxGroup.add(psuGroup);

  // 2d. CP09 3D Control Box OLED Status Header Plaque + Non-Color Beacon LED (FX-004 / FX-006)
  const plaqueCanvas = document.createElement('canvas');
  plaqueCanvas.width = 256;
  plaqueCanvas.height = 64;
  const plaqueCtx = plaqueCanvas.getContext('2d');
  const plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
  plaqueTex.colorSpace = THREE.SRGBColorSpace;
  let lastPlaqueCode = '';

  function redrawControlPlaque(status) {
    const st = status || { code: 'STANDBY', text: '○ PANEL SIAGA', badgeBg: '#1e293b' };
    if (st.code === lastPlaqueCode) return;
    lastPlaqueCode = st.code;
    plaqueCtx.fillStyle = st.badgeBg || '#1e293b';
    plaqueCtx.fillRect(0, 0, 256, 64);
    plaqueCtx.strokeStyle = '#94a3b8';
    plaqueCtx.lineWidth = 4;
    plaqueCtx.strokeRect(2, 2, 252, 60);
    plaqueCtx.fillStyle = '#f8fafc';
    plaqueCtx.font = 'bold 22px system-ui, -apple-system, sans-serif';
    plaqueCtx.textAlign = 'center';
    plaqueCtx.textBaseline = 'middle';
    plaqueCtx.fillText(st.text || '○ PANEL SIAGA', 128, 34);
    plaqueTex.needsUpdate = true;
  }
  redrawControlPlaque(null);

  const plaqueMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.11, 0.024),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35, metalness: 0.1 })
  );
  plaqueMesh.position.set(0, 0.285, 0.07);
  controlBoxGroup.add(plaqueMesh);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0x64748b,
    emissiveIntensity: 0.3,
    roughness: 0.2,
  });
  const beaconMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.048, 12), beaconMat);
  beaconMesh.position.set(0.24, 0.26, 0);
  controlBoxGroup.add(beaconMesh);

  root.add(controlBoxGroup);

  // 3. Bed B Misrouted Hose Visual (only visible when student routes hose to wrong Bed B!)
  const bedB = denah.beds[1];
  const bedBHoseGroup = new THREE.Group();
  bedBHoseGroup.visible = false;
  const wrongHosePts = [
    new THREE.Vector3(denah.pump[0], 0.26, denah.pump[2] + 0.15),
    new THREE.Vector3(bedB.center[0] - 0.52, 0.56, -6.1),
    new THREE.Vector3(bedB.center[0] - 0.52, 0.56, -2.5),
  ];
  const wrongHoseCurve = new THREE.CatmullRomCurve3(wrongHosePts);
  const wrongHoseMesh = new THREE.Mesh(
    new THREE.TubeGeometry(wrongHoseCurve, 28, 0.026, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.36, metalness: 0.12 })
  );
  wrongHoseMesh.castShadow = true;
  bedBHoseGroup.add(wrongHoseMesh);
  root.add(bedBHoseGroup);

  const bedA = denah.beds[0];
  const rootZonePos = [bedA.center[0] + 0.22, 0.64, bedA.trellis_centers[1][2] + 0.32];
  const walkwayTrapPos = [0.06, 0.06, -3.55];

  function updateHardwareState({
    worldState = 0,
    placements = {},
    esp32Powered = false,
    driverActive = false,
    wiringValid = false,
    panelStatus = null,
    paused = false,
    timeSec = 0,
    reducedMotion = false,
  }) {
    const anyPlaced = Object.values(placements || {}).some(Boolean);
    root.visible = worldState >= 1 || anyPlaced;
    if (!root.visible) return;

    // Sensor position (root zone Bed A vs dry concrete walkway trap!)
    const sp = placements.sensor;
    sensorGroup.visible = Boolean(sp);
    if (sp === 'walkway-dry-tile') {
      sensorGroup.position.set(...walkwayTrapPos);
      sensorGroup.rotation.set(Math.PI * 0.48, 0.35, 0);
    } else if (sp === 'root-zone-bed-a') {
      sensorGroup.position.set(...rootZonePos);
      sensorGroup.rotation.set(0, 0.25, 0);
    }

    // Control box components + CP09 real-time non-color status plaque
    const hasBoxPart = Boolean(placements.esp32 || placements.mosfet || placements.psu);
    controlBoxGroup.visible = hasBoxPart;
    esp32Group.visible = Boolean(placements.esp32);
    mosfetGroup.visible = Boolean(placements.mosfet);
    psuGroup.visible = Boolean(placements.psu);
    if (hasBoxPart && panelStatus) {
      redrawControlPlaque(panelStatus);
      beaconMat.color.setHex(panelStatus.colorHex ?? 0x94a3b8);
      beaconMat.emissive.setHex(panelStatus.colorHex ?? 0x64748b);
      const isAlert = panelStatus.code === 'FAULT_LATCH' || panelStatus.code === 'STALE';
      const beaconPulse = reducedMotion || paused ? 1.0 : Math.sin(timeSec * (isAlert ? 8 : 3)) > 0 ? 1.5 : 0.45;
      beaconMat.emissiveIntensity = isAlert ? beaconPulse : esp32Powered ? 0.95 : 0.2;
    }

    // Bed B misrouted hose visual
    bedBHoseGroup.visible = placements.hose === 'hose-target-bed-b';

    // LED indicators (AN-011: ESP32 LED blinks when powered; freezes cleanly on pause or reducedMotion!)
    const blink = reducedMotion || paused ? 1.0 : Math.sin(timeSec * 5.2) > 0 ? 1.6 : 0.25;
    esp32LedMat.emissiveIntensity = esp32Powered ? blink : 0.05;
    psuLedMat.emissiveIntensity = placements.psu ? (esp32Powered ? 1.2 : 0.4) : 0.05;
    sensorLedMat.emissiveIntensity = esp32Powered && wiringValid ? 1.15 : 0.08;
    mosfetLedMat.emissiveIntensity = driverActive ? 1.85 : wiringValid ? 0.3 : 0.05;
  }

  return { group: root, updateHardwareState };
}
