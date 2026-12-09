import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { InteractableTarget } from './rooms/types';
import { InspectSpec } from '../game/inspectCamera';

export interface BarredDoorRig {
  root: THREE.Group;
  doorPivot: THREE.Group;
  latchMesh: THREE.Mesh;
  hitBox: THREE.Mesh;
}

/**
 * Registers an action interactable mesh (optionally dual-mode with close-up detail inspection).
 */
export function registerInteractable(
  list: InteractableTarget[],
  mesh: THREE.Object3D,
  objectId: string,
  label: string,
  dualInspect?: InspectSpec,
) {
  mesh.userData.objectId = objectId;
  mesh.userData.label = label;
  mesh.userData.kind = dualInspect ? 'dual' : 'action';
  if (dualInspect) {
    mesh.userData.inspect = dualInspect;
  }
  list.push({
    objectId,
    label,
    mesh,
    kind: dualInspect ? 'dual' : 'action',
    inspect: dualInspect,
  });
}

/**
 * Registers a pure close-up inspectable prop (`inspect_` prefix per v3 spec 0.10).
 * Clicking smoothly glides the camera into close-up framing without altering world state.
 */
export function registerInspectable(
  list: InteractableTarget[],
  mesh: THREE.Object3D,
  spec: InspectSpec,
) {
  mesh.userData.objectId = spec.id;
  mesh.userData.label = spec.label;
  mesh.userData.kind = 'inspect';
  mesh.userData.inspect = spec;
  list.push({
    objectId: spec.id,
    label: spec.label,
    mesh,
    kind: 'inspect',
    inspect: spec,
  });
}

/**
 * Adds a soft radial contact shadow disc grounded at y + 0.012 to prevent floating props.
 */
export function addContactShadow(
  parent: THREE.Object3D,
  mats: MaterialLibrary,
  x: number,
  z: number,
  rx: number,
  rz: number,
  y = 0.012,
) {
  const geo = new THREE.PlaneGeometry(rx * 2, rz * 2);
  const mesh = new THREE.Mesh(geo, mats.contactShadow);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.name = 'static_contact_shadow';
  parent.add(mesh);
  return mesh;
}

/**
 * Scales BoxGeometry UVs into consistent world-space meters (1 tile = 1.6m x 1.6m)
 * so wall segments of different widths/heights share identical physical brick scale.
 */
