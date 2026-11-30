import * as THREE from 'three';
import { MaterialLibrary } from '../materials';
import {
  addContactShadow,
  applyWorldWallUVs,
  createBarredDoor,
  createWallWithDoorway,
  disposeRoomGeometries,
  registerInspectable,
  registerInteractable,
} from '../roomHelpers';
import {
  addFloorPuddle,
  createBarbedWireRun,
  createBeveledPanel,
  createCagedWallSconce,
  createCornerDebris,
  createEnamelPlaque,
  createHelicalCoilGeo,
  createRustedDrum,
  createSlattedCrate,
  createSoftCushionGeo,
  createYardWeeds,
} from '../propKit';
import {
  createElectricArcSparks,
  createVolumetricCone,
  createWaterDripSystem,
} from '../fxKit';
import { BuiltRoom, InteractableTarget } from './types';
import { GameState } from '../../game/types';
import { isPointInLightZone } from '../../game/collision';

/**
 * Room 4: room_04_yard — 放風場・圍牆邊 (10.0m E-W × 8.0m N-S, Open Overcast Outdoor Sky!)
 */
export function buildRoom04Yard(
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): BuiltRoom {
  const group = new THREE.Group();
  group.name = 'room_04_yard';
  const interactables: InteractableTarget[] = [];
  const extraMats: THREE.Material[] = [];

  const W = 10.0; // X: -5.0 .. +5.0
  const D = 8.0; // Z: -4.0 .. +4.0

  // --- Damp Cracked Concrete Yard Ground (extended outer skirt so perimeter never floats in void) ---
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W + 14, D + 14), mats.yardConcrete);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = 'static_yard_ground';
  group.add(ground);

  // Dark stormy night sky dome
  const skyDomeMat = new THREE.MeshBasicMaterial({
    color: 0x0d1216,
    side: THREE.BackSide,
    fog: false,
  });
  extraMats.push(skyDomeMat);
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(48, 16, 12), skyDomeMat);
  skyDome.name = 'static_overcast_sky';
  group.add(skyDome);

  // --- South Perimeter Wall (Prison Building Facade with Entry Back Door from room_03_guard) ---
  const southWall = createWallWithDoorway(W + 0.4, 3.6, 0.3, 0, 0.9, 2.1, mats.blockWall, 'static_building_south');
  southWall.position.set(0, 0, D / 2 + 0.15);
  group.add(southWall);

  const entryDoorRig = createBarredDoor(mats, 'portal_yard_entry', true);
  entryDoorRig.root.position.set(0, 0, D / 2 + 0.02);
  entryDoorRig.root.rotation.y = Math.PI;
  entryDoorRig.doorPivot.rotation.y = Math.PI * 0.5;
  group.add(entryDoorRig.root);
  registerInteractable(interactables, entryDoorRig.hitBox, 'door_yard_entry', '返回警衛值班室');

  // South Prison Building Facade Upper Details: 3 barred second-story cell windows, rain downspouts, floodlight & sign
  for (const wx of [-3.2, 0, 3.2]) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 0.14), mats.concreteTrim);
    winFrame.position.set(wx, 2.85, D / 2 - 0.02);
    group.add(winFrame);
    const winDark = new THREE.Mesh(
      new THREE.PlaneGeometry(0.98, 0.5),
      new THREE.MeshBasicMaterial({ color: 0x131817 }),
    );
    winDark.rotation.y = Math.PI;
    winDark.position.set(wx, 2.85, D / 2 - 0.06);
    extraMats.push(winDark.material as THREE.Material);
    group.add(winDark);
    for (let b = -3; b <= 3; b++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.54, 6), mats.rustedIron);
      bar.position.set(wx + b * 0.14, 2.85, D / 2 - 0.08);
      group.add(bar);
    }
  }
  for (const dx of [-4.6, 4.6]) {
    const downspout = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.6, 8), mats.rustedIron);
    downspout.position.set(dx, 1.8, D / 2 - 0.05);
    group.add(downspout);
  }
  const yardSconce = createCagedWallSconce(mats, extraMats, 0x000000, 0);
  yardSconce.rotation.y = Math.PI;
  yardSconce.position.set(0, 2.34, D / 2 - 0.04);
  group.add(yardSconce);

  const yardSign = createEnamelPlaque(mats, extraMats, '放風區・高壓電網', '嚴禁攀越鐵絲網', 0.62, 0.2, 'warning');
  yardSign.rotation.y = Math.PI;
  yardSign.position.set(-1.35, 1.75, D / 2 - 0.02);
  group.add(yardSign);

  // Distant Outer Prison Perimeter Wall & Secondary Silhouette Buildings Beyond the Fence (horizon immersion)
  const outerWallN = new THREE.Mesh(new THREE.BoxGeometry(28, 5.2, 0.5), mats.concreteTrim);
  outerWallN.position.set(0, 2.6, -D / 2 - 9.5);
  group.add(outerWallN);
  const outerBlockE = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 22), mats.concreteTrim);
  outerBlockE.position.set(W / 2 + 8.5, 2.6, -2);
  group.add(outerBlockE);
  const outerBlockW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 22), mats.concreteTrim);
  outerBlockW.position.set(-W / 2 - 8.5, 2.6, -2);
  group.add(outerBlockW);

  // --- Lower 1.2m Concrete Retaining Walls + Coping Caps + Upper Chain-Link Fence + Concertina Barbed Wire ---
  const lowerH = 1.2;
  const fenceH = 2.0;

  // West & East perimeter walls
  for (const side of [-1, 1]) {
    const lw = new THREE.Mesh(
      applyWorldWallUVs(new THREE.BoxGeometry(0.26, lowerH, D + 0.2), 0, lowerH / 2),
      mats.blockWall,
    );
    lw.position.set(side * (W / 2 + 0.13), lowerH / 2, 0);
    lw.receiveShadow = true;
    group.add(lw);

    const coping = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, D + 0.24), mats.concreteTrim);
    coping.position.set(side * (W / 2 + 0.13), lowerH + 0.02, 0);
    group.add(coping);

    const uf = new THREE.Mesh(new THREE.PlaneGeometry(D, fenceH), mats.fenceWire);
    uf.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    uf.position.set(side * (W / 2 + 0.02), lowerH + fenceH / 2, 0);
    group.add(uf);

    const barbedSide = createBarbedWireRun(mats, D);
    barbedSide.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    barbedSide.position.set(side * (W / 2 + 0.02), lowerH + fenceH, 0);
    group.add(barbedSide);

    for (let pz = -D / 2; pz <= D / 2; pz += 2.0) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, lowerH + fenceH + 0.2, 8), mats.rustedIron);
      post.position.set(side * (W / 2 + 0.04), (lowerH + fenceH) / 2, pz);
      group.add(post);
    }
  }

  // North wall (lower concrete wall split around cuttable fence exit)
  const northLeftWall = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(5.6, lowerH, 0.26), -2.2, lowerH / 2),
    mats.blockWall,
  );
  northLeftWall.position.set(-2.2, lowerH / 2, -D / 2 - 0.13);
  group.add(northLeftWall);

  // Scratched & spray-painted yard graffiti decal on North lower concrete wall
  const yardGraffitiMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.74), mats.yardGraffiti);
  yardGraffitiMesh.name = 'inspect_wall_graffiti';
  yardGraffitiMesh.position.set(-0.85, 0.66, -D / 2 + 0.016);
  group.add(yardGraffitiMesh);
  registerInspectable(interactables, yardGraffitiMesh, {
    id: 'inspect_wall_graffiti',
    label: '圍牆下段塗鴉與刻字',
    target: [-0.85, 0.66, -D / 2 + 0.016],
    cameraPos: [-0.85, 0.78, -D / 2 + 0.92],
    fov: 48,
    caption: '水泥圍牆上留有褪色塗鴉與前人提醒：「切斷西牆高壓電源」。',
  });

  const northRightWall = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(2.6, lowerH, 0.26), 3.7, lowerH / 2),
    mats.blockWall,
  );
  northRightWall.position.set(3.7, lowerH / 2, -D / 2 - 0.13);
  group.add(northRightWall);

  // North fence panels + concertina barbed wire crown
  const northFenceLeft = new THREE.Mesh(new THREE.PlaneGeometry(5.6, fenceH), mats.fenceWire);
  northFenceLeft.position.set(-2.2, lowerH + fenceH / 2, -D / 2 - 0.02);
  group.add(northFenceLeft);

  const northFenceRight = new THREE.Mesh(new THREE.PlaneGeometry(2.6, fenceH), mats.fenceWire);
  northFenceRight.position.set(3.7, lowerH + fenceH / 2, -D / 2 - 0.02);
  group.add(northFenceRight);

  const barbedNorth = createBarbedWireRun(mats, W);
  barbedNorth.position.set(0, lowerH + fenceH, -D / 2 - 0.02);
  group.add(barbedNorth);

  // Interactive Cuttable Fence Section (x = +1.5, width 1.8m) — TWO distinct geometric variants!
  const fenceSection = new THREE.Group();
  fenceSection.name = 'interactable_fence';
  fenceSection.position.set(1.5, 0, -D / 2 - 0.02);

  const fenceIntact = new THREE.Mesh(new THREE.PlaneGeometry(1.8, lowerH + fenceH), mats.fenceWire);
  fenceIntact.name = 'interactable_fence_intact';
  fenceIntact.position.y = (lowerH + fenceH) / 2;
  fenceSection.add(fenceIntact);

  // Cut state: top section + splayed cut wire strands around a crawl/walk gap
  const fenceCut = new THREE.Group();
  fenceCut.name = 'interactable_fence_cut';
  const topRemnant = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.35), mats.fenceWire);
  topRemnant.position.y = 2.52;
  fenceCut.add(topRemnant);
  for (let i = 0; i < 6; i++) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), mats.rustedIron);
    wire.position.set(-0.68 + (i % 2) * 1.36, 0.45 + Math.floor(i / 2) * 0.48, 0.14);
    wire.rotation.x = 0.65;
    wire.rotation.z = i % 2 === 0 ? -0.45 : 0.45;
    fenceCut.add(wire);
  }
  fenceCut.visible = false;
  fenceSection.add(fenceCut);

  // Electric fence warning indicator spark bar & animated crackling arc sparks (visible when breaker === 'on')
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xe3b856 });
  extraMats.push(sparkMat);
  const electricWarningBar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.04, 0.04), sparkMat);
  electricWarningBar.position.set(0, 1.65, 0.04);
  fenceSection.add(electricWarningBar);

  const electricSparks = createElectricArcSparks(extraMats, 1.72, 1.65);
  fenceSection.add(electricSparks.group);

  const fenceHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 2.6, 0.4),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  fenceHit.position.y = 1.3;
  fenceSection.add(fenceHit);
  registerInteractable(interactables, fenceHit, 'fence', '北側圍牆鐵絲網');
  group.add(fenceSection);

  // --- Climbing Point with Rope-Hook Visual (North-West wall section, x = -2.4) ---
  const climbGroup = new THREE.Group();
  climbGroup.name = 'interactable_climb_point';
  climbGroup.position.set(-2.4, 0, -D / 2 + 0.08);
  const placedRope = new THREE.Group();
  placedRope.name = 'interactable_rope_hook_assembled';
  const ropeLine = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.0, 8), mats.strawMat);
  ropeLine.position.y = 1.5;
  placedRope.add(ropeLine);
  const topHook = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.016, 8, 12, Math.PI * 1.3), mats.rustedIron);
  topHook.position.set(0, 3.08, -0.04);
  placedRope.add(topHook);
  placedRope.visible = false;
  climbGroup.add(placedRope);

  const climbHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 2.4, 0.4),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  climbHit.position.y = 1.2;
  climbGroup.add(climbHit);
  registerInteractable(interactables, climbHit, 'climb_point', '圍牆攀爬點（可使用繩索攀鉤）');
  group.add(climbGroup);

  // --- Breaker Box on West-North Wall (x = -W/2 + 0.14, z = -2.6) ---
  const breakerGroup = new THREE.Group();
  breakerGroup.name = 'interactable_breaker';
  breakerGroup.position.set(-W / 2 + 0.14, 1.36, -2.6);
  const brkBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.42), mats.rustedIron);
  breakerGroup.add(brkBox);

  const brkStatusMat = new THREE.MeshStandardMaterial({
    color: 0xd94b38,
    emissive: new THREE.Color(0xc93524),
    emissiveIntensity: 1.2,
  });
  extraMats.push(brkStatusMat);
  const brkLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), brkStatusMat);
  brkLed.position.set(0.13, 0.16, 0);
  breakerGroup.add(brkLed);

  // Lever pivoted on side of breaker box (on = up, off = pulled down)
  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.12, 0, 0.22);
  const leverArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.04), mats.rustedIron);
  leverArm.position.y = 0.12;
  leverPivot.add(leverArm);
  const leverGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 8), mats.agedRubber);
  leverGrip.rotation.x = Math.PI / 2;
  leverGrip.position.set(0, 0.24, 0.04);
  leverPivot.add(leverGrip);
  breakerGroup.add(leverPivot);

  const breakerHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.65, 0.6),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  breakerGroup.add(breakerHit);
  registerInteractable(interactables, breakerHit, 'breaker', '高壓電網斷電箱（閘刀）', {
    id: 'inspect_breaker',
    label: '高壓斷電箱特寫',
    target: [-W / 2 + 0.14, 1.36, -2.6],
    cameraPos: [-W / 2 + 0.88, 1.38, -2.6],
    fov: 48,
    caption: '高壓電網斷電箱，拉下閘刀即可切斷北側圍牆鐵絲網高壓電。',
  });
  group.add(breakerGroup);

  // --- Corrugated Iron Tool Shed + Interactive Toolbox (West-South corner, x = -3.7, z = 1.8) ---
  const shedGroup = new THREE.Group();
  shedGroup.name = 'static_tool_shed';
  shedGroup.position.set(-3.7, 0, 1.8);
  addContactShadow(group, mats, -3.7, 1.8, 1.15, 1.15);

  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.95, 0.95]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8), mats.rustedIron);
      post.position.set(sx, 1.1, sz);
      shedGroup.add(post);
    }
  }
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 2.35), mats.corrugatedIron);
  shedRoof.position.set(0, 2.25, 0);
  shedRoof.rotation.z = -0.1;
  shedRoof.castShadow = true;
  shedGroup.add(shedRoof);

  // Corrugated back & south side shelter panels + wooden shelving with paint cans
  const shedBackSheet = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.1, 2.05), mats.corrugatedIron);
  shedBackSheet.position.set(-1.02, 1.05, 0);
  shedGroup.add(shedBackSheet);
  const shedSouthSheet = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.1, 0.05), mats.corrugatedIron);
  shedSouthSheet.position.set(0, 1.05, 1.02);
  shedGroup.add(shedSouthSheet);

  // Workbench with 4 sturdy timber legs, lower shelf, iron vise & paint cans
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 0.74), mats.agedWood);
  benchTop.position.set(-0.2, 0.78, 0);
  shedGroup.add(benchTop);
  const benchShelf = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.04, 0.62), mats.darkWood);
  benchShelf.position.set(-0.2, 0.24, 0);
  shedGroup.add(benchShelf);
  for (const bx of [-0.76, 0.36]) {
    for (const bz of [-0.3, 0.3]) {
      const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 0.06), mats.darkWood);
      bLeg.position.set(bx, 0.38, bz);
      shedGroup.add(bLeg);
    }
  }
  const paintCan = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.2, 12), mats.safetyYellow);
  paintCan.position.set(-0.62, 0.91, -0.18);
  shedGroup.add(paintCan);
  const oilJug = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.09), mats.redIron);
  oilJug.position.set(-0.52, 0.38, 0.1);
  shedGroup.add(oilJug);

  const toolboxGroup = new THREE.Group();
  toolboxGroup.name = 'interactable_toolbox';
  toolboxGroup.position.set(-0.15, 0.81, 0);
  const tbBase = new THREE.Mesh(createBeveledPanel(0.54, 0.2, 0.3, 0.014, 0.006), mats.redIron);
  tbBase.position.y = 0.1;
  toolboxGroup.add(tbBase);

  // Classic hip-roof gable mechanic's toolbox lid (ExtrudeGeometry trapezoidal gable + chrome carry handle)
  const tbLidPivot = new THREE.Group();
  tbLidPivot.position.set(0, 0.2, -0.15);
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-0.15, 0);
  gableShape.lineTo(0.15, 0);
  gableShape.lineTo(0.095, 0.072);
  gableShape.lineTo(-0.095, 0.072);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: 0.54,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 1,
  });
  gableGeo.center();
  gableGeo.rotateY(Math.PI / 2);
  const tbLid = new THREE.Mesh(gableGeo, mats.redIron);
  tbLid.position.set(0, 0.036, 0.15);
  tbLidPivot.add(tbLid);
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 0.072, 0.15),
    new THREE.Vector3(-0.11, 0.115, 0.15),
    new THREE.Vector3(0.11, 0.115, 0.15),
    new THREE.Vector3(0.12, 0.072, 0.15),
  ]);
  tbLidPivot.add(new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 10, 0.007, 6, false), mats.agedBrass));
  toolboxGroup.add(tbLidPivot);

  // Hidden tools inside toolbox
  const wireCutterMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.07), mats.agedRubber);
  wireCutterMesh.name = 'interactable_wire_cutter_inplace';
  wireCutterMesh.position.set(-0.14, 0.23, 0);
  toolboxGroup.add(wireCutterMesh);
  registerInteractable(interactables, wireCutterMesh, 'wire_cutter', '鋼絲剪鉗');

  const ironHookMesh = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 12, Math.PI * 1.4), mats.rustedIron);
  ironHookMesh.name = 'interactable_iron_hook_inplace';
  ironHookMesh.rotation.x = Math.PI / 2;
  ironHookMesh.position.set(0.05, 0.23, 0);
  toolboxGroup.add(ironHookMesh);
  registerInteractable(interactables, ironHookMesh, 'iron_hook', '重型鐵鉤');

  const ropeClipMesh = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 8, 12), mats.agedBrass);
  ropeClipMesh.name = 'interactable_rope_clip_inplace';
  ropeClipMesh.rotation.x = Math.PI / 2;
  ropeClipMesh.position.set(0.18, 0.23, 0.04);
  toolboxGroup.add(ropeClipMesh);
  registerInteractable(interactables, ropeClipMesh, 'rope_clip', '繩索扣環');

  registerInteractable(interactables, tbBase, 'toolbox', '生鏽鐵皮工具箱');
  registerInteractable(interactables, tbLid, 'toolbox', '生鏽鐵皮工具箱');
  shedGroup.add(toolboxGroup);
  group.add(shedGroup);

  // --- Drainage Trench & Cuttable Drain Grate (East Wall base, x = 4.35, z = -2.2) ---
  const drainGroup = new THREE.Group();
  drainGroup.name = 'interactable_drain_grate';
  drainGroup.position.set(4.35, 0.02, -2.2);
  const drainHole = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.08, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x0e1110, roughness: 0.95 }),
  );
  drainHole.position.y = -0.025;
  extraMats.push(drainHole.material as THREE.Material);
  drainGroup.add(drainHole);

  const drainPivot = new THREE.Group();
  drainPivot.position.set(0.36, 0.02, 0);
  const drainLid = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 1.0), mats.rustedIron);
  drainLid.position.set(-0.36, 0, 0);
  drainPivot.add(drainLid);
  drainGroup.add(drainPivot);
  registerInteractable(interactables, drainLid, 'drain_grate', '排水溝生鐵柵蓋（替代通道）');
  registerInteractable(interactables, drainHole, 'drain_grate', '排水溝通道');
  group.add(drainGroup);

  // --- Static Yard Landmarks: Crooked Basketball Hoop, Bench, Trash Bin, Junk Pile, Bucket/Broom ---
  // Crooked Netless Basketball Hoop (East-Center, x = 3.6, z = 0.6)
  const hoopGroup = new THREE.Group();
  hoopGroup.name = 'static_basketball_hoop';
  hoopGroup.position.set(3.8, 0, 0.8);
  hoopGroup.rotation.y = -Math.PI / 2;
  addContactShadow(group, mats, 3.8, 0.8, 0.45, 0.45);
  const hoopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 3.3, 10), mats.rustedIron);
  hoopPole.position.y = 1.65;
  hoopPole.rotation.z = 0.06; // slightly rusted crooked
  hoopPole.castShadow = true;
  hoopGroup.add(hoopPole);
  const backboard = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.9, 0.06), mats.agedWood);
  backboard.position.set(0.08, 3.15, 0.25);
  hoopGroup.add(backboard);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 8, 16), mats.redIron);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0.08, 2.88, 0.52);
  hoopGroup.add(rim);
  group.add(hoopGroup);

  // Contoured Wooden Yard Bench with Separate Beveled Slats & Curved Cast-Iron Park Bench Frames
  const benchGroup = new THREE.Group();
  benchGroup.name = 'static_yard_bench';
  benchGroup.position.set(-1.1, 0, 1.6);
  addContactShadow(group, mats, -1.1, 1.6, 0.88, 0.32);
  // 4 separate wooden seat slats + 3 backrest slats
  for (let s = 0; s < 4; s++) {
    const slat = new THREE.Mesh(createBeveledPanel(1.62, 0.032, 0.088, 0.006, 0.004), mats.agedWood);
    slat.position.set(0, 0.435, -0.145 + s * 0.1);
    slat.castShadow = true;
    benchGroup.add(slat);
  }
  for (let b = 0; b < 3; b++) {
    const bSlat = new THREE.Mesh(createBeveledPanel(1.62, 0.09, 0.03, 0.006, 0.004), mats.agedWood);
    bSlat.position.set(0, 0.62 + b * 0.11, -0.19 - b * 0.018);
    bSlat.rotation.x = -0.15;
    benchGroup.add(bSlat);
  }
  // Curved forged iron side legs & scroll armrests
  for (const sx of [-0.66, 0.66]) {
    const legF = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 0, 0.2),
      new THREE.Vector3(sx, 0.42, 0.16),
      new THREE.Vector3(sx, 0.42, -0.18),
      new THREE.Vector3(sx, 0, -0.22),
    ]);
    benchGroup.add(new THREE.Mesh(new THREE.TubeGeometry(legF, 14, 0.02, 7, false), mats.rustedIron));
    const backArm = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 0.42, 0.16),
      new THREE.Vector3(sx, 0.6, 0.14),
      new THREE.Vector3(sx, 0.62, -0.18),
      new THREE.Vector3(sx, 0.88, -0.23),
    ]);
    benchGroup.add(new THREE.Mesh(new THREE.TubeGeometry(backArm, 14, 0.017, 7, false), mats.rustedIron));
  }
  group.add(benchGroup);
  const benchHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.66, 0.86, 0.56),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  benchHit.position.set(0, 0.45, 0);
  benchGroup.add(benchHit);
  registerInspectable(interactables, benchHit, {
    id: 'inspect_bench',
    label: '斑駁放風場長椅',
    target: [-1.1, 0.52, 1.6],
    cameraPos: [-1.1, 0.94, 2.72],
    fov: 50,
    caption: '斑駁木條長椅，木板經長年雨淋已龜裂，縫隙刻滿囚犯雜亂字痕。',
  });

  // Weathered rusted outdoor lamp pole (East-South walkway, non-emissive)
  const lampPoleGroup = new THREE.Group();
  lampPoleGroup.name = 'inspect_lamp_pole';
  lampPoleGroup.position.set(4.35, 0, 1.95);
  addContactShadow(group, mats, 4.35, 1.95, 0.25, 0.25);
  const poleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.42, 10), mats.concreteTrim);
  poleBase.position.y = 0.21;
  lampPoleGroup.add(poleBase);
  const poleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.062, 3.2, 10), mats.rustedIron);
  poleShaft.position.y = 1.8;
  lampPoleGroup.add(poleShaft);
  const lampArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 3.32, 0),
    new THREE.Vector3(-0.22, 3.48, 0),
    new THREE.Vector3(-0.52, 3.35, 0),
  ]);
  lampPoleGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lampArmCurve, 10, 0.02, 7, false), mats.rustedIron));
  const deadHood = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.14, 12), mats.darkIron);
  deadHood.position.set(-0.54, 3.26, 0);
  lampPoleGroup.add(deadHood);
  const lampPoleHit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 3.3, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  lampPoleHit.position.y = 1.65;
  lampPoleGroup.add(lampPoleHit);
  group.add(lampPoleGroup);
  registerInspectable(interactables, lampPoleHit, {
    id: 'inspect_lamp_pole',
    label: '鏽蝕路燈桿',
    target: [4.35, 1.65, 1.95],
    cameraPos: [3.2, 1.58, 1.4],
    fov: 52,
    caption: '鐵鏽剝落的放風場路燈桿，檢修口已生鏽卡死，頂部燈罩早已熄滅。',
  });

  // Outdoor Rusted Prison Pull-up / Chin-up Exercise Bar Rig (East-Center, x = 2.6, z = -0.8)
  const gymRig = new THREE.Group();
  gymRig.position.set(2.8, 0, -0.85);
  addContactShadow(group, mats, 2.8, -0.85, 0.85, 0.28);
  for (const gx of [-0.72, 0.72]) {
    const gPost = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 2.25, 8), mats.rustedIron);
    gPost.position.set(gx, 1.125, 0);
    gymRig.add(gPost);
  }
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.56, 8), mats.darkIron);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = 2.22;
  gymRig.add(topBar);
  const midBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.48, 8), mats.rustedIron);
  midBar.rotation.z = Math.PI / 2;
  midBar.position.y = 1.35;
  gymRig.add(midBar);
  group.add(gymRig);

  // Stacked Rusted 55-Gallon Oil Drums & Old Rubber Tires along West Wall (z = -0.6)
  const drum1 = createRustedDrum(mats, true);
  drum1.position.set(-4.48, 0, -0.65);
  addContactShadow(group, mats, -4.48, -0.65, 0.35, 0.35);
  group.add(drum1);
  const drum2 = createRustedDrum(mats, false);
  drum2.position.set(-4.35, 0, -1.35);
  addContactShadow(group, mats, -4.35, -1.35, 0.35, 0.35);
  group.add(drum2);
  const oldTire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.11, 10, 18), mats.agedRubber);
  oldTire.rotation.x = Math.PI / 2;
  oldTire.position.set(-4.32, 0.11, -0.05);
  group.add(oldTire);

  // Junk Pile with Slatted Crate, Trash Bin, Pickable Old Cloth & Spring (East-South corner)
  const junkGroup = new THREE.Group();
  junkGroup.name = 'static_junk_pile';
  junkGroup.position.set(3.5, 0, 2.8);
  const brokenCrate = createSlattedCrate(mats, 0.65, 0.45, 0.52);
  brokenCrate.rotation.y = 0.3;
  junkGroup.add(brokenCrate);
  // Crushed tin can & broken bottle glass shards beside junk crate
  const tinCan = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.042, 0.11, 10), mats.rustedIron);
  tinCan.rotation.z = Math.PI / 2 - 0.15;
  tinCan.position.set(-0.42, 0.045, 0.25);
  junkGroup.add(tinCan);
  for (let s = 0; s < 4; s++) {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.014, 3), mats.oldGlass);
    shard.position.set(0.32 + (s % 2) * 0.11, 0.012, 0.18 + Math.floor(s / 2) * 0.12);
    shard.rotation.y = s * 1.1;
    junkGroup.add(shard);
  }
  const crateInspectHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.52, 0.62),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  crateInspectHit.position.set(0, 0.26, 0);
  junkGroup.add(crateInspectHit);
  registerInspectable(interactables, crateInspectHit, {
    id: 'inspect_debris_pile',
    label: '破損木箱與雜物堆',
    target: [3.5, 0.26, 2.8],
    cameraPos: [2.62, 0.72, 2.12],
    fov: 50,
    caption: '角落雜物堆著腐朽木箱、壓扁鐵罐與零星碎玻璃。',
  });

  const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.62, 12), mats.rustedIron);
  trashBin.position.set(-0.68, 0.31, -0.12);
  junkGroup.add(trashBin);
  registerInspectable(interactables, trashBin, {
    id: 'inspect_trash_bin',
    label: '生鏽鐵皮垃圾桶',
    target: [2.82, 0.35, 2.68],
    cameraPos: [2.12, 0.72, 2.08],
    fov: 50,
    caption: '生鏽鐵皮垃圾桶內積了雨水與潮濕廢紙。',
  });

  const oldClothMesh = new THREE.Mesh(createSoftCushionGeo(0.3, 0.065, 0.26, 10, 3, 10, 0.25), mats.agedFabric);
  oldClothMesh.name = 'interactable_old_cloth_inplace';
  oldClothMesh.position.set(-0.24, 0.032, 0.42);
  oldClothMesh.rotation.y = 0.5;
  junkGroup.add(oldClothMesh);
  registerInteractable(interactables, oldClothMesh, 'old_cloth', '破舊棉布');

  const springMesh = new THREE.Mesh(createHelicalCoilGeo(0.036, 0.14, 5, 0.007, 44), mats.rustedIron);
  springMesh.name = 'interactable_spring_inplace';
  springMesh.rotation.z = Math.PI / 2;
  springMesh.position.set(0.26, 0.042, 0.44);
  junkGroup.add(springMesh);
  registerInteractable(interactables, springMesh, 'spring', '生鏽彈簧');
  group.add(junkGroup);

  // Rain puddles reflecting the overcast sky + periodic night raindrop ripple splashes
  addFloorPuddle(group, mats, -0.8, -0.9, 1.15, 0.82, 0.3);
  addFloorPuddle(group, mats, 2.1, 1.2, 0.9, 0.65, -0.2);
  addFloorPuddle(group, mats, -2.5, -2.4, 0.85, 0.72, 0.6);

  const yardRain1 = createWaterDripSystem(extraMats, -0.8, 3.6, -0.9, 0.01, 2.2, 0.2);
  group.add(yardRain1.group);
  const yardRain2 = createWaterDripSystem(extraMats, 2.1, 3.6, 1.2, 0.01, 2.9, 1.4);
  group.add(yardRain2.group);

  const weedClumps = createYardWeeds(mats, [
    [-4.6, 3.4], [-4.5, -3.5], [-3.2, -3.7], [-1.4, -3.7], [0.4, -3.7], [3.6, -3.6],
    [4.6, -3.2], [4.6, -0.8], [4.5, 1.8], [4.4, 3.5], [2.4, 3.6], [-2.4, 3.5],
    [-1.8, 1.8], [3.8, 0.5], [-4.4, 0.2], [0.9, -2.2], [-3.1, -1.6], [2.2, 2.6],
  ]);
  group.add(weedClumps);

  const weedsHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.35, 0.55),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  weedsHit.name = 'inspect_weeds';
  weedsHit.position.set(-3.2, 0.16, -3.65);
  group.add(weedsHit);
  registerInspectable(interactables, weedsHit, {
    id: 'inspect_weeds',
    label: '圍牆縫隙雜草與青苔',
    target: [-3.2, 0.16, -3.65],
    cameraPos: [-3.2, 0.56, -2.9],
    fov: 48,
    caption: '潮濕水泥地裂縫間頑強長出的雜草與青苔。',
  });

  const yardDebris = createCornerDebris(mats, 89);
  yardDebris.position.set(-2.3, 0, -3.35);
  group.add(yardDebris);

  // Bucket & Broom against South Wall
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.32, 12), mats.enamelware);
  bucket.position.set(1.5, 0.16, D / 2 - 0.32);
  group.add(bucket);
  const broomStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.35, 6), mats.agedWood);
  broomStick.position.set(1.75, 0.66, D / 2 - 0.24);
  broomStick.rotation.x = 0.14;
  group.add(broomStick);

  // --- Full Lattice Steel Watchtower Cabin with Diagonal X-Bracing & Spun Parabolic Searchlight ---
  const towerGroup = new THREE.Group();
  towerGroup.position.set(-W / 2 - 1.1, 0, -D / 2 - 1.1);
  for (const tx of [-0.65, 0.65]) {
    for (const tz of [-0.65, 0.65]) {
      const tPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 6.0, 10), mats.rustedIron);
      tPost.position.set(tx, 3.0, tz);
      towerGroup.add(tPost);
    }
  }
  // Horizontal girt beams & diagonal X-brace truss rods across lower tower bays
  for (const ty of [1.8, 3.6, 5.2]) {
    for (const side of [-0.65, 0.65]) {
      const hBarX = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.32, 6), mats.darkIron);
      hBarX.rotation.z = Math.PI / 2;
      hBarX.position.set(0, ty, side);
      towerGroup.add(hBarX);
      const hBarZ = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.32, 6), mats.darkIron);
      hBarZ.rotation.x = Math.PI / 2;
      hBarZ.position.set(side, ty, 0);
      towerGroup.add(hBarZ);
    }
  }
  for (const bayY of [2.7, 4.4]) {
    for (const sgn of [-1, 1]) {
      const diagX = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.2, 6), mats.rustedIron);
      diagX.position.set(0, bayY, 0.65);
      diagX.rotation.z = sgn * 0.65;
      towerGroup.add(diagX);
      const diagZ = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.2, 6), mats.rustedIron);
      diagZ.position.set(0.65, bayY, 0);
      diagZ.rotation.x = sgn * 0.65;
      towerGroup.add(diagZ);
    }
  }
  const cabinFloor = new THREE.Mesh(createBeveledPanel(1.88, 0.14, 1.88, 0.03, 0.01), mats.concreteTrim);
  cabinFloor.position.y = 5.4;
  towerGroup.add(cabinFloor);
  // Catwalk safety handrail around watchtower balcony
  for (const side of [-0.88, 0.88]) {
    const rX = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.76, 6), mats.rustedIron);
    rX.rotation.z = Math.PI / 2;
    rX.position.set(0, 6.28, side);
    towerGroup.add(rX);
    const rZ = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.76, 6), mats.rustedIron);
    rZ.rotation.x = Math.PI / 2;
    rZ.position.set(side, 6.28, 0);
    towerGroup.add(rZ);
  }
  const cabinBox = new THREE.Mesh(createBeveledPanel(1.42, 1.35, 1.42, 0.025, 0.01), mats.corrugatedIron);
  cabinBox.position.y = 6.12;
  towerGroup.add(cabinBox);
  const cabinRoof = new THREE.Mesh(new THREE.ConeGeometry(1.42, 0.65, 4), mats.rustedIron);
  cabinRoof.rotation.y = Math.PI / 4;
  cabinRoof.position.y = 7.12;
  towerGroup.add(cabinRoof);
  group.add(towerGroup);

  // Cylindrical spun-steel parabolic searchlight drum + glowing glass lens
  const lampHead = new THREE.Group();
  lampHead.position.set(-W / 2 - 0.4, 5.75, -D / 2 - 0.4);
  const drumGeo = new THREE.CylinderGeometry(0.22, 0.16, 0.42, 18);
  drumGeo.rotateX(Math.PI / 2);
  lampHead.add(new THREE.Mesh(drumGeo, mats.darkIron));
  const lensMat = new THREE.MeshBasicMaterial({ color: 0xf4f7dc });
  extraMats.push(lensMat);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.19, 16), lensMat);
  lens.position.z = 0.215;
  lampHead.add(lens);

  // Giant dramatic 3D volumetric watchtower searchlight shaft slicing through the dark night yard!
  const towerVolCone = createVolumetricCone({
    topRadius: 0.22,
    bottomRadius: 1.82,
    height: 1.0,
    color: 0xf2f7dc,
    opacity: 0.165,
    power: 2.1,
  });
  // Rotate cone so its -Y axis aligns with lampHead's +Z forward lookAt axis
  towerVolCone.mesh.rotation.x = -Math.PI / 2;
  towerVolCone.mesh.position.z = 0.22;
  extraMats.push(towerVolCone.material);
  lampHead.add(towerVolCone.mesh);
  group.add(lampHead);

  // Real Watchtower Searchlight SpotLight casting a dramatic moving pool across the dark night yard
  const searchTarget = new THREE.Object3D();
  searchTarget.position.set(0, 0, 0);
  group.add(searchTarget);

  const searchlight = new THREE.SpotLight(0xedf4d4, 34.0, 20.0, Math.PI * 0.16, 0.55, 1.45);
  searchlight.position.set(-W / 2 - 0.4, 5.65, -D / 2 - 0.4);
  searchlight.target = searchTarget;
  if (!isSoftwareGl) {
    searchlight.castShadow = true;
    searchlight.shadow.mapSize.set(1024, 1024);
    searchlight.shadow.bias = -0.0008;
  }
  group.add(searchlight);

  const searchDiscMat = new THREE.MeshBasicMaterial({
    color: 0xe6ecc8,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  extraMats.push(searchDiscMat);
  const searchDisc = new THREE.Mesh(new THREE.CircleGeometry(1.65, 28), searchDiscMat);
  searchDisc.rotation.x = -Math.PI / 2;
  searchDisc.position.set(0, 0.015, 0);
  searchDisc.name = 'static_watchtower_searchlight';
  group.add(searchDisc);

  // --- Very Subtle Night Ambient Moonlight (Yard Stays Dark Outside Searchlight!) ---
  const ambientNight = new THREE.AmbientLight(0x162028, 0.16);
  group.add(ambientNight);

  // Animations
  let tbAngle = 0;
  let targetTbAngle = 0;
  let leverAngle = 0.55;
  let targetLeverAngle = 0.55;
  let drainAngle = 0;
  let targetDrainAngle = 0;

  const applyState = (state: GameState) => {
    const o = state.objects;
    targetTbAngle = o.toolbox === 'open' ? -Math.PI * 0.62 : 0;
    wireCutterMesh.visible = o.toolbox === 'open' && o.wire_cutter === 'inplace';
    ironHookMesh.visible = o.toolbox === 'open' && o.iron_hook === 'inplace';
    ropeClipMesh.visible = o.toolbox === 'open' && o.rope_clip === 'inplace';

    oldClothMesh.visible = o.old_cloth === 'inplace';
    springMesh.visible = o.spring === 'inplace';

    targetLeverAngle = o.breaker === 'on' ? 0.55 : -0.85;
    brkStatusMat.color.setHex(o.breaker === 'on' ? 0xd94b38 : 0x3b7a4a);
    brkStatusMat.emissive.setHex(o.breaker === 'on' ? 0xc93524 : 0x265e34);
    electricWarningBar.visible = o.breaker === 'on';

    fenceIntact.visible = o.fence === 'intact';
    fenceCut.visible = o.fence === 'cut';
    placedRope.visible = o.rope_hook_placed === 'placed';
    targetDrainAngle = o.drain_grate === 'cut_open' ? -Math.PI * 0.6 : 0;
  };

  const update = (dt: number, elapsed: number, state: GameState, playerPos: THREE.Vector3) => {
    const k = 1 - Math.exp(-8 * dt);
    tbAngle += (targetTbAngle - tbAngle) * k;
    tbLidPivot.rotation.x = tbAngle;

    leverAngle += (targetLeverAngle - leverAngle) * k;
    leverPivot.rotation.z = leverAngle;

    drainAngle += (targetDrainAngle - drainAngle) * k;
    drainPivot.rotation.z = drainAngle;

    // Electric wire buzz flash & crackling high-voltage arc sparks when breaker ON
    const isLive = state.objects.breaker === 'on';
    if (isLive) {
      sparkMat.color.setHex(Math.sin(elapsed * 24) > 0.3 ? 0xf5d678 : 0x7c6936);
    }
    electricSparks.update(elapsed, isLive);

    // Sweeping watchtower searchlight traces a slow oval across the central yard
    const sx = Math.sin(elapsed * 0.55) * 3.1;
    const sz = Math.cos(elapsed * 0.42) * 1.9 - 0.5;
    searchTarget.position.set(sx, 0, sz);
    searchDisc.position.set(sx, 0.015, sz);
    lampHead.lookAt(sx, 0, sz);

    // Dynamically match volumetric searchlight beam length to ground impact distance
    const beamDist = Math.hypot(
      sx - lampHead.position.x,
      0 - lampHead.position.y,
      sz - lampHead.position.z,
    );
    towerVolCone.mesh.scale.set(1, Math.max(2, beamDist - 0.22), 1);
    towerVolCone.material.uniforms.uTime.value = elapsed;

    // Subtle night wind rustling weeds, placed climbing rope & raindrop puddle ripples
    weedClumps.rotation.z = Math.sin(elapsed * 1.35) * 0.016;
    if (placedRope.visible) {
      placedRope.rotation.z = Math.sin(elapsed * 1.6) * 0.025;
    }
    yardRain1.update(elapsed);
    yardRain2.update(elapsed);

    // Safe under tool shed roof or near south building wall
    const underShed = playerPos.x < -2.4 && playerPos.z > 0.6;
    const caught = !underShed && isPointInLightZone(playerPos.x, playerPos.z, sx, sz, 1.55);

    return {
      inDanger: caught,
      dangerLabel: caught ? '瞭望台掃燈照到你了！快移出光圈或躲至鐵皮棚下' : '',
      resetPos: [0, 3.1] as [number, number],
    };
  };

  return {
    roomId: 'room_04_yard',
    group,
    bounds: { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2 },
    colliders: [
      { minX: -4.4, maxX: -3.1, minZ: 1.35, maxZ: 2.25, id: 'shed_bench' },
      { minX: -1.95, maxX: -0.25, minZ: 1.35, maxZ: 1.88, id: 'bench' },
      { minX: 2.75, maxX: 4.1, minZ: 2.3, maxZ: 3.3, id: 'junk' },
    ],
    interactables,
    portals: [
      {
        doorId: 'door_yard_entry',
        side: 'entry',
        targetRoom: 'room_03_guard',
        targetSpawnPortalId: 'door_to_yard',
        stateKey: 'back_door',
        openValue: 'open',
        axis: [0.43, 0, D / 2],
        triggerCenter: [0, 0, D / 2 - 0.35],
        triggerRadius: 0.65,
        label: '返回警衛值班室',
      },
      {
        doorId: 'door_yard_fence_exit',
        side: 'exit',
        targetRoom: 'room_05_gate',
        targetSpawnPortalId: 'door_gate_entry',
        stateKey: 'fence',
        openValue: 'cut',
        axis: [1.5, 0, -D / 2],
        triggerCenter: [1.5, 0, -D / 2 + 0.45],
        triggerRadius: 0.75,
        label: '鑽過鐵絲網進入大門警衛亭',
      },
    ],
    backgroundColor: 0x0d1216,
    fogColor: 0x0d1216,
    fogDensity: 0.048,
    defaultSpawn: { x: 0, z: 3.1, yaw: 0 },
    portalSpawns: {
      door_yard_entry: { x: 0, z: 3.1, yaw: 0 },
      door_yard_exit_back: { x: 1.5, z: -2.9, yaw: Math.PI },
    },
    applyState,
    update,
    dispose: () => disposeRoomGeometries(group, extraMats),
  };
}
