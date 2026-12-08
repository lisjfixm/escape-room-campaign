import * as THREE from 'three';
import { MaterialLibrary } from '../materials';
import {
  addContactShadow,
  applyWorldWallUVs,
  createBarredDoor,
  createFluorescentFixture,
  createKeyModel,
  createWallWithDoorway,
  disposeRoomGeometries,
  registerInspectable,
  registerInteractable,
} from '../roomHelpers';
import {
  addArchitecturalTrim,
  addFloorPuddle,
  createBeveledPanel,
  createCagedWallSconce,
  createCardboardBox,
  createCornerDebris,
  createEnamelPlaque,
  createFireExtinguisher,
  createIndustrialPipeRun,
  createLoadedWallShelf,
  createRetroCRT,
  createRotaryPhone,
  createSlattedCrate,
  createSpokedGearGeo,
  createTrafficCone,
  createVintageDeskFan,
  createWallClock,
  createWallVentGrille,
  getRetroCrtBaseOffset,
} from '../propKit';
import { createVolumetricCone, createWaterDripSystem } from '../fxKit';
import {
  createDeadTownTree,
  createHorizonRidgeRing,
  createNightSkyDome,
  createStreetLampPost,
} from '../outdoorKit';
import { BuiltRoom, InteractableTarget } from './types';
import { cardinalOutwardNormal } from '../../game/roomConnection';
import { GameState } from '../../game/types';

/**
 * Room 5: room_05_gate — 大門警衛亭 (3.0m × 3.0m × 2.8m H)
 * Final synthesis room: dual key slots + brass keypad -> gears turn, main sliding gate opens, barrier lifts!
 */
