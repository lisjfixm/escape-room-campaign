import * as THREE from 'three';
import { MaterialLibrary } from '../materials';
import {
  addContactShadow,
  applyWorldWallUVs,
  createBarredDoor,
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
  createCornerDebris,
  createDrapedClothGeo,
  createEnamelPlaque,
  createIndustrialHangingLamp,
  createIndustrialPipeRun,
  createLoadedWallShelf,
  createPrisonSinkUnit,
  createSlattedCrate,
  createSoftCushionGeo,
  createWallSwitchConduit,
  createWallVentGrille,
} from '../propKit';
import {
  createRollingStrawMat,
  createVolumetricCone,
  createWaterDripSystem,
} from '../fxKit';
import { easeInOutCubic } from '../../game/rollingMatMath';
import { BuiltRoom, InteractableTarget } from './types';
import { cardinalOutwardNormal } from '../../game/roomConnection';
import { GameState } from '../../game/types';

/**
 * Room 1: room_01_cell — 單人牢房 (3.5m E-W × 4.0m N-S × 3.0m H)
 * Origin at floor center (0, 0, 0). North is -Z, East is +X, South is +Z, West is -X.
 */
export function buildRoom01Cell(
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): BuiltRoom {
  const group = new THREE.Group();
  group.name = 'room_01_cell';
  const interactables: InteractableTarget[] = [];
  const extraMats: THREE.Material[] = [];

  const W = 3.5; // X: -1.75 .. +1.75
  const D = 4.0; // Z: -2.0 .. +2.0
  const H = 3.0;
  const wallT = 0.2;

  // --- Floor (M5 worn_concrete_floor 300x300) & Ceiling ---
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mats.wornConcreteFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'static_floor';
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mats.plasterWall);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  ceiling.name = 'static_ceiling';
  group.add(ceiling);

  // Architectural baseboards, corner pilasters, ceiling edge beams
  addArchitecturalTrim(group, mats, W, D, H, { north: true });

  // Central concrete ceiling structural beam + dual flanged industrial pipes
  const centerBeam = new THREE.Mesh(new THREE.BoxGeometry(W, 0.16, 0.2), mats.concreteTrim);
  centerBeam.position.set(0, H - 0.08, -0.95);
  group.add(centerBeam);

  // Dual flanged industrial pipes aligned directly into NW corner vertical riser via iron elbow
  const mainPipe = createIndustrialPipeRun(mats, D - 0.28, 0.036, false, false);
  mainPipe.rotation.x = Math.PI / 2;
  mainPipe.position.set(-W / 2 + 0.1, H - 0.14, 0.07);
  mainPipe.name = 'static_ceiling_pipe';
  group.add(mainPipe);

  const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), mats.darkIron);
  elbowJoint.position.set(-W / 2 + 0.1, H - 0.14, -D / 2 + 0.14);
  group.add(elbowJoint);

  const copperLine = createIndustrialPipeRun(mats, D - 0.24, 0.02, false, true);
  copperLine.rotation.x = Math.PI / 2;
  copperLine.position.set(-W / 2 + 0.2, H - 0.11, 0);
  group.add(copperLine);

  // Vertical riser pipe in NW corner with red spoked shutoff valve & pressure gauge facing INTO the cell
  const verticalRiser = createIndustrialPipeRun(mats, H - 0.16, 0.036, true, false);
  verticalRiser.position.set(-W / 2 + 0.1, (H - 0.16) / 2, -D / 2 + 0.14);
  verticalRiser.rotation.y = -Math.PI * 0.25;
  group.add(verticalRiser);

  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, W - 0.4, 8), mats.darkIron);
  conduit.rotation.z = Math.PI / 2;
  conduit.position.set(0, H - 0.05, -0.35);
  conduit.name = 'static_conduit';
  group.add(conduit);

  // Cast-iron ceiling conduit junction box & bolted pipe saddle clamps anchoring overhead runs
  const junctionBox = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.048, 12), mats.darkIron);
  junctionBox.position.set(0, H - 0.024, -0.15);
  group.add(junctionBox);
  for (const cz of [-1.45, -0.95, 0.45, 1.35]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 6, 10, Math.PI), mats.darkIron);
    strap.rotation.z = Math.PI;
    strap.position.set(-W / 2 + 0.1, H - 0.14, cz);
    group.add(strap);
  }

  // Single hanging industrial caged prison lamp (THE ONLY LIGHT SOURCE in the cell!) + Volumetric Dusty Shaft
  const { group: hangingLamp, bulbMat } = createIndustrialHangingLamp(
    mats,
    extraMats,
    0.36,
    true,
    0xf4f0dc,
    0xdde6cc,
    1.85,
  );
  hangingLamp.name = 'static_single_cell_lamp';
  hangingLamp.position.set(0, H, -0.15);
  const cellVolCone = createVolumetricCone({
    topRadius: 0.14,
    bottomRadius: 1.48,
    height: 2.42,
    color: 0xe6f0d8,
    opacity: 0.135,
    power: 2.15,
  });
  cellVolCone.mesh.position.set(0, -0.44, 0);
  extraMats.push(cellVolCone.material);
  hangingLamp.add(cellVolCone.mesh);
  group.add(hangingLamp);

  // Unpowered/dead bulkhead sconce above the barred door (broken bulb so only 1 light source exists)
  const doorSconce = createCagedWallSconce(mats, extraMats, 0x000000, 0);
  doorSconce.position.set(0.55, 2.38, -D / 2 + 0.04);
  group.add(doorSconce);

  // Wall light switch + vertical steel conduit neatly beside meal slot
  const wallSwitch = createWallSwitchConduit(mats, 1.24, H);
  wallSwitch.position.set(-0.42, 0, -D / 2 + 0.01);
  group.add(wallSwitch);

  // Enamel cell number plaque (B-04) & faded Prison Rules Poster cleanly stacked on NW wall
  const cellPlaque = createEnamelPlaque(mats, extraMats, 'B-04', '單人禁閉牢房', 0.36, 0.15, 'cell');
  cellPlaque.position.set(-0.98, 1.86, -D / 2 + 0.02);
  group.add(cellPlaque);
  registerInspectable(interactables, cellPlaque, {
    id: 'inspect_plaque',
    label: 'B-04 搪瓷編號牌',
    target: [-0.98, 1.86, -D / 2 + 0.02],
    cameraPos: [-0.98, 1.86, -D / 2 + 0.48],
    fov: 40,
    caption: '鏽蝕掉漆的監室編號牌：B-04 單人禁閉牢房。',
  });

  const rulesPoster = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.62), mats.prisonRulesPoster);
  rulesPoster.position.set(-0.98, 1.36, -D / 2 + 0.014);
  rulesPoster.rotation.z = -0.02;
  group.add(rulesPoster);
  registerInspectable(interactables, rulesPoster, {
    id: 'inspect_poster',
    label: '監區管理規章海報',
    target: [-0.98, 1.36, -D / 2 + 0.014],
    cameraPos: [-0.98, 1.36, -D / 2 + 0.72],
    fov: 46,
    caption: '泛黃水漬的監區管理規章，角落以舊膠帶黏貼。',
  });

  // Recessed slatted metal air vent grille high on West wall + East wall scratched tally calendar & doodle
  const ventGrille = createWallVentGrille(mats, 0.48, 0.28);
  ventGrille.rotation.y = Math.PI / 2;
  ventGrille.position.set(-W / 2 + 0.02, 2.48, 0.35);
  group.add(ventGrille);

  const tallyMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.38), mats.tallyMarks);
  tallyMesh.rotation.y = -Math.PI / 2;
  tallyMesh.position.set(W / 2 - 0.014, 1.44, -0.05);
  group.add(tallyMesh);
  registerInspectable(interactables, tallyMesh, {
    id: 'inspect_tally',
    label: '東牆正字計數刻痕',
    target: [W / 2 - 0.014, 1.44, -0.05],
    cameraPos: [1.02, 1.44, -0.05],
    viaPos: [0.42, 1.56, -0.05],
    fov: 44,
    caption: '歷年囚犯用碎石在抹灰牆上刻下的正字天數。',
    avoidOcclusion: true,
  });

  // East wall narrative scratched doodle (mountain peaks & rising sun per v3 spec)
  const doodleMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), mats.wallDoodle);
  doodleMesh.rotation.y = -Math.PI / 2;
  doodleMesh.position.set(W / 2 - 0.014, 1.24, 0.76);
  doodleMesh.name = 'inspect_doodle';
  group.add(doodleMesh);
  registerInspectable(interactables, doodleMesh, {
    id: 'inspect_doodle',
    label: '東牆簡筆刮畫（山與太陽）',
    target: [W / 2 - 0.014, 1.24, 0.76],
    cameraPos: [1.14, 1.24, 0.76],
    viaPos: [0.48, 1.44, 0.72],
    fov: 42,
    caption: '粗糙刮出的遠山、太陽與飛鳥，彷彿有人曾渴望重見天日。',
    avoidOcclusion: true,
  });

  // Floor fissure crack running from door threshold toward bed foot (inspect_floor_crack)
  const floorCrackMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.48), mats.floorCrack);
  floorCrackMesh.rotation.x = -Math.PI / 2;
  floorCrackMesh.rotation.z = -0.78;
  floorCrackMesh.position.set(0.42, 0.008, -1.02);
  floorCrackMesh.name = 'inspect_floor_crack';
  group.add(floorCrackMesh);
  registerInspectable(interactables, floorCrackMesh, {
    id: 'inspect_floor_crack',
    label: '水泥地面裂縫',
    target: [0.42, 0.01, -1.02],
    cameraPos: [0.02, 0.76, -0.62],
    fov: 46,
    caption: '一條深色細裂縫自門檻一路蔓延至鐵床腳邊。',
  });

  // --- Walls ---
  // North wall (M1 block_wall) with doorway offset slightly East (x = +0.55)
  const doorX = 0.55;
  const northWall = createWallWithDoorway(
    W + wallT,
    H,
    wallT,
    doorX,
    0.9,
    2.1,
    mats.blockWall,
    'static_wall_north',
  );
  northWall.position.set(0, 0, -D / 2 - wallT / 2);
  group.add(northWall);

  // Dark preload vestibule behind north door (no exterior vista)
  const vestibule = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 2.5, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x161918, roughness: 0.95, side: THREE.BackSide }),
  );
  vestibule.position.set(doorX, 1.25, -D / 2 - 0.55);
  vestibule.name = 'portal_preload_vestibule';
  extraMats.push(vestibule.material as THREE.Material);
  group.add(vestibule);

  // East wall (M2 plaster_wall - bed wall)
  const eastWall = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(wallT, H, D + wallT), 0, H / 2),
    mats.plasterWall,
  );
  eastWall.position.set(W / 2 + wallT / 2, H / 2, 0);
  eastWall.receiveShadow = true;
  eastWall.name = 'static_wall_east';
  group.add(eastWall);

  // West wall (M1 block_wall - toilet wall)
  const westWall = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(wallT, H, D + wallT), 0, H / 2),
    mats.blockWall,
  );
  westWall.position.set(-W / 2 - wallT / 2, H / 2, 0);
  westWall.receiveShadow = true;
  westWall.name = 'static_wall_west';
  group.add(westWall);

  // South wall (M2 plaster_wall - high window wall)
  const southWall = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(W + wallT, H, wallT), 0, H / 2),
    mats.plasterWall,
  );
  southWall.position.set(0, H / 2, D / 2 + wallT / 2);
  southWall.receiveShadow = true;
  southWall.name = 'static_wall_south';
  group.add(southWall);

  // --- High Barred Window on South Wall (600x400mm) with Concrete Masonry Reveal & Subtle Moonlight Shaft ---
  const winGroup = new THREE.Group();
  winGroup.name = 'static_south_window';
  winGroup.position.set(-0.2, 2.28, D / 2 - 0.01);
  // Concrete lintel header & side reveal jambs
  const winLintel = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.065, 0.14), mats.concreteTrim);
  winLintel.position.set(0, 0.27, -0.05);
  winGroup.add(winLintel);
  for (const sx of [-0.36, 0.36]) {
    const winJamb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.12), mats.concreteTrim);
    winJamb.position.set(sx, 0, -0.04);
    winGroup.add(winJamb);
  }
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 0.08), mats.rustedIron);
  winGroup.add(winFrame);
  const winBack = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.38),
    new THREE.MeshBasicMaterial({ color: 0x162430 }),
  );
  winBack.rotation.y = Math.PI;
  winBack.position.z = -0.025;
  extraMats.push(winBack.material as THREE.Material);
  winGroup.add(winBack);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.38), mats.oldGlass);
  winGlass.rotation.y = Math.PI;
  winGlass.position.z = -0.042;
  winGroup.add(winGlass);
  // Horizontal iron tie-bar + 5 vertical security bars
  const winCrossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.58, 8), mats.rustedIron);
  winCrossBar.rotation.z = Math.PI / 2;
  winCrossBar.position.set(0, 0, -0.05);
  winGroup.add(winCrossBar);
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 8), mats.rustedIron);
    bar.position.set(i * 0.11, 0, -0.05);
    winGroup.add(bar);
  }
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.05, 0.18), mats.concreteTrim);
  winSill.position.set(0, -0.255, -0.06);
  winGroup.add(winSill);
  // Subtle translucent cold moonlight shaft slanting inward (pure shader mesh, preserves single-light invariant!)
  const moonShaft = createVolumetricCone({
    topRadius: 0.24,
    bottomRadius: 0.72,
    height: 1.95,
    color: 0x86a8c6,
    opacity: 0.062,
    power: 2.35,
  });
  moonShaft.mesh.position.set(0, -0.04, -0.08);
  moonShaft.mesh.rotation.x = 0.62;
  extraMats.push(moonShaft.material);
  winGroup.add(moonShaft.mesh);
  group.add(winGroup);

  // --- Wall Carving Clue (△ → □ → ○) on South Wall — Primary v3 Close-Up Inspect Target (0.45m framing!) ---
  const carvingMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), mats.wallCarving);
  carvingMesh.rotation.y = Math.PI;
  carvingMesh.position.set(-0.25, 1.38, D / 2 - 0.015);
  carvingMesh.name = 'inspect_symbols';
  group.add(carvingMesh);
  registerInspectable(interactables, carvingMesh, {
    id: 'inspect_symbols',
    label: '南牆三符號刻痕 △ □ ○',
    target: [-0.25, 1.38, D / 2 - 0.015],
    cameraPos: [-0.25, 1.38, D / 2 - 0.465],
    fov: 42,
    caption: '南牆抹灰處刻著三個幾何符號與箭頭順序：△ → □ → ○（已自動記入筆記）。',
    recordClueId: 'clue_wall_carving',
  });

  // --- Brick Crack & Hook (South Wall lower-east) ---
  const crackGroup = new THREE.Group();
  crackGroup.name = 'interactable_hook_crack';
  crackGroup.position.set(0.55, 0.72, D / 2 - 0.01);
  const crackSlot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.04), mats.darkIron);
  crackGroup.add(crackSlot);

  const hookGroup = new THREE.Group();
  hookGroup.name = 'interactable_hook_inplace';
  const hookStem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), mats.rustedIron);
  hookStem.rotation.x = Math.PI / 2;
  hookStem.position.set(0, 0, -0.05);
  hookGroup.add(hookStem);
  const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 12, Math.PI * 1.3), mats.rustedIron);
  hookCurve.position.set(0.02, 0, -0.12);
  hookGroup.add(hookCurve);
  crackGroup.add(hookGroup);

  const hookHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.22, 0.22),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hookHit.position.set(0, 0, -0.06);
  crackGroup.add(hookHit);
  group.add(crackGroup);
  registerInteractable(interactables, hookHit, 'hook', '檢視南牆磚縫（小鐵鉤）');

  // --- Portal: North Cell Door & Riveted Iron Jamb Reinforcement + Meal Slot ---
  const cellDoorRig = createBarredDoor(mats, 'portal_cell_door', false);
  cellDoorRig.root.position.set(doorX, 0, -D / 2 - 0.02);
  group.add(cellDoorRig.root);
  registerInteractable(interactables, cellDoorRig.hitBox, 'cell_door', '牢房鐵門');

  // Heavy riveted steel doorway casing & bolted cast-iron threshold strip framing north cell door
  const doorTrimGroup = new THREE.Group();
  doorTrimGroup.name = 'static_cell_door_trim';
  doorTrimGroup.position.set(doorX, 0, -D / 2 + 0.015);
  const doorThreshold = new THREE.Mesh(createBeveledPanel(0.96, 0.016, 0.14, 0.008, 0.003), mats.darkIron);
  doorThreshold.position.set(0, 0.008, 0.02);
  doorTrimGroup.add(doorThreshold);
  for (const jx of [-0.48, 0.48]) {
    const jambPlate = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.14, 0.028), mats.darkIron);
    jambPlate.position.set(jx, 1.07, 0);
    doorTrimGroup.add(jambPlate);
    for (const ry of [0.28, 0.88, 1.48, 1.96]) {
      const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 6), mats.agedBrass);
      rivet.rotation.x = Math.PI / 2;
      rivet.position.set(jx, ry, 0.016);
      doorTrimGroup.add(rivet);
    }
  }
  const headPlate = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.065, 0.032), mats.darkIron);
  headPlate.position.set(0, 2.13, 0);
  doorTrimGroup.add(headPlate);
  group.add(doorTrimGroup);

  // Meal Slot (250x150mm) beside door on north wall with beveled frame, hinge barrels & arched pull handle
  const mealSlotGroup = new THREE.Group();
  mealSlotGroup.name = 'interactable_meal_slot';
  mealSlotGroup.position.set(doorX - 0.68, 1.08, -D / 2 + 0.02);
  const slotFrame = new THREE.Mesh(createBeveledPanel(0.3, 0.2, 0.055, 0.012, 0.006), mats.darkIron);
  mealSlotGroup.add(slotFrame);
  const slotHole = new THREE.Mesh(
    new THREE.PlaneGeometry(0.23, 0.13),
    new THREE.MeshBasicMaterial({ color: 0x0b0d0c }),
  );
  slotHole.position.z = 0.032;
  extraMats.push(slotHole.material as THREE.Material);
  mealSlotGroup.add(slotHole);

  for (const hx of [-0.08, 0.08]) {
    const hingeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.042, 8), mats.darkIron);
    hingeBarrel.rotation.z = Math.PI / 2;
    hingeBarrel.position.set(hx, -0.072, 0.036);
    mealSlotGroup.add(hingeBarrel);
  }

  const slotFlapPivot = new THREE.Group();
  slotFlapPivot.position.set(0, -0.07, 0.036);
  const slotFlap = new THREE.Mesh(createBeveledPanel(0.25, 0.15, 0.02, 0.008, 0.004), mats.rustedIron);
  slotFlap.position.set(0, 0.075, 0);
  slotFlapPivot.add(slotFlap);
  const slotHandle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 6, 12, Math.PI), mats.agedBrass);
  slotHandle.rotation.x = Math.PI / 2;
  slotHandle.position.set(0, 0.115, 0.012);
  slotFlapPivot.add(slotHandle);
  mealSlotGroup.add(slotFlapPivot);

  const mealSlotHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.28, 0.18),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  mealSlotGroup.add(mealSlotHit);
  group.add(mealSlotGroup);
  registerInteractable(interactables, mealSlotHit, 'meal_slot', '遞食口小閘');

  // --- East Wall: Composite Iron Bed + Mat + Hinged Bed Board + Hidden Half Key + Pillow Note + Mug ---
  const bedX = 1.2;
  const bedZ = 0.15;
  const bedGroup = new THREE.Group();
  bedGroup.name = 'static_iron_bed';
  bedGroup.position.set(bedX, 0, bedZ);
  addContactShadow(group, mats, bedX, bedZ, 0.56, 1.05);

  // 4 tubular iron posts with cast-iron collar joints & turned spherical brass/iron finials
  const legDefs: { x: number; h: number; z: number }[] = [
    { x: -0.44, h: 0.9, z: -0.92 },
    { x: 0.44, h: 0.9, z: -0.92 },
    { x: -0.44, h: 0.68, z: 0.92 },
    { x: 0.44, h: 0.68, z: 0.92 },
  ];
  legDefs.forEach(({ x, h, z }) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, h, 10), mats.rustedIron);
    leg.position.set(x, h / 2, z);
    leg.castShadow = true;
    bedGroup.add(leg);
    // Floor foot pad + decorative top ball finial
    const footPad = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.022, 10), mats.darkIron);
    footPad.position.set(x, 0.011, z);
    bedGroup.add(footPad);
    const finialNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.032, 10), mats.darkIron);
    finialNeck.position.set(x, h + 0.016, z);
    bedGroup.add(finialNeck);
    const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), mats.agedBrass);
    finialBall.position.set(x, h + 0.048, z);
    bedGroup.add(finialBall);
  });

  // L-section side rails & end rails with corner cast brackets
  for (const sx of [-0.44, 0.44]) {
    const sideRail = new THREE.Mesh(createBeveledPanel(0.036, 0.068, 1.88, 0.005, 0.004), mats.rustedIron);
    sideRail.position.set(sx, 0.42, 0);
    bedGroup.add(sideRail);
  }
  for (const sz of [-0.92, 0.92]) {
    const endRail = new THREE.Mesh(createBeveledPanel(0.9, 0.068, 0.038, 0.005, 0.004), mats.rustedIron);
    endRail.position.set(0, 0.42, sz);
    bedGroup.add(endRail);
  }

  // Gracefully arched tubular iron headboard & footboard rails (TubeGeometry curves!)
  const headArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.44, 0.88, -0.92),
    new THREE.Vector3(-0.24, 0.98, -0.92),
    new THREE.Vector3(0, 1.01, -0.92),
    new THREE.Vector3(0.24, 0.98, -0.92),
    new THREE.Vector3(0.44, 0.88, -0.92),
  ]);
  bedGroup.add(new THREE.Mesh(new THREE.TubeGeometry(headArchCurve, 18, 0.019, 8, false), mats.rustedIron));

  const footArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.44, 0.66, 0.92),
    new THREE.Vector3(-0.22, 0.72, 0.92),
    new THREE.Vector3(0, 0.74, 0.92),
    new THREE.Vector3(0.22, 0.72, 0.92),
    new THREE.Vector3(0.44, 0.66, 0.92),
  ]);
  bedGroup.add(new THREE.Mesh(new THREE.TubeGeometry(footArchCurve, 16, 0.017, 8, false), mats.rustedIron));

  // Vertical spindles contoured to meet the arched headboard & footboard + decorative rosette medallion
  for (let i = -2; i <= 2; i++) {
    const sx = i * 0.15;
    const archFactor = 1 - (sx / 0.46) * (sx / 0.46);
    const hTop = 0.88 + archFactor * 0.125;
    const hLen = hTop - 0.44;
    const hSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, hLen, 8), mats.rustedIron);
    hSpindle.position.set(sx, 0.44 + hLen / 2, -0.92);
    bedGroup.add(hSpindle);

    const fTop = 0.66 + archFactor * 0.075;
    const fLen = fTop - 0.44;
    const fSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, fLen, 8), mats.rustedIron);
    fSpindle.position.set(sx, 0.44 + fLen / 2, 0.92);
    bedGroup.add(fSpindle);
  }
  const headMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.022, 14), mats.darkIron);
  headMedallion.rotation.x = Math.PI / 2;
  headMedallion.position.set(0, 0.76, -0.92);
  bedGroup.add(headMedallion);

  // Contoured realistic cloth prison slippers tucked under the iron bed (ExtrudeGeometry oval soles + curved vamp)
  const soleShape = new THREE.Shape();
  soleShape.absellipse(0, 0, 0.11, 0.046, 0, Math.PI * 2, false, 0);
  const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 1,
  });
  soleGeo.rotateX(-Math.PI / 2);
  for (const sz of [-0.14, 0.06]) {
    const slp = new THREE.Group();
    const sole = new THREE.Mesh(soleGeo, mats.agedRubber);
    slp.add(sole);
    const vamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      mats.darkLeather,
    );
    vamp.scale.set(1.55, 0.95, 1.0);
    vamp.position.set(0.032, 0.012, 0);
    slp.add(vamp);
    slp.position.set(-0.18, 0.004, sz);
    slp.rotation.y = sz < 0 ? 0.22 : -0.14;
    bedGroup.add(slp);
  }

  // Hidden newspaper-lined compartment beneath bed board
  const hiddenBox = new THREE.Group();
  hiddenBox.name = 'hidden_bed_compartment';
  const compFloor = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 1.65), mats.darkWood);
  compFloor.position.set(0, 0.36, 0);
  hiddenBox.add(compFloor);
  const newspaper = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.35), mats.oldPaper);
  newspaper.rotation.x = -Math.PI / 2;
  newspaper.position.set(0, 0.375, 0.05);
  hiddenBox.add(newspaper);

  // Half key (front) inside hidden compartment
  const halfKeyMesh = createKeyModel(mats, mats.agedBrass, 'front');
  halfKeyMesh.name = 'interactable_half_key_inplace';
  halfKeyMesh.position.set(-0.08, 0.382, -0.15);
  halfKeyMesh.rotation.y = 0.45;
  hiddenBox.add(halfKeyMesh);
  registerInteractable(interactables, halfKeyMesh, 'half_key', '半截鑰匙（前段）');
  bedGroup.add(hiddenBox);

  // Bed board hinged at foot rail (z = +0.88)
  const bedBoardPivot = new THREE.Group();
  bedBoardPivot.name = 'interactable_bed_board';
  bedBoardPivot.position.set(0, 0.45, 0.88);
  const boardPlank = new THREE.Mesh(createBeveledPanel(0.84, 0.034, 1.76, 0.01, 0.005), mats.agedWood);
  boardPlank.position.set(0, 0.015, -0.88);
  boardPlank.castShadow = true;
  boardPlank.receiveShadow = true;
  bedBoardPivot.add(boardPlank);
  registerInteractable(interactables, boardPlank, 'bed_board', '舊木床板');
  bedGroup.add(bedBoardPivot);

  // Real-time Spiral-Rolling Woven Straw Mat (dynamically curls from foot toward headboard!)
  const rollingMat = createRollingStrawMat(mats, 0.82, 1.72, 0.022);
  rollingMat.mesh.position.set(0, 0.482, 0);
  bedGroup.add(rollingMat.mesh);
  registerInteractable(interactables, rollingMat.hitBox, 'mat', '草蓆（捲起）');

  // Organic Folded Multi-Layer Worn Quilt grouped so it smoothly slides/tucks aside as mat rolls up
  const quiltGroup = new THREE.Group();
  quiltGroup.name = 'static_quilt_group';
  const quilt = new THREE.Mesh(createSoftCushionGeo(0.78, 0.085, 0.58, 12, 4, 10, 0.1), mats.agedFabric);
  quilt.position.set(0.01, 0.525, 0.5);
  quilt.rotation.y = 0.025;
  quilt.name = 'static_quilt';
  quiltGroup.add(quilt);
  const quiltFold = new THREE.Mesh(createSoftCushionGeo(0.75, 0.055, 0.3, 10, 3, 8, 0.08), mats.agedFabric);
  quiltFold.position.set(0.02, 0.578, 0.62);
  quiltFold.rotation.y = -0.04;
  quiltGroup.add(quiltFold);
  bedGroup.add(quiltGroup);

  // Plush Sculpted Pillow with organic central head dent
  const pillowGroup = new THREE.Group();
  pillowGroup.name = 'interactable_pillow_note';
  pillowGroup.position.set(0.02, 0.545, -0.68);
  const pillowMesh = new THREE.Mesh(createSoftCushionGeo(0.56, 0.125, 0.33, 14, 5, 10, 0.32), mats.agedFabric);
  pillowMesh.rotation.y = 0.04;
  pillowGroup.add(pillowMesh);

  const noteUnderPillow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.008, 0.14), mats.oldPaper);
  noteUnderPillow.name = 'interactable_note_pillow_inplace';
  noteUnderPillow.position.set(-0.22, -0.042, 0.09);
  noteUnderPillow.rotation.y = 0.25;
  pillowGroup.add(noteUnderPillow);
  registerInteractable(interactables, pillowMesh, 'note_pillow', '檢查枕頭與枕下字條');
  registerInteractable(interactables, noteUnderPillow, 'note_pillow', '枕下字條');
  bedGroup.add(pillowGroup);

  group.add(bedGroup);

  // Bedside slatted wooden crate at foot of bed (SE corner) with hollow enamel mug, bowl, spoon & rounded-spine book
  const bedsideCrate = createSlattedCrate(mats, 0.44, 0.42, 0.42);
  bedsideCrate.position.set(1.42, 0, 1.48);
  bedsideCrate.rotation.y = -0.08;
  addContactShadow(group, mats, 1.42, 1.48, 0.28, 0.28);
  group.add(bedsideCrate);

  // Lathe-turned hollow Enamel Mug resting cleanly upright on the bedside crate (M7 enamelware)
  const mugGroup = new THREE.Group();
  mugGroup.name = 'interactable_mug_inplace';
  mugGroup.position.set(1.31, 0.42, 1.34);
  mugGroup.rotation.y = -0.5;
  const mugProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.046, 0),
    new THREE.Vector2(0.05, 0.015),
    new THREE.Vector2(0.052, 0.105),
    new THREE.Vector2(0.055, 0.112),
    new THREE.Vector2(0.045, 0.112),
    new THREE.Vector2(0.044, 0.014),
    new THREE.Vector2(0, 0.012),
  ];
  const mugBody = new THREE.Mesh(new THREE.LatheGeometry(mugProfile, 18), mats.enamelware);
  mugGroup.add(mugBody);
  const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.051, 0.0045, 8, 18), mats.darkIron);
  mugRim.rotation.x = Math.PI / 2;
  mugRim.position.y = 0.112;
  mugGroup.add(mugRim);
  const mugHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.048, 0.092, 0),
    new THREE.Vector3(0.082, 0.084, 0),
    new THREE.Vector3(0.084, 0.042, 0),
    new THREE.Vector3(0.048, 0.028, 0),
  ]);
  const mugHandle = new THREE.Mesh(new THREE.TubeGeometry(mugHandleCurve, 12, 0.0055, 6, false), mats.enamelware);
  mugGroup.add(mugHandle);
  registerInteractable(interactables, mugBody, 'mug', '搪瓷杯');
  group.add(mugGroup);

  // Lathe-turned hollow curved Enamel Bowl + realistic sculpted metal Spoon
  const bowlProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.052, 0),
    new THREE.Vector2(0.082, 0.025),
    new THREE.Vector2(0.092, 0.052),
    new THREE.Vector2(0.085, 0.054),
    new THREE.Vector2(0.072, 0.028),
    new THREE.Vector2(0.044, 0.008),
    new THREE.Vector2(0, 0.007),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 18), mats.enamelware);
  bowl.position.set(1.5, 0.42, 1.44);
  group.add(bowl);

  const spoonGroup = new THREE.Group();
  spoonGroup.position.set(1.5, 0.474, 1.44);
  spoonGroup.rotation.y = 0.45;
  const spoonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.105, 6), mats.rustedIron);
  spoonHandle.rotation.z = Math.PI / 2;
  spoonHandle.position.x = -0.025;
  spoonGroup.add(spoonHandle);
  const spoonBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 6, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45),
    mats.rustedIron,
  );
  spoonBowl.scale.set(1.4, 0.55, 0.9);
  spoonBowl.position.set(0.042, 0.004, 0);
  spoonGroup.add(spoonBowl);
  group.add(spoonGroup);
  registerInspectable(interactables, bowl, {
    id: 'inspect_bowl_spoon',
    label: '搪瓷碗與舊鐵勺',
    target: [1.5, 0.45, 1.44],
    cameraPos: [1.06, 0.84, 1.16],
    viaPos: [0.55, 1.24, 1.02],
    fov: 38,
    caption: '掉漆露鐵的搪瓷飯碗，裡面橫放著生鏽的舊鐵勺。',
    avoidOcclusion: true,
  });

  // Hardbound bedside book with rounded spine & cream page block
  const bedsideBook = new THREE.Group();
  bedsideBook.position.set(1.42, 0.436, 1.58);
  bedsideBook.rotation.y = 0.22;
  bedsideBook.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.21), mats.oldPaper));
  for (const cy of [-0.014, 0.014]) {
    const cov = new THREE.Mesh(createBeveledPanel(0.172, 0.005, 0.222, 0.004, 0.001), mats.darkWood);
    cov.position.y = cy;
    bedsideBook.add(cov);
  }
  const bkSpine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.222, 8, 1, false, Math.PI, Math.PI),
    mats.darkWood,
  );
  bkSpine.rotation.x = Math.PI / 2;
  bkSpine.position.x = -0.084;
  bedsideBook.add(bkSpine);
  group.add(bedsideBook);
  registerInspectable(interactables, bedsideBook, {
    id: 'inspect_book',
    label: '床邊泛黃舊書',
    target: [1.42, 0.44, 1.58],
    cameraPos: [0.96, 0.88, 1.32],
    viaPos: [0.46, 1.24, 1.18],
    fov: 40,
    caption: '封皮受潮發霉的精裝舊書，書頁泛黃捲曲且字跡模糊。',
    avoidOcclusion: true,
  });

  // --- West Wall: Properly Sculpted Flush-Mounted Porcelain Toilet + Hollow Open-Top Iron Cistern ---
  // Origin at (-W/2, 0, -0.80) so local x = 0 is literally the West Wall surface, +x projects into cell!
  const toiletGroup = new THREE.Group();
  toiletGroup.name = 'static_toilet';
  toiletGroup.position.set(-W / 2, 0, -0.8);
  addContactShadow(group, mats, -W / 2 + 0.34, -0.8, 0.36, 0.28);

  // Sculpted tapered porcelain P-trap rear neck anchoring bowl smoothly to West Wall (no sharp box!)
  const rearNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.3, 14), mats.agedPorcelain);
  rearNeck.rotation.z = Math.PI / 2;
  rearNeck.scale.set(1.15, 1.0, 0.95);
  rearNeck.position.set(0.15, 0.145, 0);
  toiletGroup.add(rearNeck);
  const wallFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.132, 0.024, 16), mats.agedPorcelain);
  wallFlange.rotation.z = Math.PI / 2;
  wallFlange.position.set(0.012, 0.145, 0);
  toiletGroup.add(wallFlange);

  // Sculpted flared pedestal & hollow porcelain toilet bowl via LatheGeometry (elongated front-to-back)
  const toiletBowlProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.158, 0.0),
    new THREE.Vector2(0.158, 0.042),
    new THREE.Vector2(0.112, 0.08),
    new THREE.Vector2(0.104, 0.16),
    new THREE.Vector2(0.168, 0.24),
    new THREE.Vector2(0.198, 0.36),
    new THREE.Vector2(0.2, 0.405),
    new THREE.Vector2(0.155, 0.405),
    new THREE.Vector2(0.145, 0.34),
    new THREE.Vector2(0.105, 0.23),
    new THREE.Vector2(0.0, 0.21),
  ];
  const bowlGeo = new THREE.LatheGeometry(toiletBowlProfile, 24);
  const porcelainBowl = new THREE.Mesh(bowlGeo, mats.agedPorcelain);
  porcelainBowl.scale.set(1.22, 1.0, 0.96);
  porcelainBowl.position.set(0.4, 0, 0);
  porcelainBowl.castShadow = true;
  porcelainBowl.receiveShadow = true;
  toiletGroup.add(porcelainBowl);

  // Murky water cleanly visible inside the open hollow porcelain basin
  const bowlWater = new THREE.Mesh(new THREE.CircleGeometry(0.135, 18), mats.murkyWater);
  bowlWater.rotation.x = -Math.PI / 2;
  bowlWater.scale.set(1.18, 0.94, 1);
  bowlWater.position.set(0.4, 0.275, 0);
  toiletGroup.add(bowlWater);

  // Weathered dark wooden seat ring + sculpted brass rear hinges resting on bowl rim
  const seatRing = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.023, 10, 24), mats.darkWood);
  seatRing.rotation.x = Math.PI / 2;
  seatRing.scale.set(1.2, 0.96, 0.55);
  seatRing.position.set(0.4, 0.416, 0);
  toiletGroup.add(seatRing);
  for (const hz of [-0.075, 0.075]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.042, 8), mats.agedBrass);
    hinge.rotation.x = Math.PI / 2;
    hinge.position.set(0.22, 0.418, hz);
    toiletGroup.add(hinge);
  }

  // Hollow 5-wall cast-iron cistern tank bolted flush to West Wall with rounded cast corners & crown molding
  const tankGroup = new THREE.Group();
  const tankW = 0.23;
  const tankH = 0.4;
  const tankD = 0.44;
  const wallThick = 0.018;
  const tankBottom = new THREE.Mesh(createBeveledPanel(tankW, wallThick, tankD, 0.02, 0.005), mats.rustedIron);
  tankBottom.position.set(0.01 + tankW / 2, 0.64 + wallThick / 2, 0);
  tankGroup.add(tankBottom);
  const tankBack = new THREE.Mesh(new THREE.BoxGeometry(wallThick, tankH, tankD - 0.03), mats.rustedIron);
  tankBack.position.set(0.01 + wallThick / 2, 0.64 + tankH / 2, 0);
  tankGroup.add(tankBack);
  const tankFront = new THREE.Mesh(new THREE.BoxGeometry(wallThick, tankH, tankD - 0.03), mats.rustedIron);
  tankFront.position.set(0.01 + tankW - wallThick / 2, 0.64 + tankH / 2, 0);
  tankFront.castShadow = true;
  tankGroup.add(tankFront);
  for (const sz of [-1, 1]) {
    const tankSide = new THREE.Mesh(new THREE.BoxGeometry(tankW - 0.03, tankH, wallThick), mats.rustedIron);
    tankSide.position.set(0.01 + tankW / 2, 0.64 + tankH / 2, sz * (tankD / 2 - wallThick / 2));
    tankGroup.add(tankSide);
    // Rounded cast-iron vertical corner ribs softening the silhouette
    for (const cx of [0.024, 0.01 + tankW - 0.014]) {
      const cRib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, tankH, 10), mats.rustedIron);
      cRib.position.set(cx, 0.64 + tankH / 2, sz * (tankD / 2 - 0.016));
      tankGroup.add(cRib);
    }
    // Curved cast-iron wall brackets underneath cistern
    const bracketCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.005, 0.49, sz * 0.16),
      new THREE.Vector3(0.05, 0.59, sz * 0.16),
      new THREE.Vector3(0.2, 0.628, sz * 0.16),
    ]);
    const bracket = new THREE.Mesh(new THREE.TubeGeometry(bracketCurve, 8, 0.014, 6, false), mats.darkIron);
    tankGroup.add(bracket);
  }
  toiletGroup.add(tankGroup);

  // Murky water, copper float ball & hidden brass Metal Sliver genuinely inside the hollow cistern
  const tankWater = new THREE.Mesh(
    new THREE.PlaneGeometry(tankW - wallThick * 2 - 0.008, tankD - wallThick * 2 - 0.008),
    mats.murkyWater,
  );
  tankWater.rotation.x = -Math.PI / 2;
  tankWater.position.set(0.01 + tankW / 2, 0.94, 0);
  toiletGroup.add(tankWater);

  const floatBall = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), mats.copperPipe);
  floatBall.position.set(0.12, 0.95, -0.1);
  toiletGroup.add(floatBall);
  const floatArm = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 6), mats.agedBrass);
  floatArm.rotation.x = Math.PI / 2;
  floatArm.position.set(0.12, 0.97, -0.02);
  toiletGroup.add(floatArm);

  const sliverMesh = new THREE.Mesh(createBeveledPanel(0.055, 0.012, 0.15, 0.008, 0.003), mats.agedBrass);
  sliverMesh.name = 'interactable_metal_sliver_inplace';
  sliverMesh.position.set(0.13, 0.96, 0.08);
  sliverMesh.rotation.y = 0.28;
  toiletGroup.add(sliverMesh);
  registerInteractable(interactables, sliverMesh, 'metal_sliver', '薄鐵片');

  // Curved iron flush pipe connecting tank bottom cleanly into rear bowl inlet + cold supply line
  const flushPipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, 0.65, 0),
    new THREE.Vector3(0.12, 0.42, 0),
    new THREE.Vector3(0.17, 0.36, 0),
    new THREE.Vector3(0.26, 0.36, 0),
  ]);
  const tankPipe = new THREE.Mesh(new THREE.TubeGeometry(flushPipeCurve, 14, 0.022, 10, false), mats.rustedIron);
  toiletGroup.add(tankPipe);
  const pipeNut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 6), mats.agedBrass);
  pipeNut.position.set(0.12, 0.625, 0);
  toiletGroup.add(pipeNut);

  const supplyPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 8), mats.copperPipe);
  supplyPipe.position.set(0.08, 0.47, -0.17);
  toiletGroup.add(supplyPipe);
  const shutoffKnob = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12), mats.agedBrass);
  shutoffKnob.rotation.y = Math.PI / 2;
  shutoffKnob.position.set(0.108, 0.34, -0.17);
  toiletGroup.add(shutoffKnob);

  // Liftable beveled stepped cast-iron tank lid with raised center grip ridge resting flush on top rim (y = 1.04)
  const tankLid = new THREE.Group();
  tankLid.name = 'interactable_toilet_tank_lid';
  tankLid.position.set(0.01 + tankW / 2, 1.055, 0);
  const lidSlab = new THREE.Mesh(
    createBeveledPanel(tankW + 0.032, 0.032, tankD + 0.032, 0.022, 0.008),
    mats.rustedIron,
  );
  tankLid.add(lidSlab);
  const lidRidge = new THREE.Mesh(
    createBeveledPanel(tankW * 0.45, 0.016, tankD * 0.55, 0.014, 0.005),
    mats.darkIron,
  );
  lidRidge.position.y = 0.02;
  tankLid.add(lidRidge);
  toiletGroup.add(tankLid);
  const toiletTankInspect = {
    id: 'inspect_toilet_tank',
    label: '生鏽鑄鐵水箱細節',
    target: [-W / 2 + 0.14, 0.92, -0.8] as [number, number, number],
    cameraPos: [-W / 2 + 0.72, 1.24, -0.45] as [number, number, number],
    fov: 44,
    caption: '生鐵水箱邊緣滿佈鏽皮，水箱蓋可掀開檢視內部。',
  };
  registerInteractable(interactables, lidSlab, 'toilet_tank', '鐵水箱蓋', toiletTankInspect);
  registerInteractable(interactables, tankFront, 'toilet_tank', '生鏽鐵水箱', toiletTankInspect);

  // Side brass flush lever arm protruding from cistern + hanging chain + turned wooden pull handle
  const flushLever = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 8), mats.agedBrass);
  flushLever.rotation.x = Math.PI / 2;
  flushLever.position.set(0.13, 0.96, tankD / 2 + 0.045);
  toiletGroup.add(flushLever);
  const flushChain = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.28, 6), mats.agedBrass);
  flushChain.position.set(0.13, 0.82, tankD / 2 + 0.085);
  toiletGroup.add(flushChain);
  const pullProfile = [
    new THREE.Vector2(0, -0.035),
    new THREE.Vector2(0.017, -0.025),
    new THREE.Vector2(0.012, 0.01),
    new THREE.Vector2(0.016, 0.028),
    new THREE.Vector2(0.006, 0.036),
  ];
  const flushPull = new THREE.Mesh(new THREE.LatheGeometry(pullProfile, 12), mats.agedWood);
  flushPull.position.set(0.13, 0.66, tankD / 2 + 0.085);
  toiletGroup.add(flushPull);

  // Wall-mounted iron bracket & toilet paper roll with curved hanging paper tail
  const tpPlate = new THREE.Mesh(createBeveledPanel(0.016, 0.085, 0.145, 0.012, 0.004), mats.darkIron);
  tpPlate.position.set(0.008, 0.56, 0.42);
  toiletGroup.add(tpPlate);
  for (const tz of [-0.06, 0.06]) {
    const tpArm = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.008, 0.088, 6), mats.darkIron);
    tpArm.rotation.z = Math.PI / 2;
    tpArm.position.set(0.048, 0.56, 0.42 + tz);
    toiletGroup.add(tpArm);
  }
  const tpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.105, 16), mats.oldPaper);
  tpRoll.rotation.x = Math.PI / 2;
  tpRoll.position.set(0.072, 0.56, 0.42);
  toiletGroup.add(tpRoll);
  const tpCore = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.108, 10), mats.darkWood);
  tpCore.rotation.x = Math.PI / 2;
  tpCore.position.set(0.072, 0.56, 0.42);
  toiletGroup.add(tpCore);
  const tpTail = new THREE.Mesh(new THREE.PlaneGeometry(0.102, 0.12), mats.oldPaper);
  tpTail.rotation.y = Math.PI / 2;
  tpTail.position.set(0.114, 0.49, 0.42);
  tpTail.rotation.z = 0.08;
  toiletGroup.add(tpTail);

  group.add(toiletGroup);

  // Wall-mounted sculpted porcelain prison sink/washbasin & beveled mirror on West Wall (z = +0.18)
  const sinkUnit = createPrisonSinkUnit(mats);
  sinkUnit.position.set(-W / 2, 0, 0.18);
  group.add(sinkUnit);

  // Detailed cast-iron slotted floor drain grate assembly, reflective water puddle & animated drips
  const cellDrainGroup = new THREE.Group();
  cellDrainGroup.name = 'static_cell_floor_drain';
  cellDrainGroup.position.set(-1.12, 0.004, -0.18);
  const drainPitMat = new THREE.MeshBasicMaterial({ color: 0x070909 });
  extraMats.push(drainPitMat);
  const drainPit = new THREE.Mesh(new THREE.CircleGeometry(0.088, 18), drainPitMat);
  drainPit.rotation.x = -Math.PI / 2;
  drainPit.position.y = 0.002;
  cellDrainGroup.add(drainPit);
  const drainCollar = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.013, 8, 20), mats.darkIron);
  drainCollar.rotation.x = Math.PI / 2;
  drainCollar.position.y = 0.006;
  cellDrainGroup.add(drainCollar);
  for (let b = -2; b <= 2; b++) {
    const barLen = 2 * Math.sqrt(Math.max(0.0004, 0.088 * 0.088 - (b * 0.032) * (b * 0.032)));
    const bar = new THREE.Mesh(new THREE.BoxGeometry(barLen, 0.008, 0.011), mats.rustedIron);
    bar.position.set(0, 0.007, b * 0.032);
    cellDrainGroup.add(bar);
  }
  for (let a = 0; a < 4; a++) {
    const rad = (a * Math.PI) / 2 + Math.PI / 4;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 6), mats.agedBrass);
    bolt.position.set(Math.cos(rad) * 0.098, 0.014, Math.sin(rad) * 0.098);
    cellDrainGroup.add(bolt);
  }
  group.add(cellDrainGroup);
  addFloorPuddle(group, mats, -1.08, -0.22, 0.46, 0.58, 0.25);
  addFloorPuddle(group, mats, 0.32, -1.42, 0.36, 0.28, -0.4);

  const cellDrip = createWaterDripSystem(extraMats, -1.36, 0.88, 0.18, 0.009, 2.75, 0.35);
  group.add(cellDrip.group);
  const pipeDrip = createWaterDripSystem(extraMats, -1.12, H - 0.18, -0.22, 0.009, 3.8, 1.9);
  group.add(pipeDrip.group);

  // Sculpted draped old cloth towel hanging with realistic gravity folds from a curved peg hook
  const hookPlate = new THREE.Mesh(createBeveledPanel(0.016, 0.065, 0.065, 0.01, 0.004), mats.rustedIron);
  hookPlate.position.set(-W / 2 + 0.01, 1.38, 0.88);
  group.add(hookPlate);
  const pegCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-W / 2 + 0.015, 1.38, 0.88),
    new THREE.Vector3(-W / 2 + 0.065, 1.375, 0.88),
    new THREE.Vector3(-W / 2 + 0.072, 1.405, 0.88),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(pegCurve, 8, 0.007, 6, false), mats.agedBrass));
  const towel = new THREE.Mesh(createDrapedClothGeo(0.28, 0.56, 0.012, 4), mats.agedFabric);
  towel.position.set(-W / 2 + 0.056, 1.385, 0.88);
  towel.name = 'inspect_towel';
  group.add(towel);
  registerInspectable(interactables, towel, {
    id: 'inspect_towel',
    label: '西牆舊毛巾',
    target: [-W / 2 + 0.06, 1.12, 0.88],
    cameraPos: [-W / 2 + 0.72, 1.16, 0.72],
    fov: 46,
    caption: '灰舊發硬的棉布毛巾，長期受潮起毛且帶有細小破洞。',
  });

  // Bolted iron wall shackle ring on lower west wall
  const shacklePlate = new THREE.Mesh(createBeveledPanel(0.026, 0.14, 0.14, 0.02, 0.005), mats.darkIron);
  shacklePlate.position.set(-W / 2 + 0.015, 0.52, 1.25);
  group.add(shacklePlate);
  const shackleRing = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.01, 8, 16), mats.rustedIron);
  shackleRing.rotation.y = Math.PI / 2;
  shackleRing.position.set(-W / 2 + 0.06, 0.48, 1.25);
  group.add(shackleRing);
  registerInspectable(interactables, shacklePlate, {
    id: 'inspect_shackle',
    label: '鑄鐵手銬環板',
    target: [-W / 2 + 0.04, 0.5, 1.25],
    cameraPos: [-W / 2 + 0.54, 0.66, 0.98],
    viaPos: [-0.85, 1.05, 0.92],
    fov: 42,
    caption: '鉚釘釘死在磚牆上的重型手銬鐵環，邊緣因長期摩擦微露銀灰。',
    avoidOcclusion: true,
  });

  // --- South Wall Footstool (beveled seat + splayed tapered legs + stretchers) + Loaded Wall Shelf ---
  const stoolGroup = new THREE.Group();
  stoolGroup.name = 'static_footstool';
  stoolGroup.position.set(-0.92, 0, 1.56);
  addContactShadow(group, mats, -0.92, 1.56, 0.28, 0.2);
  const stoolTop = new THREE.Mesh(createBeveledPanel(0.48, 0.042, 0.3, 0.028, 0.008), mats.agedWood);
  stoolTop.position.y = 0.36;
  stoolTop.castShadow = true;
  stoolGroup.add(stoolTop);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.012, 0.37, 8), mats.rustedIron);
      leg.position.set(sx * 0.175, 0.178, sz * 0.095);
      leg.rotation.z = sx * 0.11;
      leg.rotation.x = -sz * 0.09;
      stoolGroup.add(leg);
    }
    const stretcher = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.21, 8), mats.rustedIron);
    stretcher.rotation.x = Math.PI / 2;
    stretcher.position.set(sx * 0.18, 0.12, 0);
    stoolGroup.add(stretcher);
  }
  const longStretcher = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8), mats.rustedIron);
  longStretcher.rotation.z = Math.PI / 2;
  longStretcher.position.set(0, 0.12, 0);
  stoolGroup.add(longStretcher);
  group.add(stoolGroup);

  // Loaded Wooden Shelf on South-West Wall above footstool
  const southShelf = createLoadedWallShelf(mats, 0.88);
  southShelf.rotation.y = Math.PI;
  southShelf.position.set(-1.05, 1.38, D / 2 - 0.12);
  group.add(southShelf);

  // Grounded corner rubble & scattered prison litter
  const debrisSW = createCornerDebris(mats, 11);
  debrisSW.position.set(-1.35, 0, 1.62);
  group.add(debrisSW);

  const debrisNW = createCornerDebris(mats, 23);
  debrisNW.position.set(-1.26, 0, -1.62);
  group.add(debrisNW);

  // --- Strictly ONE Dramatic Overhead Light Source (Physical Falloff, Dark Outside Beam!) ---
  const ambientFloor = new THREE.AmbientLight(0x18201e, 0.1);
  group.add(ambientFloor);

  const mainLight = new THREE.SpotLight(0xdbe8d0, 12.5, 6.8, Math.PI * 0.44, 0.72, 2.0);
  mainLight.position.set(0, H - 0.46, -0.15);
  const mainTarget = new THREE.Object3D();
  mainTarget.position.set(0, 0, -0.15);
  group.add(mainTarget);
  mainLight.target = mainTarget;
  if (!isSoftwareGl) {
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(1024, 1024);
    mainLight.shadow.bias = -0.0008;
  }
  group.add(mainLight);

  // Animation states (smooth damped interactive props + real-time spiral mat rolling)
  let doorAngle = 0;
  let targetDoorAngle = 0;
  let boardAngle = 0;
  let targetBoardAngle = 0;
  let mealSlotAngle = 0;
  let targetMealSlotAngle = 0;
  let matAnimProgress = 0;
  let targetMatProgress = 0;
  let tankLidProgress = 0;
  let targetTankLidProgress = 0;
  let pillowProgress = 0;
  let targetPillowProgress = 0;
  let initializedState = false;

  const applyState = (state: GameState) => {
    const o = state.objects;
    targetDoorAngle = o.cell_door === 'open' ? Math.PI * 0.5 : 0;
    cellDoorRig.latchMesh.position.x = o.cell_door === 'open' ? 0.78 : 0.87;
    targetMealSlotAngle = o.meal_slot === 'open' ? Math.PI * 0.62 : 0;

    targetMatProgress = o.mat === 'lifted' ? 1 : 0;
    targetBoardAngle = o.bed_board === 'open' ? -Math.PI * 0.32 : 0;
    hiddenBox.visible = o.bed_board === 'open';
    halfKeyMesh.visible = o.bed_board === 'open' && o.half_key === 'inplace';

    mugGroup.visible = o.mug === 'inplace';
    noteUnderPillow.visible = o.note_pillow === 'inplace';
    targetPillowProgress = o.note_pillow === 'inplace' ? 0 : 1;
    hookGroup.visible = o.hook === 'inplace';

    targetTankLidProgress = o.toilet_tank === 'open' ? 1 : 0;
    sliverMesh.visible = o.toilet_tank === 'open' && o.metal_sliver === 'inplace';

    // When re-entering room or loading saved progress with already-opened doors/props, snap cleanly
    if (state.phase === 'title') {
      initializedState = false;
    }
    if (!initializedState) {
      if (state.phase !== 'title') {
        initializedState = true;
      }
      doorAngle = targetDoorAngle;
      cellDoorRig.doorPivot.rotation.y = doorAngle;
      boardAngle = targetBoardAngle;
      bedBoardPivot.rotation.x = boardAngle;
      mealSlotAngle = targetMealSlotAngle;
      slotFlapPivot.rotation.x = mealSlotAngle;
      matAnimProgress = targetMatProgress;
      tankLidProgress = targetTankLidProgress;
      pillowProgress = targetPillowProgress;
      const quiltSnap = easeInOutCubic(THREE.MathUtils.clamp(matAnimProgress * 2.4, 0, 1));
      const matSnap = easeInOutCubic(THREE.MathUtils.clamp((matAnimProgress - 0.12) / 0.88, 0, 1)) * 0.74;
      rollingMat.setProgress(matSnap);
      quiltGroup.position.set(quiltSnap * 0.04, quiltSnap * 0.075, quiltSnap * 0.28);
      quiltGroup.rotation.x = quiltSnap * 0.3;
      quiltGroup.scale.set(1, 1 + quiltSnap * 0.16, 1 - quiltSnap * 0.34);
    }
  };

  const update = (dt: number, elapsed: number) => {
    const k = 1 - Math.exp(-8 * dt);
    doorAngle += (targetDoorAngle - doorAngle) * k;
    cellDoorRig.doorPivot.rotation.y = doorAngle;

    boardAngle += (targetBoardAngle - boardAngle) * k;
    bedBoardPivot.rotation.x = boardAngle;

    mealSlotAngle += (targetMealSlotAngle - mealSlotAngle) * k;
    slotFlapPivot.rotation.x = mealSlotAngle;

    // 1. Real-time rolling straw mat (~0.95s): quilt leads and tucks back onto footboard before straw curls up,
    //    and spiral settles neatly at 0.74 right in front of the headboard pillow with zero clipping.
    if (Math.abs(targetMatProgress - matAnimProgress) > 0.0005) {
      const dir = targetMatProgress > matAnimProgress ? 1 : -1;
      matAnimProgress = THREE.MathUtils.clamp(matAnimProgress + dir * dt * 1.05, 0, 1);
    }
    const quiltT = easeInOutCubic(THREE.MathUtils.clamp(matAnimProgress * 2.4, 0, 1));
    const matRollT = easeInOutCubic(THREE.MathUtils.clamp((matAnimProgress - 0.12) / 0.88, 0, 1)) * 0.74;
    rollingMat.setProgress(matRollT);
    quiltGroup.position.set(
      quiltT * 0.04,
      Math.sin(quiltT * Math.PI) * 0.16 + quiltT * 0.075,
      quiltT * 0.28,
    );
    quiltGroup.rotation.x = quiltT * 0.3;
    quiltGroup.scale.set(1, 1 + quiltT * 0.16, 1 - quiltT * 0.34);

    // 2. Smooth pillow tilt & shift when player searches under it
    pillowProgress += (targetPillowProgress - pillowProgress) * k;
    pillowMesh.position.set(
      pillowProgress * 0.12,
      Math.sin(pillowProgress * Math.PI) * 0.08 + pillowProgress * 0.02,
      -pillowProgress * 0.07,
    );
    pillowMesh.rotation.set(pillowProgress * 0.34, 0.04 - pillowProgress * 0.28, -pillowProgress * 0.22);

    // 3. Smooth 2-phase lift-and-slide toilet cistern lid + bobbing copper float ball
    tankLidProgress += (targetTankLidProgress - tankLidProgress) * (1 - Math.exp(-6.5 * dt));
    const liftArc = Math.sin(tankLidProgress * Math.PI);
    tankLid.position.set(
      0.01 + tankW / 2 + liftArc * 0.025,
      1.055 + liftArc * 0.055 + tankLidProgress * 0.02,
      -0.34 * tankLidProgress,
    );
    tankLid.rotation.set(liftArc * 0.08, -0.24 * tankLidProgress, -liftArc * 0.05);
    floatBall.position.y = 0.95 + Math.sin(elapsed * 2.1) * 0.0055;
    floatArm.rotation.z = Math.sin(elapsed * 2.1) * 0.03;

    // 4. Gentle pendulum draft sway on hanging prison lamp, volumetric cone & spotlight target
    const swayZ = Math.sin(elapsed * 0.85) * 0.024;
    const swayX = Math.cos(elapsed * 0.62) * 0.015;
    hangingLamp.rotation.z = swayZ;
    hangingLamp.rotation.x = swayX;
    mainTarget.position.set(Math.sin(swayZ) * 1.4, 0, -0.15 - Math.sin(swayX) * 1.4);
    cellVolCone.material.uniforms.uTime.value = elapsed;

    // 5. Subtle hanging lamp filament hum shimmer + synced volumetric intensity
    const pulse = 1 + Math.sin(elapsed * 26) * 0.018;
    mainLight.intensity = 12.5 * pulse;
    bulbMat.emissiveIntensity = 1.85 * pulse;
    cellVolCone.material.uniforms.uOpacity.value = 0.135 * pulse;

    // 6. Dripping water droplets + concentric puddle ripples & soft air-draft cloth/chain sway
    cellDrip.update(elapsed);
    pipeDrip.update(elapsed);
    towel.rotation.z = Math.sin(elapsed * 1.15) * 0.018;
    shackleRing.rotation.x = Math.sin(elapsed * 0.92 + 0.8) * 0.024;
    flushPull.position.x = 0.13 + Math.sin(elapsed * 1.05) * 0.004;

    return { inDanger: false, dangerLabel: '' };
  };

  return {
    roomId: 'room_01_cell',
    group,
    bounds: { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2 },
    colliders: [
      { minX: 0.72, maxX: 1.75, minZ: -0.85, maxZ: 1.15, id: 'bed' },
      { minX: 1.15, maxX: 1.75, minZ: 1.22, maxZ: 1.78, id: 'bedside_crate' },
      { minX: -1.75, maxX: -1.04, minZ: -1.12, maxZ: -0.42, id: 'toilet' },
      { minX: -1.75, maxX: -1.25, minZ: -0.1, maxZ: 0.46, id: 'sink' },
      { minX: -1.2, maxX: -0.64, minZ: 1.38, maxZ: 1.85, id: 'stool' },
    ],
    interactables,
    portals: [
      {
        doorId: 'door_cell_exit',
        side: 'exit',
        targetRoom: 'room_02_corridor',
        targetSpawnPortalId: 'door_cell_entry',
        stateKey: 'cell_door',
        openValue: 'open',
        axis: [doorX - 0.43, 0, -D / 2],
        triggerCenter: [doorX, 0, -D / 2 + 0.35],
        triggerRadius: 0.55,
        label: '前往走廊・梯間',
      },
    ],
    openings: [
      {
        portalId: 'door_cell_exit',
        targetRoom: 'room_02_corridor',
        targetPortalId: 'door_cell_entry',
        side: 'north',
        anchorX: doorX,
        anchorZ: -D / 2,
        ...cardinalOutwardNormal('north'),
        width: 0.9,
        height: 2.1,
        wallThickness: wallT,
        isOpen: (s) => s.objects.cell_door === 'open',
      },
    ],
    setNeighborMode: (isNeighbor, sharedPortalId) => {
      vestibule.visible = !isNeighbor;
      cellDoorRig.root.visible = !(isNeighbor && sharedPortalId === 'door_cell_exit');
      if (!isSoftwareGl) {
        mainLight.castShadow = !isNeighbor;
      }
    },
    setNeighborMounted: (portalId, mounted) => {
      if (portalId === 'door_cell_exit') {
        vestibule.visible = !mounted;
      }
    },
    backgroundColor: 0x090b0a,
    fogColor: 0x0b0e0d,
    fogDensity: 0.075,
    defaultSpawn: { x: -0.25, z: 0.78, yaw: -0.22 },
    portalSpawns: {
      door_cell_exit: { x: doorX, z: -1.25, yaw: Math.PI },
    },
    applyState,
    update,
    dispose: () => disposeRoomGeometries(group, extraMats),
  };
}