export function applyWorldWallUVs(
  geo: THREE.BoxGeometry,
  offsetX = 0,
  offsetY = 0,
  tileMeters = 1.75,
): THREE.BoxGeometry {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (nx > 0.5) {
      uv.setXY(i, (z + offsetX) / tileMeters, (y + offsetY) / tileMeters);
    } else if (ny > 0.5) {
      uv.setXY(i, (x + offsetX) / tileMeters, (z + offsetY) / tileMeters);
    } else {
      uv.setXY(i, (x + offsetX) / tileMeters, (y + offsetY) / tileMeters);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * Builds a wall segment with a rectangular doorway opening (height 2.1m, width 0.9m by default).
 * Wall sits along local X axis, thickness along Z (0.2m), grounded at y = 0.
 */
export function createWallWithDoorway(
  width: number,
  height: number,
  thickness: number,
  doorCenterX: number,
  doorWidth: number,
  doorHeight: number,
  material: THREE.Material,
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const halfW = width / 2;
  const doorLeft = doorCenterX - doorWidth / 2;
  const doorRight = doorCenterX + doorWidth / 2;

  const leftW = Math.max(0.05, doorLeft + halfW);
  if (leftW > 0.05) {
    const cx = -halfW + leftW / 2;
    const leftGeo = applyWorldWallUVs(new THREE.BoxGeometry(leftW, height, thickness), cx, height / 2);
    const leftMesh = new THREE.Mesh(leftGeo, material);
    leftMesh.position.set(cx, height / 2, 0);
    leftMesh.receiveShadow = true;
    leftMesh.castShadow = true;
    group.add(leftMesh);
  }

  const rightW = Math.max(0.05, halfW - doorRight);
  if (rightW > 0.05) {
    const cx = doorRight + rightW / 2;
    const rightGeo = applyWorldWallUVs(new THREE.BoxGeometry(rightW, height, thickness), cx, height / 2);
    const rightMesh = new THREE.Mesh(rightGeo, material);
    rightMesh.position.set(cx, height / 2, 0);
    rightMesh.receiveShadow = true;
    rightMesh.castShadow = true;
    group.add(rightMesh);
  }

  const lintelH = Math.max(0.1, height - doorHeight);
  const lintelY = doorHeight + lintelH / 2;
  const lintelGeo = applyWorldWallUVs(
    new THREE.BoxGeometry(doorWidth, lintelH, thickness),
    doorCenterX,
    lintelY,
  );
  const lintel = new THREE.Mesh(lintelGeo, material);
  lintel.position.set(doorCenterX, lintelY, 0);
  lintel.receiveShadow = true;
  lintel.castShadow = true;
  group.add(lintel);

  return group;
}

/**
 * Builds a composite rusted-iron prison barred door (spec: 0.9m wide x 2.1m tall, 60mm posts, 25mm bars)
 * with a pivot at the left jamb so opening rotates cleanly 90 degrees.
 */
export function createBarredDoor(
  mats: MaterialLibrary,
  name: string,
  solidPlate = false,
): BarredDoorRig {
  const root = new THREE.Group();
  root.name = name;

  const doorW = 0.9;
  const doorH = 2.1;
  const postSize = 0.065;

  // Heavy channel-iron door jambs + header lintel with bolted flange trim
  const leftPost = new THREE.Mesh(new THREE.BoxGeometry(postSize, doorH, 0.145), mats.rustedIron);
  leftPost.position.set(-doorW / 2, doorH / 2, 0);
  leftPost.castShadow = true;
  root.add(leftPost);

  const rightPost = new THREE.Mesh(new THREE.BoxGeometry(postSize, doorH, 0.145), mats.rustedIron);
  rightPost.position.set(doorW / 2, doorH / 2, 0);
  rightPost.castShadow = true;
  root.add(rightPost);

  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(doorW + postSize * 1.15, 0.075, 0.155), mats.rustedIron);
  topFrame.position.set(0, doorH, 0);
  root.add(topFrame);

  // 3 heavy cylindrical knuckle barrel hinges welded to left jamb
  for (const hy of [0.35, 1.05, 1.75]) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.11, 10), mats.darkIron);
    barrel.position.set(-doorW / 2 + 0.025, hy, 0.042);
    root.add(barrel);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 6), mats.agedBrass);
    pin.position.set(-doorW / 2 + 0.025, hy + 0.056, 0.042);
    root.add(pin);
  }

  // Hinged door leaf pivoted at left jamb (-doorW/2)
  const doorPivot = new THREE.Group();
  doorPivot.name = `${name}_pivot`;
  doorPivot.position.set(-doorW / 2 + 0.02, 0, 0);
  root.add(doorPivot);

  const leafW = doorW - 0.04;
  if (solidPlate) {
    // Heavy riveted cast-iron door with outer chamfered stiles & embossed cross rails
    const plate = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH - 0.04, 0.048), mats.rustedIron);
    plate.position.set(leafW / 2, doorH / 2, 0);
    plate.castShadow = true;
    plate.receiveShadow = true;
    doorPivot.add(plate);

    // Raised border stiles + cross reinforcement ribs with rivets
    for (const sx of [0.045, leafW - 0.045]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.07, doorH - 0.06, 0.064), mats.darkIron);
      stile.position.set(sx, doorH / 2, 0);
      doorPivot.add(stile);
    }
    for (const ry of [0.22, 1.05, 1.88]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.05, 0.065, 0.068), mats.darkIron);
      rib.position.set(leafW / 2, ry, 0);
      doorPivot.add(rib);
      for (let r = 0; r < 5; r++) {
        const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), mats.agedBrass);
        rivet.position.set(0.12 + (r / 4) * (leafW - 0.24), ry, 0.036);
        doorPivot.add(rivet);
      }
    }

    // Recessed armored sliding peephole slit with arched visor & pull knob
    const peepFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.075), mats.darkIron);
    peepFrame.position.set(leafW / 2, 1.56, 0);
    doorPivot.add(peepFrame);
    const peepBars = 3;
    for (let b = 0; b < peepBars; b++) {
      const pBar = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.085, 6), mats.rustedIron);
      pBar.position.set(leafW / 2 - 0.05 + b * 0.05, 1.56, 0.038);
      doorPivot.add(pBar);
    }
  } else {
    // Barred cell door: heavy chamfered frame stiles, riveted flat-bar rails + 7 vertical 25mm iron bars with collars
    for (const sx of [0.025, leafW - 0.025]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.045, doorH - 0.04, 0.05), mats.rustedIron);
      stile.position.set(sx, doorH / 2, 0);
      stile.castShadow = true;
      doorPivot.add(stile);
    }
    for (const ry of [0.07, 1.05, doorH - 0.07]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.055, 0.052), mats.rustedIron);
      rail.position.set(leafW / 2, ry, 0);
      rail.castShadow = true;
      doorPivot.add(rail);
    }
    const barGeo = new THREE.CylinderGeometry(0.013, 0.013, doorH - 0.12, 10);
    const collarGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.035, 10);
    const barCount = 7;
    for (let i = 0; i < barCount; i++) {
      const bx = 0.08 + (i / (barCount - 1)) * (leafW - 0.16);
      const bar = new THREE.Mesh(barGeo, mats.rustedIron);
      bar.position.set(bx, doorH / 2, 0);
      bar.castShadow = true;
      doorPivot.add(bar);
      // Forged collar sleeves where vertical bars pass through mid rail
      const collar = new THREE.Mesh(collarGeo, mats.darkIron);
      collar.position.set(bx, 1.05, 0);
      doorPivot.add(collar);
    }
  }

  // Heavy cast-iron mortise lock box + brass cylinder escutcheon + curved lever handle
  const lockHousing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.075), mats.darkIron);
  lockHousing.position.set(leafW - 0.07, 1.02, 0);
  doorPivot.add(lockHousing);

  const keyholeCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.085, 12), mats.agedBrass);
  keyholeCyl.rotation.x = Math.PI / 2;
  keyholeCyl.position.set(leafW - 0.07, 0.98, 0);
  doorPivot.add(keyholeCyl);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(leafW - 0.07, 1.06, 0.035),
    new THREE.Vector3(leafW - 0.07, 1.06, 0.075),
    new THREE.Vector3(leafW - 0.15, 1.055, 0.075),
    new THREE.Vector3(leafW - 0.17, 1.045, 0.06),
  ]);
  const doorHandle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 10, 0.009, 7, false), mats.agedBrass);
  doorPivot.add(doorHandle);

  const latchMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.12, 8), mats.agedBrass);
  latchMesh.rotation.z = Math.PI / 2;
  latchMesh.position.set(leafW + 0.01, 1.02, 0);
  doorPivot.add(latchMesh);

  // Dedicated click hitbox across the doorway
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, doorH, 0.24),
    getInvisibleHitMaterial(),
  );
  hitBox.position.set(leafW / 2, doorH / 2, 0);
  doorPivot.add(hitBox);

  return { root, doorPivot, latchMesh, hitBox };
}