export function buildRoom05Gate(
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): BuiltRoom {
  const group = new THREE.Group();
  group.name = 'room_05_gate';
  const interactables: InteractableTarget[] = [];
  const extraMats: THREE.Material[] = [];

  const W = 3.0; // X: -1.5 .. +1.5
  const D = 3.0; // Z: -1.5 .. +1.5
  const H = 2.8;
  const wallT = 0.2;

  // --- Terrazzo / Worn Concrete Floor & Ceiling ---
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mats.wornConcreteFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'static_gate_floor';
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mats.gatePlaster);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  group.add(ceiling);

  // Architectural baseboards, corner pilasters, ceiling pipes & warning plaques
  addArchitecturalTrim(group, mats, W, D, H, { north: true, south: true });

  const gatePipe = createIndustrialPipeRun(mats, W - 0.2, 0.032, true, false);
  gatePipe.rotation.z = Math.PI / 2;
  gatePipe.position.set(0, H - 0.18, 1.15);
  group.add(gatePipe);

  const fixture = createFluorescentFixture(mats, 1.0, 0xd8e6df, 1.35);
  fixture.group.position.set(0, H, 0);
  const gateVolCone = createVolumetricCone({
    topRadius: 0.24,
    bottomRadius: 1.42,
    height: 2.52,
    color: 0xdcece4,
    opacity: 0.125,
    power: 2.15,
  });
  gateVolCone.mesh.position.set(0, -0.14, 0);
  extraMats.push(gateVolCone.material);
  fixture.group.add(gateVolCone.mesh);
  group.add(fixture.group);
  extraMats.push(fixture.tubeMat);

  const gatePlaque = createEnamelPlaque(mats, extraMats, '總門警衛亭', '雙鑰與密碼聯鎖管制', 0.52, 0.16, 'warning');
  gatePlaque.position.set(0.85, 2.38, -D / 2 + 0.02);
  group.add(gatePlaque);

  const gateClock = createWallClock(mats);
  gateClock.rotation.y = Math.PI / 2;
  gateClock.position.set(-W / 2 + 0.04, 2.25, -0.45);
  group.add(gateClock);

  const gateVent = createWallVentGrille(mats, 0.44, 0.24);
  gateVent.rotation.y = -Math.PI / 2;
  gateVent.position.set(W / 2 - 0.02, 2.35, 0.55);
  group.add(gateVent);

  const gateSconce = createCagedWallSconce(mats, extraMats, 0x000000, 0);
  gateSconce.position.set(-0.55, 2.32, -D / 2 + 0.04);
  group.add(gateSconce);

  // --- South Entry Wall (from room_04_yard) ---
  const southWall = createWallWithDoorway(W + wallT, H, wallT, 0, 0.9, 2.1, mats.blockWall, 'static_wall_south');
  southWall.position.set(0, 0, D / 2 + wallT / 2);
  group.add(southWall);

  const entryDoor = createBarredDoor(mats, 'portal_gate_entry', true);
  entryDoor.root.position.set(0, 0, D / 2 + 0.02);
  entryDoor.root.rotation.y = Math.PI;
  entryDoor.doorPivot.rotation.y = Math.PI * 0.5;
  group.add(entryDoor.root);
  registerInteractable(interactables, entryDoor.hitBox, 'door_gate_entry', '返回放風場');

  // --- West & East Walls (Precast concrete panels + yellowed plaster) ---
  const westWall = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(wallT, H, D + wallT), 0, H / 2),
    mats.gatePlaster,
  );
  westWall.position.set(-W / 2 - wallT / 2, H / 2, 0);
  westWall.receiveShadow = true;
  group.add(westWall);

  const eastWall = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(wallT, H, D + wallT), 0, H / 2),
    mats.blockWall,
  );
  eastWall.position.set(W / 2 + wallT / 2, H / 2, 0);
  eastWall.receiveShadow = true;
  group.add(eastWall);

  // --- North Wall with Wide Observation Window + Exit Gate Portal ---
  // Left wall with window opening (-1.5 .. +0.35), right side exit portal (+0.35 .. +1.35)
  const northLowerLeft = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(1.85, 1.05, wallT), -0.58, 0.525),
    mats.blockWall,
  );
  northLowerLeft.position.set(-0.58, 0.525, -D / 2 - wallT / 2);
  group.add(northLowerLeft);

  const northTop = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(W + wallT, 0.7, wallT), 0, H - 0.35),
    mats.blockWall,
  );
  northTop.position.set(0, H - 0.35, -D / 2 - wallT / 2);
  group.add(northTop);

  const northPillarMid = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(0.16, 2.1, wallT), 0.32, 1.05),
    mats.blockWall,
  );
  northPillarMid.position.set(0.32, 1.05, -D / 2 - wallT / 2);
  group.add(northPillarMid);

  const northPillarRight = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(0.26, 2.1, wallT), 1.42, 1.05),
    mats.blockWall,
  );
  northPillarRight.position.set(1.42, 1.05, -D / 2 - wallT / 2);
  group.add(northPillarRight);

  // Foggy scratched glass pane + steel window mullions + counter sill in observation window
  const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 1.02), mats.oldGlass);
  windowGlass.position.set(-0.6, 1.56, -D / 2 - 0.04);
  group.add(windowGlass);
  for (const mx of [-1.15, -0.58, -0.02]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.04, 0.06), mats.darkIron);
    mullion.position.set(mx, 1.56, -D / 2 - 0.04);
    group.add(mullion);
  }
  const winCounter = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.05, 0.34), mats.concreteTrim);
  winCounter.position.set(-0.58, 1.06, -D / 2 - 0.02);
  group.add(winCounter);

  // --- Rich Exterior Prison Exit Roadway Vista Beyond North Observation Window & Gate ---
  const gateExteriorGroup = new THREE.Group();
  gateExteriorGroup.name = 'static_gate_exterior_world';

  gateExteriorGroup.add(createNightSkyDome(extraMats, 'prison'));
  gateExteriorGroup.add(createHorizonRidgeRing(extraMats, 42, 6.6, 59));

  // Wide exterior concrete/asphalt escape apron & exit road stretching north under the moon
  const outerApron = new THREE.Mesh(new THREE.PlaneGeometry(36, 32), mats.asphalt);
  outerApron.rotation.x = -Math.PI / 2;
  outerApron.position.set(0, -0.05, -D / 2 - 14.0);
  gateExteriorGroup.add(outerApron);

  // Dashed yellow escape road centerline & flanking concrete curbs
  for (let rz = -D / 2 - 3.6; rz >= -D / 2 - 19.0; rz -= 2.2) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.05), mats.safetyYellow);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0.15, -0.038, rz);
    gateExteriorGroup.add(dash);
  }
  for (const cx of [-3.4, 3.6]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 24), mats.concreteTrim);
    curb.position.set(cx, 0.02, -D / 2 - 12.5);
    gateExteriorGroup.add(curb);
  }

  // Heavy Concrete Prison Main Gate Pillars + Overhead Steel Gate Arch Sign Frame
  for (const px of [-3.35, 3.55]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.72, 3.85, 0.72), mats.blockWall);
    pier.position.set(px, 1.925, -D / 2 - 3.2);
    gateExteriorGroup.add(pier);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.86), mats.concreteTrim);
    cap.position.set(px, 3.92, -D / 2 - 3.2);
    gateExteriorGroup.add(cap);
  }
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.36, 0.36), mats.rustedIron);
  archBeam.position.set(0.1, 3.72, -D / 2 - 3.2);
  gateExteriorGroup.add(archBeam);
  const archPlaque = createEnamelPlaque(mats, extraMats, '黑石監獄・北總門', 'BLACKSTONE PENITENTIARY', 2.4, 0.56, 'dark');
  archPlaque.position.set(0.1, 3.72, -D / 2 - 2.98);
  gateExteriorGroup.add(archPlaque);

  // Flanking outer perimeter retaining walls & wire fences stretching left/right from gate piers
  for (const side of [-1, 1]) {
    const wingWall = new THREE.Mesh(new THREE.BoxGeometry(14, 1.35, 0.3), mats.blockWall);
    wingWall.position.set(side * 10.6, 0.675, -D / 2 - 3.2);
    gateExteriorGroup.add(wingWall);
    const wingFence = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.0), mats.fenceWire);
    wingFence.position.set(side * 10.6, 2.35, -D / 2 - 3.2);
    gateExteriorGroup.add(wingFence);
  }

  // Exterior sodium streetlamp illuminating the exit road + distant second lamp silhouette
  const extLamp = createStreetLampPost(mats, extraMats, 0xf2c57e, 0xe8b874, true);
  extLamp.group.position.set(-3.1, 0, -D / 2 - 5.6);
  extLamp.light.intensity = 18.0;
  gateExteriorGroup.add(extLamp.group);

  // Boom barrier right-side steel catch-post + striped steel bollards + realistic 0.68m traffic cones
  const catchPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.96, 10), mats.rustedIron);
  catchPost.position.set(1.55, 0.48, -D / 2 - 1.35);
  gateExteriorGroup.add(catchPost);

  for (const bx of [-2.45, 2.45]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.88, 10), mats.safetyYellow);
    bollard.position.set(bx, 0.44, -D / 2 - 2.0);
    gateExteriorGroup.add(bollard);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.091, 0.091, 0.14, 10), mats.agedRubber);
    band.position.set(bx, 0.72, -D / 2 - 2.0);
    gateExteriorGroup.add(band);
  }

  const cone1 = createTrafficCone(mats, 0.68);
  cone1.position.set(-2.05, -0.05, -D / 2 - 2.45);
  gateExteriorGroup.add(cone1);
  const cone2 = createTrafficCone(mats, 0.68);
  cone2.position.set(-1.62, -0.05, -D / 2 - 2.82);
  gateExteriorGroup.add(cone2);

  // Gnarled barren roadside trees outside the prison exit gate
  for (const [tx, tz, s] of [
    [-5.8, -D / 2 - 6.8, 17],
    [6.2, -D / 2 - 7.6, 31],
    [-4.8, -D / 2 - 13.4, 47],
    [5.4, -D / 2 - 14.8, 63],
  ] as [number, number, number][]) {
    const tree = createDeadTownTree(mats, s);
    tree.position.set(tx, -0.05, tz);
    gateExteriorGroup.add(tree);
  }

  group.add(gateExteriorGroup);

  // --- Main Horizontal Sliding Iron Gate (closed / open geometric state) ---
  const gateTrackTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.07, 0.1), mats.darkIron);
  gateTrackTop.position.set(0.85, 2.12, -D / 2 - 0.14);
  group.add(gateTrackTop);

  const mainGateGroup = new THREE.Group();
  mainGateGroup.name = 'interactable_main_gate';
  mainGateGroup.position.set(0.85, 0, -D / 2 - 0.14);
  for (const ry of [0.08, 1.05, 2.02]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.05), mats.rustedIron);
    rail.position.y = ry;
    mainGateGroup.add(rail);
  }
  for (let i = 0; i < 8; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.98, 8), mats.rustedIron);
    bar.position.set(-0.44 + (i / 7) * 0.88, 1.05, 0);
    mainGateGroup.add(bar);
  }
  const gateHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 2.1, 0.35),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  gateHit.position.y = 1.05;
  mainGateGroup.add(gateHit);
  registerInteractable(interactables, gateHit, 'main_gate', '外大門橫向鐵柵門');
  group.add(mainGateGroup);

  // --- Yellow-Black Boom Barrier Outside Window (beveled pedestal + domed amber beacon) ---
  const barrierBase = new THREE.Group();
  barrierBase.name = 'interactable_barrier';
  barrierBase.position.set(-1.35, 0, -D / 2 - 1.35);
  const bStand = new THREE.Mesh(createBeveledPanel(0.34, 1.02, 0.34, 0.025, 0.01), mats.rustedIron);
  bStand.position.y = 0.51;
  barrierBase.add(bStand);
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xd99b38,
    emissive: new THREE.Color(0xc97b18),
    emissiveIntensity: 0.9,
  });
  extraMats.push(beaconMat);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), beaconMat);
  beacon.position.y = 1.06;
  barrierBase.add(beacon);

  const barrierArmPivot = new THREE.Group();
  barrierArmPivot.position.set(0, 0.92, 0);
  const barrierArm = new THREE.Mesh(createBeveledPanel(2.9, 0.09, 0.065, 0.01, 0.005), mats.barrierStripe);
  barrierArm.position.set(1.42, 0, 0);
  barrierArmPivot.add(barrierArm);
  barrierBase.add(barrierArmPivot);
  registerInteractable(interactables, barrierArm, 'barrier', '黃黑升降欄杆');
  group.add(barrierBase);

  // --- East Mechanism Wall: Machined Spoked Extruded Gears, Linkage, Dual Key Slots & Brass Keypad ---
  const mechWall = new THREE.Group();
  mechWall.name = 'static_mechanism_wall';
  mechWall.position.set(W / 2 - 0.06, 1.35, -0.32);
  mechWall.rotation.y = -Math.PI / 2;

  const mechPlate = new THREE.Mesh(createBeveledPanel(1.36, 1.16, 0.06, 0.024, 0.008), mats.rustedIron);
  mechWall.add(mechPlate);

  // True extruded spoked iron gears (createSpokedGearGeo with cutouts & machined teeth!)
  const gear1 = new THREE.Group();
  gear1.position.set(-0.32, 0.25, 0.06);
  gear1.add(new THREE.Mesh(createSpokedGearGeo(0.215, 0.045, 12, 0.036), mats.darkIron));
  const g1Hub = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.068, 14), mats.agedBrass);
  g1Hub.rotation.x = Math.PI / 2;
  gear1.add(g1Hub);
  mechWall.add(gear1);

  const gear2 = new THREE.Group();
  gear2.position.set(0.04, 0.34, 0.06);
  gear2.add(new THREE.Mesh(createSpokedGearGeo(0.145, 0.032, 9, 0.034), mats.rustedIron));
  const g2Hub = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.064, 12), mats.agedBrass);
  g2Hub.rotation.x = Math.PI / 2;
  gear2.add(g2Hub);
  mechWall.add(gear2);

  // Hydraulic linkage rod + brass pressure gauge + vertical counterweight pulley chain on mechanism wall
  const linkageRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.86, 8), mats.agedBrass);
  linkageRod.rotation.z = Math.PI / 2;
  linkageRod.position.set(-0.28, 0.46, 0.065);
  mechWall.add(linkageRod);
  const mechGaugeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), mats.agedBrass);
  mechGaugeBody.rotation.x = Math.PI / 2;
  mechGaugeBody.position.set(0.36, 0.3, 0.05);
  mechWall.add(mechGaugeBody);
  const mechGaugeDial = new THREE.Mesh(new THREE.CircleGeometry(0.065, 14), mats.gaugeFace);
  mechGaugeDial.position.set(0.36, 0.3, 0.072);
  mechWall.add(mechGaugeDial);

  const gearsInspectHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.44, 0.14),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  gearsInspectHit.position.set(-0.14, 0.29, 0.07);
  mechWall.add(gearsInspectHit);
  registerInspectable(interactables, gearsInspectHit, {
    id: 'inspect_gears',
    label: '外露鑄鐵齒輪與連動桿',
    target: [1.38, 1.64, -0.46],
    cameraPos: [0.74, 1.64, -0.46],
    fov: 48,
    caption: '外露鑄鐵齒輪與黃銅連動桿，齒縫沾滿黑油，直接牽引大門滑軌。',
  });

  // Brass serial nameplate mounted above keypad
  const keypadPlate = createEnamelPlaque(mats, extraMats, 'LOCK-05', '聯鎖序號 0914', 0.3, 0.11, 'dark');
  keypadPlate.name = 'inspect_keypad_plate';
  keypadPlate.position.set(0.32, 0.14, 0.04);
  mechWall.add(keypadPlate);
  registerInspectable(interactables, keypadPlate, {
    id: 'inspect_keypad_plate',
    label: '密碼盤編號金屬銘牌',
    target: [1.39, 1.49, 0.0],
    cameraPos: [0.88, 1.49, 0.0],
    fov: 46,
    caption: '氧化黃銅銘牌刻有「LOCK-05 / 聯鎖序號 0914」，雙鑰插入後方能解除電鎖。',
  });

  // Dual Key Slots (brass sockets + visible inserted 3D keys when unlocked!)
  const slotsGroup = new THREE.Group();
  slotsGroup.name = 'interactable_key_slots';
  slotsGroup.position.set(-0.24, -0.22, 0.05);
  const slotsPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.04), mats.agedBrass);
  slotsGroup.add(slotsPlate);

  for (const sx of [-0.11, 0.11]) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.05, 12), mats.darkIron);
    cyl.rotation.x = Math.PI / 2;
    cyl.position.set(sx, 0, 0.025);
    slotsGroup.add(cyl);
  }

  const insertedMainKey = createKeyModel(mats, mats.agedBrass, 'full');
  insertedMainKey.rotation.y = Math.PI / 2;
  insertedMainKey.position.set(-0.11, 0, 0.1);
  insertedMainKey.visible = false;
  slotsGroup.add(insertedMainKey);

  const insertedMasterKey = createKeyModel(mats, mats.rustedIron, 'full');
  insertedMasterKey.rotation.y = Math.PI / 2;
  insertedMasterKey.position.set(0.11, 0, 0.1);
  insertedMasterKey.visible = false;
  slotsGroup.add(insertedMasterKey);

  registerInteractable(interactables, slotsPlate, 'key_slots', '雙鑰孔機構板（大門鑰＋萬用鑰）', {
    id: 'inspect_key_slots',
    label: '雙鑰孔機構板特寫',
    target: [1.39, 1.13, -0.56],
    cameraPos: [0.8, 1.13, -0.56],
    fov: 46,
    caption: '左右雙聯鎖芯分別標註「大門」與「萬用」，須兩把鑰匙同時插入。',
  });
  mechWall.add(slotsGroup);

  // Oxidized Brass Keypad (realistic 22cm x 30cm security keypad, locked grey / unlocked green texture swap!)
  const keypadMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.048), mats.keypadLocked);
  keypadMesh.name = 'interactable_keypad';
  keypadMesh.position.set(0.32, -0.14, 0.055);
  mechWall.add(keypadMesh);
  registerInteractable(interactables, keypadMesh, 'keypad', '氧化黃銅密碼盤', {
    id: 'inspect_keypad',
    label: '氧化黃銅密碼盤特寫',
    target: [1.38, 1.21, 0.0],
    cameraPos: [0.8, 1.21, 0.0],
    fov: 46,
    caption: '氧化黃銅按鍵盤，數字 3、4、1 表面磨損反光明顯。',
  });
  group.add(mechWall);

  // --- West Wall: Small Wood Desk + Logbook Clue + Teacup + Phone + Monitor ---
  const deskGroup = new THREE.Group();
  deskGroup.name = 'static_gate_desk';
  deskGroup.position.set(-0.88, 0, -0.58);
  addContactShadow(group, mats, -0.88, -0.58, 0.56, 0.34);

  const deskTop = new THREE.Mesh(createBeveledPanel(1.14, 0.052, 0.64, 0.016, 0.007), mats.agedWood);
  deskTop.position.y = 0.76;
  deskGroup.add(deskTop);
  for (const sx of [-0.5, 0.5]) {
    for (const sz of [-0.25, 0.25]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 0.74, 8), mats.darkWood);
      leg.position.set(sx, 0.37, sz);
      deskGroup.add(leg);
    }
  }

  // Open Hardbound Logbook with crisp readable close-up pages (v3 inspect_logbook + silent clue recording!)
  const logbookGroup = new THREE.Group();
  logbookGroup.name = 'inspect_logbook';
  logbookGroup.position.set(-0.08, 0.79, 0.06);
  logbookGroup.rotation.y = 0.12;
  const lbCover = new THREE.Mesh(createBeveledPanel(0.38, 0.008, 0.26, 0.004, 0.002), mats.darkLeather);
  logbookGroup.add(lbCover);
  for (const side of [-1, 1]) {
    const pageHalf = new THREE.Mesh(createBeveledPanel(0.17, 0.02, 0.235, 0.004, 0.002), mats.oldPaper);
    pageHalf.position.set(side * 0.086, 0.013, 0);
    pageHalf.rotation.z = -side * 0.04;
    logbookGroup.add(pageHalf);
  }
  const readablePages = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.23), mats.logbookPages);
  readablePages.rotation.x = -Math.PI / 2;
  readablePages.position.set(0, 0.025, 0);
  logbookGroup.add(readablePages);
  deskGroup.add(logbookGroup);
  const logbookInspectSpec = {
    id: 'inspect_logbook',
    label: '警衛亭出入登記簿',
    target: [-0.96, 0.815, -0.52] as [number, number, number],
    cameraPos: [-0.96, 1.23, -0.34] as [number, number, number],
    fov: 46,
    recordClueId: 'clue_gate_logbook' as const,
    caption: '登記簿紅圈寫著：『兩把鑰匙缺一不可，先插大門鑰與萬用鑰，再輸入 △→□→○（341）。』',
  };
  registerInspectable(interactables, readablePages, logbookInspectSpec);
  registerInspectable(interactables, lbCover, logbookInspectSpec);

  // Handwritten desk shift note card + pen beside logbook
  const deskCard = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.13), mats.deskCard);
  deskCard.name = 'inspect_desk_card';
  deskCard.rotation.x = -Math.PI / 2;
  deskCard.rotation.z = -0.18;
  deskCard.position.set(0.18, 0.79, 0.18);
  deskGroup.add(deskCard);
  const deskPen = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.14, 6), mats.safetyYellow);
  deskPen.rotation.z = Math.PI / 2;
  deskPen.rotation.y = 0.35;
  deskPen.position.set(0.24, 0.794, 0.24);
  deskGroup.add(deskPen);
  registerInspectable(interactables, deskCard, {
    id: 'inspect_desk_card',
    label: '桌上手寫換班便簽',
    target: [-0.7, 0.79, -0.4],
    cameraPos: [-0.7, 1.1, -0.26],
    fov: 44,
    caption: '字跡潦草的換班便簽：「鑰匙別忘帶，密碼看牢房舊牆順序。」',
  });

  // Lathe-turned hollow Enamel Teacup + Rotary Phone + Vintage Desk Fan + Tapered Retro CRT Monitor
  const cupGroup = new THREE.Group();
  cupGroup.position.set(0.36, 0.785, 0.12);
  cupGroup.add(
    new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.036, 0),
          new THREE.Vector2(0.044, 0.088),
          new THREE.Vector2(0.037, 0.088),
          new THREE.Vector2(0.034, 0.01),
          new THREE.Vector2(0, 0.009),
        ],
        16,
      ),
      mats.enamelware,
    ),
  );
  const cupHandle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0045, 6, 12, Math.PI), mats.enamelware);
  cupHandle.rotation.z = -Math.PI / 2;
  cupHandle.position.set(0.04, 0.048, 0);
  cupGroup.add(cupHandle);
  deskGroup.add(cupGroup);

  const phone = createRotaryPhone(mats);
  phone.name = 'inspect_old_phone';
  phone.position.set(-0.38, 0.785, -0.1);
  phone.rotation.y = 0.25;
  deskGroup.add(phone);
  registerInspectable(interactables, phone, {
    id: 'inspect_old_phone',
    label: '老式撥盤電話',
    target: [-1.26, 0.85, -0.68],
    cameraPos: [-0.74, 1.08, -0.32],
    fov: 46,
    caption: '老式撥盤電話，捲曲話筒線已經斷裂，撥盤縫隙滿是灰塵。',
  });

  const gateFan = createVintageDeskFan(mats);
  gateFan.position.set(-0.08, 0.785, -0.2);
  gateFan.rotation.y = 0.2;
  deskGroup.add(gateFan);

  const miniCrtH = 0.28;
  const miniCrt = createRetroCRT(mats, mats.monitorYard, 0.36, miniCrtH, 0.26);
  miniCrt.group.position.set(0.32, 0.786 + getRetroCrtBaseOffset(miniCrtH), -0.14);
  miniCrt.group.rotation.y = -0.35;
  deskGroup.add(miniCrt.group);
  group.add(deskGroup);

  // Loaded West Wall Shelf above desk + SW Archive Crate & Box + Fire Extinguisher + Damp Entry Puddle
  const gateShelf = createLoadedWallShelf(mats, 0.92);
  gateShelf.rotation.y = Math.PI / 2;
  gateShelf.position.set(-W / 2 + 0.12, 1.62, 0.45);
  group.add(gateShelf);

  const gateCrate = createSlattedCrate(mats, 0.48, 0.42, 0.44);
  gateCrate.position.set(-1.14, 0, 1.06);
  gateCrate.rotation.y = 0.12;
  addContactShadow(group, mats, -1.14, 1.06, 0.3, 0.28);
  group.add(gateCrate);
  const gateArchive = createCardboardBox(mats, 0.36, 0.26, 0.32);
  gateArchive.position.set(-1.12, 0.42, 1.06);
  gateArchive.rotation.y = -0.16;
  group.add(gateArchive);

  const gateExt = createFireExtinguisher(mats);
  gateExt.position.set(1.24, 0, 1.12);
  addContactShadow(group, mats, 1.24, 1.12, 0.16, 0.16);
  group.add(gateExt);

  const gatePoster = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.6), mats.prisonRulesPoster);
  gatePoster.rotation.y = -Math.PI / 2;
  gatePoster.position.set(W / 2 - 0.015, 1.56, 0.85);
  group.add(gatePoster);

  addFloorPuddle(group, mats, 0.22, 0.92, 0.42, 0.36, 0.4);
  const gateDrip = createWaterDripSystem(extraMats, 0.22, H - 0.18, 0.92, 0.009, 3.4, 0.8);
  group.add(gateDrip.group);
  const gateDebris = createCornerDebris(mats, 107);
  gateDebris.position.set(1.02, 0, 0.88);
  group.add(gateDebris);

  // --- Strictly ONE Overhead Gatehouse Light Source ---
  const ambientFloor = new THREE.AmbientLight(0x141a1c, 0.1);
  group.add(ambientFloor);

  const ceilingTarget = new THREE.Object3D();
  ceilingTarget.position.set(0, 0, 0);
  group.add(ceilingTarget);

  const ceilingLight = new THREE.SpotLight(0xd8e8e0, 11.5, 7.0, Math.PI * 0.46, 0.72, 2.0);
  ceilingLight.position.set(0, H - 0.14, 0);
  ceilingLight.target = ceilingTarget;
  if (!isSoftwareGl) {
    ceilingLight.castShadow = true;
    ceilingLight.shadow.mapSize.set(1024, 1024);
    ceilingLight.shadow.bias = -0.0008;
  }
  group.add(ceilingLight);

  // Animations
  let gateSlideX = 0.85;
  let targetGateSlideX = 0.85;
  let barrierAngle = 0;
  let targetBarrierAngle = 0;
  let isGateOpen = false;
  let mainKeyProg = 0;
  let targetMainKeyProg = 0;
  let masterKeyProg = 0;
  let targetMasterKeyProg = 0;
  let gearVelocity = 0;
  let initializedState = false;

  const gateFanRotor = gateFan.userData.fanRotor as THREE.Group | undefined;
  const gateFanHead = gateFan.userData.oscillateHead as THREE.Group | undefined;
  const gateClockSec = gateClock.userData.secondHand as THREE.Group | undefined;
  const gateClockMin = gateClock.userData.minuteHand as THREE.Group | undefined;

  const applyState = (state: GameState) => {
    const o = state.objects;
    const hasMain = o.key_slots === 'partial_main' || o.key_slots === 'inserted';
    const hasMaster = o.key_slots === 'partial_master' || o.key_slots === 'inserted';
    insertedMainKey.visible = hasMain;
    insertedMasterKey.visible = hasMaster;
    targetMainKeyProg = hasMain ? 1 : 0;
    targetMasterKeyProg = hasMaster ? 1 : 0;
    keypadMesh.material = o.keypad === 'unlocked' ? mats.keypadUnlocked : mats.keypadLocked;

    isGateOpen = o.main_gate === 'open';
    targetGateSlideX = isGateOpen ? 1.82 : 0.85;
    targetBarrierAngle = o.barrier === 'up' ? Math.PI * 0.44 : 0;

    if (!initializedState || state.phase === 'title') {
      if (state.phase !== 'title') initializedState = true;
      gateSlideX = targetGateSlideX;
      mainGateGroup.position.x = gateSlideX;
      barrierAngle = targetBarrierAngle;
      barrierArmPivot.rotation.z = barrierAngle;
    }
  };

  const update = (dt: number, elapsed: number) => {
    const k = 1 - Math.exp(-5.5 * dt);
    gateSlideX += (targetGateSlideX - gateSlideX) * k;
    mainGateGroup.position.x = gateSlideX;

    barrierAngle += (targetBarrierAngle - barrierAngle) * k;
    barrierArmPivot.rotation.z = barrierAngle;

    // 1. Smooth slide-in + 90-degree lock turn animation for both physical keys
    const keyK = 1 - Math.exp(-7 * dt);
    mainKeyProg += (targetMainKeyProg - mainKeyProg) * keyK;
    masterKeyProg += (targetMasterKeyProg - masterKeyProg) * keyK;
    const mainSlide = Math.min(1, mainKeyProg * 1.8);
    const mainTurn = Math.max(0, (mainKeyProg - 0.45) / 0.55);
    insertedMainKey.position.set(-0.11, 0, 0.19 - mainSlide * 0.09);
    insertedMainKey.rotation.set(mainTurn * (Math.PI * 0.5), Math.PI / 2, 0);

    const masterSlide = Math.min(1, masterKeyProg * 1.8);
    const masterTurn = Math.max(0, (masterKeyProg - 0.45) / 0.55);
    insertedMasterKey.position.set(0.11, 0, 0.19 - masterSlide * 0.09);
    insertedMasterKey.rotation.set(masterTurn * (Math.PI * 0.5), Math.PI / 2, 0);

    // 2. Exposed gears with momentum + reciprocating brass linkage rod
    const gateMoving = isGateOpen && Math.abs(targetGateSlideX - gateSlideX) > 0.008;
    const targetGearVel = gateMoving ? 2.8 : 0;
    gearVelocity += (targetGearVel - gearVelocity) * (1 - Math.exp(-4.5 * dt));
    if (gearVelocity > 0.005) {
      gear1.rotation.z += dt * gearVelocity;
      gear2.rotation.z -= dt * gearVelocity * 1.42;
      linkageRod.position.x = -0.28 + Math.sin(gear1.rotation.z) * 0.075;
    }

    // 3. Pulsing amber boom-barrier warning beacon
    const beaconFreq = isGateOpen ? 8.5 : 3.2;
    beaconMat.emissiveIntensity = 0.45 + (0.5 + 0.5 * Math.sin(elapsed * beaconFreq)) * 1.35;

    // 4. Gatehouse desk fan, ticking wall clock, volumetric dust shimmer & leaky ceiling drip
    if (gateFanRotor) gateFanRotor.rotation.z -= dt * 13.5;
    if (gateFanHead) gateFanHead.rotation.y = Math.sin(elapsed * 0.58 + 1.2) * 0.48;
    if (gateClockSec) {
      const secInt = Math.floor(elapsed);
      gateClockSec.rotation.z = -secInt * ((Math.PI * 2) / 60);
    }
    if (gateClockMin) {
      gateClockMin.rotation.z = 1.88 - elapsed * ((Math.PI * 2) / 3600);
    }
    gateVolCone.material.uniforms.uTime.value = elapsed;
    gateDrip.update(elapsed);

    return { inDanger: false, dangerLabel: '' };
  };

  return {
    roomId: 'room_05_gate',
    group,
    bounds: { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2 },
    colliders: [
      { minX: -1.48, maxX: -0.3, minZ: -0.92, maxZ: -0.24, id: 'gate_desk' },
    ],
    interactables,
    portals: [
      {
        doorId: 'door_gate_entry',
        side: 'entry',
        targetRoom: 'room_04_yard',
        targetSpawnPortalId: 'door_yard_exit_back',
        stateKey: 'fence',
        openValue: 'cut',
        axis: [0.43, 0, D / 2],
        triggerCenter: [0, 0, D / 2 - 0.35],
        triggerRadius: 0.6,
        label: '返回放風場',
      },
      {
        doorId: 'door_final_escape',
        side: 'exit',
        targetRoom: 'escape_victory',
        targetSpawnPortalId: '',
        stateKey: 'main_gate',
        openValue: 'open',
        axis: [0.85, 0, -D / 2],
        triggerCenter: [0.85, 0, -D / 2 + 0.35],
        triggerRadius: 0.55,
        label: '穿過大門逃離監獄',
      },
    ],
    openings: [
      {
        portalId: 'door_gate_entry',
        targetRoom: 'room_04_yard',
        targetPortalId: 'door_yard_exit_back',
        side: 'south',
        anchorX: 0,
        anchorZ: D / 2,
        ...cardinalOutwardNormal('south'),
        width: 0.9,
        height: 2.1,
        wallThickness: wallT,
        isOpen: (s) => s.objects.fence === 'cut',
      },
      {
        portalId: 'door_final_escape',
        targetRoom: 'room_10_well',
        targetPortalId: 'portal__room_10_well__room_05_gate',
        side: 'north',
        anchorX: 0.85,
        anchorZ: -D / 2,
        ...cardinalOutwardNormal('north'),
        width: 0.96,
        height: 2.1,
        wallThickness: wallT,
        extraGap: 3.1,
        isLevelExit: true,
        isOpen: (s) => s.objects.main_gate === 'open',
      },
    ],
    setNeighborMode: (isNeighbor, sharedPortalId) => {
      gateExteriorGroup.visible = !isNeighbor;
      entryDoor.root.visible = !(isNeighbor && sharedPortalId === 'door_gate_entry');
      if (!isSoftwareGl) {
        ceilingLight.castShadow = !isNeighbor;
      }
    },
    backgroundColor: 0x0c1114,
    fogColor: 0x0e1418,
    fogDensity: 0.06,
    defaultSpawn: { x: 0.15, z: 0.85, yaw: 0.08 },
    portalSpawns: {
      door_gate_entry: { x: 0.15, z: 0.85, yaw: 0.08 },
      door_final_escape: { x: 0.85, z: -0.78, yaw: Math.PI },
    },
    applyState,
    update,
    dispose: () => disposeRoomGeometries(group, extraMats),
  };
}