/**
 * Builds a composite ceiling industrial fluorescent fixture with sloped trapezoidal reflector hood,
 * suspension stems, end sockets, and glass tube.
 */
export function createFluorescentFixture(
  mats: MaterialLibrary,
  length = 1.15,
  emissiveColor = 0xc8ded2,
  emissiveIntensity = 1.35,
): { group: THREE.Group; tubeMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  group.name = 'static_fluorescent_fixture';

  // Sloped industrial sheet-metal reflector trough via ExtrudeGeometry
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(-0.13, -0.095);
  hoodShape.lineTo(-0.07, -0.025);
  hoodShape.lineTo(0.07, -0.025);
  hoodShape.lineTo(0.13, -0.095);
  hoodShape.lineTo(0.115, -0.095);
  hoodShape.lineTo(0.06, -0.04);
  hoodShape.lineTo(-0.06, -0.04);
  hoodShape.lineTo(-0.115, -0.095);
  hoodShape.closePath();

  const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, { depth: length, bevelEnabled: false });
  hoodGeo.center();
  const hood = new THREE.Mesh(hoodGeo, mats.rustedIron);
  hood.rotation.y = Math.PI / 2;
  hood.position.y = -0.075;
  group.add(hood);

  // Twin ceiling suspension rods & end ballast sockets
  for (const sx of [-1, 1]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 6), mats.darkIron);
    rod.position.set(sx * (length * 0.36), -0.025, 0);
    group.add(rod);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.045, 10), mats.darkIron);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(sx * (length / 2 - 0.02), -0.088, 0);
    group.add(cap);
  }

  const tubeMat = new THREE.MeshStandardMaterial({
    color: emissiveIntensity > 0.05 ? 0xe3e8d8 : 0x3b403e,
    emissive: new THREE.Color(emissiveColor),
    emissiveIntensity,
    roughness: emissiveIntensity > 0.05 ? 0.32 : 0.68,
  });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, length - 0.08, 12), tubeMat);
  tube.rotation.z = Math.PI / 2;
  tube.position.y = -0.088;
  group.add(tube);

  return { group, tubeMat };
}

/**
 * Builds an ornate multi-part vintage skeleton prison key with clover bow, turned shaft collars & warded bit.
 */
export function createKeyModel(
  mats: MaterialLibrary,
  material: THREE.Material,
  half: 'full' | 'front' | 'back' = 'full',
): THREE.Group {
  const g = new THREE.Group();
  if (half === 'full' || half === 'back') {
    // Ornate trefoil / oval skeleton key bow
    const bowMain = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0065, 8, 18), material);
    bowMain.rotation.x = Math.PI / 2;
    bowMain.scale.set(1.15, 0.9, 1);
    bowMain.position.set(-0.056, 0.008, 0);
    g.add(bowMain);

    for (const sz of [-0.015, 0.015]) {
      const lobe = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0045, 6, 12), material);
      lobe.rotation.x = Math.PI / 2;
      lobe.position.set(-0.072, 0.008, sz);
      g.add(lobe);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.004, 6, 12), material);
    collar.rotation.y = Math.PI / 2;
    collar.position.set(-0.024, 0.008, 0);
    g.add(collar);
  }
  if (half === 'full' || half === 'front') {
    const shaftLen = half === 'full' ? 0.102 : 0.062;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.006, shaftLen, 10), material);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(half === 'full' ? 0.016 : 0.02, 0.008, 0);
    g.add(shaft);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 8, 6), material);
    tip.position.set(half === 'full' ? 0.068 : 0.052, 0.008, 0);
    g.add(tip);

    // Warded key bit teeth
    const bitBase = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.005, 0.014), material);
    bitBase.position.set(0.042, 0.008, 0.01);
    g.add(bitBase);
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.0055, 0.022), material);
    tooth1.position.set(0.052, 0.008, 0.015);
    g.add(tooth1);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.0055, 0.018), material);
    tooth2.position.set(0.032, 0.008, 0.013);
    g.add(tooth2);
  } else {
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.045, 10), material);
    stub.rotation.z = Math.PI / 2;
    stub.position.set(-0.008, 0.008, 0);
    g.add(stub);
  }
  // Invisible click pad so pickups are effortless to target
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.08, 0.12),
    getInvisibleHitMaterial(),
  );
  pad.position.y = 0.02;
  g.add(pad);
  void mats;
  return g;
}

/**
 * Shared invisible hitbox material reused by every click-target proxy mesh.
 * It is intentionally kept alive across room disposal and must NOT be pushed into a room's
 * `extraMats` (that list disposes per-room owned materials on teardown).
 */
let _invisibleHitMat: THREE.MeshBasicMaterial | null = null;
export function getInvisibleHitMaterial(): THREE.MeshBasicMaterial {
  if (!_invisibleHitMat) {
    _invisibleHitMat = new THREE.MeshBasicMaterial({ visible: false });
  }
  return _invisibleHitMat;
}

/**
 * Helper to dispose all geometries created inside a room group without disposing shared MaterialLibrary.
 */
export function disposeRoomGeometries(group: THREE.Group, extraMaterials: THREE.Material[] = []) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.geometry?.dispose();
    }
  });
  extraMaterials.forEach((m) => {
    const std = m as THREE.MeshStandardMaterial;
    if (std.map) std.map.dispose();
    m.dispose();
  });
}
